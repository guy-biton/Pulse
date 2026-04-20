// Business logic layer for metric operations
const MetricModel = require('../models/metricModel');
const ServerModel = require('../models/serverModel');

// MySQL DECIMAL columns come back as strings via the mysql2 driver.
// Convert them to real Numbers before sending to the client.
const toNumber = (v) => (v === null || v === undefined ? null : Number(v));

const normalizeMetric = (m) => {
  if (!m) return null;
  return {
    ...m,
    cpu_percent: toNumber(m.cpu_percent),
    ram_percent: toNumber(m.ram_percent),
    hourly_cost: toNumber(m.hourly_cost),
  };
};

const MetricService = {
  // Get timeseries for a specific server
  async getServerMetrics(serverId, hours = 24) {
    const server = await ServerModel.getById(serverId);
    if (!server) throw new Error(`Server with ID ${serverId} not found`);
    const metrics = await MetricModel.getByServerId(serverId, hours);
    return { server, metrics: metrics.map(normalizeMetric) };
  },

  // Get fleet-wide summary
  async getFleetSummary(hours = 24) {
    const aggregated = await MetricModel.getAggregated(hours);
    const timeseries = await MetricModel.getFleetTimeseries(hours);

    const summary = {
      total_servers: toNumber(aggregated?.server_count) ?? 0,
      avg_cpu: toNumber(aggregated?.avg_cpu) ?? 0,
      max_cpu: toNumber(aggregated?.max_cpu) ?? 0,
      avg_ram: toNumber(aggregated?.avg_ram) ?? 0,
      max_ram: toNumber(aggregated?.max_ram) ?? 0,
      total_cost: toNumber(aggregated?.total_cost) ?? 0,
      avg_cost: toNumber(aggregated?.avg_cost) ?? 0,
    };

    // Client charts read `recorded_at`, not `time`
    const normalizedTimeseries = timeseries.map((row) => ({
      recorded_at: row.time,
      avg_cpu: toNumber(row.avg_cpu) ?? 0,
      avg_ram: toNumber(row.avg_ram) ?? 0,
      total_cost: toNumber(row.total_cost) ?? 0,
    }));

    return { summary, timeseries: normalizedTimeseries };
  },

  // Get latest snapshot for all servers
  async getAllLatestMetrics() {
    const servers = await ServerModel.getAll();
    const results = [];
    for (const server of servers) {
      const latest = await MetricModel.getLatestByServerId(server.id);
      results.push({ ...server, latest_metric: normalizeMetric(latest) });
    }
    return results;
  },
};

module.exports = MetricService;
