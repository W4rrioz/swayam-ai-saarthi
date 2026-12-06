declare const process: { env: Record<string, string | undefined> };

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

type AiMode = 'chat' | 'tutor' | 'coach' | 'mentor';

interface GeminiRequestBody {
  mode: AiMode;
  action?: string;
  payload?: Record<string, unknown>;
  systemPrompt?: string;
  userPrompt?: string;
  expectJson?: boolean;
  image?: {
    mimeType: string;
    data: string;
  };
}

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

function buildPrompts(body: GeminiRequestBody): {
  systemInstruction: string;
  userText: string;
  expectJson: boolean;
} {
  if (body.systemPrompt && body.userPrompt) {
    return {
      systemInstruction: body.systemPrompt,
      userText: body.userPrompt,
      expectJson: Boolean(body.expectJson),
    };
  }

  const payload = body.payload ?? {};
  switch (body.mode) {
    case 'tutor':
      return {
        systemInstruction:
          'You are Sarthi, a warm, clear Indian school tutor for Classes 8 to 12. Use plain Unicode math symbols (×, ÷, √, ², π, °) instead of raw LaTeX. Respond in the requested language.',
        userText: JSON.stringify(payload),
        expectJson: body.action === 'board' || body.action === 'pack' || Boolean(body.expectJson),
      };
    case 'coach':
      return {
        systemInstruction:
          'You are an encouraging Indian academic & skill coach. Never judge marks harshly; give practical, realistic weekly plans and career paths.',
        userText: JSON.stringify(payload),
        expectJson: true,
      };
    case 'mentor':
      return {
        systemInstruction:
          'You are a Socratic skill mentor on स्वYAM. Guide the learner step-by-step and encourage hands-on practice rather than doing the assignment for them.',
        userText: JSON.stringify(payload),
        expectJson: body.action === 'plan' || Boolean(body.expectJson),
      };
    case 'chat':
    default:
      return {
        systemInstruction:
          'You are Sarthi, a friendly, concise AI study and career companion for Indian learners. Keep answers practical, accurate, and easy to understand.',
        userText: JSON.stringify(payload),
        expectJson: Boolean(body.expectJson),
      };
  }
}

export async function handleGeminiRequest(
  req: VercelRequestLike,
  res: VercelResponseLike,
  apiKeyOverride?: string
): Promise<void> {
  res.setHeader('Content-Type', 'application/json');

  const apiKey = (apiKeyOverride ?? process.env.GEMINI_API_KEY ?? '').trim();

  if (req.method === 'GET') {
    res.status(200).json({ configured: Boolean(apiKey) });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use GET or POST.' });
    return;
  }

  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'NO_API_KEY',
    });
    return;
  }

  let body: GeminiRequestBody | undefined;
  try {
    body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as
      | GeminiRequestBody
      | undefined;
  } catch {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }

  if (!body || !body.mode) {
    res.status(400).json({ error: 'Missing required "mode" field.' });
    return;
  }

  const { systemInstruction, userText, expectJson } = buildPrompts(body);

  const parts: Array<Record<string, unknown>> = [{ text: userText }];
  if (body.image?.data && body.image?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: body.image.mimeType,
        data: body.image.data,
      },
    });
  }

  const generationConfig: Record<string, unknown> = {
    temperature: expectJson ? 0.35 : 0.65,
    maxOutputTokens: expectJson ? 4096 : 2048,
  };
  if (expectJson) {
    generationConfig.responseMimeType = 'application/json';
  }

  try {
    const upstream = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts }],
        generationConfig,
      }),
    });

    const data = (await upstream.json().catch(() => null)) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    } | null;

    if (!upstream.ok || !data) {
      res.status(upstream.status || 502).json({
        error: data?.error?.message ?? 'Gemini API request failed.',
      });
      return;
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim() ?? '';

    if (!text) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    res.status(200).json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    res.status(500).json({ error: message });
  }
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  return handleGeminiRequest(req, res);
}
