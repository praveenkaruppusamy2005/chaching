const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { SarvamAIClient } = require('sarvamai');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Sarvam AI client
const client = new SarvamAIClient({
    apiSubscriptionKey: process.env.SARVAM_API_KEY
});

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Enable CORS for React Native
app.use(cors());
app.use(express.json());

// Number word to digit mapping for multiple languages
const numberWords = {
    // English
    'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
    'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
    'eighteen': '18', 'nineteen': '19', 'twenty': '20', 'thirty': '30',
    'forty': '40', 'fifty': '50', 'sixty': '60', 'seventy': '70',
    'eighty': '80', 'ninety': '90', 'hundred': '100', 'thousand': '1000',

    // Hindi (Devanagari)
    'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4',
    'पांच': '5', 'छह': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
    'दस': '10', 'बीस': '20', 'तीस': '30', 'चालीस': '40', 'पचास': '50',

    // Tamil
    'பூஜ்யம்': '0', 'ஒன்று': '1', 'இரண்டு': '2', 'மூன்று': '3', 'நான்கு': '4',
    'ஐந்து': '5', 'ஆறு': '6', 'ஏழு': '7', 'எட்டு': '8', 'ஒன்பது': '9',
    'பத்து': '10', 'இருபது': '20', 'முப்பது': '30', 'நாற்பது': '40', 'ஐம்பது': '50'
};

// Function to convert number words to digits
function convertNumbersToDigits(text) {
    if (!text) return text;

    let result = text;

    // Replace number words with digits
    Object.keys(numberWords).forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        result = result.replace(regex, numberWords[word]);
    });

    return result;
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Speech-to-Text server is running' });
});

// Speech-to-Text with Translation to user's preferred language
app.post('/api/speech-to-text', upload.single('audio'), async (req, res) => {
    try {
        console.log('📥 Received speech-to-text request');

        if (!req.file) {
            return res.status(400).json({ error: 'No audio file provided' });
        }

        const targetLanguage = req.body.language_code || 'en-IN';

        console.log(`🎯 Target language: ${targetLanguage}`);
        console.log(`📁 File: ${req.file.originalname}, Size: ${req.file.size} bytes`);

        // Read the uploaded audio file
        const audioFile = fs.createReadStream(req.file.path);

        // Step 1: Transcribe in original language
        console.log('📤 Step 1: Transcribing audio...');
        const transcriptionResponse = await client.speechToText.transcribe({
            file: audioFile,
            language_code: targetLanguage,
            model: "saarika:v2.5"
        });

        console.log('✅ Transcription:', transcriptionResponse);

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        const originalTranscript = transcriptionResponse.transcript || transcriptionResponse.text || '';
        const detectedLanguage = transcriptionResponse.language_code || targetLanguage;

        console.log(`📝 Original: "${originalTranscript}"`);
        console.log(`🌍 Detected: ${detectedLanguage}`);

        let finalTranscript = originalTranscript;

        // Step 2: Translate if detected language differs from target
        if (originalTranscript && detectedLanguage !== targetLanguage) {
            console.log(`🔄 Translating ${detectedLanguage} → ${targetLanguage}...`);

            try {
                const translationResponse = await client.translate({
                    input: originalTranscript,
                    source_language_code: detectedLanguage,
                    target_language_code: targetLanguage,
                    speaker_gender: 'Male',
                    mode: 'formal',
                    model: 'mayura:v1',
                    enable_preprocessing: false
                });

                const translatedText = translationResponse.translated_text || translationResponse.text;
                if (translatedText) {
                    finalTranscript = translatedText;
                    console.log(`✅ Translated: "${finalTranscript}"`);
                }
            } catch (translateError) {
                console.error('⚠️ Translation failed:', translateError.message);
            }
        }

        // Step 3: Convert number words to digits
        const withNumbers = convertNumbersToDigits(finalTranscript);
        if (withNumbers !== finalTranscript) {
            console.log(`🔢 Converted numbers: "${withNumbers}"`);
            finalTranscript = withNumbers;
        }

        res.json({
            success: true,
            transcript: finalTranscript,
            original: originalTranscript,
            detected_language: detectedLanguage,
            target_language: targetLanguage
        });

    } catch (error) {
        console.error('❌ Error:', error);

        // Clean up file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            error: error.message || 'Failed to process audio'
        });
    }
});

