import type { LearningProgress } from '../types/app';

export function awardBadgesIfEligibleOrNormalize(progress: LearningProgress): LearningProgress {
  return {
    enrolledCourseSlugs: Array.isArray(progress.enrolledCourseSlugs)
      ? progress.enrolledCourseSlugs
      : [],
    completedLessonIds: Array.isArray(progress.completedLessonIds)
      ? progress.completedLessonIds
      : [],
    lessonNotes: progress.lessonNotes ?? {},
    lessonBookmarks: Array.isArray(progress.lessonBookmarks) ? progress.lessonBookmarks : [],
    chapterQuizScores: progress.chapterQuizScores ?? {},
    badges: Array.isArray(progress.badges) ? progress.badges : [],
    dailyStreak: progress.dailyStreak ?? { count: 0, lastDate: null },
    assessmentScores: Array.isArray(progress.assessmentScores) ? progress.assessmentScores : [],
    mistakes: Array.isArray(progress.mistakes) ? progress.mistakes : [],
  };
}
