const db = require('../config/db');

exports.submitQuiz = async (req, res) => {
    try {
        const { sleep_hours, stress_level, exercise_habit, initial_mood } = req.body;
        const userId = req.user.id; // from auth middleware

        await db.query(
            'INSERT INTO onboarding_responses (user_id, sleep_hours, stress_level, exercise_habit, initial_mood) VALUES (?, ?, ?, ?, ?)',
            [userId, sleep_hours, stress_level, exercise_habit, initial_mood]
        );

        res.json({ message: 'Quiz submitted successfully', plan: 'Based on your answers, we recommend 10 mins meditation daily and talking to Kindred.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
