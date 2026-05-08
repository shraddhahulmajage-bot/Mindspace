const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function bruteForce() {
    const apiKey = process.env.GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);
    
    const candidates = [
        "gemini-1.5-flash",
        "gemini-1.5-flash-8b",
        "gemini-1.5-pro",
        "gemini-pro",
        "models/gemini-1.5-flash",
        "models/gemini-pro"
    ];

    console.log("Brute forcing Gemini models...");
    for (const name of candidates) {
        try {
            console.log(`Testing ${name}...`);
            const model = genAI.getGenerativeModel({ model: name });
            const result = await model.generateContent("Hi");
            console.log(`SUCCESS: ${name} works! Response: ${result.response.text().substring(0, 10)}`);
            process.exit(0);
        } catch (err) {
            console.log(`FAILED: ${name} - ${err.message}`);
        }
    }
    console.log("All models failed.");
    process.exit(1);
}

bruteForce();
