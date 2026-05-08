const db = require('../config/db');
const gamification = require('../services/gamificationService');

exports.logMood = async (req, res) => {
    try {
        const { mood } = req.body;
        const userId = req.user.id;

        await db.query(
            'INSERT INTO moods (user_id, mood_type, logged_at) VALUES (?, ?, CURDATE())',
            [userId, mood]
        );

        const stats = await gamification.addXP(userId, 10); // 10 XP for mood logging

        res.json({ message: 'Mood logged successfully', stats });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
