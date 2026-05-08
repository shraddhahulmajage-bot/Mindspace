const express = require('express');
const router = express.Router();
const journalController = require('../controllers/journalController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/save', authMiddleware, journalController.saveEntry);
router.get('/', authMiddleware, journalController.getEntries);
router.post('/unlock', authMiddleware, journalController.unlockEntry);
router.get('/report', authMiddleware, journalController.generateReport);

module.exports = router;
