import type { MistakeEntry } from '../types/app';

export const DAY_MS = 86_400_000;
export const LEITNER_MIN_BOX = 1;
export const LEITNER_MAX_BOX = 5;

export const LEITNER_INTERVAL_DAYS: Record<number, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export type RecallOutcome = 'got-it' | 'missed-it';

export function clampLeitnerBox(value: unknown, fallback = LEITNER_MIN_BOX): number {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return Math.min(LEITNER_MAX_BOX, Math.max(LEITNER_MIN_BOX, value));
  }
  return fallback;
}

export function getLeitnerIntervalDays(box: number): number {
  const clamped = clampLeitnerBox(box);
  return LEITNER_INTERVAL_DAYS[clamped] ?? 1;
}

/**
 * Ensures any legacy or partial MistakeEntry has safe Leitner `box` and `nextReviewAt` fields.
 */
export function normalizeMistakeEntry(
  entry: MistakeEntry,
  now: Date = new Date()
): MistakeEntry & { box: number; nextReviewAt: string } {
  const defaultBox = entry.reviewed ? 2 : LEITNER_MIN_BOX;
  const box = clampLeitnerBox(entry.box, defaultBox);

  const hasValidNext =
    typeof entry.nextReviewAt === 'string' && Number.isFinite(Date.parse(entry.nextReviewAt));
  if (hasValidNext) {
    return {
      ...entry,
      box,
      nextReviewAt: entry.nextReviewAt as string,
    };
  }

  const createdMs = Date.parse(entry.createdAt);
  const baseMs = Number.isFinite(createdMs) ? createdMs : now.getTime();
  const nextReviewMs = entry.reviewed ? baseMs + getLeitnerIntervalDays(box) * DAY_MS : baseMs;

  return {
    ...entry,
    box,
    nextReviewAt: new Date(nextReviewMs).toISOString(),
  };
}

export function isMistakeDue(entry: MistakeEntry, now: Date = new Date()): boolean {
  const normalized = normalizeMistakeEntry(entry, now);
  const dueMs = Date.parse(normalized.nextReviewAt);
  return !Number.isFinite(dueMs) || dueMs <= now.getTime();
}

export function getDueMistakes(
  mistakes: readonly MistakeEntry[],
  now: Date = new Date()
): Array<MistakeEntry & { box: number; nextReviewAt: string }> {
  return mistakes
    .map((m) => normalizeMistakeEntry(m, now))
    .filter((m) => isMistakeDue(m, now))
    .sort((a, b) => {
      if (a.box !== b.box) return a.box - b.box;
      return Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt);
    });
}

export function scheduleMistakeReview(
  entry: MistakeEntry,
  outcome: RecallOutcome,
  now: Date = new Date()
): MistakeEntry & { box: number; nextReviewAt: string } {
  const normalized = normalizeMistakeEntry(entry, now);
  if (outcome === 'got-it') {
    const nextBox = Math.min(LEITNER_MAX_BOX, normalized.box + 1);
    const intervalDays = getLeitnerIntervalDays(nextBox);
    return {
      ...normalized,
      box: nextBox,
      nextReviewAt: new Date(now.getTime() + intervalDays * DAY_MS).toISOString(),
      reviewed: true,
    };
  }

  const intervalDays = getLeitnerIntervalDays(LEITNER_MIN_BOX);
  return {
    ...normalized,
    box: LEITNER_MIN_BOX,
    nextReviewAt: new Date(now.getTime() + intervalDays * DAY_MS).toISOString(),
    reviewed: false,
  };
}

export function daysUntilNextReview(entry: MistakeEntry, now: Date = new Date()): number {
  const normalized = normalizeMistakeEntry(entry, now);
  const diffMs = Date.parse(normalized.nextReviewAt) - now.getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return 0;
  return Math.max(1, Math.ceil(diffMs / DAY_MS));
}
