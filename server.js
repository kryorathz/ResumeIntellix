
/**
 * REFERENCE BACKEND IMPLEMENTATION (Node.js / Express)
 * 
 * In a production environment, this file serves as the API Layer to:
 * 1. Securely hold Google Cloud API Keys (never exposed to client).
 * 2. Handle file uploads (Multer).
 * 3. Proxy requests to Gemini and Cloud Vision.
 * 
 * DEPLOYMENT:
 * - Deploy to Google Cloud Run or Heroku.
 * - Set environment variable: GOOGLE_API_KEY
 */

const express = require('express');
const multer = require('multer');
const { GoogleGenAI } = require('@google/genai');
const cors = require('cors');
require('dotenv').config();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

// Endpoint: Parse Resume
app.post('/api/parse-resume', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const base64Data = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    // Call Gemini (Server-side)
    const model = 'gemini-2.5-flash';
    const prompt = `Extract resume data into JSON schema...`; // (Full prompt from geminiService.ts)

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        role: 'user',
        parts: [
            { inlineData: { data: base64Data, mimeType: mimeType } }, 
            { text: prompt }
        ]
      },
      config: { responseMimeType: 'application/json' }
    });

    const parsedData = JSON.parse(response.text);
    res.json({ success: true, data: parsedData });

  } catch (error) {
    console.error('Extraction Error:', error);
    res.status(500).json({ error: 'Failed to process resume', details: error.message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});