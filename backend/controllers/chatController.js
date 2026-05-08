const mlService = require('../services/mlService');
const db = require('../config/db');

exports.sendMessage = async (req, res) => {
    try {
        const { message } = req.body;
        const userId = req.user.id;

        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        // 1. Fetch recent chat history for context (last 10 messages)
        const [history] = await db.query(
            'SELECT message as text, reply as botText FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
            [userId]
        );

        // 2. Format history for Gemini (mapping to user/model roles)
        const contextHistory = [];
        // History is newest first, so reverse to chronological for the AI
        history.reverse().forEach(h => {
            contextHistory.push({ role: 'user', text: h.text });
            contextHistory.push({ role: 'model', text: h.botText });
        });

        // 3. Get AI response with context
        const aiResponse = await mlService.getChatResponse(message, contextHistory);

        // 4. Save to Database
        await db.query(
            'INSERT INTO chat_messages (user_id, message, reply, sentiment, topic) VALUES (?, ?, ?, ?, ?)',
            [userId, message, aiResponse.reply, aiResponse.sentiment, aiResponse.topic]
        );

        res.json({ reply: aiResponse.reply, sentiment: aiResponse.sentiment });
    } catch (error) {
        console.error("[Chat-Controller] Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.generateReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const [messages] = await db.query(
            'SELECT message, sentiment, topic FROM chat_messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [userId]
        );
        
        if (messages.length === 0) {
            return res.json({ report: "Your journey is just beginning. Start sharing your thoughts to unlock deep insights." });
        }
        
        const chronologicalMessages = messages.reverse();
        const report = await mlService.generateSelfReflectionReport(chronologicalMessages);
        res.json({ report });
    } catch (error) {
        console.error("[Chat-Controller] Report Error:", error);
        res.status(500).json({ message: 'Server error generating report' });
    }
};
