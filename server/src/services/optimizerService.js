// Cost-optimizer algorithm — identifies underutilized resources
const MetricModel = require('../models/metricModel');
const ServerModel = require('../models/serverModel');

// Downscale mapping for instance types
const DOWNSCALE_MAP = {
  'm5.2xlarge': 'm5.xlarge',
  'm5.xlarge':  'm5.large',
  'm5.large':   't3.medium',
  'c5.xlarge':  'c5.large',
  'c5.large':   't3.medium',
  'r5.xlarge':  'r5.large',
  'r5.large':   't3.medium',
  't3.medium':  't3.small',
  't3.small':   't3.micro',
  't3.micro':   't3.micro'
};

// Base costs per instance type (hourly)
const INSTANCE_COSTS = {
  't3.micro': 0.0104, 't3.small': 0.0208, 't3.medium': 0.0416,
  'm5.large': 0.096, 'm5.xlarge': 0.192, 'm5.2xlarge': 0.384,
  'c5.large': 0.085, 'c5.xlarge': 0.17,
  'r5.large': 0.126, 'r5.xlarge': 0.252
};

const OptimizerService = {
  // Run cost optimization analysis
  async getRecommendations() {
    const serverAggs = await MetricModel.getServerAggregates(24);
    const servers = await ServerModel.getAll();
    const serverMap = {};
    servers.forEach(s => { serverMap[s.id] = s; });

    const recommendations = [];
    const counts = { TERMINATE: 0, DOWNSCALE: 0, RESIZE: 0 };

    for (const agg of serverAggs) {
      const server = serverMap[agg.server_id];
      if (!server || server.status !== 'running') continue;

      const avgCpu = parseFloat(agg.avg_cpu);
      const maxCpu = parseFloat(agg.max_cpu);
      const avgRam = parseFloat(agg.avg_ram);
      const avgCost = parseFloat(agg.avg_cost);
      let classification, action;

      // Classification rules
      if (avgCpu < 5) {
        classification = 'IDLE';
        action = 'TERMINATE';
      } else if (avgCpu < 20) {
        classification = 'UNDERUTILIZED';
        action = 'DOWNSCALE';
      } else if (avgCpu < 40 && avgRam < 30) {
        classification = 'OVERSIZED';
        action = 'RESIZE';
      } else {
        continue; // OPTIMAL — no recommendation
      }

      // Calculate projected monthly savings
      const currentMonthlyCost = avgCost * 24 * 30;
      let projectedSavings;

      if (action === 'TERMINATE') {
        projectedSavings = currentMonthlyCost;
      } else {
        const downscaledType = DOWNSCALE_MAP[server.instance_type] || server.instance_type;
        const downscaledCost = (INSTANCE_COSTS[downscaledType] || avgCost) * 0.6 * 24 * 30;
        projectedSavings = currentMonthlyCost - downscaledCost;
      }

      counts[action] += 1;

      // Field names match what the client CostOptimizer component expects.
      recommendations.push({
        serverId: server.id,
        serverName: server.name,
        region: server.region,
        instanceType: server.instance_type,
        suggestedType: action === 'TERMINATE' ? null : (DOWNSCALE_MAP[server.instance_type] || null),
        classification,
        recommendedAction: action,
        avgCpu: parseFloat(avgCpu.toFixed(1)),
        maxCpu: parseFloat(maxCpu.toFixed(1)),
        avgRam: parseFloat(avgRam.toFixed(1)),
        avgCost: parseFloat(avgCost.toFixed(4)),
        projectedMonthlySavings: parseFloat(projectedSavings.toFixed(2)),
      });
    }

    // Sort by highest savings first
    recommendations.sort((a, b) => b.projectedMonthlySavings - a.projectedMonthlySavings);

    const totalMonthlySavings = recommendations.reduce(
      (sum, r) => sum + r.projectedMonthlySavings, 0
    );

    return {
      total_monthly_savings: parseFloat(totalMonthlySavings.toFixed(2)),
      recommendation_count: counts,
      recommendations,
    };
  },

  // Apply a recommendation (mock action)
  async applyRecommendation(serverId, action) {
    const server = await ServerModel.getById(serverId);
    if (!server) throw new Error(`Server ${serverId} not found`);

    if (action === 'TERMINATE') {
      await ServerModel.updateStatus(serverId, 'terminated');
      return { success: true, message: `Server ${server.name} terminated` };
    } else if (action === 'DOWNSCALE' || action === 'RESIZE') {
      const newType = DOWNSCALE_MAP[server.instance_type] || server.instance_type;
      return {
        success: true,
        message: `Server ${server.name} resized from ${server.instance_type} to ${newType}`
      };
    }

    return { success: false, message: 'Unknown action' };
  }
};

module.exports = OptimizerService;
