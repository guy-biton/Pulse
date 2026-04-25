const MetricService = require('../services/metricService');

const MetricController = {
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

  async getFleetSummary(req, res, next) {
    try {
      const hours = parseInt(req.query.hours) || 24;
      const data = await MetricService.getFleetSummary(hours);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getAllLatest(req, res, next) {
    try {
      const data = await MetricService.getAllLatestMetrics();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = MetricController;
