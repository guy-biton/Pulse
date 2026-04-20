// Handle metric-related endpoints
const MetricService = require('../services/metricService');

const MetricController = {
  // GET /api/metrics/:serverId
  async getByServer(req, res, next) {
    try {
      const hours = parseInt(req.query.hours) || 24;
      const data = await MetricService.getServerMetrics(req.params.serverId, hours);
      res.json({ success: true, data });
    } catch (err) {
      if (err.message.includes('not found')) res.status(404);
      next(err);
    }
  },

  // GET /api/metrics/fleet/summary
  async getFleetSummary(req, res, next) {
    try {
      const hours = parseInt(req.query.hours) || 24;
      const data = await MetricService.getFleetSummary(hours);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/metrics/fleet/servers
  async getAllLatest(req, res, next) {
    try {
      const data = await MetricService.getAllLatestMetrics();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = MetricController;
