require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { GoogleGenAI } = require('@google/genai');

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Check configuration
if (!supabaseUrl || !supabaseKey) {
    console.warn('Warning: SUPABASE_URL or SUPABASE_KEY not parsing from .env');
}

const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseKey || 'placeholder');

// Routes
app.get('/', (req, res) => {
    res.send('Broadcast Mastery Backend is running');
});

// GET /api/broadcasts
app.get('/api/broadcasts', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('broadcasts')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error('Error fetching broadcasts:', err.message);
        res.status(500).json({ error: 'Failed to fetch broadcasts', details: err.message });
    }
});

// GET /api/broadcasts/:id
app.get('/api/broadcasts/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('broadcasts')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error('Error fetching broadcast:', err.message);
        res.status(404).json({ error: 'Broadcast not found' });
    }
});

// POST /api/ai/translate
app.post('/api/ai/translate', async (req, res) => {
    const { text, targetLang = 'Chinese' } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    try {
        const prompt = `Translate the following english text to ${targetLang}. Only return the translated text, nothing else.\n\nText: "${text}"`;
        const result = await genAI.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });
        const translation = result.response.text();
        res.json({ translation });
    } catch (err) {
        console.error('Translation error:', err);
        res.status(500).json({ error: 'Translation failed' });
    }
});

// POST /api/ai/define
app.post('/api/ai/define', async (req, res) => {
    const { word, context } = req.body;
    if (!word) return res.status(400).json({ error: 'Word is required' });

    try {
        const prompt = `Provide a concise definition for the word "${word}"${context ? ` in the context of: "${context}"` : ''}. 
    Also provide the Chinese translation for the word.
    Format the response as JSON with keys: "definition" (English), "zh" (Chinese translation), "example" (a short example sentence).`;

        const result = await genAI.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: { responseMimeType: 'application/json' }
        });

        const data = JSON.parse(result.response.text());
        res.json(data);
    } catch (err) {
        console.error('Definition error:', err);
        res.status(500).json({ error: 'Definition failed' });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
