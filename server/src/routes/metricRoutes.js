const express = require('express');
const router = express.Router();
const MetricController = require('../controllers/metricController');

// Fleet routes must be declared before `/:serverId` to avoid being captured by it.
router.get('/fleet/summary', MetricController.getFleetSummary);
router.get('/fleet/servers', MetricController.getAllLatest);
router.get('/:serverId', MetricController.getByServer);

module.exports = router;
