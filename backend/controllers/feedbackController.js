const db = require('../config/db');

exports.submitFeedback = async (req, res) => {
    try {
        const userId = req.user.id;
        const { experience, comments } = req.body;

        await db.query(
            'INSERT INTO feedback (user_id, experience, comments) VALUES (?, ?, ?)',
            [userId, experience, comments || '']
        );

        res.json({ message: 'Thank you for your feedback!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getFeedback = async (req, res) => {
    try {
        const userId = req.user.id;
        const [rows] = await db.query(
            'SELECT id, experience, comments, created_at FROM feedback WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
            [userId]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
