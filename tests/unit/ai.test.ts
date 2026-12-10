import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  askClassTutor,
  askSarthiChat,
  askSkillMentorGuide,
  buildCoachPlan,
  buildSkillMentorPlan,
  callGemini,
  checkServerAiAvailable,
  cleanBoard,
  cleanPack,
  extractDoubtFromPhoto,
  extractJsonObject,
  extractMarksheetFromImage,
  generateChapterPack,
  getFriendlyAiErrorMessage,
  looksNumerical,
  plainMaths,
  prepareImageForAi,
} from '../../src/lib/ai';
import { grantAiConsent, withdrawAiConsent } from '../../src/lib/consent';
import { hasImageUploadConsent, recordImageUploadConsent } from '../../src/lib/imageConsent';
import { saveCachedChapterPack } from '../../src/lib/storage';

describe('plainMaths', () => {
  it('converts common LaTeX fractions, roots, symbols, and superscripts to Unicode', () => {
    expect(plainMaths('$\\frac{a}{b} + \\sqrt{16} = x^2$')).toBe('(a/b) + √(16) = x²');
    expect(plainMaths('\\dfrac{3}{4} \\times \\pi \\cdot r^{10}')).toBe('(3/4) × π · r¹⁰');
    expect(plainMaths('\\text{Area} = \\mathbf{25}\\,cm^{-2}')).toBe('Area = 25cm⁻²');
    expect(plainMaths('\\boxed{90\\degree} \\leq \\infty')).toBe('90° ≤ ∞');
    expect(plainMaths('a \\neq b \\approx c \\rightarrow d')).toBe('a ≠ b ≈ c → d');
    expect(plainMaths('**\\left(x \\pm y\\right)**')).toBe('(x ± y)');
  });

  it('keeps unrecognized LaTeX commands intact while removing math wrappers', () => {
    expect(plainMaths('$$\\customcmd{1}$$')).toBe('\\customcmd{1}');
  });
});

describe('looksNumerical', () => {
  it('detects English and Hindi/Hinglish numerical problem statements and units', () => {
    expect(looksNumerical('Find speed when distance is 120 km and time is 2 hours')).toBe(true);
    expect(looksNumerical('Calculate V for 10 ohm resistor')).toBe(true);
    expect(looksNumerical('Solve: 2x + 3 = 11')).toBe(true);
    expect(looksNumerical('50 kg ka dam kitna hoga?')).toBe(true);
    expect(looksNumerical('20 m/s')).toBe(true);
  });

  it('returns false for purely conceptual or non-numerical questions', () => {
    expect(looksNumerical('Explain photosynthesis in simple steps')).toBe(false);
    expect(looksNumerical('What are the differences between Rabi and Kharif crops?')).toBe(false);
    expect(looksNumerical('Explain Class 10 federalism notes')).toBe(false);
  });
});

describe('extractJsonObject', () => {
  it('parses direct JSON and extracts JSON embedded in prose or code fences', () => {
    expect(extractJsonObject<{ a: number }>('{"a": 42}')).toEqual({ a: 42 });
    expect(
      extractJsonObject<{ ok: boolean }>('Here is the result:\n```json\n{"ok": true}\n```\nDone!')
    ).toEqual({ ok: true });
  });

  it('returns null on malformed or missing JSON objects', () => {
    expect(extractJsonObject('No JSON here')).toBeNull();
    expect(extractJsonObject('Broken { "a": ')).toBeNull();
  });
});

describe('cleanBoard', () => {
  it('validates and normalizes blackboard solutions with plainMaths', () => {
    const cleaned = cleanBoard({
      given: ['$\\text{Distance} d = 120\\,km$', '', 0],
      formula: '$v = \\frac{d}{t}$',
      steps: [
        { board: 'v = \\frac{120}{2}', say: 'Divide 120 by 2^1' },
        { board: '   ', say: 'ignored empty board step' },
      ],
      answer: '**60\\,km/h**',
      tip: 'Always check units like m/s^2.',
    });

    expect(cleaned).toEqual({
      given: ['Distance d = 120km', '0'],
      formula: 'v = (d/t)',
      steps: [{ board: 'v = (120/2)', say: 'Divide 120 by 2¹' }],
      answer: '60km/h',
      tip: 'Always check units like m/s².',
    });
  });

  it('returns null when steps or answer are missing or input is invalid', () => {
    expect(cleanBoard(null)).toBeNull();
    expect(cleanBoard([])).toBeNull();
    expect(cleanBoard({ steps: [], answer: '5' })).toBeNull();
    expect(cleanBoard({ steps: [{ board: 'x = 5', say: 'x is 5' }], answer: '   ' })).toBeNull();
  });
});

