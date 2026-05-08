const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Google Generative AI with the API Key
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

if (!genAI) {
    console.error("CRITICAL: GEMINI_API_KEY is missing in .env file! AI features will use fallbacks.");
} else {
    console.log("Mindspace AI: Neural Link successfully initialized.");
}

exports.getChatResponse = async (message, history = []) => {
    try {
        if (!genAI) return getFallbackResponse(message);

        // Use the standard stable model
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        // Build the chat with history
        const chat = model.startChat({
            history: history.map(h => ({
                role: h.role === 'user' ? 'user' : 'model',
                parts: [{ text: h.text }],
            })),
        });

        // The system prompt is integrated into the user message for maximum reliability
        const systemPrompt = `You are a professional, empathetic mental health counselor and world-aware companion. 
        Your name is Mindspace AI. You can discuss feelings, mental health, AND daily current affairs.
        Always be supportive, intelligent, and never robotic. 
        Current User Input: "${message}"
        
        Respond in plain text. If you can, also categorize the sentiment at the very end of your response like this: [SENTIMENT: emotion]`;

        const result = await chat.sendMessage(systemPrompt);
        const responseText = result.response.text();
        
        // Extract sentiment if present
        let sentiment = "Reflective";
        let cleanText = responseText;
        const sentimentMatch = responseText.match(/\[SENTIMENT:\s*(\w+)\]/i);
        if (sentimentMatch) {
            sentiment = sentimentMatch[1];
            cleanText = responseText.replace(/\[SENTIMENT:\s*(\w+)\]/i, '').trim();
        }

        return { 
            reply: cleanText, 
            sentiment: sentiment, 
            topic: "General Therapy" 
        };
    } catch (error) {
        console.error("Mindspace AI Error:", error.message);
        // Special check for API key issues
        if (error.message.includes('API_KEY_INVALID') || error.message.includes('403')) {
            console.error("CRITICAL: Your GEMINI_API_KEY seems to be invalid or restricted!");
        }
        return getFallbackResponse(message);
    }
};

/**
 * HYPER-DYNAMIC FALLBACK (In case of API issues)
 */
function getFallbackResponse(message) {
    const responses = [
        "I'm listening closely. Tell me more about what's on your mind.",
        "That's a very interesting perspective. How does it make you feel?",
        "I hear you. This is a safe space for all your thoughts.",
        "Thank you for sharing that with me. What do you think is the next step?",
        "I'm here for you. Whether it's feelings or the world outside, I'm listening."
    ];
    return { 
        reply: responses[Math.floor(Math.random() * responses.length)], 
        sentiment: "Reflective", 
        topic: "Support" 
    };
}

/**
 * VISION AI - EMOTIONAL ANALYZER
 */
exports.analyzeFaceExpression = async (base64Image, sentiment = 'Neutral') => {
    try {
        if (!genAI) return getFallback(sentiment);
        const imageData = base64Image.split(',').pop();
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = [
            { inlineData: { data: imageData, mimeType: "image/jpeg" } },
            { text: `Analyze this expression. Detected mood: ${sentiment}.
            Return ONLY a JSON object:
            {
              "sentiment": "${sentiment}",
              "sympathyMessage": "Warm, highly specific message for ${sentiment}",
              "recommendations": [
                { "title": "...", "description": "...", "category": "Yoga|Breathing|Nutrition", "duration": "5m", "link": "/tools.html" }
              ]
            }
            Provide 3 UNIQUE tools tailored EXACTLY to ${sentiment}.` }
        ];

        const result = await model.generateContent(prompt);
        const jsonMatch = result.response.text().match(/\{[\s\S]*\}/);
        return jsonMatch ? JSON.parse(jsonMatch[0]) : getFallback(sentiment);
    } catch (error) {
        return getFallback(sentiment);
    }
};

const getFallback = (mood) => {
    const map = {
        'Happy': { sentiment: 'Radiant', sympathyMessage: "Your joy is beautiful!", recommendations: [
            { title: "Morning Clarity Flow", description: "Channel your positive energy.", category: "Yoga", duration: "10m", link: "/tools.html" },
            { title: "Neural Hydration", description: "Stay sharp and vibrant.", category: "Nutrition", duration: "2m", link: "/tools.html" }
        ]},
        'Sad': { sentiment: 'Reflective', sympathyMessage: "It's okay to feel low today.", recommendations: [
            { title: "Vinyasa for Clarity", description: "Release heavy energy.", category: "Yoga", duration: "15m", link: "/tools.html" },
            { title: "Heart-Opening Breath", description: "Find space to breathe.", category: "Breathing", duration: "5m", link: "/tools.html" }
        ]},
        'Anxious': { sentiment: 'Tense', sympathyMessage: "Let's ground you together.", recommendations: [
            { title: "Neural Reset Breath", description: "Instantly lower cortisol.", category: "Breathing", duration: "5m", link: "/tools.html" },
            { title: "Calm Minerals", description: "Soothe your nerves.", category: "Nutrition", duration: "1m", link: "/tools.html" }
        ]}
    };
    return map[mood] || { sentiment: 'Balanced', sympathyMessage: "You are present and steady.", recommendations: [
        { title: "Neural Reset Breath", description: "Maintain your clarity.", category: "Breathing", duration: "5m", link: "/tools.html" },
        { title: "Brain Fuel", description: "Steady energy for focus.", category: "Nutrition", duration: "5m", link: "/tools.html" }
    ]};
};

/**
 * SELF-REFLECTION REPORT GENERATOR
 */
exports.generateSelfReflectionReport = async (messages) => {
    try {
        if (!genAI) throw new Error("AI Offline");
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        const context = messages.map(m => `User: ${m.message} (Sentiment: ${m.sentiment})`).join('\n');
        const prompt = `Synthesize a 4-sentence emotional report. Return ONLY JSON: {"report": "..."}\nContext: ${context}`;
        const result = await model.generateContent(prompt);
        const responseText = result.response.text().trim();
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : responseText);
        return parsed.report;
    } catch (error) {
        return "You are exploring your inner world with immense courage. Each step here is a step toward healing.";
    }
};
