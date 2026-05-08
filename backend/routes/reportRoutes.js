const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/weekly', authMiddleware, reportController.getWeeklyReport);

module.exports = router;
