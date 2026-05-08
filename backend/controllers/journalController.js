const db = require('../config/db');
const gamification = require('../services/gamificationService');
const bcrypt = require('bcryptjs');

exports.saveEntry = async (req, res) => {
    try {
        const { entry } = req.body;
        const userId = req.user.id;

        // 1. Generate title
        const title = entry.replace(/<[^>]*>/g, '').substring(0, 30) + '...';

        // 2. Positivity Check (Gamification)
        const positiveWords = ["happy", "grateful", "good", "better", "best", "joy", "strength", "overcome", "blessed", "peace"];
        const lowerEntry = entry.toLowerCase();
        const isPositive = positiveWords.some(word => lowerEntry.includes(word));
        
        const baseXP = 30;
        const bonusXP = isPositive ? 20 : 0; // +20 Bonus for positivity
        const totalXP = baseXP + bonusXP;

        await db.query(
            'INSERT INTO journal_entries (user_id, entry_text, title) VALUES (?, ?, ?)',
            [userId, entry, title]
        );

        const stats = await gamification.addXP(userId, totalXP);
        
        res.json({ 
            message: isPositive ? 'Positivity Bonus! +50 XP 🌟' : 'Journal entry saved! +30 XP 🌿', 
            stats,
            bonus: isPositive 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getEntries = async (req, res) => {
    try {
        const userId = req.user.id;
        // Return only ID, Title, and Timestamp for privacy
        const [entries] = await db.query(
            'SELECT id, title, created_at FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        res.json(entries);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.unlockEntry = async (req, res) => {
    try {
        const { entryId, password } = req.body;
        const userId = req.user.id;

        // 1. Verify password against user table
        const [users] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });

        const isMatch = await bcrypt.compare(password, users[0].password);
        if (!isMatch) return res.status(401).json({ message: 'Incorrect password. Entry remains locked.' });

        // 2. Fetch the full entry
        const [entries] = await db.query(
            'SELECT * FROM journal_entries WHERE id = ? AND user_id = ?',
            [entryId, userId]
        );

        if (entries.length === 0) return res.status(404).json({ message: 'Entry not found' });

        res.json(entries[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
const mlService = require('../services/mlService');

exports.generateReport = async (req, res) => {
    try {
        const userId = req.user.id;

        const [entries] = await db.query(
            'SELECT entry_text, title, created_at FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
            [userId]
        );

        console.log(`[Report] Generating report for user ${userId} with ${entries.length} entries.`);

        if (entries.length < 1) {
            return res.status(400).json({ message: 'Write your first reflection to unlock your AI Reflection Report! 🌿' });
        }

        const combinedText = entries.map(e => `[${e.created_at}] Title: ${e.title}\nContent: ${e.entry_text.replace(/<[^>]*>/g, '')}`).join('\n\n');

        const report = await mlService.generateJournalReport(combinedText);
        console.log(`[Report] Successfully generated report for user ${userId}`);
        res.json(report);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'AI is deep in reflection. Try again soon.' });
    }
};
