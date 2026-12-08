import type {
  AiMode,
  BlackboardSolution,
  ChapterPack,
  ClassChapter,
  ClassLevel,
  CoachPlan,
  CoachProfile,
  CoachSubjectMark,
  LanguageCode,
  SarthiChatMessage,
  SkillModule,
  SkillPlan,
} from '../types/app';
import { buildStarterSkillPlan } from '../data/skills';
import { getLanguageMeta } from './i18n';
import { loadPreferences } from './storage';

const GEMINI_REST_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

const LATEX_SYMBOLS: Record<string, string> = {
  times: '×',
  cdot: '·',
  div: '÷',
  pm: '±',
  sqrt: '√',
  pi: 'π',
  theta: 'θ',
  alpha: 'α',
  beta: 'β',
  lambda: 'λ',
  mu: 'μ',
  omega: 'ω',
  Omega: 'Ω',
  Delta: 'Δ',
  epsilon: 'ε',
  rho: 'ρ',
  sigma: 'σ',
  phi: 'φ',
  leq: '≤',
  geq: '≥',
  neq: '≠',
  approx: '≈',
  rightarrow: '→',
  to: '→',
  infty: '∞',
  degree: '°',
  circ: '°',
};

/**
 * Converts raw LaTeX expressions into clean Unicode mathematics.
 */
export function plainMaths(input: string): string {
  return input
    .replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1/$2)')
    .replace(/\\(?:text|mathrm|mathbf|boxed)\s*\{([^{}]*)\}/g, '$1')
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)')
    .replace(/\\([A-Za-z]+)/g, (full, name: string) =>
      LATEX_SYMBOLS[name] ?? (name === 'left' || name === 'right' ? '' : full)
    )
    .replace(/\^\{?(-?\d+)\}?/g, (_full, digits: string) =>
      [...digits].map((ch) => SUPERSCRIPTS[ch] ?? ch).join('')
    )
    .replace(/\\[()[\],;! ]|\$\$?/g, '')
    .replace(/\*\*/g, '')
    .trim();
}

export function looksNumerical(question: string): boolean {
  return (
    /\d/.test(question) &&
    (/(find|calculate|compute|determine|solve|evaluate|how much|how many|kitna|kitni|nikalo|ज्ञात|गणना|हल करो|निकालो|=)/i.test(
      question
    ) ||
      /\b(m\/s|km\/h|kg|cm|mm|mol|hz|ohm|rs|₹)\b|Ω|°/i.test(question))
  );
}

function extractJsonObject<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function cleanBoard(raw: unknown): BlackboardSolution | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const steps = Array.isArray(obj.steps)
    ? obj.steps
        .map((s) => {
          const item = (s && typeof s === 'object' ? s : {}) as Record<string, unknown>;
          return {
            board: plainMaths(String(item.board ?? '')),
            say: plainMaths(String(item.say ?? '')),
          };
        })
        .filter((s) => s.board.length > 0)
    : [];
  const answer = plainMaths(String(obj.answer ?? ''));
  if (steps.length === 0 || !answer) return null;
  const given = Array.isArray(obj.given)
    ? obj.given.map((g) => plainMaths(String(g ?? ''))).filter(Boolean)
    : [];
  return {
    given,
    formula: plainMaths(String(obj.formula ?? '')),
    steps,
    answer,
    tip: obj.tip ? plainMaths(String(obj.tip)) : undefined,
  };
}

export function cleanPack(raw: unknown): ChapterPack | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const notes = Array.isArray(obj.notes)
    ? obj.notes
        .map((n) => {
          const item = (n && typeof n === 'object' ? n : {}) as Record<string, unknown>;
          const points = Array.isArray(item.points)
            ? item.points.map((p) => plainMaths(String(p ?? ''))).filter(Boolean)
            : [];
          return {
            heading: plainMaths(String(item.heading ?? '')),
            points,
          };
        })
        .filter((n) => n.heading && n.points.length > 0)
    : [];

  const quiz = Array.isArray(obj.quiz)
    ? obj.quiz
        .map((q) => {
          const item = (q && typeof q === 'object' ? q : {}) as Record<string, unknown>;
          const options = Array.isArray(item.options)
            ? item.options.map((o) => plainMaths(String(o ?? ''))).filter(Boolean)
            : [];
          return {
            question: plainMaths(String(item.question ?? '')),
            options,
            correctIndex: Number(item.correctIndex),
            explanation: plainMaths(String(item.explanation ?? '')),
          };
        })
        .filter(
          (q) =>
            q.question &&
            q.options.length === 4 &&
            new Set(q.options).size === 4 &&
            Number.isInteger(q.correctIndex) &&
            q.correctIndex >= 0 &&
            q.correctIndex < 4
        )
    : [];

  if (notes.length === 0 || quiz.length < 3) return null;
  return { notes, quiz };
}

interface CallGeminiArgs {
  mode: AiMode;
  action?: string;
  systemPrompt: string;
  userPrompt: string;
  expectJson?: boolean;
  image?: { mimeType: string; data: string };
}

