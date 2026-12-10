import type {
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
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_HISTORY_ITEM_LENGTH,
  MAX_HISTORY_ITEMS,
  MAX_IMAGE_BASE64_LENGTH,
  MAX_QUESTION_LENGTH,
  PromptValidationError,
  type AiAction,
  type AllowedImageMimeType,
  buildPrompt,
} from '../../shared/prompts';
import {
  HELPLINES,
  type HelplineInfo,
  buildSupportMessage,
  detectCrisis,
  detectPayloadCrisis,
} from '../../shared/safety';
import { getAccessTokenForApi } from './auth';
import { hasValidAiConsent } from './consent';
import { loadCachedChapterPack } from './storage';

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

export function extractJsonObject<T>(raw: string): T | null {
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

export type AiErrorCode =
  | 'NO_KEY'
  | 'AI_DISABLED'
  | 'CONSENT_REQUIRED'
  | 'RATE_LIMITED'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'UPSTREAM'
  | 'BLOCKED'
  | 'BAD_RESPONSE';

export class AiError extends Error {
  readonly code: AiErrorCode;
  readonly status?: number;
  readonly retryAfterSeconds?: number;

  constructor(
    code: AiErrorCode,
    message: string,
    options?: { status?: number; retryAfterSeconds?: number }
  ) {
    super(message);
    this.name = 'AiError';
    this.code = code;
    this.status = options?.status;
    this.retryAfterSeconds = options?.retryAfterSeconds;
  }
}

export function isAiError(err: unknown): err is AiError {
  return err instanceof AiError;
}

export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}

export function getFriendlyAiErrorMessage(
  errorOrCode: AiError | AiErrorCode,
  retryAfterOverride?: number
): string {
  const code = typeof errorOrCode === 'string' ? errorOrCode : errorOrCode.code;
  const retryAfter =
    retryAfterOverride ??
    (typeof errorOrCode === 'string' ? undefined : errorOrCode.retryAfterSeconds);

  switch (code) {
    case 'NO_KEY':
    case 'AI_DISABLED':
      return 'Live AI is switched off right now.';
    case 'CONSENT_REQUIRED':
      return 'Please review and turn on Live AI permissions before sending a question, or continue in offline mode.';
    case 'RATE_LIMITED':
      return retryAfter
        ? `Too many AI requests in a short time. Please wait about ${retryAfter} seconds and try again.`
        : 'Too many AI requests in a short time. Please wait a moment and try again.';
    case 'NETWORK':
      return 'Could not reach the AI service. Please check your internet connection and try again.';
    case 'TIMEOUT':
      return 'The AI request timed out after 30 seconds. Please try again.';
    case 'UPSTREAM':
      return 'The AI service is temporarily unavailable right now. Please try again shortly.';
    case 'BLOCKED':
      return "Sarthi couldn't reply to that right now — try wording your study question another way. If you're going through a tough time, free support helplines are always here for you.";
    case 'BAD_RESPONSE':
      return typeof errorOrCode !== 'string' && errorOrCode.status === 400
        ? errorOrCode.message
        : 'Received an unexpected response from the AI service. Please try again.';
  }
}

const AI_TIMEOUT_MS = 30_000;
const AI_RETRY_BACKOFF_MS = 500;

function parseRetryAfterSeconds(headerVal: string | null): number | undefined {
  if (!headerVal) return undefined;
  const num = Number(headerVal);
  return Number.isFinite(num) && num > 0 ? Math.ceil(num) : undefined;
}

function mapServerErrorCode(rawCode: unknown, status: number): AiErrorCode {
  switch (rawCode) {
    case 'NO_KEY':
      return 'NO_KEY';
    case 'AI_DISABLED':
      return 'AI_DISABLED';
    case 'RATE_LIMITED':
      return 'RATE_LIMITED';
    case 'TIMEOUT':
      return 'TIMEOUT';
    case 'BLOCKED':
      return 'BLOCKED';
    case 'BAD_RESPONSE':
    case 'INVALID_INPUT':
    case 'PAYLOAD_TOO_LARGE':
      return 'BAD_RESPONSE';
    case 'UPSTREAM':
      return 'UPSTREAM';
    default:
      if (status === 429) return 'RATE_LIMITED';
      if (status === 408 || status === 504) return 'TIMEOUT';
      if (status === 401 || status === 403) return 'NO_KEY';
      if (status >= 400 && status < 500) return 'BAD_RESPONSE';
      return 'UPSTREAM';
  }
}

function sleepWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Request cancelled.', 'AbortError'));
  }
  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request cancelled.', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

interface GeminiEndpointResult {
  text: string;
  support?: boolean;
  supportHint?: boolean;
  helplines?: readonly HelplineInfo[];
}

function resolvePayloadLanguage(payload: unknown): LanguageCode {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const lang = (payload as { language?: unknown }).language;
    if (lang === 'hi') return 'hi';
  }
  return 'en';
}

async function executeGeminiOnce(
  action: AiAction,
  payload: unknown,
  attemptSignal: AbortSignal,
  wasTimedOut: () => boolean
): Promise<GeminiEndpointResult> {
  try {
    buildPrompt(action, payload);
  } catch (err) {
    const message =
      err instanceof PromptValidationError ? err.message : 'Invalid AI request payload.';
    throw new AiError('BAD_RESPONSE', message, { status: 400 });
  }

  if (!hasValidAiConsent()) {
    throw new AiError('CONSENT_REQUIRED', getFriendlyAiErrorMessage('CONSENT_REQUIRED'), {
      status: 403,
    });
  }

  const accessToken = await getAccessTokenForApi();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let res: Response;
  try {
    res = await fetch('/api/gemini', {
      method: 'POST',
      headers,
      body: JSON.stringify({ action, payload }),
      signal: attemptSignal,
    });
  } catch (err) {
    if (wasTimedOut()) {
      throw new AiError('TIMEOUT', getFriendlyAiErrorMessage('TIMEOUT'));
    }
    if (isAbortError(err)) {
      throw err;
    }
    throw new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'));
  }

  const json = (await res.json().catch(() => null)) as {
    text?: string;
    support?: boolean;
    supportHint?: boolean;
    helplines?: unknown;
    error?: string;
    code?: string;
  } | null;

  if (!res.ok) {
    const code = mapServerErrorCode(json?.code, res.status);
    const retryAfter = parseRetryAfterSeconds(res.headers.get('retry-after'));
    const safeMessage =
      json?.error && typeof json.error === 'string'
        ? json.error
        : getFriendlyAiErrorMessage(code);
    throw new AiError(code, safeMessage, {
      status: res.status,
      retryAfterSeconds: retryAfter,
    });
  }

  if (json?.support === true && typeof json.text === 'string' && json.text.trim()) {
    return {
      text: json.text,
      support: true,
      helplines: Array.isArray(json.helplines)
        ? (json.helplines as readonly HelplineInfo[])
        : HELPLINES,
    };
  }

  if (!json || typeof json.text !== 'string' || !json.text.trim()) {
    throw new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'), {
      status: res.status,
    });
  }

  return {
    text: json.text,
    ...(json.supportHint === true ? { supportHint: true } : {}),
  };
}

async function requestGeminiDetailed(
  action: AiAction,
  payload: unknown,
  options?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<GeminiEndpointResult> {
  const timeoutMs = options?.timeoutMs ?? AI_TIMEOUT_MS;
  const userSignal = options?.signal;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (userSignal?.aborted) {
      throw new DOMException('Request cancelled.', 'AbortError');
    }

    const attemptController = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      attemptController.abort();
    }, timeoutMs);

    const onUserAbort = () => {
      attemptController.abort();
    };
    userSignal?.addEventListener('abort', onUserAbort, { once: true });

    try {
      return await executeGeminiOnce(action, payload, attemptController.signal, () => timedOut);
    } catch (err) {
      if (isAbortError(err) && !timedOut) {
        throw err;
      }
      if (userSignal?.aborted) {
        throw new DOMException('Request cancelled.', 'AbortError');
      }

      const aiErr = isAiError(err)
        ? err
        : new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK'));

      const isTransient5xx =
        aiErr.status !== undefined &&
        aiErr.status >= 500 &&
        aiErr.code !== 'NO_KEY' &&
        aiErr.code !== 'AI_DISABLED' &&
        aiErr.code !== 'CONSENT_REQUIRED';
      const shouldRetry =
        attempt === 0 &&
        (aiErr.code === 'NETWORK' || aiErr.code === 'TIMEOUT' || isTransient5xx);

      if (!shouldRetry) {
        throw aiErr;
      }
    } finally {
      clearTimeout(timeoutId);
      userSignal?.removeEventListener('abort', onUserAbort);
    }

    await sleepWithSignal(AI_RETRY_BACKOFF_MS, userSignal);
  }

  throw new AiError('UPSTREAM', getFriendlyAiErrorMessage('UPSTREAM'));
}

