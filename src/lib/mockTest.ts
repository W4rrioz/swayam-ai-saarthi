import { DAILY_QUESTIONS, getChapterPack, getSubjectsForLevel } from '../data/classData';
import { loadCachedChapterPack } from './storage';
import type { AssessmentQuestion, ClassLevel } from '../types/app';

export interface MockTestQuestion extends AssessmentQuestion {
  topicLabel: string;
}

export interface GeneratedMockTest {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: ClassLevel;
  subjectId: string;
  subjectName: string;
  durationMinutes: number;
  description: string;
  questions: MockTestQuestion[];
}

export function getAvailableSubjectMockQuestions(params: {
  level: ClassLevel;
  subjectId: string;
  includeCachedPacks?: boolean;
}): MockTestQuestion[] {
  const subject = getSubjectsForLevel(params.level).find((s) => s.id === params.subjectId);
  if (!subject) return [];

  const collected: MockTestQuestion[] = [];
  const seen = new Set<string>();

  const pushQuestion = (q: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    topicLabel: string;
  }) => {
    const cleanText = q.question.trim();
    const key = cleanText.toLowerCase();
    if (!cleanText || seen.has(key)) return;
    if (!Array.isArray(q.options) || q.options.length < 2) return;
    if (
      !Number.isInteger(q.correctIndex) ||
      q.correctIndex < 0 ||
      q.correctIndex >= q.options.length
    ) {
      return;
    }
    seen.add(key);
    collected.push({
      id: q.id,
      question: cleanText,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      topicLabel: q.topicLabel,
    });
  };

  for (const ch of subject.chapters) {
    const prebuilt = getChapterPack(ch.id);
    if (prebuilt?.quiz) {
      prebuilt.quiz.forEach((q, idx) => {
        pushQuestion({
          id: `mock-${ch.id}-p-${idx}`,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          topicLabel: `Class ${params.level} ${subject.name} — Ch ${ch.number}: ${ch.title}`,
        });
      });
    }

    if (params.includeCachedPacks !== false) {
      const cached = loadCachedChapterPack(ch.id);
      if (cached?.quiz) {
        cached.quiz.forEach((q, idx) => {
          pushQuestion({
            id: `mock-${ch.id}-c-${idx}`,
            question: q.question,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            topicLabel: `Class ${params.level} ${subject.name} — Ch ${ch.number}: ${ch.title}`,
          });
        });
      }
    }
  }

  for (const dq of DAILY_QUESTIONS) {
    if (dq.level === params.level && dq.subject.toLowerCase() === subject.name.toLowerCase()) {
      pushQuestion({
        id: `mock-${dq.id}`,
        question: dq.question,
        options: dq.options,
        correctIndex: dq.correctIndex,
        explanation: dq.explanation,
        topicLabel: `Class ${params.level} ${subject.name} — ${dq.chapterTitle}`,
      });
    }
  }

  return collected;
}

export function buildSubjectMockTest(params: {
  level: ClassLevel;
  subjectId: string;
  maxQuestions?: number;
  includeCachedPacks?: boolean;
}): GeneratedMockTest | null {
  const subject = getSubjectsForLevel(params.level).find((s) => s.id === params.subjectId);
  if (!subject) return null;

  const pool = getAvailableSubjectMockQuestions(params);
  if (pool.length === 0) return null;

  const cap =
    typeof params.maxQuestions === 'number' && params.maxQuestions > 0
      ? Math.min(params.maxQuestions, pool.length)
      : pool.length;
  const selected = pool.slice(0, cap);
  const durationMinutes = Math.max(2, Math.ceil(selected.length * 1.5));

  return {
    id: `mock-c${params.level}-${subject.id}`,
    slug: `mock-c${params.level}-${subject.id}`,
    title: `Class ${params.level} ${subject.name} Mock Test`,
    category: `Class ${params.level} · ${subject.name}`,
    level: params.level,
    subjectId: subject.id,
    subjectName: subject.name,
    durationMinutes,
    description: `Timed mock test built from Class ${params.level} ${subject.name} chapter quizzes and daily practice questions.`,
    questions: selected,
  };
}
