import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function sanitizeKey(raw: string | undefined): string | null {
  const cleaned = raw?.trim().replace(/^["']|["']$/g, '');
  if (!cleaned || cleaned === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return cleaned;
}

function getConfiguredApiKeys(): string[] {
  const candidates: Array<string | undefined> = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_BACKUP,
    ...(process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(',') : []),
  ];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const raw of candidates) {
    const k = sanitizeKey(raw);
    if (k && !seen.has(k)) {
      seen.add(k);
      valid.push(k);
    }
  }
  return valid;
}

let activeKeyCursor = 0;

function createGeminiClientForKey(apiKey: string, apiVersion?: 'v1beta'): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      ...(apiVersion ? { apiVersion } : {}),
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isRetryableError(err: unknown): boolean {
  const errObj = err as { status?: number; message?: string } | null;
  const status = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const msg = err instanceof Error ? err.message : String(err);
  if (status && [404, 408, 429, 500, 502, 503, 504].includes(status)) {
    return true;
  }
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('INTERNAL') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('fetch failed') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT')
  );
}

function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithAiResilience<T>(
  models: string[],
  task: (ai: GoogleGenAI, model: string) => Promise<T>,
  options?: { apiVersion?: 'v1beta' }
): Promise<T> {
  const keys = getConfiguredApiKeys();
  if (keys.length === 0) {
    throw new Error('NO_GEMINI_KEY_CONFIGURED');
  }

  let lastError: unknown;
  const startIdx = activeKeyCursor % keys.length;

  for (let kOffset = 0; kOffset < keys.length; kOffset++) {
    const keyIndex = (startIdx + kOffset) % keys.length;
    const ai = createGeminiClientForKey(keys[keyIndex], options?.apiVersion);

    for (let mIdx = 0; mIdx < models.length; mIdx++) {
      const model = models[mIdx];
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const result = await task(ai, model);
          activeKeyCursor = keyIndex;
          return result;
        } catch (err) {
          lastError = err;
          if (!isRetryableError(err)) {
            break;
          }
          if (attempt === 0) {
            await sleepMs(300);
          }
        }
      }
    }
  }

  throw lastError;
}

interface TtlEntry<V> {
  value: V;
  expiresAt: number;
}

function createTtlCache<V>(maxEntries: number, ttlMs: number) {
  const map = new Map<string, TtlEntry<V>>();
  return {
    get(key: string): V | null {
      const entry = map.get(key);
      if (!entry) return null;
      if (Date.now() > entry.expiresAt) {
        map.delete(key);
        return null;
      }
      return entry.value;
    },
    set(key: string, value: V) {
      if (map.size >= maxEntries) {
        const firstKey = map.keys().next().value;
        if (firstKey !== undefined) map.delete(firstKey);
      }
      map.set(key, { value, expiresAt: Date.now() + ttlMs });
    },
  };
}

const chatCache = createTtlCache<string>(80, 10 * 60 * 1000);
const ttsCache = createTtlCache<{ audioBase64: string; mimeType: string }>(30, 10 * 60 * 1000);

function mapGeminiError(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; code?: number | string; message?: string } | null;
  const numericStatus = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const raw = err instanceof Error ? err.message : String(err);
  const safeSummary = raw.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED]').slice(0, 300);
  console.error('[KrishiConnect AI Error]', { status: numericStatus, message: safeSummary });

  if (
    numericStatus === 403 ||
    numericStatus === 401 ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID') ||
    raw.includes('403')
  ) {
    return {
      status: 403,
      message: 'Please verify your GEMINI_API_KEY in Settings > Secrets to enable live AI agronomy responses.',
    };
  }
  if (numericStatus === 429 || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI service quota is temporarily busy. Please try again in a few moments.',
    };
  }
  if (numericStatus === 404 || raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: 'Requested AI model is currently unavailable.',
    };
  }
  if (numericStatus === 400 || raw.includes('INVALID_ARGUMENT') || raw.includes('400')) {
    return {
      status: 400,
      message: 'Invalid request parameters sent to the AI agronomy service.',
    };
  }
  return {
    status: 500,
    message: 'Unable to reach AI agronomy service right now. Please try again.',
  };
}

