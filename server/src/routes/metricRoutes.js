// Metric routes — /api/metrics
const express = require('express');
const router = express.Router();
const MetricController = require('../controllers/metricController');

// Fleet-level endpoints (must come before :serverId)
router.get('/fleet/summary', MetricController.getFleetSummary);
router.get('/fleet/servers', MetricController.getAllLatest);

// Per-server metrics
router.get('/:serverId', MetricController.getByServer);

module.exports = router;