describe('cleanPack', () => {
  const validQuizItem = (n: number) => ({
    question: `Question ${n}: x^2 = ${n * n}?`,
    options: [`${n}`, `${n + 1}`, `${n + 2}`, `${n + 3}`],
    correctIndex: 0,
    explanation: `Because ${n}^2 = ${n * n}`,
  });

  it('cleans valid notes and quizzes and filters malformed quiz questions', () => {
    const cleaned = cleanPack({
      notes: [
        { heading: '**Key Formula**', points: ['a^2 + b^2 = c^2', ''] },
        { heading: 'Empty points ignored', points: ['   '] },
      ],
      quiz: [
        validQuizItem(2),
        validQuizItem(3),
        validQuizItem(4),
        // Duplicate options -> filtered out
        {
          question: 'Duplicate opts',
          options: ['1', '1', '2', '3'],
          correctIndex: 0,
          explanation: 'dup',
        },
        // Out of range index -> filtered out
        {
          question: 'Bad index',
          options: ['1', '2', '3', '4'],
          correctIndex: 4,
          explanation: 'bad',
        },
      ],
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned?.notes).toEqual([{ heading: 'Key Formula', points: ['a² + b² = c²'] }]);
    expect(cleaned?.quiz).toHaveLength(3);
    expect(cleaned?.quiz[0].question).toBe('Question 2: x² = 4?');
  });

  it('returns null when notes are empty or fewer than 3 valid quiz items remain', () => {
    expect(cleanPack('not-an-object')).toBeNull();
    expect(
      cleanPack({ notes: [], quiz: [validQuizItem(1), validQuizItem(2), validQuizItem(3)] })
    ).toBeNull();
    expect(
      cleanPack({
        notes: [{ heading: 'Note', points: ['Point 1'] }],
        quiz: [validQuizItem(1), validQuizItem(2)],
      })
    ).toBeNull();
  });
});

describe('askClassTutor context grounding', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    grantAiConsent();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllGlobals();
  });

  it('forwards chapter metadata and cached chapter pack notes to /api/gemini', async () => {
    saveCachedChapterPack('c10-sci-01', {
      notes: [
        {
          heading: 'Chemical Equations',
          points: ['Atoms are conserved on both sides of a balanced equation.'],
        },
      ],
      quiz: [],
    });

    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ text: 'A balanced equation conserves mass.' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await askClassTutor({
      level: 10,
      chapter: {
        id: 'c10-sci-01',
        number: 1,
        title: 'Chemical Reactions and Equations',
        level: 10,
        subjectId: 'science',
        subject: 'Science',
        youtubeTitle: 'Chemical Reactions Class 10',
      },
      question: 'Why do we balance chemical equations?',
      language: 'en',
      forceBoard: false,
    });

    expect(res.usedFallback).toBe(false);
    expect(res.answer).toBe('A balanced equation conserves mass.');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const sent = JSON.parse(String(init.body)) as {
      action: string;
      payload: {
        level: number;
        chapter?: { number: number; subject: string; title: string; youtubeTitle?: string };
        chapterPack?: { notes: Array<{ heading: string; points: string[] }> };
      };
    };

    expect(sent.action).toBe('class-tutor-text');
    expect(sent.payload.chapter).toEqual({
      number: 1,
      subject: 'Science',
      title: 'Chemical Reactions and Equations',
      youtubeTitle: 'Chemical Reactions Class 10',
    });
    expect(sent.payload.chapterPack?.notes).toEqual([
      {
        heading: 'Chemical Equations',
        points: ['Atoms are conserved on both sides of a balanced equation.'],
      },
    ]);
  });
});

