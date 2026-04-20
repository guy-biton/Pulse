// Server routes — /api/servers
const express = require('express');
const router = express.Router();
const ServerController = require('../controllers/serverController');

router.get('/', ServerController.getAll);
router.get('/:id', ServerController.getById);

module.exports = router;
