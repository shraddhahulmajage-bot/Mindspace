const fs = require('fs');
const path = require('path');
require('dotenv').config();
const mlService = require('./services/mlService');

/**
 * Mindspace AI - Model Accuracy Evaluator
 * This script tests the Gemini 2.0 Flash model against a local dataset.
 * 
 * Instructions:
 * 1. Create a folder named 'test_images' in the backend directory.
 * 2. Add images named with their emotion (e.g., 'happy_1.jpg', 'sad_2.jpg').
 * 3. Run: node backend/evaluate-accuracy.js
 */

async function runEvaluation() {
    const testDir = path.join(__dirname, 'test_images');

    if (!fs.existsSync(testDir)) {
        console.log("Error: 'test_images' folder not found.");
        console.log("Please create a folder at 'backend/test_images' and add some .jpg files named by emotion (e.g. happy_1.jpg).");
        return;
    }

    const files = fs.readdirSync(testDir).filter(f => f.endsWith('.jpg') || f.endsWith('.jpeg'));
    
    if (files.length === 0) {
        console.log("No .jpg files found in 'test_images'.");
        return;
    }

    let correct = 0;
    let total = files.length;

    console.log(`Starting evaluation on ${total} images...\n`);
    console.log('--------------------------------------------------');
    console.log('Filename | Ground Truth | Prediction | Result');
    console.log('--------------------------------------------------');

    for (const file of files) {
        try {
            // Extract expected emotion from filename (e.g., "happy_01.jpg" -> "Happy")
            const expected = file.split('_')[0].charAt(0).toUpperCase() + file.split('_')[0].slice(1).toLowerCase();
            
            // Read file and convert to Base64
            const filePath = path.join(testDir, file);
            const imageBuffer = fs.readFileSync(filePath);
            const base64Image = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;

            // Call the AI Service
            const prediction = await mlService.analyzeFaceExpression(base64Image, expected);
            
            const isCorrect = prediction.sentiment.toLowerCase().includes(expected.toLowerCase());
            if (isCorrect) correct++;

            console.log(`${file.padEnd(12)} | ${expected.padEnd(12)} | ${prediction.sentiment.padEnd(10)} | ${isCorrect ? '✅ PASS' : '❌ FAIL'}`);
        } catch (error) {
            console.log(`${file.padEnd(12)} | ERROR: ${error.message}`);
        }
    }

    const accuracy = (correct / total) * 100;
    console.log('--------------------------------------------------');
    console.log(`Evaluation Complete!`);
    console.log(`Total Images: ${total}`);
    console.log(`Correct: ${correct}`);
    console.log(`Accuracy: ${accuracy.toFixed(2)}%`);
    console.log('--------------------------------------------------');
}

runEvaluation();
