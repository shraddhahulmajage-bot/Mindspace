const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        console.log("Using API Key:", apiKey.substring(0, 5) + "...");
        const genAI = new GoogleGenerativeAI(apiKey);
        const models = await genAI.listModels();
        console.log("Available Models:");
        models.models.forEach(m => {
            console.log(`- ${m.name} (${m.displayName}) - Methods: ${m.supportedGenerationMethods}`);
        });
        process.exit(0);
    } catch (err) {
        console.error("Failed to list models:", err.message);
        process.exit(1);
    }
}

listModels();