async function callGeminiDirect(apiKey: string, args: CallGeminiArgs): Promise<string> {
  const parts: Array<Record<string, unknown>> = [{ text: args.userPrompt }];
  if (args.image) {
    parts.push({
      inlineData: {
        mimeType: args.image.mimeType,
        data: args.image.data,
      },
    });
  }

  const generationConfig: Record<string, unknown> = {
    temperature: args.expectJson ? 0.35 : 0.65,
    maxOutputTokens: args.expectJson ? 4096 : 2048,
  };
  if (args.expectJson) {
    generationConfig.responseMimeType = 'application/json';
  }

  const response = await fetch(`${GEMINI_REST_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: args.systemPrompt }] },
      contents: [{ role: 'user', parts }],
      generationConfig,
    }),
  });

  const data = (await response.json().catch(() => null)) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    error?: { message?: string };
  } | null;

  if (!response.ok || !data) {
    throw new Error(data?.error?.message ?? 'Gemini API request failed.');
  }

  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim() ?? '';
  if (!text) throw new Error('Gemini returned an empty response.');
  return text;
}

/**
 * Resolves AI calls in order:
 * 1. User-entered local Gemini key in Settings (if set)
 * 2. Serverless /api/gemini (uses GEMINI_API_KEY on Vercel)
 * 3. Optional VITE_GEMINI_API_KEY in local dev
 * Returns null if no key is configured so callers smoothly use deterministic fallbacks.
 */
async function callGeminiOrNull(args: CallGeminiArgs): Promise<string | null> {
  const prefs = loadPreferences();
  const userKey = prefs.geminiApiKeyOptional?.trim();

  if (userKey) {
    try {
      return await callGeminiDirect(userKey, args);
    } catch {
      // Fall through to server / fallback
    }
  }

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: args.mode,
        action: args.action,
        systemPrompt: args.systemPrompt,
        userPrompt: args.userPrompt,
        expectJson: args.expectJson,
        image: args.image,
      }),
    });
    if (res.ok) {
      const json = (await res.json().catch(() => null)) as { text?: string } | null;
      if (json?.text) return json.text;
    }
  } catch {
    // /api/gemini unavailable in static/dev without Vercel CLI
  }

  const envKey = (import.meta as unknown as { env?: { VITE_GEMINI_API_KEY?: string } }).env?.VITE_GEMINI_API_KEY?.trim();
  if (envKey) {
    try {
      return await callGeminiDirect(envKey, args);
    } catch {
      return null;
    }
  }

  return null;
}

let cachedServerConfigured: boolean | null = null;
let serverCheckPromise: Promise<boolean> | null = null;

/**
 * Checks GET /api/gemini to detect whether server-side GEMINI_API_KEY is active.
 */
export async function checkServerGeminiConfigured(force = false): Promise<boolean> {
  if (!force && cachedServerConfigured !== null) {
    return cachedServerConfigured;
  }
  if (!force && serverCheckPromise) {
    return serverCheckPromise;
  }

  serverCheckPromise = fetch('/api/gemini', { method: 'GET' })
    .then(async (res) => {
      if (!res.ok) return false;
      const json = (await res.json().catch(() => null)) as { configured?: boolean } | null;
      return Boolean(json?.configured);
    })
    .catch(() => false)
    .then((configured) => {
      cachedServerConfigured = configured;
      serverCheckPromise = null;
      return configured;
    });

  return serverCheckPromise;
}

export function hasConfiguredAiKey(): boolean {
  const prefs = loadPreferences();
  const envKey = (import.meta as unknown as { env?: { VITE_GEMINI_API_KEY?: string } }).env?.VITE_GEMINI_API_KEY?.trim();
  return Boolean(prefs.geminiApiKeyOptional?.trim() || envKey || cachedServerConfigured);
}

// ==================== 1. CHAT MODE (Ask Sarthi) ====================

export interface ChatResponse {
  text: string;
  board?: BlackboardSolution;
  usedFallback: boolean;
}

function buildFallbackChat(question: string, lang: LanguageCode): ChatResponse {
  const q = question.trim().toLowerCase();
  const isHindi = lang === 'hi';

  if (looksNumerical(question)) {
    const nums = question.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    if (q.includes('speed') || q.includes('distance') || q.includes('time') || q.includes('km') || q.includes('m/s')) {
      const d = nums[0] ?? 120;
      const t = nums[1] && nums[1] !== 0 ? nums[1] : 2;
      const v = Number((d / t).toFixed(2));
      return {
        text: isHindi
          ? `यहाँ दूरी और समय के आधार पर चॉकबोर्ड पर हल दिखाया गया है:`
          : `Here is the step-by-step solution on the chalkboard:`,
        board: {
          given: [`Distance = ${d}`, `Time = ${t}`],
          formula: 'Speed = Distance ÷ Time',
          steps: [
            { board: `Speed = ${d} ÷ ${t}`, say: `Divide distance ${d} by time ${t}.` },
            { board: `Speed = ${v} units`, say: `That gives ${v}.` },
          ],
          answer: `${v} units`,
          tip: 'Check units (km/h vs m/s) before writing the final answer in exams.',
        },
        usedFallback: true,
      };
    }

    if (nums.length >= 2) {
      const sum = nums[0] + nums[1];
      return {
        text: isHindi
          ? `संख्यात्मक प्रश्न के लिए चरणबद्ध हल:`
          : `Here is a structured chalkboard breakdown for your question:`,
        board: {
          given: nums.map((n, i) => `Value ${i + 1} = ${n}`),
          formula: 'Identify the formula from the chapter, substitute given values, and keep units consistent.',
          steps: [
            { board: `Given values: ${nums.join(', ')}`, say: `Write down the known numbers first: ${nums.join(' and ')}.` },
            { board: `Example check: ${nums[0]} + ${nums[1]} = ${sum}`, say: `Substitute carefully and verify units.` },
          ],
          answer: `Verify with your chapter formula (add your Gemini API key in Settings for custom live solving)`,
          tip: 'Always write Given, Formula, Substitution, and Answer with units for full board marks.',
        },
        usedFallback: true,
      };
    }
  }

  if (q.includes('photosynthesis') || q.includes('प्रकाश संश्लेषण')) {
    return {
      text: isHindi
        ? `**प्रकाश संश्लेषण (Photosynthesis)** वह प्रक्रिया है जिससे हरे पौधे सूर्य के प्रकाश और क्लोरोफिल की मदद से CO₂ और पानी को ग्लूकोज (भोजन) और ऑक्सीजन में बदलते हैं।\n\nसमीकरण: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂`
        : `**Photosynthesis** is the process by which green plants use sunlight and chlorophyll to convert carbon dioxide (CO₂) and water (H₂O) into glucose and oxygen.\n\n**Equation:** 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂\n\n**Key takeaway:** Light reactions happen in the thylakoids, while the Calvin cycle forms glucose in the stroma.`,
      usedFallback: true,
    };
  }

  if (q.includes('ohm') || q.includes('ओम')) {
    return {
      text: isHindi
        ? `**ओम का नियम (Ohm's Law):** स्थिर तापमान पर किसी चालक में प्रवाहित धारा (I) उसके सिरों के बीच के विभवांतर (V) के समानुपाती होती है।\n\nसूत्र: V = I × R (यहाँ R प्रतिरोध है, मात्रक Ω)।`
        : `**Ohm's Law** states that at constant temperature, the current (I) flowing through a conductor is directly proportional to the potential difference (V) across its ends.\n\n**Formula:** V = I × R\n- V = Voltage (Volts)\n- I = Current (Amperes)\n- R = Resistance (Ohms, Ω)`,
      usedFallback: true,
    };
  }

  return {
    text: isHindi
      ? `अच्छा सवाल है! अभी आप **लोकल ऑफ़लाइन गाइड मोड** में हैं (लाइव AI के लिए Settings में अपना मुफ़्त Gemini API Key जोड़ें या सर्वर पर ` +
        '`GEMINI_API_KEY`' +
        ` सेट करें)।\n\nआपके सवाल **"${question}"** को समझने का सबसे आसान तरीका:\n1. मुख्य शब्द या सूत्र को पहचानें\n2. इसे अपनी कक्षा 8–12 के अध्याय या किसी कौशल से जोड़ें\n3. 2 अभ्यास प्रश्न तुरंत हल करके देखें।`
      : `Great question! Here is a quick study breakdown for **"${question}"**:\n\n1. **Core Concept:** Break the topic into definition, key rule/formula, and one real-world example from daily life in India.\n2. **Quick Practice:** Write the main idea in 2 lines in your own words, then solve one problem.\n3. **Live AI Mode:** Add a free Gemini API key in **Settings** (or configure ` +
        '`GEMINI_API_KEY`' +
        ` on Vercel) to unlock full interactive Gemini 3.5 Flash Lite explanations in ${getLanguageMeta(lang).label}.`,
    usedFallback: true,
  };
}

