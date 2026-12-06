import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

interface GeneratedCard {
  topic: string;
  question: string;
  answer: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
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

async function generateFlashcardsWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  maxAttempts = 2
): Promise<GeneratedCard[]> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: {
                  type: Type.STRING,
                  description: 'Short topic label (2 to 4 words, e.g. CSS Grid, Semantic HTML).',
                },
                question: {
                  type: Type.STRING,
                  description: 'A clear, exam-focused COMP 316 Web Design Core question.',
                },
                answer: {
                  type: Type.STRING,
                  description:
                    'A concise, accurate revision answer in 2 to 3 sentences. Wrap CSS properties or HTML tags in backticks.',
                },
              },
              required: ['topic', 'question', 'answer'],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawText);

      if (!Array.isArray(parsed)) {
        throw new Error('Model returned an unexpected response format.');
      }

      const validCards: GeneratedCard[] = parsed
        .filter(
          (item): item is GeneratedCard =>
            item &&
            typeof item.topic === 'string' &&
            typeof item.question === 'string' &&
            typeof item.answer === 'string' &&
            item.question.trim().length > 0 &&
            item.answer.trim().length > 0
        )
        .map((item) => ({
          topic: item.topic.trim().slice(0, 48) || 'Web Design',
          question: item.question.trim(),
          answer: item.answer.trim(),
        }));

      if (validCards.length === 0) {
        throw new Error('No valid flashcards were returned. Please try again.');
      }

      return validCards;
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 403 || status === 404 || attempt === maxAttempts) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * attempt));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Server-side Gemini endpoint for generating new COMP 316 flashcards
  app.post('/api/generate-cards', async (req, res) => {
    try {
      const body = req.body ?? {};
      const rawTopic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 100) : '';
      const rawDifficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : 'Core Exam';
      const requestedCount = Number.parseInt(String(body.count ?? 5), 10);
      const count = Number.isFinite(requestedCount)
        ? Math.max(1, Math.min(requestedCount, 8))
        : 5;

      const existingQuestions: string[] = Array.isArray(body.existingQuestions)
        ? body.existingQuestions
            .filter((q: unknown): q is string => typeof q === 'string' && q.trim().length > 0)
            .slice(0, 40)
            .map((q: string) => q.trim().slice(0, 140))
        : [];

      const difficultyMap: Record<string, string> = {
        'Core Exam':
          'Focus on core undergraduate exam definitions, conceptual distinctions, and best practices.',
        'Practical Code':
          'Focus on practical HTML/CSS syntax, real layout scenarios, and common debugging pitfalls.',
        'Deep Dive':
          'Focus on nuanced edge cases, WCAG accessibility standards, responsive design trade-offs, and performance.',
      };
      const difficultyGuidance = difficultyMap[rawDifficulty] ?? difficultyMap['Core Exam'];

      const topicGuidance =
        rawTopic && rawTopic.toLowerCase() !== 'all comp 316 core topics'
          ? `Focus specifically on the topic: "${rawTopic}" within COMP 316 - Web Design Core.`
          : 'Cover a diverse mix of COMP 316 - Web Design Core topics (semantic HTML, CSS box model, selectors & specificity, Flexbox, CSS Grid, responsive media queries, viewport meta tag, WCAG accessibility, typography, colour contrast, layout principles, file structure, image formats, forms, and web performance).';

      const avoidClause =
        existingQuestions.length > 0
          ? `\nDo NOT repeat or closely paraphrase any of these existing questions:\n- ${existingQuestions.join('\n- ')}`
          : '';

      const systemInstruction =
        'You are a university web design instructor writing crisp, high-yield study flashcards for COMP 316 (Web Design Core). Keep each question clear and self-contained (1 sentence), and each answer concise, accurate, and memorable (2 to 3 sentences). Use backticks around CSS properties or selectors and angle brackets for HTML tags.';

      const prompt = `Generate exactly ${count} new revision flashcards for COMP 316 - Web Design Core.\n${topicGuidance}\n${difficultyGuidance}${avoidClause}`;

      const ai = getGeminiClient();
      const generatedCards = await generateFlashcardsWithRetry(ai, prompt, systemInstruction);

      res.json({ cards: generatedCards.slice(0, count) });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const rawMessage = errObj?.message || 'Failed to generate flashcards.';

      if (status === 403 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('GEMINI_API_KEY')) {
        res.status(403).json({
          error:
            'Gemini API key is missing or invalid. Please check your key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Gemini API rate limit reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(500).json({ error: rawMessage });
    }
  });

  // Mount Vite middleware in development or serve built static files in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`COMP 316 Flashcards server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
