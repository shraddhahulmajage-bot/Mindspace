const db = require('../config/db');

exports.addXP = async (userId, amount) => {
    try {
        const [users] = await db.query('SELECT xp, level, streak FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return;

        let { xp, level, streak } = users[0];

        xp += amount;

        // Simple progression curve: 100 XP per level
        const newLevel = Math.floor(xp / 100) + 1;

        await db.query('UPDATE users SET xp = ?, level = ?, streak = ? WHERE id = ?', [xp, newLevel, streak, userId]);

        return { xp, level: newLevel, streak };
    } catch (err) {
        console.error('Gamification Error:', err);
    }
};