export async function askSarthiChat(params: {
  question: string;
  language: LanguageCode;
  history?: SarthiChatMessage[];
}): Promise<ChatResponse> {
  const langName = getLanguageMeta(params.language).label;
  const recentHistory = (params.history ?? [])
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Sarthi'}: ${m.text}`)
    .join('\n');

  const wantBoard = looksNumerical(params.question);

  if (wantBoard) {
    const rawBoard = await callGeminiOrNull({
      mode: 'chat',
      action: 'board',
      expectJson: true,
      systemPrompt: `You are Sarthi, an Indian school & skill tutor. Solve numerical/step-by-step questions clearly in ${langName}. Use Unicode symbols (×, ÷, √, ², π, °) and NEVER raw LaTeX. Return ONLY valid JSON with shape: {"given": string[], "formula": string, "steps": [{"board": string, "say": string}], "answer": string, "tip": string}.`,
      userPrompt: `${recentHistory ? `Recent context:\n${recentHistory}\n\n` : ''}Question: ${params.question}`,
    });

    if (rawBoard) {
      const parsed = cleanBoard(extractJsonObject(rawBoard));
      if (parsed) {
        return {
          text:
            params.language === 'hi'
              ? 'चॉकबोर्ड पर चरणबद्ध हल देखें:'
              : 'Here is the step-by-step solution on the chalkboard:',
          board: parsed,
          usedFallback: false,
        };
      }
    }
  }

  const rawText = await callGeminiOrNull({
    mode: 'chat',
    action: 'ask',
    systemPrompt: `You are Sarthi, a warm, encouraging AI study companion on स्वYAM for Indian learners (Classes 8–12 and vocational/tech skills). Reply in ${langName}. Use clear headings or short bullet points, plain Unicode math (never raw LaTeX), and one practical tip.`,
    userPrompt: `${recentHistory ? `Recent chat:\n${recentHistory}\n\n` : ''}Question: ${params.question}`,
  });

  if (rawText) {
    return { text: plainMaths(rawText), usedFallback: false };
  }

  return buildFallbackChat(params.question, params.language);
}

