import { describe, expect, it } from 'vitest';
import {
  AI_ACTIONS,
  MAX_HISTORY_ITEMS,
  MAX_HISTORY_ITEM_LENGTH,
  MAX_IMAGE_BASE64_LENGTH,
  MAX_QUESTION_LENGTH,
  PromptValidationError,
  SAFETY_PREAMBLE,
  buildPrompt,
  isValidAiAction,
} from '../../shared/prompts';

describe('shared/prompts validators and buildPrompt', () => {
  it('recognizes all supported AI actions and rejects unknown actions', () => {
    for (const action of AI_ACTIONS) {
      expect(isValidAiAction(action)).toBe(true);
    }
    expect(isValidAiAction('arbitrary-prompt')).toBe(false);
    expect(isValidAiAction(123)).toBe(false);
    expect(() => buildPrompt('unknown-action', { question: 'hi' })).toThrow(PromptValidationError);
  });

  it('builds chat and chat-board prompts with safety preamble and enforces question/history bounds', () => {
    const textBuilt = buildPrompt('chat', {
      question: 'Explain Ohm law',
      language: 'hi',
      history: [{ role: 'user', text: 'Namaste' }],
    });
    expect(textBuilt.expectJson).toBe(false);
    expect(textBuilt.systemPrompt).toContain(SAFETY_PREAMBLE);
    expect(textBuilt.systemPrompt).toContain('Hindi');
    expect(textBuilt.userPrompt).toContain('Explain Ohm law');

    const boardBuilt = buildPrompt('chat-board', {
      question: 'Solve 2x = 10',
      language: 'en',
    });
    expect(boardBuilt.expectJson).toBe(true);

    expect(() => buildPrompt('chat', { question: '   ' })).toThrow(PromptValidationError);
    expect(() => buildPrompt('chat', { question: 'x'.repeat(MAX_QUESTION_LENGTH + 1) })).toThrow(
      PromptValidationError
    );
    expect(() =>
      buildPrompt('chat', {
        question: 'Valid',
        history: Array.from({ length: MAX_HISTORY_ITEMS + 1 }, () => ({
          role: 'user',
          text: 'hi',
        })),
      })
    ).toThrow(PromptValidationError);
    expect(() =>
      buildPrompt('chat', {
        question: 'Valid',
        history: [{ role: 'user', text: 'a'.repeat(MAX_HISTORY_ITEM_LENGTH + 1) }],
      })
    ).toThrow(PromptValidationError);
    expect(() => buildPrompt('chat', { question: 'Valid', language: 'xx' })).toThrow(
      PromptValidationError
    );
  });

  it('validates class-tutor, chapter-pack, coach-plan, and mentor inputs', () => {
    expect(() => buildPrompt('class-tutor-text', { level: 7, question: 'Hello' })).toThrow(
      PromptValidationError
    );
    expect(() =>
      buildPrompt('class-tutor-board', {
        level: 10,
        question: 'Find roots of x^2 - 5x + 6 = 0',
        chapter: { number: 0, subject: 'Maths', title: 'Quadratics' },
      })
    ).toThrow(PromptValidationError);

    const tutorOk = buildPrompt('class-tutor-board', {
      level: 10,
      question: 'Find roots',
      chapter: {
        number: 4,
        subject: 'Maths',
        title: 'Quadratic Equations',
        youtubeTitle: 'Quadratic Equations One Shot',
      },
      chapterPack: {
        notes: [
          {
            heading: 'Standard Form',
            points: ['ax² + bx + c = 0 with a ≠ 0'],
          },
        ],
      },
    });
    expect(tutorOk.expectJson).toBe(true);
    expect(tutorOk.systemPrompt).toContain('Class 10 Maths — Chapter 4: Quadratic Equations');
    expect(tutorOk.systemPrompt.toLowerCase()).toContain('unsure');
    expect(tutorOk.userPrompt).toContain('not official NCERT text');
    expect(tutorOk.userPrompt).toContain('Quadratic Equations One Shot');
    expect(tutorOk.userPrompt).toContain('Standard Form: ax² + bx + c = 0 with a ≠ 0');

    expect(() =>
      buildPrompt('class-tutor-text', {
        level: 10,
        question: 'Explain discriminants',
        chapterPack: { notes: 'invalid-not-array' },
      })
    ).toThrow(PromptValidationError);

    expect(() =>
      buildPrompt('class-tutor-text', {
        level: 10,
        question: 'Explain discriminants',
        chapterPack: {
          notes: Array.from({ length: 7 }, (_, i) => ({ heading: `S${i}`, points: ['p'] })),
        },
      })
    ).toThrow(PromptValidationError);

    const packOk = buildPrompt('chapter-pack', {
      chapter: { level: 9, subject: 'Science', title: 'Motion' },
      language: 'en',
    });
    expect(packOk.expectJson).toBe(true);

    expect(() =>
      buildPrompt('coach-plan', {
        mode: 'invalid',
        level: 'Class 10',
        marks: [],
        goal: 'Exam',
        budget: 'free',
        learningMode: 'online',
      })
    ).toThrow(PromptValidationError);

    expect(() =>
      buildPrompt('mentor-plan', {
        skill: 'Python',
        level: 'expert',
        language: 'en',
      })
    ).toThrow(PromptValidationError);
  });

  it('validates marksheet image MIME types, base64 format, and byte cap', () => {
    const valid = buildPrompt('marksheet', {
      image: { mimeType: 'image/png', data: 'QUJDRA==' },
    });
    expect(valid.expectJson).toBe(true);
    expect(valid.image).toEqual({ mimeType: 'image/png', data: 'QUJDRA==' });

    expect(() =>
      buildPrompt('marksheet', {
        image: { mimeType: 'image/gif', data: 'QUJDRA==' },
      })
    ).toThrow(PromptValidationError);

    expect(() =>
      buildPrompt('marksheet', {
        image: { mimeType: 'image/jpeg', data: 'not-valid-base64!!!' },
      })
    ).toThrow(PromptValidationError);

    expect(() =>
      buildPrompt('marksheet', {
        image: { mimeType: 'image/webp', data: 'A'.repeat(MAX_IMAGE_BASE64_LENGTH + 4) },
      })
    ).toThrow(PromptValidationError);

    const photoDoubt = buildPrompt('photo-doubt', {
      image: { mimeType: 'image/jpeg', data: 'QUJDRA==' },
      language: 'hi',
    });
    expect(photoDoubt.expectJson).toBe(true);
    expect(photoDoubt.image).toEqual({ mimeType: 'image/jpeg', data: 'QUJDRA==' });
    expect(photoDoubt.userPrompt).toContain('Hindi');
    expect(photoDoubt.systemPrompt).toContain('Do NOT solve');

    expect(() =>
      buildPrompt('photo-doubt', {
        image: { mimeType: 'image/svg+xml', data: 'QUJDRA==' },
      })
    ).toThrow(PromptValidationError);
  });
});