function parseModelJsonResponse(rawText: string | undefined): Record<string, unknown> {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    throw new Error('EMPTY_MODEL_JSON');
  }
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed: unknown = JSON.parse(withoutFences);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('INVALID_MODEL_JSON_SHAPE');
  }
  return parsed as Record<string, unknown>;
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

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasAi = getConfiguredApiKeys().length > 0;
    res.json({ status: 'ok', aiConfigured: hasAi });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { message, history, language, location, cropContext, detailed } = req.body ?? {};
      if (typeof message !== 'string' || message.trim().length === 0) {
        res.status(400).json({ error: 'Please enter a valid farming question.' });
        return;
      }
      const cleanMessage = message.trim();
      if (cleanMessage.length > 2000) {
        res.status(400).json({ error: 'Question is too long. Please keep it under 2000 characters.' });
        return;
      }

      if (getConfiguredApiKeys().length === 0) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable live AI agronomy.',
        });
        return;
      }

      const targetLang = INDIA_AI_LANGUAGE_MAP[String(language)] || 'English';
      const isDetailed = detailed === true;

      const systemInstruction = isDetailed
        ? `You are KrishiConnect Voice Agronomy Advisor, a patient senior Indian agricultural scientist, plant doctor, and farm machinery specialist.
Respond in ${targetLang}. If the user asks in Hinglish or mixes Hindi/regional words, reply naturally in clear ${targetLang} (or simple Hindustani/Devanagari when Hindi is selected) so every farmer can understand easily.
Farmer location context: ${typeof location === 'string' && location ? location : 'India'}.
Crop / equipment focus: ${typeof cropContext === 'string' && cropContext ? cropContext : 'General agriculture'}.

Provide a thorough, detailed explanation (around 350 to 500 words) organized with clear plain-text headings:
1. Samasya / Concept Overview: Clear explanation of why this happens or how the product/machine works.
2. Exact Dosage & Mixing / Calibration: Exact quantity per acre, per litre of water, and per 16-litre knapsack sprayer tank (or tractor/harvester/drip setup settings).
3. Step-by-Step Field Application: When to apply (morning/evening, crop growth stage, weather check) and step-by-step execution.
4. Organic Alternative & Safety Precautions: Safe organic option, protective gear, waiting period before harvest, and pollinator safety.
5. Savings & Govt Scheme Tip: Practical cost-saving tip and relevant Indian scheme (like PMKSY, SMAM, Soil Health Card, or PMFBY) if applicable.

Do NOT use heavy markdown symbols like ** or ### that sound awkward when spoken aloud; use clean numbered sections and plain dashes. Never invent live real-time mandi prices or live weather readings—explicitly state when estimates are seasonal benchmarks.`
        : `You are KrishiConnect AI, a practical senior Indian agronomy and smart farming advisor.
Respond in ${targetLang}.
Farmer location context: ${typeof location === 'string' && location ? location : 'India'}.
Crop focus: ${typeof cropContext === 'string' && cropContext ? cropContext : 'General agriculture'}.
Give clear, structured, actionable guidance covering soil, dosage (per acre), irrigation timing, organic & safe chemical options, and government scheme tips if relevant. Keep responses concise (under 250 words), practical, and never invent live real-time mandi prices or live weather readings—explicitly state when estimates are seasonal benchmarks.`;

      const rawHistory = Array.isArray(history)
        ? history
            .filter(
              (item): item is { role: 'user' | 'model'; text: string } =>
                Boolean(item) &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-8)
        : [];

      // Drop any leading model greeting so Gemini contents start cleanly on a user turn,
      // and avoid duplicating the current user message if the client included it in history.
      const firstUserIdx = rawHistory.findIndex((item) => item.role === 'user');
      const trimmedHistory = firstUserIdx >= 0 ? rawHistory.slice(firstUserIdx) : [];
      if (
        trimmedHistory.length > 0 &&
        trimmedHistory[trimmedHistory.length - 1].role === 'user' &&
        trimmedHistory[trimmedHistory.length - 1].text.trim() === cleanMessage
      ) {
        trimmedHistory.pop();
      }

      const contents = [
        ...trimmedHistory.map((item) => ({
          role: item.role,
          parts: [{ text: item.text.trim() }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: cleanMessage }],
        },
      ];

      const cacheKey =
        trimmedHistory.length === 0
          ? `${language}|${location}|${cropContext}|${isDetailed}|${cleanMessage}`
          : null;
      if (cacheKey) {
        const cachedReply = chatCache.get(cacheKey);
        if (cachedReply) {
          res.json({ reply: cachedReply });
          return;
        }
      }

      const response = await runWithAiResilience(
        ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
        (ai, model) =>
          ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
            },
          })
      );

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from AI assistant.' });
        return;
      }

      if (cacheKey) {
        chatCache.set(cacheKey, reply);
      }

      res.json({ reply });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
    try {
      const { audioBase64, mimeType, language } = req.body ?? {};
      if (typeof audioBase64 !== 'string' || audioBase64.length < 20) {
        res.status(400).json({ error: 'Please record a valid voice question first.' });
        return;
      }

      const baseMime =
        typeof mimeType === 'string' ? mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
      const allowedAudioMimes = new Set([
        'audio/webm',
        'audio/ogg',
        'audio/mp4',
        'audio/mpeg',
        'audio/wav',
        'audio/flac',
        'audio/aac',
      ]);
      if (!allowedAudioMimes.has(baseMime)) {
        res.status(400).json({ error: 'Unsupported audio recording format.' });
        return;
      }

      const cleanBase64 = audioBase64.replace(/^data:audio\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
      if (cleanBase64.length < 20) {
        res.status(400).json({ error: 'Recorded audio was too short. Please speak again.' });
        return;
      }
      if (cleanBase64.length > 7_500_000) {
        res.status(400).json({ error: 'Voice recording is too long. Please keep recordings under 45 seconds.' });
        return;
      }

      if (getConfiguredApiKeys().length === 0) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable voice transcription.',
        });
        return;
      }

      const targetLang = INDIA_AI_LANGUAGE_MAP[String(language)] || 'English or Hindi';
      const response = await runWithAiResilience(
        ['gemini-3.5-transcribe', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
        (ai, model) =>
          ai.models.generateContent({
            model,
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: baseMime,
                    data: cleanBase64,
                  },
                },
                {
                  text: `Transcribe the spoken agricultural question accurately as spoken (hint language: ${targetLang}). Return ONLY the plain transcript text without quotation marks or extra labels. If there is only silence or background noise with no speech, return an empty string.`,
                },
              ],
            },
          }),
        { apiVersion: 'v1beta' }
      );

      const transcript = response.text?.trim() ?? '';
      if (!transcript) {
        res.status(422).json({ error: 'Could not hear any clear speech. Please speak closer to the microphone.' });
        return;
      }

      res.json({ transcript });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    try {
      const { text, language } = req.body ?? {};
      if (typeof text !== 'string' || text.trim().length === 0) {
        res.status(400).json({ error: 'Text is required for audio speech synthesis.' });
        return;
      }

      if (getConfiguredApiKeys().length === 0) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured for voice audio playback.',
        });
        return;
      }

      const cleaned = text
        .replace(/[*_`#>-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      let spokenText = cleaned;
      if (spokenText.length > 1300) {
        const sliced = spokenText.slice(0, 1300);
        const lastStop = Math.max(sliced.lastIndexOf('.'), sliced.lastIndexOf('।'), sliced.lastIndexOf('!'));
        spokenText = lastStop > 500 ? sliced.slice(0, lastStop + 1) : sliced;
      }

      const targetLang = INDIA_AI_LANGUAGE_MAP[String(language)] || 'English';
      const ttsKey = `${targetLang}|${spokenText}`;
      const cachedTts = ttsCache.get(ttsKey);
      if (cachedTts) {
        res.json(cachedTts);
        return;
      }

      const promptText = `(${targetLang}) ${spokenText}`;
      const response = await runWithAiResilience(
        ['gemini-3.8-flash-lite-tts'],
        (ttsAi, model) =>
          ttsAi.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [{ text: promptText }],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          }),
        { apiVersion: 'v1beta' }
      );

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      if (!audioPart?.inlineData?.data) {
        res.status(502).json({ error: 'Voice synthesizer did not return audio data.' });
        return;
      }

      const payload = {
        audioBase64: audioPart.inlineData.data,
        mimeType: audioPart.inlineData.mimeType || 'audio/wav',
      };
      ttsCache.set(ttsKey, payload);
      res.json(payload);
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

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').trim();
      if (cleanBase64.length < 20) {
        res.status(400).json({ error: 'Uploaded image data is invalid or incomplete.' });
        return;
      }
      if (cleanBase64.length > 7_500_000) {
        res.status(400).json({ error: 'Image file is too large. Please upload an image under 5 MB.' });
        return;
      }

      if (getConfiguredApiKeys().length === 0) {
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

      const response = await runWithAiResilience(
        ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
        (ai, model) =>
          ai.models.generateContent({
            model,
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
          })
      );

      let parsed: Record<string, unknown>;
      try {
        parsed = parseModelJsonResponse(response.text);
      } catch {
        res.status(502).json({ error: 'AI leaf scanner returned an unreadable diagnosis format. Please try again.' });
        return;
      }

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
