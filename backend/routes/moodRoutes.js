const express = require('express');
const router = express.Router();
const moodController = require('../controllers/moodController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/log', authMiddleware, moodController.logMood);

module.exports = router;