// ==================== 2. TUTOR MODE (Class 8–12 + Blackboard + Chapter Pack) ====================

export async function askClassTutor(params: {
  level: ClassLevel;
  chapter?: ClassChapter;
  question: string;
  language: LanguageCode;
  forceBoard?: boolean;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}): Promise<{ answer?: string; board?: BlackboardSolution; usedFallback: boolean }> {
  const langName = getLanguageMeta(params.language).label;
  const useBoard = params.forceBoard ?? looksNumerical(params.question);
  const contextLabel = params.chapter
    ? `Class ${params.level} ${params.chapter.subject} — Chapter ${params.chapter.number}: ${params.chapter.title}`
    : `Class ${params.level} NCERT curriculum`;

  if (useBoard) {
    const raw = await callGeminiOrNull({
      mode: 'tutor',
      action: 'board',
      expectJson: true,
      systemPrompt: `You are Sarthi, teaching ${contextLabel} in ${langName}. Solve the problem step-by-step for a chalkboard animation. Use plain Unicode symbols (×, ÷, √, ², π, °) — NO LaTeX backslashes. Output ONLY JSON: {"given": string[], "formula": string, "steps": [{"board": string, "say": string}], "answer": string, "tip": string}.`,
      userPrompt: params.question,
    });

    if (raw) {
      const board = cleanBoard(extractJsonObject(raw));
      if (board) return { board, usedFallback: false };
    }

    const fb = buildFallbackChat(params.question, params.language);
    return {
      board: fb.board ?? {
        given: [`Topic: ${contextLabel}`],
        formula: 'Apply the chapter concept step by step',
        steps: [
          {
            board: `1. Identify what is asked in "${params.question.slice(0, 60)}"`,
            say: 'First read the question carefully and list the known values.',
          },
          {
            board: '2. Write the standard NCERT formula and substitute values',
            say: 'Substitute with consistent SI units.',
          },
          {
            board: '3. Simplify carefully and box the final unit',
            say: 'Double-check calculations before boxing your answer.',
          },
        ],
        answer: 'Check your substitution (add Gemini API key in Settings for live solving)',
        tip: 'In board exams, step marks are awarded for Given + Formula even if arithmetic slips.',
      },
      usedFallback: true,
    };
  }

  const historyStr = (params.history ?? [])
    .slice(-4)
    .map((h) => `${h.role}: ${h.text}`)
    .join('\n');

  const raw = await callGeminiOrNull({
    mode: 'tutor',
    action: 'ask',
    systemPrompt: `You are Sarthi, an expert Indian NCERT tutor for ${contextLabel}. Explain simply in ${langName} using everyday Indian examples and plain Unicode math (no LaTeX). Keep it concise and student-friendly.`,
    userPrompt: `${historyStr ? `${historyStr}\n\n` : ''}Student asks: ${params.question}`,
  });

  if (raw) {
    return { answer: plainMaths(raw), usedFallback: false };
  }

  const fb = buildFallbackChat(params.question, params.language);
  return {
    answer: `${fb.text}\n\n*(Context: ${contextLabel})*`,
    usedFallback: true,
  };
}

export async function generateChapterPack(params: {
  chapter: ClassChapter;
  language: LanguageCode;
}): Promise<{ pack: ChapterPack; usedFallback: boolean }> {
  const langName = getLanguageMeta(params.language).label;
  const raw = await callGeminiOrNull({
    mode: 'tutor',
    action: 'pack',
    expectJson: true,
    systemPrompt: `Create an NCERT study pack for Class ${params.chapter.level} ${params.chapter.subject}, Chapter "${params.chapter.title}" in ${langName}. Use plain Unicode math only. Return ONLY valid JSON with shape: {"notes": [{"heading": string, "points": string[]}], "quiz": [{"question": string, "options": [string, string, string, string], "correctIndex": 0|1|2|3, "explanation": string}]}. Provide 3 note sections and 5 distinct MCQ questions.`,
    userPrompt: `Generate concise revision notes and 5 exam-style MCQs for "${params.chapter.title}".`,
  });

  if (raw) {
    const cleaned = cleanPack(extractJsonObject(raw));
    if (cleaned) return { pack: cleaned, usedFallback: false };
  }

  // Deterministic high-quality fallback pack tailored to chapter metadata
  const title = params.chapter.title;
  const subject = params.chapter.subject;
  const level = params.chapter.level;
  return {
    pack: {
      notes: [
        {
          heading: `Core Overview — ${title}`,
          points: [
            `Chapter ${params.chapter.number} of Class ${level} ${subject} focuses on foundational concepts and real-world applications of ${title}.`,
            'Highlight key definitions, laws/theorems, and standard units while revising.',
            'Practice drawing labelled diagrams or writing step-by-step derivations.',
          ],
        },
        {
          heading: 'Exam & Concept Checklist',
          points: [
            `Learn the primary principles and vocabulary used in ${title}.`,
            'Solve NCERT in-text examples before attempting exercise numericals or long answers.',
            'Review common mistakes in your Mistakes Notebook after completing the quiz.',
          ],
        },
      ],
      quiz: [
        {
          question: `What is the best first step when studying "${title}" in Class ${level} ${subject}?`,
          options: [
            'Memorize answers without reading concepts',
            'Understand key definitions, laws, and solved examples first',
            'Skip diagrams and units completely',
            'Study only the last page summary',
          ],
          correctIndex: 1,
          explanation:
            'Understanding core definitions and solved NCERT examples builds conceptual clarity before attempting exercises.',
        },
        {
          question: `In Class ${level} ${subject} exams, which habit prevents losing easy marks in "${title}"?`,
          options: [
            'Writing final numbers without units or steps',
            'Using rough guesses instead of formulas',
            'Writing given data, formula/reason, steps, and final unit clearly',
            'Skipping verification of your answer',
          ],
          correctIndex: 2,
          explanation:
            'Board marking schemes award step marks for Given, Formula/Principle, Substitution, and Final Answer with units.',
        },
        {
          question: `How should you revise "${title}" for long-term retention?`,
          options: [
            'Active recall with short quizzes and reviewing mistakes',
            'Reading passively once before sleep',
            'Ignoring wrong answers',
            'Copying notes word-for-word without understanding',
          ],
          correctIndex: 0,
          explanation:
            'Active recall through MCQs and reviewing mistakes strengthens memory much better than passive reading.',
        },
        {
          question: `When solving a problem from "${title}", what should you check at the very end?`,
          options: [
            'Only handwriting speed',
            'Whether the units, sign, and magnitude make physical/logical sense',
            'Nothing once a number appears',
            'Erase the formula step',
          ],
          correctIndex: 1,
          explanation:
            'Checking units, signs, and reasonableness catches calculation errors immediately.',
        },
      ],
    },
    usedFallback: true,
  };
}

