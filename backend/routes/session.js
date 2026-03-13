const express = require('express');
const router = express.Router();
const controller = require('../controllers/sessionController');

router.post('/claim', express.json(), controller.claim);
router.post('/release', express.json(), controller.release);
router.post('/ping', express.json(), controller.ping);

module.exports = router;