/**
 * Calls server `/api/gemini` with a 30s AbortController timeout and at most ONE retry
 * for NETWORK, TIMEOUT, or transient 5xx responses (never retries 4xx, 429, NO_KEY, or AI_DISABLED).
 */
export async function callGemini(
  action: AiAction,
  payload: unknown,
  options?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<string> {
  const res = await requestGeminiDetailed(action, payload, options);
  return res.text;
}

async function tryCallGemini(
  action: AiAction,
  payload: unknown,
  signal?: AbortSignal
): Promise<{
  text: string | null;
  support?: boolean;
  supportHint?: boolean;
  helplines?: readonly HelplineInfo[];
  error?: AiError;
  cancelled?: boolean;
}> {
  const localCrisis = detectPayloadCrisis(action, payload);
  if (localCrisis === 'high') {
    return {
      text: buildSupportMessage(resolvePayloadLanguage(payload)),
      support: true,
      helplines: HELPLINES,
    };
  }
  const hasModerateHint = localCrisis === 'moderate';

  try {
    const result = await requestGeminiDetailed(action, payload, { signal });
    return {
      text: result.text,
      support: result.support,
      supportHint: Boolean(result.supportHint) || hasModerateHint,
      helplines: result.helplines,
    };
  } catch (err) {
    if (isAbortError(err) || signal?.aborted) {
      return { text: null, cancelled: true };
    }
    if (isAiError(err)) {
      return {
        text: null,
        error: err,
        ...(hasModerateHint ? { supportHint: true } : {}),
      };
    }
    return {
      text: null,
      error: new AiError('NETWORK', getFriendlyAiErrorMessage('NETWORK')),
      ...(hasModerateHint ? { supportHint: true } : {}),
    };
  }
}

let cachedServerAvailable: boolean | null = null;
let serverCheckPromise: Promise<boolean> | null = null;

/**
 * Checks GET /api/gemini to detect whether live AI is enabled and configured on the server.
 */
export async function checkServerAiAvailable(force = false): Promise<boolean> {
  if (!force && cachedServerAvailable !== null) {
    return cachedServerAvailable;
  }
  if (!force && serverCheckPromise) {
    return serverCheckPromise;
  }

  serverCheckPromise = fetch('/api/gemini', { method: 'GET' })
    .then(async (res) => {
      if (!res.ok) return false;
      const json = (await res.json().catch(() => null)) as { available?: boolean } | null;
      return Boolean(json?.available);
    })
    .catch(() => false)
    .then((available) => {
      cachedServerAvailable = available;
      serverCheckPromise = null;
      return available;
    });

  return serverCheckPromise;
}

export function isLiveAiAvailable(): boolean {
  return Boolean(cachedServerAvailable);
}

// ==================== 1. CHAT MODE (Ask Sarthi) ====================

export interface ChatResponse {
  text: string;
  board?: BlackboardSolution;
  usedFallback: boolean;
  support?: boolean;
  supportHint?: boolean;
  helplines?: readonly HelplineInfo[];
  error?: AiError;
  cancelled?: boolean;
}

function buildAiUnavailableMessage(lang: LanguageCode, context?: string): string {
  if (lang === 'hi') {
    return `सारथी का AI अभी उपलब्ध नहीं है${context ? ` (${context})` : ''}। ऑफ़लाइन रहते हुए आप My Class (/my-class) में कक्षा 8–12 के अध्याय नोट्स और उदाहरण देख सकते हैं।`;
  }
  return `Sarthi's AI is unavailable right now${context ? ` (${context})` : ''}. Browse your Class 8–12 chapter notes and worked examples in My Class (/my-class) while offline.`;
}

function buildFallbackChat(lang: LanguageCode): ChatResponse {
  return {
    text: buildAiUnavailableMessage(lang),
    usedFallback: true,
  };
}

export async function askSarthiChat(params: {
  question: string;
  language: LanguageCode;
  history?: SarthiChatMessage[];
  signal?: AbortSignal;
}): Promise<ChatResponse> {
  const localCrisis = detectCrisis(params.question);
  if (localCrisis === 'high') {
    return {
      text: buildSupportMessage(params.language),
      usedFallback: false,
      support: true,
      helplines: HELPLINES,
    };
  }
  const hasModerate = localCrisis === 'moderate';

  const sanitizedHistory = (params.history ?? [])
    .slice(-Math.min(6, MAX_HISTORY_ITEMS))
    .map((m) => ({
      role: m.role,
      text: m.text.slice(0, MAX_HISTORY_ITEM_LENGTH),
    }));

  const wantBoard = looksNumerical(params.question);
  let lastError: AiError | undefined;

  if (wantBoard) {
    const boardRes = await tryCallGemini(
      'chat-board',
      {
        question: params.question,
        language: params.language,
        history: sanitizedHistory,
      },
      params.signal
    );

    if (boardRes.cancelled) {
      return { text: '', usedFallback: true, cancelled: true };
    }

    if (boardRes.support && boardRes.text) {
      return {
        text: boardRes.text,
        usedFallback: false,
        support: true,
        helplines: boardRes.helplines ?? HELPLINES,
      };
    }

    if (boardRes.text) {
      const parsed = cleanBoard(extractJsonObject(boardRes.text));
      if (parsed) {
        return {
          text:
            params.language === 'hi'
              ? 'चॉकबोर्ड पर चरणबद्ध हल देखें:'
              : 'Here is the step-by-step solution on the chalkboard:',
          board: parsed,
          usedFallback: false,
          ...(hasModerate || boardRes.supportHint ? { supportHint: true } : {}),
        };
      }
      lastError = new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
    } else if (boardRes.error) {
      return {
        ...buildFallbackChat(params.language),
        error: boardRes.error,
        ...(hasModerate || boardRes.supportHint ? { supportHint: true } : {}),
      };
    }
  }

  const textRes = await tryCallGemini(
    'chat',
    {
      question: params.question,
      language: params.language,
      history: sanitizedHistory,
    },
    params.signal
  );

  if (textRes.cancelled) {
    return { text: '', usedFallback: true, cancelled: true };
  }

  if (textRes.support && textRes.text) {
    return {
      text: textRes.text,
      usedFallback: false,
      support: true,
      helplines: textRes.helplines ?? HELPLINES,
    };
  }

  if (textRes.text) {
    return {
      text: plainMaths(textRes.text),
      usedFallback: false,
      ...(hasModerate || textRes.supportHint ? { supportHint: true } : {}),
    };
  }

  return {
    ...buildFallbackChat(params.language),
    error: textRes.error ?? lastError,
    ...(hasModerate || textRes.supportHint ? { supportHint: true } : {}),
  };
}

// ==================== 2. TUTOR MODE (Class 8–12 + Blackboard + Chapter Pack) ====================

export async function askClassTutor(params: {
  level: ClassLevel;
  chapter?: ClassChapter;
  chapterPack?: ChapterPack | null;
  question: string;
  language: LanguageCode;
  forceBoard?: boolean;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  signal?: AbortSignal;
}): Promise<{
  answer?: string;
  board?: BlackboardSolution;
  usedFallback: boolean;
  support?: boolean;
  supportHint?: boolean;
  helplines?: readonly HelplineInfo[];
  error?: AiError;
  cancelled?: boolean;
}> {
  const localCrisis = detectCrisis(params.question);
  if (localCrisis === 'high') {
    return {
      answer: buildSupportMessage(params.language),
      usedFallback: false,
      support: true,
      helplines: HELPLINES,
    };
  }
  const hasModerate = localCrisis === 'moderate';

  const useBoard = params.forceBoard ?? looksNumerical(params.question);
  const contextLabel = params.chapter
    ? `Class ${params.level} ${params.chapter.subject} — Chapter ${params.chapter.number}: ${params.chapter.title}`
    : `Class ${params.level} curriculum`;
  const chapterPayload = params.chapter
    ? {
        number: params.chapter.number,
        subject: params.chapter.subject,
        title: params.chapter.title,
        ...(params.chapter.youtubeTitle
          ? { youtubeTitle: params.chapter.youtubeTitle.slice(0, 250) }
          : {}),
      }
    : undefined;
  const effectivePack =
    params.chapterPack ?? (params.chapter ? loadCachedChapterPack(params.chapter.id) : null);
  const chapterPackPayload =
    effectivePack?.notes && effectivePack.notes.length > 0
      ? {
          notes: effectivePack.notes.slice(0, 6).map((section) => ({
            heading: section.heading.slice(0, 200),
            points: section.points.slice(0, 8).map((pt) => pt.slice(0, 400)),
          })),
        }
      : undefined;

  if (useBoard) {
    const res = await tryCallGemini(
      'class-tutor-board',
      {
        level: params.level,
        chapter: chapterPayload,
        chapterPack: chapterPackPayload,
        question: params.question,
        language: params.language,
      },
      params.signal
    );

    if (res.cancelled) {
      return { usedFallback: true, cancelled: true };
    }

    if (res.support && res.text) {
      return {
        answer: res.text,
        usedFallback: false,
        support: true,
        helplines: res.helplines ?? HELPLINES,
      };
    }

    let parseError: AiError | undefined;
    if (res.text) {
      const board = cleanBoard(extractJsonObject(res.text));
      if (board) {
        return {
          board,
          usedFallback: false,
          ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
        };
      }
      parseError = new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
    }

    return {
      answer: buildAiUnavailableMessage(params.language, contextLabel),
      usedFallback: true,
      ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
      error: res.error ?? parseError,
    };
  }

  const sanitizedHistory = (params.history ?? [])
    .slice(-Math.min(4, MAX_HISTORY_ITEMS))
    .map((h) => ({
      role: h.role,
      text: h.text.slice(0, MAX_HISTORY_ITEM_LENGTH),
    }));

  const res = await tryCallGemini(
    'class-tutor-text',
    {
      level: params.level,
      chapter: chapterPayload,
      chapterPack: chapterPackPayload,
      question: params.question,
      language: params.language,
      history: sanitizedHistory,
    },
    params.signal
  );

  if (res.cancelled) {
    return { usedFallback: true, cancelled: true };
  }

  if (res.support && res.text) {
    return {
      answer: res.text,
      usedFallback: false,
      support: true,
      helplines: res.helplines ?? HELPLINES,
    };
  }

  if (res.text) {
    return {
      answer: plainMaths(res.text),
      usedFallback: false,
      ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
    };
  }

  return {
    answer: buildAiUnavailableMessage(params.language, contextLabel),
    usedFallback: true,
    ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
    error: res.error,
  };
}

export async function generateChapterPack(params: {
  chapter: ClassChapter;
  language: LanguageCode;
  signal?: AbortSignal;
}): Promise<{
  pack: ChapterPack | null;
  usedFallback: boolean;
  error?: AiError;
  cancelled?: boolean;
}> {
  const res = await tryCallGemini(
    'chapter-pack',
    {
      chapter: {
        level: params.chapter.level,
        subject: params.chapter.subject,
        title: params.chapter.title,
        number: params.chapter.number,
      },
      language: params.language,
    },
    params.signal
  );

  let parseError: AiError | undefined;
  if (res.text) {
    const cleaned = cleanPack(extractJsonObject(res.text));
    if (cleaned) return { pack: cleaned, usedFallback: false };
    parseError = new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
  }

  return {
    pack: null,
    usedFallback: true,
    error: res.cancelled ? undefined : (res.error ?? parseError),
    cancelled: res.cancelled,
  };
}

// ==================== 3. COACH MODE (Marksheet OCR + 6-Tab Plan) ====================

export interface MarksheetExtractionResult {
  level?: string;
  stream?: string;
  marks: CoachSubjectMark[];
  usedFallback: boolean;
  error?: AiError;
  cancelled?: boolean;
}

const MAX_UPLOAD_IMAGE_DIMENSION = 1600;

function normalizeImageMime(rawType: string): AllowedImageMimeType | null {
  const lower = rawType.trim().toLowerCase();
  if (lower === 'image/jpg') return 'image/jpeg';
  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(lower)) {
    return lower as AllowedImageMimeType;
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

export async function prepareImageForAi(
  file: File
): Promise<{ mimeType: AllowedImageMimeType; data: string }> {
  const mimeType = normalizeImageMime(file.type);
  if (!mimeType) {
    throw new Error('Unsupported image format. Please upload a JPEG, PNG, or WebP photo.');
  }

  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof Image === 'undefined'
  ) {
    const dataUrl = await readFileAsDataUrl(file);
    const data = dataUrl.split(',')[1] ?? '';
    if (!data || data.length > MAX_IMAGE_BASE64_LENGTH) {
      throw new Error('Image is too large. Please upload a smaller photo.');
    }
    return { mimeType, data };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image.'));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      throw new Error('Selected image has invalid dimensions.');
    }

    // Always re-encode through an offscreen canvas (never upload raw bytes directly)
    // so camera EXIF, device model, and GPS tags are stripped cleanly before upload.
    const scale = Math.min(1, MAX_UPLOAD_IMAGE_DIMENSION / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image resizing.');
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    for (const quality of [0.85, 0.7, 0.55]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const data = dataUrl.split(',')[1] ?? '';
      if (data && data.length <= MAX_IMAGE_BASE64_LENGTH) {
        return { mimeType: 'image/jpeg', data };
      }
    }

    throw new Error('Image remains too large after resizing. Please try a cropped photo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function extractMarksheetFromImage(
  file: File,
  options?: { signal?: AbortSignal }
): Promise<MarksheetExtractionResult> {
  let image: { mimeType: AllowedImageMimeType; data: string };
  try {
    image = await prepareImageForAi(file);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Could not read that image. Please try another photo.';
    return {
      marks: [],
      usedFallback: true,
      error: new AiError('BAD_RESPONSE', msg, { status: 400 }),
    };
  }

  if (options?.signal?.aborted) {
    return { marks: [], usedFallback: true, cancelled: true };
  }

  const res = await tryCallGemini('marksheet', { image }, options?.signal);

  if (res.cancelled) {
    return { marks: [], usedFallback: true, cancelled: true };
  }

  let parseError: AiError | undefined;
  if (res.text) {
    const parsed = extractJsonObject<{
      level?: string;
      stream?: string;
      marks?: Array<{ subject?: string; scored?: number; max?: number }>;
    }>(res.text);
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
    parseError = new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
  }

  return {
    marks: [],
    usedFallback: true,
    error: res.error ?? parseError,
  };
}

export interface PhotoDoubtExtractionResult {
  question: string;
  usedFallback: boolean;
  error?: AiError;
  cancelled?: boolean;
}

export async function extractDoubtFromPhoto(
  file: File,
  options?: { language?: LanguageCode; signal?: AbortSignal }
): Promise<PhotoDoubtExtractionResult> {
  let image: { mimeType: AllowedImageMimeType; data: string };
  try {
    image = await prepareImageForAi(file);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Could not read that image. Please try another photo.';
    return {
      question: '',
      usedFallback: true,
      error: new AiError('BAD_RESPONSE', msg, { status: 400 }),
    };
  }

  if (options?.signal?.aborted) {
    return { question: '', usedFallback: true, cancelled: true };
  }

  const res = await tryCallGemini(
    'photo-doubt',
    {
      image,
      language: options?.language ?? 'en',
    },
    options?.signal
  );

  if (res.cancelled) {
    return { question: '', usedFallback: true, cancelled: true };
  }

  let parseError: AiError | undefined;
  if (res.text) {
    const parsed = extractJsonObject<{ question?: unknown }>(res.text);
    if (parsed && typeof parsed.question === 'string') {
      const cleaned = plainMaths(parsed.question).slice(0, MAX_QUESTION_LENGTH).trim();
      if (cleaned.length > 0) {
        return {
          question: cleaned,
          usedFallback: false,
        };
      }
      parseError = new AiError(
        'BAD_RESPONSE',
        'Could not find a readable question in this photo. Try a clearer crop or type it below.'
      );
    } else if (!res.text.trim().startsWith('{')) {
      const cleanedText = plainMaths(res.text).slice(0, MAX_QUESTION_LENGTH).trim();
      if (cleanedText.length > 0) {
        return {
          question: cleanedText,
          usedFallback: false,
        };
      }
    }
    parseError ??= new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
  }

  return {
    question: '',
    usedFallback: true,
    error: res.error ?? parseError,
  };
}

export function buildFallbackCoachPlan(profile: CoachProfile): CoachPlan {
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
    isOfflineTemplate: true,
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

export async function buildCoachPlan(
  profile: CoachProfile,
  options?: { signal?: AbortSignal }
): Promise<{
  plan: CoachPlan;
  usedFallback: boolean;
  support?: boolean;
  supportHint?: boolean;
  supportText?: string;
  helplines?: readonly HelplineInfo[];
  error?: AiError;
  cancelled?: boolean;
}> {
  const coachPayload = {
    ...profile,
    level: profile.level.slice(0, 80),
    stream: profile.stream?.slice(0, 120),
    marks: profile.marks.slice(0, 30).map((m) => ({
      subject: m.subject.slice(0, 100),
      scored: m.scored,
      max: m.max,
    })),
    interests: profile.interests.slice(0, 25).map((s) => s.slice(0, 150)),
    goal: profile.goal.slice(0, 500),
    city: profile.city.slice(0, 100),
  };
  const localCrisis = detectPayloadCrisis('coach-plan', coachPayload);
  if (localCrisis === 'high') {
    return {
      plan: buildFallbackCoachPlan(profile),
      usedFallback: true,
      support: true,
      supportText: buildSupportMessage(profile.language === 'hi' ? 'hi' : 'en'),
      helplines: HELPLINES,
    };
  }
  const hasModerate = localCrisis === 'moderate';

  const res = await tryCallGemini('coach-plan', coachPayload, options?.signal);

  if (res.cancelled) {
    return { plan: buildFallbackCoachPlan(profile), usedFallback: true, cancelled: true };
  }

  if (res.support && res.text) {
    return {
      plan: buildFallbackCoachPlan(profile),
      usedFallback: true,
      support: true,
      supportText: res.text,
      helplines: res.helplines ?? HELPLINES,
    };
  }

  let parseError: AiError | undefined;
  if (res.text) {
    const parsed = extractJsonObject<CoachPlan>(res.text);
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
          isOfflineTemplate: false,
          generatedAt: parsed.generatedAt || new Date().toISOString(),
        },
        usedFallback: false,
        ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
      };
    }
    parseError = new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
  }

  return {
    plan: buildFallbackCoachPlan(profile),
    usedFallback: true,
    ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
    error: res.error ?? parseError,
  };
}

// ==================== 4. MENTOR MODE (Self-Paced Skill Plan + Socratic Guide) ====================

function cleanStringList(value: unknown, maxItems?: number): string[] {
  if (!Array.isArray(value)) return [];
  const items = value
    .map((item) => String(item ?? '').trim())
    .filter((item) => item.length > 0);
  return typeof maxItems === 'number' ? items.slice(0, maxItems) : items;
}

async function buildStarterMentorFallback(params: {
  slug: string;
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal?: string;
}): Promise<SkillPlan> {
  const { buildStarterSkillPlan } = await import('../data/skills');
  const starter = buildStarterSkillPlan(params.slug, params.level, params.goal);
  return {
    ...starter,
    skill: params.skill.trim() || starter.skill,
    schemaVersion: 2,
    isAiCustom: false,
  };
}

export async function buildSkillMentorPlan(params: {
  slug: string;
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal?: string;
  language: LanguageCode;
  signal?: AbortSignal;
}): Promise<{
  plan: SkillPlan;
  usedFallback: boolean;
  support?: boolean;
  supportHint?: boolean;
  supportText?: string;
  helplines?: readonly HelplineInfo[];
  error?: AiError;
  cancelled?: boolean;
}> {
  const localCrisis = detectCrisis(params.goal ?? '');
  if (localCrisis === 'high') {
    return {
      plan: await buildStarterMentorFallback(params),
      usedFallback: true,
      support: true,
      supportText: buildSupportMessage(params.language),
      helplines: HELPLINES,
    };
  }
  const hasModerate = localCrisis === 'moderate';

  if (!isLiveAiAvailable()) {
    const serverReady = await checkServerAiAvailable();
    if (!serverReady) {
      return {
        plan: await buildStarterMentorFallback(params),
        usedFallback: true,
        ...(hasModerate ? { supportHint: true } : {}),
        error: new AiError('AI_DISABLED', getFriendlyAiErrorMessage('AI_DISABLED'), { status: 503 }),
      };
    }
  }

  const res = await tryCallGemini(
    'mentor-plan',
    {
      skill: params.skill.slice(0, 120),
      level: params.level,
      goal: params.goal?.slice(0, 500),
      language: params.language,
    },
    params.signal
  );

  if (res.cancelled) {
    return { plan: await buildStarterMentorFallback(params), usedFallback: true, cancelled: true };
  }

  if (res.support && res.text) {
    return {
      plan: await buildStarterMentorFallback(params),
      usedFallback: true,
      support: true,
      supportText: res.text,
      helplines: res.helplines ?? HELPLINES,
    };
  }

  let parseError: AiError | undefined;
  if (res.text) {
    const parsed = extractJsonObject<{
      overview?: unknown;
      keyTopics?: unknown;
      summarySheet?: unknown;
      modules?: Array<Record<string, unknown>>;
    }>(res.text);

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
        ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
      };
    }
    parseError = new AiError('BAD_RESPONSE', getFriendlyAiErrorMessage('BAD_RESPONSE'));
  }

  return {
    plan: await buildStarterMentorFallback(params),
    usedFallback: true,
    ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
    error: res.error ?? parseError,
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
  signal?: AbortSignal;
}): Promise<{
  answer: string;
  usedFallback: boolean;
  support?: boolean;
  supportHint?: boolean;
  helplines?: readonly HelplineInfo[];
  error?: AiError;
  cancelled?: boolean;
}> {
  const localCrisis = detectCrisis(params.question);
  if (localCrisis === 'high') {
    return {
      answer: buildSupportMessage(params.language),
      usedFallback: false,
      support: true,
      helplines: HELPLINES,
    };
  }
  const hasModerate = localCrisis === 'moderate';

  const res = await tryCallGemini(
    'mentor-guide',
    {
      skill: params.skill.slice(0, 120),
      moduleTitle: params.moduleTitle.slice(0, 200),
      moduleConcept: params.moduleConcept?.slice(0, 1000),
      moduleTopics: params.moduleTopics?.slice(0, 6).map((t) => t.slice(0, 120)),
      moduleSummaryNotes: params.moduleSummaryNotes?.slice(0, 5).map((n) => n.slice(0, 500)),
      question: params.question,
      language: params.language,
    },
    params.signal
  );

  if (res.cancelled) {
    return { answer: '', usedFallback: true, cancelled: true };
  }

  if (res.support && res.text) {
    return {
      answer: res.text,
      usedFallback: false,
      support: true,
      helplines: res.helplines ?? HELPLINES,
    };
  }

  if (res.text) {
    return {
      answer: plainMaths(res.text),
      usedFallback: false,
      ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
    };
  }

  return {
    answer: buildAiUnavailableMessage(params.language, `${params.skill} — ${params.moduleTitle}`),
    usedFallback: true,
    ...(hasModerate || res.supportHint ? { supportHint: true } : {}),
    error: res.error,
  };
}