// ==================== 3. COACH MODE (Marksheet OCR + 6-Tab Plan) ====================

export interface MarksheetExtractionResult {
  level?: string;
  stream?: string;
  marks: CoachSubjectMark[];
  usedFallback: boolean;
}

export async function extractMarksheetFromImage(
  file: File
): Promise<MarksheetExtractionResult> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      resolve(result.split(',')[1] ?? '');
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });

  const raw = await callGeminiOrNull({
    mode: 'coach',
    action: 'extract',
    expectJson: true,
    image: { mimeType: file.type || 'image/jpeg', data: base64 },
    systemPrompt:
      'Extract student marks from the uploaded Indian school/college marksheet image. Return ONLY JSON: {"level": string, "stream": string, "marks": [{"subject": string, "scored": number, "max": number}]}.',
    userPrompt: 'Read every subject name, scored marks, and maximum marks from this marksheet.',
  });

  if (raw) {
    const parsed = extractJsonObject<{
      level?: string;
      stream?: string;
      marks?: Array<{ subject?: string; scored?: number; max?: number }>;
    }>(raw);
    if (parsed?.marks && Array.isArray(parsed.marks) && parsed.marks.length > 0) {
      const cleanedMarks = parsed.marks
        .map((m) => ({
          subject: String(m.subject ?? '').trim(),
          scored: Number(m.scored ?? 0),
          max: Number(m.max ?? 100) || 100,
        }))
        .filter((m) => m.subject.length > 0);
      if (cleanedMarks.length > 0) {
        return {
          level: parsed.level,
          stream: parsed.stream,
          marks: cleanedMarks,
          usedFallback: false,
        };
      }
    }
  }

  return {
    level: 'Class 10',
    stream: 'General',
    marks: [
      { subject: 'Mathematics', scored: 74, max: 100 },
      { subject: 'Science', scored: 78, max: 100 },
      { subject: 'English', scored: 82, max: 100 },
      { subject: 'Social Science', scored: 69, max: 100 },
    ],
    usedFallback: true,
  };
}

