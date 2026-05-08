const db = require('../config/db');

exports.getDashboardData = async (req, res) => {
    try {
        const userId = req.user.id;

        // Current mood
        const [moods] = await db.query('SELECT mood_type FROM moods WHERE user_id = ? ORDER BY logged_at DESC LIMIT 1', [userId]);
        const currentMood = moods.length > 0 ? moods[0].mood_type : 'Not logged today';

        // Stress level from onboarding
        const [responses] = await db.query('SELECT stress_level FROM onboarding_responses WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId]);
        const stressLevel = responses.length > 0 ? responses[0].stress_level : 0;

        // User stats (XP, level, streak)
        const [users] = await db.query('SELECT xp, level, streak FROM users WHERE id = ?', [userId]);
        const userStats = users.length > 0 ? users[0] : { xp: 0, level: 1, streak: 0 };

        // Mood history for the last 7 days (for the chart)
        const [moodHistory] = await db.query(
            `SELECT mood_type, logged_at FROM moods WHERE user_id = ? AND logged_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) ORDER BY logged_at ASC`,
            [userId]
        );

        // Tasks completed today
        const [tasksToday] = await db.query(
            'SELECT COUNT(*) as total, SUM(completed) as done FROM daily_tasks WHERE user_id = ? AND logged_at = CURDATE()',
            [userId]
        );

        // Journal entries count
        const [journalCount] = await db.query(
            'SELECT COUNT(*) as count FROM journal_entries WHERE user_id = ?',
            [userId]
        );

        // Generate curated recommendations based on mood and stress
        const recommendations = generateRecommendations(currentMood, stressLevel);

        // Calculate streak badge info
        const nextBadge = getNextBadgeDays(userStats.streak || 0);

        // Community Feedback (Ratings/Reviews)
        const [communityFeedback] = await db.query(
            `SELECT f.*, u.username FROM feedback f 
             JOIN users u ON f.user_id = u.id 
             ORDER BY f.created_at DESC LIMIT 4`
        );

        // User's own last experience
        const [userFeedback] = await db.query(
            'SELECT experience FROM feedback WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
            [userId]
        );

        res.json({
            currentMood,
            stressLevel,
            userStats,
            moodHistory,
            tasksToday: tasksToday[0] || { total: 0, done: 0 },
            journalCount: journalCount[0]?.count || 0,
            recommendations,
            nextBadge,
            communityFeedback,
            userExperience: userFeedback.length > 0 ? userFeedback[0].experience : 'No feedback yet'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

function generateRecommendations(mood, stressLevel) {
    const allRecommendations = {
        stressed: [
            { title: 'Neural Reset Breath', description: 'Immediate Box Breathing protocol to lower your cortisol and reset your nervous system.', duration: '5 MINS', category: 'Breathing', link: '/tools.html', btnText: 'Reset Now', color: 'primary' },
            { title: 'Grounding 5-4-3-2-1', description: 'A somatic technique to pull you out of stress loops and back into your body.', duration: '3 MINS', category: 'Grounding', link: '/tools.html', btnText: 'Ground Me', color: 'secondary' },
            { title: 'Hydration Strategy', description: 'Learn how mineral-rich hydration impacts cognitive stress and neural calm.', duration: '5 MINS', category: 'Nutrition', link: '/tools.html', btnText: 'View Protocol', color: 'tertiary' },
            { title: 'Deep Yin Yoga', description: 'Release the physical tension stored in your fascia from high-stress moments.', duration: '30 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Begin Flow', color: 'primary' }
        ],
        sad: [
            { title: 'Vinyasa for Clarity', description: 'Movement-based therapy to flush stagnant emotions and boost serotonin.', duration: '15 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Move Gently', color: 'primary' },
            { title: 'Mood-Boosting Fuel', description: 'Omega-3 and Brain Fuel protocols specifically designed for neural repair.', duration: '5 MINS', category: 'Nutrition', link: '/tools.html', btnText: 'Explore Fuel', color: 'secondary' },
            { title: 'Empathetic AI Chat', description: 'Share your depth with our AI companion in a safe, non-judgmental space.', duration: '∞', category: 'AI Therapy', link: '/chat.html', btnText: 'Talk it Out', color: 'tertiary' },
            { title: 'Gratitude Reflection', description: 'Small shifts in focus to help rebuild emotional resilience over time.', duration: '5 MINS', category: 'Journal', link: '/journal.html', btnText: 'Write Now', color: 'primary' }
        ],
        neutral: [
            { title: 'Morning Clarity Flow', description: 'A foundational yoga practice to set a balanced tone for your day.', duration: '10 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Start Flow', color: 'primary' },
            { title: 'Gut-Brain Science', description: 'Discover the link between your microbiome and your steady mood state.', duration: '5 MINS', category: 'Nutrition', link: '/tools.html', btnText: 'Learn More', color: 'secondary' },
            { title: 'Focused Journaling', description: 'Deep-dive into your goals and track your progress in the sanctuary.', duration: '10 MINS', category: 'Journal', link: '/journal.html', btnText: 'Log Thoughts', color: 'tertiary' },
            { title: 'Desk Yoga Relief', description: 'Quick somatic breaks for maintaining neural focus during work.', duration: '10 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Quick Reset', color: 'primary' }
        ],
        happy: [
            { title: 'Energy Expansion', description: 'A dynamic movement flow to amplify and ground your positive energy.', duration: '15 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Expand Now', color: 'primary' },
            { title: 'Cognitive Optimization', description: 'Advanced nutrition protocols for sustained high-performance focus.', duration: '5 MINS', category: 'Nutrition', link: '/tools.html', btnText: 'Optimize', color: 'secondary' },
            { title: 'Joyful Journaling', description: 'Capture this peak state to build a lasting emotional memory bank.', duration: '5 MINS', category: 'Journal', link: '/journal.html', btnText: 'Record Joy', color: 'tertiary' },
            { title: 'Mindful Reading', description: 'Explore resilience articles to deepen your understanding of wellbeing.', duration: '8 MINS', category: 'Library', link: '/tools.html', btnText: 'Read More', color: 'primary' }
        ],
        great: [
            { title: 'Peak State Flow', description: 'Advanced vinyasa flow to channel your maximum energy into power.', duration: '20 MINS', category: 'Yoga', link: '/tools.html', btnText: 'Enter Flow', color: 'primary' },
            { title: 'High-Performance Reading', description: 'Neurobiology of Resilience — understanding the science of your peak.', duration: '10 MINS', category: 'Library', link: '/tools.html', btnText: 'View Article', color: 'secondary' },
            { title: 'Visionary Journaling', description: 'Write from a place of abundance. What is your next big realization?', duration: '15 MINS', category: 'Journal', link: '/journal.html', btnText: 'Vision Now', color: 'tertiary' },
            { title: 'Magnesium Power', description: 'Maintaining mineral balance to prevent burnout during high-energy cycles.', duration: '5 MINS', category: 'Nutrition', link: '/tools.html', btnText: 'Power Fuel', color: 'primary' }
        ]
    };

    const moodKey = (mood || 'neutral').toLowerCase();
    let recs = allRecommendations[moodKey] || allRecommendations.neutral;

    // High stress overrides: Force somatic and breathing tools to the top
    if (stressLevel >= 7) {
        recs = [
            allRecommendations.stressed[0], // Neural Reset
            allRecommendations.stressed[1], // Grounding
            ...recs.filter(r => r.category !== 'Breathing' && r.category !== 'Grounding').slice(0, 2)
        ];
    }

    return recs.slice(0, 4);
}

function getNextBadgeDays(streak) {
    const badges = [3, 7, 14, 21, 30, 60, 90, 180, 365];
    for (const b of badges) {
        if (streak < b) return { target: b, remaining: b - streak, name: getBadgeName(b) };
    }
    return { target: 365, remaining: 0, name: '🏆 Legend' };
}

function getBadgeName(days) {
    const names = {
        3: '🌱 Seedling', 7: '🌿 Sprout', 14: '🌳 Grower',
        21: '⭐ Achiever', 30: '🔥 Blazer', 60: '💎 Diamond',
        90: '👑 Champion', 180: '🏅 Master', 365: '🏆 Legend'
    };
    return names[days] || '🎯 Explorer';
}
