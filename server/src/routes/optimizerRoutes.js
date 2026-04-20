// Optimizer routes — /api/optimizer
const express = require('express');
const router = express.Router();
const OptimizerController = require('../controllers/optimizerController');

router.get('/recommendations', OptimizerController.getRecommendations);
router.post('/apply/:serverId', OptimizerController.applyRecommendation);

module.exports = router;