function buildFallbackCoachPlan(profile: CoachProfile): CoachPlan {
  const validMarks = profile.marks.filter((m) => m.subject.trim() && m.max > 0);
  const subjects = validMarks.map((m) => {
    const percent = Math.round((m.scored / m.max) * 100);
    const band: 'strong' | 'steady' | 'focus' =
      percent >= 75 ? 'strong' : percent >= 55 ? 'steady' : 'focus';
    return {
      subject: m.subject,
      scored: m.scored,
      max: m.max,
      percent,
      band,
      note:
        band === 'strong'
          ? 'Solid foundation — maintain with weekly mixed practice.'
          : band === 'steady'
            ? 'Good base — targeted revision of weak chapters will push this into 75%+.'
            : 'Priority area — start with fundamentals, solved examples, and 20 mins daily.',
    };
  });

  const overallPercent =
    subjects.length > 0
      ? Math.round(subjects.reduce((acc, s) => acc + s.percent, 0) / subjects.length)
      : null;

  const sortedAsc = [...subjects].sort((a, b) => a.percent - b.percent);
  const sortedDesc = [...subjects].sort((a, b) => b.percent - a.percent);

  const strengths = [
    ...sortedDesc.slice(0, 2).map((s) => `${s.subject} (${s.percent}%)`),
    ...profile.interests.slice(0, 2),
  ];

  const focusAreas = sortedAsc.slice(0, 2).map((s) => ({
    subject: s.subject,
    why: `Currently at ${s.percent}% — strengthening core concepts here gives the biggest boost.`,
    firstStep: `Spend 25 minutes today reviewing NCERT basics + 5 solved questions in ${s.subject}.`,
  }));

  const primaryFocus = focusAreas[0]?.subject ?? (profile.goal || 'Core Skill');

  return {
    generatedAt: new Date().toISOString(),
    snapshot: {
      overallPercent,
      summary: `Balanced ${profile.level || 'learning'} plan built around your ${subjects.length || 'selected'} subjects${profile.goal ? ` and goal: ${profile.goal}` : ''}. Everything stays private on your device.`,
    },
    strengths: strengths.length > 0 ? strengths : ['Consistent curiosity', 'Self-paced initiative'],
    focusAreas:
      focusAreas.length > 0
        ? focusAreas
        : [
            {
              subject: profile.goal || 'Foundational Skills',
              why: 'Building daily consistency creates compounding progress.',
              firstStep: 'Pick 1 free course module and complete 2 lessons this week.',
            },
          ],
    nextActions: [
      `Block 35 minutes daily for ${primaryFocus} using the Study Planner.`,
      'Watch 1 curated video chapter/lesson and summarize 3 key takeaways.',
      'Take a 5-minute quiz and review every wrong answer in Mistakes Notebook.',
    ],
    encouragement:
      'Marks show where you are today, never how far you can go. Small 30-minute daily sessions beat last-minute cramming every time.',
    timeManagement: [
      'Use 25-minute focus blocks with 5-minute breaks.',
      'Tackle your toughest subject when your energy is highest.',
      'Keep Sunday evening for a 20-minute Mistakes Notebook review.',
    ],
    subjects,
    weeklySchedule: [
      { day: 'Monday', focus: primaryFocus, task: 'Revise core concept + 5 examples', minutes: 40 },
      { day: 'Tuesday', focus: sortedDesc[0]?.subject ?? 'Skill Practice', task: 'Watch lesson & write short notes', minutes: 35 },
      { day: 'Wednesday', focus: primaryFocus, task: 'Timed 10-question practice set', minutes: 40 },
      { day: 'Thursday', focus: profile.interests[0] ?? 'Applied Skill', task: 'Hands-on mini task with Skill Mentor', minutes: 45 },
      { day: 'Friday', focus: sortedAsc[1]?.subject ?? primaryFocus, task: 'Solve weak-topic problems with Sarthi', minutes: 40 },
      { day: 'Saturday', focus: 'Weekly Quiz', task: 'Full chapter quiz + log mistakes', minutes: 45 },
      { day: 'Sunday', focus: 'Light Review', task: 'Review Mistakes Notebook & plan next week', minutes: 25 },
    ],
    quizzes: [
      {
        question: `Which study strategy improves scores fastest in ${primaryFocus}?`,
        options: [
          'Reading notes silently 5 times',
          'Solving problems first, then checking mistakes',
          'Skipping difficult topics',
          'Cramming the night before',
        ],
        correctIndex: 1,
        explanation: 'Active problem-solving followed by mistake review builds real recall.',
      },
      {
        question: 'How long should a focused single-subject block ideally be?',
        options: ['25–40 minutes with a short break', '5 hours nonstop', '3 minutes', 'Only once a month'],
        correctIndex: 0,
        explanation: '25–40 minute focused blocks sustain attention without burnout.',
      },
      {
        question: 'When you get a quiz question wrong, what is the smartest next action?',
        options: [
          'Close the tab immediately',
          'Save it to Mistakes Notebook and re-solve after 2 days',
          'Ignore the explanation',
          'Memorize the option letter A/B/C/D',
        ],
        correctIndex: 1,
        explanation: 'Spaced review of explanations turns weak spots into strengths.',
      },
    ],
    recommendedCourses: [
      {
        title: 'Python Programming for Beginners',
        reason: 'Builds logical problem-solving useful across Science, Data, and Tech careers.',
        courseSlug: 'course-python-programming',
        isFree: true,
      },
      {
        title: 'Data Analytics (Excel, SQL & Power BI)',
        reason: 'Practical spreadsheet and analytical skills valued in every industry.',
        courseSlug: 'course-data-analytics',
        isFree: true,
      },
      {
        title: 'Prompt Engineering for Generative AI',
        reason: 'Learn how to use AI tools responsibly to study faster and smarter.',
        courseSlug: 'course-prompt-engineering',
        isFree: true,
      },
    ],
    careerPaths: [
      {
        title: profile.goal || 'Software & AI Problem Solver',
        fitReason: 'Combines analytical thinking with high-demand digital skills across India.',
        nextStep: 'Complete 1 free beginner tech course and build a small project.',
        horizon: '3–6 months foundation',
      },
      {
        title: 'Data & Business Analyst',
        fitReason: 'Great fit if you enjoy structured numbers, charts, and practical insights.',
        nextStep: 'Practice spreadsheets, percentages, and SQL basics.',
        horizon: '4–8 months foundation',
      },
      {
        title: 'STEM / Technical Specialist',
        fitReason: 'Strengthening Class 8–12 Science and Maths unlocks engineering, healthcare, and green-energy trades.',
        nextStep: 'Pass 5 chapter quizzes in My Class with 80%+.',
        horizon: 'Academic track',
      },
    ],
  };
}

