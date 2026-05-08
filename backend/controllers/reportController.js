const db = require('../config/db');

exports.getWeeklyReport = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch moods from the last 7 days
        const [moods] = await db.query(
            "SELECT mood_type, DATE_FORMAT(logged_at, '%w') as day_of_week FROM moods WHERE user_id = ? AND logged_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)",
            [userId]
        );

        let stressCount = 0;
        let sadCount = 0;
        let happyCount = 0;

        moods.forEach(m => {
            if (m.mood_type === 'Stressed') stressCount++;
            if (m.mood_type === 'Sad') sadCount++;
            if (m.mood_type === 'Happy' || m.mood_type === 'Great') happyCount++;
        });

        let insight = "It's been a mixed week. Remember to take time for yourself!";
        if (stressCount >= 3) {
            insight = `You felt stressed ${stressCount} days this week. Let's dedicate some extra time to mindfulness and breathing exercises over the weekend.`;
        } else if (happyCount >= 3) {
            insight = `You had an amazing streak of ${happyCount} positive days! Keep up the great habits.`;
        } else if (sadCount >= 3) {
            insight = `It looks like you had a tough week. We're here for you. Don't hesitate to reach out to the community or use our journaling tools.`;
        }

        res.json({
            moodTracker: {
                totalLogged: moods.length,
                stressCount,
                happyCount,
                sadCount
            },
            summary: insight
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
