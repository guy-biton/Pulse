const ServerModel = require('../models/serverModel');

const ServerController = {
  async getAll(req, res, next) {
    try {
      const servers = await ServerModel.getAll();
      res.json({ success: true, data: servers });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const server = await ServerModel.getById(req.params.id);
      if (!server) {
        res.status(404);
        throw new Error(`Server ${req.params.id} not found`);
      }
      res.json({ success: true, data: server });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = ServerController;
