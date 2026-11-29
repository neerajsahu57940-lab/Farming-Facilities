import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Please verify your GEMINI_API_KEY in Settings > Secrets to enable live AI agronomy responses.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI service quota is temporarily busy. Please try again in a few moments.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: 'Requested AI model is currently unavailable.',
    };
  }
  return {
    status: 500,
    message: 'Unable to reach AI agronomy service right now. Please try again.',
  };
}

const INDIA_AI_LANGUAGE_MAP: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script with clear simple farming terms)',
  mr: 'Marathi',
  pa: 'Punjabi (Gurmukhi script)',
  bn: 'Bengali',
  te: 'Telugu',
  ta: 'Tamil',
  gu: 'Gujarati',
  kn: 'Kannada',
  ml: 'Malayalam',
  or: 'Odia',
  as: 'Assamese',
  ur: 'Urdu',
  mai: 'Maithili (Devanagari script)',
  sat: 'Santali (with simple rural guidance)',
  ks: 'Kashmiri',
  ne: 'Nepali (Devanagari script)',
  kok: 'Konkani',
  sd: 'Sindhi',
  doi: 'Dogri (Devanagari script)',
  mni: 'Manipuri (Meitei)',
  brx: 'Bodo (Devanagari script)',
  sa: 'Sanskrit',
};

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasAi = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ status: 'ok', aiConfigured: hasAi });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { message, history, language, location, cropContext } = req.body ?? {};
      if (typeof message !== 'string' || message.trim().length === 0) {
        res.status(400).json({ error: 'Please enter a valid farming question.' });
        return;
      }
      if (message.length > 2000) {
        res.status(400).json({ error: 'Question is too long. Please keep it under 2000 characters.' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable live AI agronomy.',
        });
        return;
      }

      const targetLang = INDIA_AI_LANGUAGE_MAP[String(language)] || 'English';

      const systemInstruction = `You are KrishiConnect AI, a practical senior Indian agronomy and smart farming advisor.
Respond in ${targetLang}.
Farmer location context: ${typeof location === 'string' && location ? location : 'India'}.
Crop focus: ${typeof cropContext === 'string' && cropContext ? cropContext : 'General agriculture'}.
Give clear, structured, actionable guidance covering soil, dosage (per acre), irrigation timing, organic & safe chemical options, and government scheme tips if relevant. Keep responses concise (under 250 words), practical, and never invent live real-time mandi prices or live weather readings—explicitly state when estimates are seasonal benchmarks.`;

      const chatHistory = Array.isArray(history)
        ? history
            .filter(
              (item): item is { role: 'user' | 'model'; text: string } =>
                Boolean(item) &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-8)
            .map((item) => ({
              role: item.role,
              parts: [{ text: item.text }],
            }))
        : [];

      const contents = [
        ...chatHistory,
        {
          role: 'user' as const,
          parts: [{ text: message.trim() }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from AI assistant.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/disease-detect', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, cropName, symptoms, language } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || imageBase64.length < 20) {
        res.status(400).json({ error: 'Please upload a valid crop or leaf image.' });
        return;
      }

      const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const safeMime = typeof mimeType === 'string' && allowedMimes.has(mimeType) ? mimeType : 'image/jpeg';

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (cleanBase64.length > 7_500_000) {
        res.status(400).json({ error: 'Image file is too large. Please upload an image under 5 MB.' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable live AI crop disease scanning.',
        });
        return;
      }

      const targetLang = INDIA_AI_LANGUAGE_MAP[String(language)] || 'English';

      const prompt = `Analyze this agricultural crop/leaf photo for plant diseases, nutrient deficiencies, or pest damage.
Crop hint: ${typeof cropName === 'string' && cropName ? cropName : 'Not specified'}.
Farmer observed symptoms: ${typeof symptoms === 'string' && symptoms ? symptoms : 'None described'}.
Provide all text fields in ${targetLang}. If the image is not a plant or is unclear, state that clearly in diseaseName and recommend retaking a well-lit close-up leaf photo.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: cleanBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diseaseName: { type: Type.STRING },
              affectedCrop: { type: Type.STRING },
              severity: { type: Type.STRING },
              confidenceNote: { type: Type.STRING },
              symptomsObserved: { type: Type.STRING },
              organicTreatment: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              chemicalTreatment: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              preventiveMeasures: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);
      res.json({ analysis: parsed });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const { name, phone, district, topic, message } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 5) {
      res.status(400).json({ error: 'Please enter your inquiry message.' });
      return;
    }
    res.json({
      success: true,
      referenceId: `KC-DEMO-${Math.floor(100000 + Math.random() * 900000)}`,
      receivedAt: new Date().toISOString(),
      summary: {
        name: name.trim(),
        phone: typeof phone === 'string' ? phone.trim() : '',
        district: typeof district === 'string' ? district.trim() : '',
        topic: typeof topic === 'string' ? topic.trim() : 'General Support',
      },
      notice: 'Demo inquiry recorded in session. Connect a CRM or database backend for production persistence.',
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KrishiConnect server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