// Chat Endpoint for Personalized AI
app.post('/api/chat', async (req, res) => {
    try {
        console.log('📥 Received chat request');
        const { query, userProfile } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'No query provided' });
        }

        // 1. Construct USER_CONTEXT from profile
        const personal = userProfile?.personal || {};
        const financial = userProfile?.financial || {};

        const contextString = `[USER_CONTEXT]
Name: ${personal.name || 'Not Provided'}
Gender: ${personal.gender || 'Not Provided'}
Age Group: ${calculateAgeGroup(personal.dob)}
Preferred Language: ${personal.language || 'English'}

Occupation: ${financial.occupation || 'Not Provided'}
Monthly Income: ${financial.income || '0'}
Monthly Expenses: ${financial.expense || '0'}
Existing EMI: ${financial.emi && financial.emi > 0 ? 'Yes' : 'No'}

Rules:
- Advice must stay within income limits
- If EMI exists, do not suggest loans or investments
- Prioritize safety, savings, and stability
- Keep responses extremely short (max 40 words)
- Use proper formatting: use bullet points for lists, and keep sentences direct.`;

        console.log('🧠 Context Generated:\n', contextString);

        // Call Botsonic API
        console.log('🤖 Asking Botsonic...');

        // Combine context with query since the API might not support system_prompt in body
        const finalQuery = `You are FinanceGPS, a context-aware financial life coach. Follow all rules in USER_CONTEXT strictly.\n\n${contextString}\n\nUSER QUERY: ${query}`;

        const botsonicResponse = await axios.post(
            'https://api-bot.writesonic.com/v1/botsonic/generate',
            {
                input_text: finalQuery,
                chat_id: userProfile?.id || "session_" + Date.now(),
                chat_history: []
            },
            {
                headers: {
                    'Accept-Encoding': 'gzip, deflate',
                    'Connection': 'keep-alive',
                    'Content-Type': 'application/json',
                    'User-Agent': 'python-requests/2.28.1',
                    'accept': 'application/json',
                    'token': process.env.BOTSONIC_API_KEY
                }
            }
        );

        const data = botsonicResponse.data;
        let reply = "I'm sorry, I couldn't understand that.";

        // Handle various potential Botsonic response structures
        if (data && data[0] && data[0].data && data[0].data.answer) {
            reply = data[0].data.answer;
        } else if (data && data[0] && data[0].text) {
            reply = data[0].text;
        } else if (data && data.answer) {
            reply = data.answer;
        }

        res.json({ success: true, reply });

    } catch (error) {
        console.error('❌ Chat Error:', error.message);
        if (error.response) {
            console.error('🔴 API Error Response:', JSON.stringify(error.response.data, null, 2));
        }
        res.status(500).json({ success: false, error: 'Failed to generate response' });
    }
});

function calculateAgeGroup(dob) {
    if (!dob) return 'Unknown';
    // Simplified logic for hackathon, assuming DD/MM/YYYY
    const year = parseInt(dob.split('/').pop());
    if (isNaN(year)) return 'Unknown';
    const currentYear = new Date().getFullYear();
    const age = currentYear - year;
    if (age < 26) return '18-25';
    if (age < 41) return '26-40';
    return '50+';
}

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Speech-to-Text server running on http://localhost:3000`);
    console.log(`📡 Endpoint: POST http://localhost:3000/api/speech-to-text`);
    console.log(`🔑 Using Sarvam API Key: ${process.env.SARVAM_API_KEY ? '✓ Configured' : '✗ Missing'}`);
});