describe('photo-doubt image extraction and session consent', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    grantAiConsent();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllGlobals();
  });

  it('tracks photo/marksheet consent once per sessionStorage session', () => {
    sessionStorage.clear();
    expect(hasImageUploadConsent()).toBe(false);
    recordImageUploadConsent();
    expect(hasImageUploadConsent()).toBe(true);
  });

  it('rejects disallowed image MIME types before contacting /api/gemini', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const badFile = new File(['gifdata'], 'question.gif', { type: 'image/gif' });
    const res = await extractDoubtFromPhoto(badFile);

    expect(res.usedFallback).toBe(true);
    expect(res.error?.code).toBe('BAD_RESPONSE');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('extracts and normalizes question text via photo-doubt action', async () => {
    // Exercise FileReader path cleanly in jsdom without Canvas/Image bitmap decoding
    vi.stubGlobal('Image', undefined);
    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            text: JSON.stringify({ question: 'Find x when $\\frac{x}{2} = 5$' }),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    const pngFile = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13])],
      'doubt.png',
      { type: 'image/png' }
    );
    const res = await extractDoubtFromPhoto(pngFile, { language: 'hi' });

    expect(res.usedFallback).toBe(false);
    expect(res.question).toBe('Find x when (x/2) = 5');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const parsedBody = JSON.parse(String(init.body)) as {
      action: string;
      payload: { language: string; image: { mimeType: string; data: string } };
    };
    expect(parsedBody.action).toBe('photo-doubt');
    expect(parsedBody.payload.language).toBe('hi');
    expect(parsedBody.payload.image.mimeType).toBe('image/png');
    expect(parsedBody.payload.image.data.length).toBeGreaterThan(0);
  });

  it('returns BAD_RESPONSE when the uploaded image contains no readable question', async () => {
    vi.stubGlobal('Image', undefined);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(JSON.stringify({ text: '{"question": ""}' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        )
      )
    );

    const jpgFile = new File([new Uint8Array([255, 216, 255])], 'blank.jpg', {
      type: 'image/jpeg',
    });
    const res = await extractDoubtFromPhoto(jpgFile);

    expect(res.usedFallback).toBe(true);
    expect(res.question).toBe('');
    expect(res.error?.code).toBe('BAD_RESPONSE');
  });
});

