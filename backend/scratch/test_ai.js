const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGemini() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error("FAIL: GEMINI_API_KEY is missing!");
            return;
        }
        console.log("Testing API Key:", apiKey.substring(0, 10) + "...");
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Say 'Mindspace AI is Online'");
        console.log("SUCCESS:", result.response.text());
    } catch (error) {
        console.error("CRITICAL API ERROR:", error.message);
    }
}

testGemini();