export async function buildCoachPlan(profile: CoachProfile): Promise<{
  plan: CoachPlan;
  usedFallback: boolean;
}> {
  const langName = getLanguageMeta(profile.language).label;
  const raw = await callGeminiOrNull({
    mode: 'coach',
    action: 'plan',
    expectJson: true,
    systemPrompt: `You are an encouraging Indian academic & career coach on स्वYAM. Respond in ${langName}. Return ONLY valid JSON matching this exact structure:
{
  "generatedAt": ISO string,
  "snapshot": {"overallPercent": number|null, "summary": string},
  "strengths": string[],
  "focusAreas": [{"subject": string, "why": string, "firstStep": string}],
  "nextActions": string[],
  "encouragement": string,
  "timeManagement": string[],
  "subjects": [{"subject": string, "scored": number, "max": number, "percent": number, "band": "strong"|"steady"|"focus", "note": string}],
  "weeklySchedule": [{"day": string, "focus": string, "task": string, "minutes": number}],
  "quizzes": [{"question": string, "options": [string,string,string,string], "correctIndex": 0|1|2|3, "explanation": string}],
  "recommendedCourses": [{"title": string, "reason": string, "courseSlug": string, "isFree": boolean}],
  "careerPaths": [{"title": string, "fitReason": string, "nextStep": string, "horizon": string}]
}`,
    userPrompt: JSON.stringify(profile),
  });

  if (raw) {
    const parsed = extractJsonObject<CoachPlan>(raw);
    if (
      parsed &&
      parsed.snapshot &&
      Array.isArray(parsed.subjects) &&
      Array.isArray(parsed.weeklySchedule) &&
      Array.isArray(parsed.careerPaths)
    ) {
      return {
        plan: {
          ...parsed,
          generatedAt: parsed.generatedAt || new Date().toISOString(),
        },
        usedFallback: false,
      };
    }
  }

  return { plan: buildFallbackCoachPlan(profile), usedFallback: true };
}

// ==================== 4. MENTOR MODE (Self-Paced Skill Plan + Socratic Guide) ====================

function cleanStringList(value: unknown, maxItems?: number): string[] {
  if (!Array.isArray(value)) return [];
  const items = value
    .map((item) => String(item ?? '').trim())
    .filter((item) => item.length > 0);
  return typeof maxItems === 'number' ? items.slice(0, maxItems) : items;
}

function buildStarterMentorFallback(params: {
  slug: string;
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal?: string;
}): SkillPlan {
  const starter = buildStarterSkillPlan(params.slug, params.level, params.goal);
  return {
    ...starter,
    skill: params.skill.trim() || starter.skill,
    schemaVersion: 2,
  };
}

export async function buildSkillMentorPlan(params: {
  slug: string;
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal?: string;
  language: LanguageCode;
}): Promise<{ plan: SkillPlan; usedFallback: boolean }> {
  if (!hasConfiguredAiKey()) {
    const serverReady = await checkServerGeminiConfigured();
    if (!serverReady) {
      return { plan: buildStarterMentorFallback(params), usedFallback: true };
    }
  }

  const langName = getLanguageMeta(params.language).label;
  const raw = await callGeminiOrNull({
    mode: 'mentor',
    action: 'plan',
    expectJson: true,
    systemPrompt: `You are a practical self-paced skill mentor on स्वYAM. Build a rich 5-to-6 module hands-on syllabus & revision guide for "${params.skill}" (${params.level} level) in ${langName}.
Return ONLY valid JSON matching this exact shape:
{
  "overview": "2-3 crisp sentences explaining what the learner will master and why it matters",
  "keyTopics": ["8-12 concise topic tags covering the whole skill"],
  "summarySheet": ["5-7 high-signal cheat-sheet takeaways or mental models for fast revision"],
  "modules": [
    {
      "index": 1,
      "title": "Clear progressive module title",
      "minutes": 35,
      "concept": "2-3 sentence explanation of the core idea",
      "topics": ["4-6 specific subtopics covered in this module"],
      "summaryNotes": ["4-5 concise, actionable revision bullet notes"],
      "exampleSnippet": "Short authentic code snippet, formula, prompt, or practical template",
      "commonMistake": "1 concrete mistake learners make and how to avoid it",
      "practiceTask": "1 concrete hands-on mini-exercise",
      "checkQuestion": "1 self-check question"
    }
  ]
}`,
    userPrompt: `Skill: ${params.skill}\nLevel: ${params.level}\nGoal: ${params.goal || 'Build practical confidence'}`,
  });

  if (raw) {
    const parsed = extractJsonObject<{
      overview?: unknown;
      keyTopics?: unknown;
      summarySheet?: unknown;
      modules?: Array<Record<string, unknown>>;
    }>(raw);

    if (
      parsed &&
      typeof parsed.overview === 'string' &&
      parsed.overview.trim().length > 0 &&
      Array.isArray(parsed.modules) &&
      parsed.modules.length > 0
    ) {
      const modules: SkillModule[] = parsed.modules.map((m, idx) => {
        const topics = cleanStringList(m.topics, 8);
        const summaryNotes = cleanStringList(m.summaryNotes, 6);
        const exampleSnippet =
          typeof m.exampleSnippet === 'string' && m.exampleSnippet.trim().length > 0
            ? m.exampleSnippet.trim()
            : undefined;
        const commonMistake =
          typeof m.commonMistake === 'string' && m.commonMistake.trim().length > 0
            ? m.commonMistake.trim()
            : undefined;

        return {
          index: typeof m.index === 'number' && Number.isFinite(m.index) ? m.index : idx + 1,
          title:
            typeof m.title === 'string' && m.title.trim().length > 0
              ? m.title.trim()
              : `Module ${idx + 1}`,
          minutes:
            typeof m.minutes === 'number' && m.minutes > 0
              ? Math.round(m.minutes)
              : Number(m.minutes) > 0
                ? Math.round(Number(m.minutes))
                : 35,
          concept: typeof m.concept === 'string' ? m.concept.trim() : '',
          topics: topics.length > 0 ? topics : undefined,
          summaryNotes: summaryNotes.length > 0 ? summaryNotes : undefined,
          exampleSnippet,
          commonMistake,
          practiceTask: typeof m.practiceTask === 'string' ? m.practiceTask.trim() : '',
          checkQuestion: typeof m.checkQuestion === 'string' ? m.checkQuestion.trim() : '',
        };
      });

      const parsedKeyTopics = cleanStringList(parsed.keyTopics, 14);
      const derivedKeyTopics = Array.from(
        new Set(modules.flatMap((m) => m.topics ?? []))
      ).slice(0, 12);
      const parsedSummarySheet = cleanStringList(parsed.summarySheet, 8);
      const derivedSummarySheet = modules
        .map((m) => m.summaryNotes?.[0])
        .filter((note): note is string => Boolean(note))
        .slice(0, 6);

      return {
        plan: {
          slug: params.slug,
          skill: params.skill,
          level: params.level,
          goal: params.goal,
          overview: parsed.overview.trim(),
          keyTopics:
            parsedKeyTopics.length > 0
              ? parsedKeyTopics
              : derivedKeyTopics.length > 0
                ? derivedKeyTopics
                : undefined,
          summarySheet:
            parsedSummarySheet.length > 0
              ? parsedSummarySheet
              : derivedSummarySheet.length > 0
                ? derivedSummarySheet
                : undefined,
          schemaVersion: 2,
          isAiCustom: true,
          modules,
          createdAt: new Date().toISOString(),
        },
        usedFallback: false,
      };
    }
  }

  return {
    plan: buildStarterMentorFallback(params),
    usedFallback: true,
  };
}

