import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

// Initialize Gemini API client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// API endpoint for AI Deck Generation
app.post('/api/generate-deck', async (req, res) => {
  try {
    const { topic, count = 10, difficulty = 'Intermediate' } = req.body;
    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in server environment.' });
    }

    const prompt = `Create a high-quality flashcard deck about "${topic}".
Difficulty level: ${difficulty}.
Generate exactly ${count} flashcards. Each flashcard must have:
- a clear, concise question on the front
- an informative, precise answer on the back
- an optional hint or mnemonic
- relevant tags or subtopics`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: 'You are an expert curriculum designer and master educator who creates effective, high-yield spaced repetition flashcards.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Catchy and descriptive title for the deck' },
            description: { type: Type.STRING, description: 'Short summary of what this deck covers' },
            category: { type: Type.STRING, description: 'Broad category like Science, Languages, Programming, History, etc.' },
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: 'Question or prompt' },
                  back: { type: Type.STRING, description: 'Detailed answer or explanation' },
                  hint: { type: Type.STRING, description: 'Optional memory hint or mnemonic' },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Tags for the card' }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('No text generated from Gemini API');
    }

    const deckData = JSON.parse(text);
    res.json(deckData);
  } catch (error: any) {
    console.error('Error generating deck with Gemini:', error);
    res.status(500).json({ error: error.message || 'Failed to generate deck' });
  }
});

async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
