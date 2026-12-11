import { beforeEach, describe, expect, it } from 'vitest';
import {
  DAY_MS,
  LEITNER_INTERVAL_DAYS,
  LEITNER_MAX_BOX,
  LEITNER_MIN_BOX,
  daysUntilNextReview,
  getDueMistakes,
  isMistakeDue,
  normalizeMistakeEntry,
  scheduleMistakeReview,
} from '../../src/lib/spacedRepetition';
import { addMistake, loadProgress, reviewMistakeRecall } from '../../src/lib/storage';
import type { MistakeEntry } from '../../src/types/app';

function makeMistake(overrides: Partial<MistakeEntry> = {}): MistakeEntry {
  return {
    id: 'm-1',
    source: 'chapter-quiz',
    topic: 'Class 9 Science',
    question: 'What is the SI unit of force?',
    chosenAnswer: 'Joule',
    correctAnswer: 'Newton',
    explanation: 'Force is measured in Newtons (kg·m/s²).',
    createdAt: '2026-05-10T08:00:00.000Z',
    reviewed: false,
    ...overrides,
  };
}

describe('spacedRepetition Leitner scheduling', () => {
  it('normalizes legacy entries without box or nextReviewAt safely', () => {
    const now = new Date('2026-05-12T08:00:00.000Z');

    const unreviewed = normalizeMistakeEntry(makeMistake({ reviewed: false }), now);
    expect(unreviewed.box).toBe(1);
    expect(unreviewed.nextReviewAt).toBe('2026-05-10T08:00:00.000Z');
    expect(isMistakeDue(unreviewed, now)).toBe(true);

    const reviewed = normalizeMistakeEntry(makeMistake({ reviewed: true }), now);
    expect(reviewed.box).toBe(2);
    expect(Date.parse(reviewed.nextReviewAt)).toBe(
      Date.parse('2026-05-10T08:00:00.000Z') + LEITNER_INTERVAL_DAYS[2] * DAY_MS
    );
    expect(isMistakeDue(reviewed, now)).toBe(false);
    expect(daysUntilNextReview(reviewed, now)).toBe(1);
  });

  it('clamps out-of-range boxes and rejects invalid nextReviewAt strings safely', () => {
    const now = new Date('2026-05-12T08:00:00.000Z');
    const weird = normalizeMistakeEntry(
      makeMistake({ box: 99, nextReviewAt: 'not-a-date', reviewed: false }),
      now
    );
    expect(weird.box).toBe(LEITNER_MAX_BOX);
    expect(weird.nextReviewAt).toBe('2026-05-10T08:00:00.000Z');
  });

  it('promotes box and extends review interval on Got it, capped at Box 5', () => {
    const t0 = new Date('2026-05-10T09:00:00.000Z');
    let card: MistakeEntry = makeMistake({ box: 1, nextReviewAt: t0.toISOString() });

    card = scheduleMistakeReview(card, 'got-it', t0);
    expect(card.box).toBe(2);
    expect(card.reviewed).toBe(true);
    expect(Date.parse(card.nextReviewAt as string)).toBe(
      t0.getTime() + LEITNER_INTERVAL_DAYS[2] * DAY_MS
    );
    expect(isMistakeDue(card, t0)).toBe(false);

    // Promote through boxes 3 -> 4 -> 5 -> stays capped at 5
    const t1 = new Date(t0.getTime() + 3 * DAY_MS);
    card = scheduleMistakeReview(card, 'got-it', t1);
    expect(card.box).toBe(3);

    card = scheduleMistakeReview(card, 'got-it', t1);
    expect(card.box).toBe(4);

    card = scheduleMistakeReview(card, 'got-it', t1);
    expect(card.box).toBe(5);

    card = scheduleMistakeReview(card, 'got-it', t1);
    expect(card.box).toBe(LEITNER_MAX_BOX);
    expect(Date.parse(card.nextReviewAt as string)).toBe(
      t1.getTime() + LEITNER_INTERVAL_DAYS[5] * DAY_MS
    );
  });

  it('resets back to Box 1 with 1-day interval on Missed it', () => {
    const now = new Date('2026-05-15T10:00:00.000Z');
    const highBox = makeMistake({ box: 4, reviewed: true, nextReviewAt: now.toISOString() });

    const reset = scheduleMistakeReview(highBox, 'missed-it', now);
    expect(reset.box).toBe(LEITNER_MIN_BOX);
    expect(reset.reviewed).toBe(false);
    expect(Date.parse(reset.nextReviewAt)).toBe(now.getTime() + LEITNER_INTERVAL_DAYS[1] * DAY_MS);
    expect(isMistakeDue(reset, now)).toBe(false);
    expect(isMistakeDue(reset, new Date(now.getTime() + DAY_MS))).toBe(true);
  });

  it('filters and prioritizes due cards by lowest Leitner box then earliest review date', () => {
    const now = new Date('2026-05-15T10:00:00.000Z');
    const dueBox2 = makeMistake({
      id: 'b2',
      box: 2,
      nextReviewAt: '2026-05-14T10:00:00.000Z',
    });
    const dueBox1Newer = makeMistake({
      id: 'b1-new',
      box: 1,
      nextReviewAt: '2026-05-15T09:00:00.000Z',
    });
    const dueBox1Older = makeMistake({
      id: 'b1-old',
      box: 1,
      nextReviewAt: '2026-05-12T09:00:00.000Z',
    });
    const futureCard = makeMistake({
      id: 'future',
      box: 2,
      reviewed: true,
      nextReviewAt: '2026-05-20T10:00:00.000Z',
    });

    const due = getDueMistakes([futureCard, dueBox2, dueBox1Newer, dueBox1Older], now);
    expect(due.map((m) => m.id)).toEqual(['b1-old', 'b1-new', 'b2']);
  });
});

describe('reviewMistakeRecall storage integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes new mistakes in Box 1 due immediately and updates progress via recall grading', () => {
    const afterAdd = addMistake({
      source: 'daily-question',
      topic: 'Class 8 Science',
      question: 'Which gas is needed for combustion?',
      chosenAnswer: 'Nitrogen',
      correctAnswer: 'Oxygen',
      explanation: 'Oxygen supports burning.',
    });
    expect(afterAdd.mistakes).toHaveLength(1);
    const id = afterAdd.mistakes[0].id;
    expect(afterAdd.mistakes[0].box).toBe(1);
    expect(isMistakeDue(afterAdd.mistakes[0])).toBe(true);

    const gradeTime = new Date('2026-05-20T12:00:00.000Z');
    reviewMistakeRecall(id, 'got-it', gradeTime);
    const afterGotIt = loadProgress().mistakes[0];
    expect(afterGotIt.box).toBe(2);
    expect(afterGotIt.reviewed).toBe(true);
    expect(isMistakeDue(afterGotIt, gradeTime)).toBe(false);

    reviewMistakeRecall(id, 'missed-it', gradeTime);
    const afterMissed = loadProgress().mistakes[0];
    expect(afterMissed.box).toBe(1);
    expect(afterMissed.reviewed).toBe(false);
  });
});
