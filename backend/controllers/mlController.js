const mlService = require('../services/mlService');

exports.analyzeExpression = async (req, res) => {
    try {
        const { image } = req.body;
        if (!image) {
            return res.status(400).json({ message: 'No image provided' });
        }

        const result = await mlService.analyzeFaceExpression(image);
        
        // Always return the result, even if it's the heuristic fallback
        // This ensures the user gets a supportive message 'anyhow'
        res.json(result);
    } catch (error) {
        console.error("ML Controller Critical Error:", error);
        res.status(200).json({ 
            stressLevel: 40,
            sentiment: "Moment of Peace",
            sympathyMessage: "I see you're taking a moment for yourself. That's a beautiful first step.",
            analysis: "System is in a quiet mode, but your presence is felt. Focus on your heartbeat.",
            recommendations: [
                { title: "Quiet Reflection", description: "Sit in silence for 2 minutes.", duration: "2 MINS", category: "Mindfulness", link: "/tools.html" }
            ],
            schedule: [{ time: "Now", activity: "Deep, slow breathing" }]
        });
    }
};