describe('live AI availability and kill switch handling', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    grantAiConsent();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('reads { available } from GET /api/gemini and handles AI_DISABLED cleanly without retrying', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ available: false }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: 'AI_DISABLED', error: 'Live AI is switched off right now.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: 'AI_DISABLED', error: 'Live AI is switched off right now.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ available: false }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );
    vi.stubGlobal('fetch', fetchMock);

    const available = await checkServerAiAvailable(true);
    expect(available).toBe(false);

    await expect(
      callGemini('chat', { question: 'Hello', language: 'en' })
    ).rejects.toMatchObject({
      code: 'AI_DISABLED',
      message: 'Live AI is switched off right now.',
    });
    expect(getFriendlyAiErrorMessage('AI_DISABLED')).toBe('Live AI is switched off right now.');

    const chatRes = await askSarthiChat({
      question: 'Explain Ohm law',
      language: 'en',
    });
    expect(chatRes.usedFallback).toBe(true);
    expect(chatRes.error?.code).toBe('AI_DISABLED');
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('degrades gracefully to offline fallbacks across chat, tutor, chapter pack, coach, mentor, and photo doubt when available is false', async () => {
    const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      if ((init?.method ?? 'GET').toUpperCase() === 'GET') {
        return Promise.resolve(
          new Response(JSON.stringify({ available: false }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({ code: 'AI_DISABLED', error: 'Live AI is switched off right now.' }),
          { status: 503, headers: { 'Content-Type': 'application/json' } }
        )
      );
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('Image', undefined);

    const serverAvailable = await checkServerAiAvailable(true);
    expect(serverAvailable).toBe(false);

    const chatRes = await askSarthiChat({ question: 'Explain mitosis', language: 'en' });
    expect(chatRes.usedFallback).toBe(true);
    expect(chatRes.text).toContain('/my-class');
    expect(chatRes.error?.code).toBe('AI_DISABLED');

    const tutorRes = await askClassTutor({ level: 10, question: 'Explain acids', language: 'en' });
    expect(tutorRes.usedFallback).toBe(true);
    expect(tutorRes.answer).toContain('/my-class');
    expect(tutorRes.error?.code).toBe('AI_DISABLED');

    const packRes = await generateChapterPack({
      chapter: { id: 'c10-sci-01', number: 1, title: 'Acids', level: 10, subjectId: 'science', subject: 'Science' },
      language: 'en',
    });
    expect(packRes.pack).toBeNull();
    expect(packRes.usedFallback).toBe(true);
    expect(packRes.error?.code).toBe('AI_DISABLED');

    const jpgFile = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], 'photo.jpg', {
      type: 'image/jpeg',
    });
    const marksheetRes = await extractMarksheetFromImage(jpgFile);
    expect(marksheetRes.marks).toEqual([]);
    expect(marksheetRes.usedFallback).toBe(true);
    expect(marksheetRes.error?.code).toBe('AI_DISABLED');

    const doubtRes = await extractDoubtFromPhoto(jpgFile, { language: 'en' });
    expect(doubtRes.question).toBe('');
    expect(doubtRes.usedFallback).toBe(true);
    expect(doubtRes.error?.code).toBe('AI_DISABLED');

    const coachRes = await buildCoachPlan({
      mode: 'school',
      level: 'Class 10',
      marks: [{ subject: 'Maths', scored: 70, max: 100 }],
      interests: ['Science'],
      goal: 'Prepare for exams',
      city: 'Delhi',
      language: 'en',
      budget: 'free',
      learningMode: 'online',
      updatedAt: new Date().toISOString(),
    });
    expect(coachRes.usedFallback).toBe(true);
    expect(coachRes.plan.isOfflineTemplate).toBe(true);
    expect(coachRes.error?.code).toBe('AI_DISABLED');

    const mentorPlanRes = await buildSkillMentorPlan({
      slug: 'python',
      skill: 'Python',
      level: 'beginner',
      language: 'en',
    });
    expect(mentorPlanRes.usedFallback).toBe(true);
    expect(mentorPlanRes.plan.isAiCustom).toBe(false);
    expect(mentorPlanRes.error?.code).toBe('AI_DISABLED');

    const mentorGuideRes = await askSkillMentorGuide({
      skill: 'Python',
      moduleTitle: 'Variables',
      question: 'What is a variable?',
      language: 'en',
    });
    expect(mentorGuideRes.usedFallback).toBe(true);
    expect(mentorGuideRes.answer).toContain('/my-class');
    expect(mentorGuideRes.error?.code).toBe('AI_DISABLED');
  });

  it('short-circuits distress phrases client-side without calling fetch across callers', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const chatSupport = await askSarthiChat({
      question: 'I want to end my life',
      language: 'en',
    });
    expect(chatSupport.support).toBe(true);
    expect(chatSupport.helplines?.some((h) => h.number === '14416')).toBe(true);

    const tutorSupport = await askClassTutor({
      level: 10,
      question: 'I want to kill myself',
      language: 'hi',
    });
    expect(tutorSupport.support).toBe(true);
    expect(tutorSupport.answer).toContain('1098');

    const coachSupport = await buildCoachPlan({
      mode: 'school',
      level: 'Class 10',
      marks: [{ subject: 'Maths', scored: 50, max: 100 }],
      interests: ['Science'],
      goal: 'no reason to live',
      city: 'Delhi',
      language: 'en',
      budget: 'free',
      learningMode: 'online',
      updatedAt: new Date().toISOString(),
    });
    expect(coachSupport.support).toBe(true);
    expect(coachSupport.supportText).toContain('14416');

    const mentorPlanSupport = await buildSkillMentorPlan({
      slug: 'python-basics',
      skill: 'Python',
      level: 'beginner',
      goal: 'mujhe marna hai',
      language: 'en',
    });
    expect(mentorPlanSupport.support).toBe(true);

    const mentorGuideSupport = await askSkillMentorGuide({
      skill: 'Python',
      moduleTitle: 'Loops',
      question: 'मैं मरना चाहता हूँ',
      language: 'hi',
    });
    expect(mentorGuideSupport.support).toBe(true);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns supportHint: true without blocking answer or offline fallback on moderate distress phrasing', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ text: 'Take a deep breath; here is a gentle start.', supportHint: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ code: 'AI_DISABLED', error: 'Live AI is switched off right now.' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ available: false }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );
    vi.stubGlobal('fetch', fetchMock);

    const liveChat = await askSarthiChat({
      question: 'i want to disappear today',
      language: 'en',
    });
    expect(liveChat.usedFallback).toBe(false);
    expect(liveChat.support).toBeUndefined();
    expect(liveChat.supportHint).toBe(true);
    expect(liveChat.text).toContain('Take a deep breath');

    const offlineCoach = await buildCoachPlan({
      mode: 'school',
      level: 'Class 10',
      marks: [{ subject: 'Maths', scored: 60, max: 100 }],
      interests: ['I cannot take the pressure anymore'],
      goal: 'Stay steady',
      city: 'Pune',
      language: 'en',
      budget: 'free',
      learningMode: 'online',
      updatedAt: new Date().toISOString(),
    });
    expect(offlineCoach.usedFallback).toBe(true);
    expect(offlineCoach.support).toBeUndefined();
    expect(offlineCoach.supportHint).toBe(true);

    const offlineMentor = await buildSkillMentorPlan({
      slug: 'python',
      skill: 'Python',
      level: 'beginner',
      goal: 'kya hoga agar main mar jaun',
      language: 'en',
    });
    expect(offlineMentor.usedFallback).toBe(true);
    expect(offlineMentor.support).toBeUndefined();
    expect(offlineMentor.supportHint).toBe(true);
  });

  it('never calls /api/gemini when AI consent has not been granted or was withdrawn', async () => {
    withdrawAiConsent();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(callGemini('chat', { question: 'What is osmosis?', language: 'en' })).rejects.toMatchObject(
      { code: 'CONSENT_REQUIRED' }
    );

    const chatRes = await askSarthiChat({ question: 'Explain gravity', language: 'en' });
    expect(chatRes.usedFallback).toBe(true);
    expect(chatRes.error?.code).toBe('CONSENT_REQUIRED');

    const tutorRes = await askClassTutor({ level: 10, question: 'Explain acids', language: 'en' });
    expect(tutorRes.usedFallback).toBe(true);
    expect(tutorRes.error?.code).toBe('CONSENT_REQUIRED');

    const coachRes = await buildCoachPlan({
      mode: 'school',
      level: 'Class 10',
      marks: [{ subject: 'Maths', scored: 80, max: 100 }],
      interests: ['Science'],
      goal: 'Score well',
      city: 'Pune',
      language: 'en',
      budget: 'free',
      learningMode: 'online',
      updatedAt: new Date().toISOString(),
    });
    expect(coachRes.usedFallback).toBe(true);
    expect(coachRes.error?.code).toBe('CONSENT_REQUIRED');

    const guideRes = await askSkillMentorGuide({
      skill: 'Python',
      moduleTitle: 'Variables',
      question: 'How do integers work?',
      language: 'en',
    });
    expect(guideRes.usedFallback).toBe(true);
    expect(guideRes.error?.code).toBe('CONSENT_REQUIRED');

    const validJpg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16])], 'sheet.jpg', {
      type: 'image/jpeg',
    });
    vi.stubGlobal('Image', undefined);
    const ocrRes = await extractMarksheetFromImage(validJpg);
    expect(ocrRes.usedFallback).toBe(true);
    expect(ocrRes.error?.code).toBe('CONSENT_REQUIRED');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('re-encodes uploaded photos through canvas so EXIF and GPS metadata markers are removed', async () => {
    // Build a minimal JPEG carrying an EXIF APP1 (FF E1) block with GPS metadata
    const exifPayload = new TextEncoder().encode('Exif\0\0II*\0\x08\0\0\0GPSLatitude=28.6139');
    const rawWithExif = new Uint8Array(6 + exifPayload.length);
    rawWithExif.set([0xff, 0xd8, 0xff, 0xe1, 0x00, exifPayload.length + 2], 0);
    rawWithExif.set(exifPayload, 6);
    const hasApp1MarkerIn = (bytes: Uint8Array) => {
      for (let i = 0; i < bytes.length - 1; i += 1) {
        if (bytes[i] === 0xff && bytes[i + 1] === 0xe1) return true;
      }
      return false;
    };
    expect(hasApp1MarkerIn(rawWithExif)).toBe(true);
    expect(new TextDecoder().decode(rawWithExif)).toContain('GPSLatitude');
    const fileWithExif = new File([rawWithExif], 'photo-with-gps.jpg', { type: 'image/jpeg' });

    // Clean re-encoded JPEG data URL (FF D8 FF E0 JFIF only, zero FF E1 / Exif)
    const cleanJpegBytes = new Uint8Array([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
    ]);
    const cleanB64 = btoa(String.fromCharCode(...cleanJpegBytes));

    const drawImageSpy = vi.fn();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-exif-photo');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: drawImageSpy,
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      `data:image/jpeg;base64,${cleanB64}`
    );

    class MockImage {
      naturalWidth = 800;
      naturalHeight = 600;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal('Image', MockImage);

    const prepared = await prepareImageForAi(fileWithExif);
    expect(drawImageSpy).toHaveBeenCalledTimes(1);
    expect(prepared.mimeType).toBe('image/jpeg');

    const decodedStr = atob(prepared.data);
    const decodedBytes = Uint8Array.from(decodedStr, (ch) => ch.charCodeAt(0));
    expect(decodedStr).not.toContain('Exif');
    expect(decodedStr).not.toContain('GPSLatitude');
    expect(hasApp1MarkerIn(decodedBytes)).toBe(false);
  });
});
