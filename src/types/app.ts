export type ThemeMode = 'millennial' | 'genz';

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'mr'
  | 'te'
  | 'ta'
  | 'gu'
  | 'kn'
  | 'ml'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur';

export type ClassLevel = 8 | 9 | 10 | 11 | 12;

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  youtubeId?: string;
  summary: string;
  type: 'video' | 'reading' | 'practice';
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: CourseLesson[];
}

export interface Course {
  slug: string;
  id: string;
  title: string;
  category: string;
  provider: string;
  city: string;
  mode: 'Online' | 'Offline' | 'Hybrid';
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  isFree: boolean;
  priceLabel: string;
  language: string;
  description: string;
  outcomes: string[];
  thumbnailUrl: string;
  youtubeId?: string;
  modules: CourseModule[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterNoteSection {
  heading: string;
  points: string[];
}

export interface ChapterPack {
  notes: ChapterNoteSection[];
  quiz: QuizQuestion[];
}

export interface ClassChapter {
  id: string;
  number: number;
  title: string;
  level: ClassLevel;
  subjectId: string;
  subject: string;
  youtubeId?: string;
  youtubeTitle?: string;
  pack?: ChapterPack;
}

export interface ClassSubject {
  id: string;
  code: string;
  name: string;
  chapters: ClassChapter[];
}

export interface DailyQuestion {
  id: string;
  level: ClassLevel;
  subject: string;
  chapterTitle: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BlackboardStep {
  board: string;
  say: string;
}

export interface BlackboardSolution {
  given: string[];
  formula: string;
  steps: BlackboardStep[];
  answer: string;
  tip?: string;
}

export interface StudyPlanTask {
  id: string;
  title: string;
  subjectOrSkill: string;
  date: string; // YYYY-MM-DD
  minutes: number;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
  notes?: string;
}

export interface ExamTarget {
  name: string;
  date: string; // YYYY-MM-DD
}

export interface MistakeEntry {
  id: string;
  source: 'chapter-quiz' | 'assessment' | 'daily-question' | 'practice';
  topic: string;
  question: string;
  chosenAnswer: string;
  correctAnswer: string;
  explanation: string;
  createdAt: string;
  reviewed: boolean;
  box?: number;
  nextReviewAt?: string;
}

export interface SkillTopic {
  slug: string;
  name: string;
  category: string;
  summary: string;
  demandNote: string;
  estimatedHours: number;
  starterGoals: string[];
}

export interface SkillModule {
  index: number;
  title: string;
  minutes: number;
  concept: string;
  topics?: string[];
  summaryNotes?: string[];
  exampleSnippet?: string;
  commonMistake?: string;
  practiceTask: string;
  checkQuestion: string;
}

export interface SkillPlan {
  slug: string;
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  goal?: string;
  overview: string;
  keyTopics?: string[];
  summarySheet?: string[];
  schemaVersion?: number;
  isAiCustom?: boolean;
  modules: SkillModule[];
  createdAt: string;
}

export interface SkillSyllabusModule {
  title: string;
  minutes: number;
  concept: string;
  topics: string[];
  summaryNotes: string[];
  exampleSnippet?: string;
  commonMistake?: string;
  practiceTask: string;
  checkQuestion: string;
}

export interface SkillSyllabusEntry {
  overview: string;
  keyTopics: string[];
  summarySheet: string[];
  modules: SkillSyllabusModule[];
}

export interface CoachSubjectMark {
  subject: string;
  scored: number;
  max: number;
}

export interface CoachProfile {
  mode: 'school' | 'college' | 'skill';
  level: string;
  stream?: string;
  marks: CoachSubjectMark[];
  interests: string[];
  goal: string;
  city: string;
  language: LanguageCode;
  budget: 'free' | 'under-1000' | 'under-3000' | 'any';
  learningMode: 'online' | 'offline' | 'hybrid' | 'any';
  updatedAt: string;
}

export interface CoachSubjectAnalysis {
  subject: string;
  scored: number;
  max: number;
  percent: number;
  band: 'strong' | 'steady' | 'focus';
  note: string;
}

export interface CoachWeeklySlot {
  day: string;
  focus: string;
  task: string;
  minutes: number;
}

export interface CoachCareerPath {
  title: string;
  fitReason: string;
  nextStep: string;
  horizon: string;
}

export interface CoachCourseRec {
  title: string;
  reason: string;
  courseSlug?: string;
  isFree: boolean;
}

export interface CoachPlan {
  generatedAt: string;
  isOfflineTemplate?: boolean;
  snapshot: {
    overallPercent: number | null;
    summary: string;
  };
  strengths: string[];
  focusAreas: Array<{
    subject: string;
    why: string;
    firstStep: string;
  }>;
  nextActions: string[];
  encouragement: string;
  timeManagement: string[];
  subjects: CoachSubjectAnalysis[];
  weeklySchedule: CoachWeeklySlot[];
  quizzes: QuizQuestion[];
  recommendedCourses: CoachCourseRec[];
  careerPaths: CoachCareerPath[];
}

export interface AppPreferences {
  themeMode: ThemeMode;
  language: LanguageCode;
  voiceGuidance: boolean;
  highContrast: boolean;
  dyslexiaFont: boolean;
  reducedMotion: boolean;
  textScale: number; // 0.9 to 1.35
  geminiApiKeyOptional: string;
}

export interface ChapterQuizResult {
  best: number;
  total: number;
  lastAttemptAt: string;
}

export interface AssessmentScore {
  assessmentId: string;
  title: string;
  score: number;
  total: number;
  takenAt: string;
}

export interface EarnedBadge {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
}

export interface LearningProgress {
  enrolledCourseSlugs: string[];
  completedLessonIds: string[];
  lessonNotes: Record<string, string>;
  lessonBookmarks: string[];
  chapterQuizScores: Record<string, ChapterQuizResult>;
  badges: EarnedBadge[];
  dailyStreak: {
    count: number;
    lastDate: string | null;
  };
  assessmentScores: AssessmentScore[];
  mistakes: MistakeEntry[];
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SkillAssessment {
  id: string;
  slug: string;
  title: string;
  category: string;
  durationMinutes: number;
  description: string;
  questions: AssessmentQuestion[];
}

export interface SarthiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  board?: BlackboardSolution;
  usedFallback?: boolean;
  timestamp: string;
}

export type AiMode = 'chat' | 'tutor' | 'coach' | 'mentor';
