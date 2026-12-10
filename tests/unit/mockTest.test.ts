import { beforeEach, describe, expect, it } from 'vitest';
import { buildSubjectMockTest, getAvailableSubjectMockQuestions } from '../../src/lib/mockTest';
import {
  addMistake,
  loadProgress,
  recordAssessmentScore,
  saveCachedChapterPack,
} from '../../src/lib/storage';

describe('buildSubjectMockTest and getAvailableSubjectMockQuestions', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('combines prebuilt chapter quizzes and matching daily questions with bounded count and timer', () => {
    const allPool = getAvailableSubjectMockQuestions({
      level: 8,
      subjectId: 'science',
    });
    // Class 8 Science has 15 chapter quiz questions + 4 Science daily questions in classData.ts
    expect(allPool.length).toBeGreaterThanOrEqual(19);
    expect(
      allPool.every((q) => q.options.length >= 2 && q.topicLabel.includes('Class 8 Science'))
    ).toBe(true);

    const capped = buildSubjectMockTest({
      level: 8,
      subjectId: 'science',
      maxQuestions: 5,
    });
    expect(capped).not.toBeNull();
    expect(capped?.id).toBe('mock-c8-science');
    expect(capped?.title).toBe('Class 8 Science Mock Test');
    expect(capped?.questions).toHaveLength(5);
    expect(capped?.durationMinutes).toBe(8);
  });

  it('includes cached localStorage chapter pack questions and deduplicates identical prompts', () => {
    const baseCount = getAvailableSubjectMockQuestions({
      level: 9,
      subjectId: 'mathematics',
    }).length;

    saveCachedChapterPack('c9-math-01', {
      notes: [{ heading: 'Number Systems', points: ['Rational and irrational numbers'] }],
      quiz: [
        {
          question: 'Between any two distinct rational numbers, how many rational numbers exist?',
          options: ['Infinitely many', 'Only one', 'None', 'Exactly ten'],
          correctIndex: 0,
          explanation: 'The rationals are dense on the number line.',
        },
        {
          // Duplicate question text (different case/whitespace) must be deduped
          question:
            '  between any two distinct rational numbers, how many rational numbers exist? ',
          options: ['Infinitely many', 'Zero', 'One', 'Two'],
          correctIndex: 0,
          explanation: 'Duplicate.',
        },
      ],
    });

    const expanded = getAvailableSubjectMockQuestions({
      level: 9,
      subjectId: 'mathematics',
    });
    expect(expanded.length).toBe(baseCount + 1);
  });

  it('returns null honestly for subjects without offline quiz or daily questions', () => {
    const empty = buildSubjectMockTest({
      level: 9,
      subjectId: 'social-science',
    });
    expect(empty).toBeNull();
  });

  it('records mock test score and logs missed questions using recordAssessmentScore and addMistake', () => {
    const mock = buildSubjectMockTest({
      level: 8,
      subjectId: 'mathematics',
      maxQuestions: 4,
    });
    expect(mock).not.toBeNull();
    if (!mock) return;

    const first = mock.questions[0];
    addMistake({
      source: 'assessment',
      topic: first.topicLabel,
      question: first.question,
      chosenAnswer: first.options[(first.correctIndex + 1) % first.options.length],
      correctAnswer: first.options[first.correctIndex],
      explanation: first.explanation,
    });

    const updated = recordAssessmentScore({
      assessmentId: mock.id,
      title: mock.title,
      score: 3,
      total: mock.questions.length,
      takenAt: '2026-06-01T10:00:00.000Z',
    });

    expect(updated.assessmentScores[0]).toMatchObject({
      assessmentId: 'mock-c8-mathematics',
      score: 3,
      total: 4,
    });
    expect(loadProgress().mistakes[0].topic).toBe(first.topicLabel);
  });
});
