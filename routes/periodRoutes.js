const express = require('express');
const router = express.Router();
const periodController = require('../controllers/periodController');

router.get('/', periodController.renderHome);

module.exports = router;