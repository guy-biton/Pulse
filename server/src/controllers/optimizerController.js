// Handle cost-optimizer endpoints
const OptimizerService = require('../services/optimizerService');

const OptimizerController = {
  // GET /api/optimizer/recommendations
  async getRecommendations(req, res, next) {
    try {
      const data = await OptimizerService.getRecommendations();
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/optimizer/apply/:serverId
  async applyRecommendation(req, res, next) {
    try {
      const { action } = req.body;
      if (!action) {
        res.status(400);
        throw new Error('Action is required (TERMINATE, DOWNSCALE, or RESIZE)');
      }
      const result = await OptimizerService.applyRecommendation(
        req.params.serverId, action
      );
      res.json({ success: true, data: result });
    } catch (err) {
      if (err.message.includes('not found')) res.status(404);
      next(err);
    }
  }
};

module.exports = OptimizerController;
