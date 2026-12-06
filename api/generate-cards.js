/**
 * Vercel Serverless Function: POST /api/generate-cards
 * Calls the Gemini API using process.env.GEMINI_API_KEY and returns
 * simple, easy-to-understand COMP 316 Web Design Core flashcards.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not set in environment variables.',
    });
  }

  const body = req.body || {};
  const rawTopic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 100) : '';
  const topic = rawTopic || 'All COMP 316 Core Topics';
  const requestedCount = Number.parseInt(String(body.count ?? 5), 10);
  const count = Number.isFinite(requestedCount)
    ? Math.max(1, Math.min(requestedCount, 10))
    : 5;
  const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : 'Core Exam';

  const existingQuestions = Array.isArray(body.existingQuestions)
    ? body.existingQuestions
        .filter((q) => typeof q === 'string' && q.trim().length > 0)
        .slice(0, 40)
        .map((q) => q.trim().slice(0, 140))
    : [];

  const topicInstruction =
    topic.toLowerCase() === 'all comp 316 core topics'
      ? 'a mix of COMP 316 Web Design Core topics (HTML, CSS box model, selectors, Flexbox, Grid, responsive design, accessibility, typography, colours, and images)'
      : `"${topic}" for a COMP 316 Web Design Core course`;

  const avoidText =
    existingQuestions.length > 0
      ? `\nDo not repeat these existing questions:\n- ${existingQuestions.join('\n- ')}`
      : '';

  const prompt = [
    `Create ${count} flashcards about ${topicInstruction} (${difficulty} level).`,
    'Write in very simple, clear, everyday English so a student can understand and remember them easily.',
    'Keep each question short (1 simple sentence) and each answer short and easy to read (1 to 2 short sentences, no heavy jargon).',
    'Return ONLY a JSON array of objects with keys "topic", "question", and "answer".',
    avoidText,
  ].join('\n');

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const apiMessage = data?.error?.message || 'Gemini API request failed.';
      return res.status(response.status).json({ error: apiMessage });
    }

    const rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '');
    const parsed = JSON.parse(rawText);

    if (!Array.isArray(parsed)) {
      return res.status(500).json({ error: 'Unexpected response format from Gemini.' });
    }

    const cards = parsed
      .filter(
        (item) =>
          item &&
          typeof item.question === 'string' &&
          typeof item.answer === 'string' &&
          item.question.trim() !== '' &&
          item.answer.trim() !== ''
      )
      .slice(0, count)
      .map((item) => ({
        topic:
          typeof item.topic === 'string' && item.topic.trim()
            ? item.topic.trim().slice(0, 48)
            : topic === 'All COMP 316 Core Topics'
              ? 'Web Design'
              : topic.slice(0, 48),
        question: item.question.trim(),
        answer: item.answer.trim(),
      }));

    if (cards.length === 0) {
      return res.status(500).json({ error: 'No valid flashcards were generated. Try again.' });
    }

    return res.status(200).json({ cards });
  } catch (_err) {
    return res.status(500).json({ error: 'Generation failed. Please try again.' });
  }
}
