const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const mlController = require('../controllers/mlController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/data', authMiddleware, dashboardController.getDashboardData);
router.post('/analyze-expression', authMiddleware, mlController.analyzeExpression);

module.exports = router;