export async function askSkillMentorGuide(params: {
  skill: string;
  moduleTitle: string;
  moduleConcept?: string;
  moduleTopics?: string[];
  moduleSummaryNotes?: string[];
  question: string;
  language: LanguageCode;
}): Promise<{ answer: string; usedFallback: boolean }> {
  const langName = getLanguageMeta(params.language).label;
  const contextParts: string[] = [];
  if (params.moduleConcept?.trim()) {
    contextParts.push(`Module concept: ${params.moduleConcept.trim()}`);
  }
  if (params.moduleTopics && params.moduleTopics.length > 0) {
    contextParts.push(`Topics covered: ${params.moduleTopics.slice(0, 6).join(', ')}`);
  }
  if (params.moduleSummaryNotes && params.moduleSummaryNotes.length > 0) {
    contextParts.push(`Key revision notes:\n- ${params.moduleSummaryNotes.slice(0, 5).join('\n- ')}`);
  }
  const moduleContext = contextParts.length > 0 ? `\n\nModule context:\n${contextParts.join('\n')}` : '';

  const raw = await callGeminiOrNull({
    mode: 'mentor',
    action: 'guide',
    systemPrompt: `You are a Socratic mentor for "${params.skill}" (current module: "${params.moduleTitle}"). Answer in ${langName}. Give a clear hint grounded in the module concepts, explain the underlying principle, and end with 1 guiding question so the learner finishes the step themselves.${moduleContext}`,
    userPrompt: params.question,
  });

  if (raw) {
    return { answer: plainMaths(raw), usedFallback: false };
  }

  const topicHint =
    params.moduleTopics && params.moduleTopics.length > 0
      ? params.moduleTopics.slice(0, 3).join(', ')
      : params.moduleTitle;
  const noteHint = params.moduleSummaryNotes?.[0];

  return {
    answer:
      params.language === 'hi'
        ? `**${params.moduleTitle}** के लिए मेंटर हिंट:\n\n1. पहले मुख्य बिंदु (${topicHint}) पर ध्यान दें और समस्या को छोटे हिस्से में बाँटें।${noteHint ? `\n2. मुख्य नियम याद रखें: ${noteHint}` : '\n2. एक छोटा उदाहरण हाथ से चलाकर देखें।'}\n\n**आपका अगला कदम:** आप "${params.question}" का पहला चरण किस तरह शुरू करेंगे?`
        : `**Mentor Hint for ${params.moduleTitle}:**\n\n1. Anchor on the core topic (${topicHint}) and break "${params.question}" into the smallest testable step.${noteHint ? `\n2. Keep this key rule in mind: ${noteHint}` : '\n2. Check what output you expect before changing anything.'}\n\n**Your check-in:** Which first line or action would you try to test your idea? (Add a Gemini API key in Settings for live Socratic feedback.)`,
    usedFallback: true,
  };
}
