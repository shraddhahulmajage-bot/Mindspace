const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGemini() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        const genAI = new GoogleGenerativeAI(apiKey);
        // Try gemini-pro instead of flash
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Say 'Mindspace AI is Online'");
        console.log("SUCCESS (Pro):", result.response.text());
    } catch (error) {
        console.error("PRO ERROR:", error.message);
    }
}

testGemini();
