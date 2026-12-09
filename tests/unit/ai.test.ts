import { describe, expect, it } from 'vitest';
import {
  cleanBoard,
  cleanPack,
  extractJsonObject,
  looksNumerical,
  plainMaths,
} from '../../src/lib/ai';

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
