const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasksController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, tasksController.getTasks);
router.post('/add', authMiddleware, tasksController.addTask);
router.post('/complete', authMiddleware, tasksController.completeTask);

module.exports = router;
