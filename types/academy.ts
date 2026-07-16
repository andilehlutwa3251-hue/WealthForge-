// ─────────────────────────────────────────────────────────────────────
// WealthForge Academy — domain model
// Self-contained: no external (auth/db) dependencies.
// ─────────────────────────────────────────────────────────────────────

export type WealthBand = 'STARTER' | 'BUILDER' | 'FORGER' | 'ELITE';

export const BAND_RANGES: Record<WealthBand, { min: number; max: number; label: string }> = {
  STARTER: { min: 0,   max: 250,  label: 'Starter'  },
  BUILDER: { min: 251, max: 500,  label: 'Builder'  },
  FORGER:  { min: 501, max: 750,  label: 'Forger'   },
  ELITE:   { min: 751, max: 1000, label: 'Elite'    },
};

export function getBand(score: number): WealthBand {
  if (score <= 250) return 'STARTER';
  if (score <= 500) return 'BUILDER';
  if (score <= 750) return 'FORGER';
  return 'ELITE';
}

// ─────────────────────────────────────────────────────────────────────
// Content types
// ─────────────────────────────────────────────────────────────────────
export type ContentType = 'article' | 'video' | 'interactive' | 'quiz' | 'action';
export type Difficulty  = 'foundation' | 'intermediate' | 'advanced' | 'mastery';

export type CourseCategory =
  | 'budgeting'
  | 'debt'
  | 'investing'
  | 'tax'
  | 'saving'
  | 'credit'
  | 'property'
  | 'retirement'
  | 'protection'
  | 'mindset';

// ─────────────────────────────────────────────────────────────────────
// Lesson
// ─────────────────────────────────────────────────────────────────────
export interface Lesson {
  id:           string;
  courseId:     string;
  title:        string;
  slug:         string;
  description:  string;
  type:         ContentType;
  durationMins: number;
  scoreImpact:  number;          // Wealth Score points awarded on completion
  content:      LessonContent;
  quiz?:        Quiz;
  action?:      RealWorldAction;
  order:        number;
}

export interface LessonContent {
  body:          string;         // Markdown
  keyTakeaways:  string[];
  saContext?:    string;         // SA-specific callout (SARS, POPIA, JSE etc)
  tools?:        ExternalTool[];
}

export interface ExternalTool {
  name: string;
  url:  string;
  note: string;
}

// ─────────────────────────────────────────────────────────────────────
// Quiz
// ─────────────────────────────────────────────────────────────────────
export interface Quiz {
  questions: QuizQuestion[];
  passMark:  number;             // percentage
}

export interface QuizQuestion {
  id:       string;
  question: string;
  options:  string[];
  correct:  number;              // index
  explain:  string;
}

// ─────────────────────────────────────────────────────────────────────
// Real-world action
// ─────────────────────────────────────────────────────────────────────
export interface RealWorldAction {
  title:       string;
  description: string;
  steps:       string[];
  verifyHint:  string;           // How the user proves completion
  scoreBonus:  number;
}

// ─────────────────────────────────────────────────────────────────────
// Module
// ─────────────────────────────────────────────────────────────────────
export interface Module {
  id:          string;
  courseId:    string;
  title:       string;
  description: string;
  lessons:     Lesson[];
  order:       number;
}

// ─────────────────────────────────────────────────────────────────────
// Course
// totalLessons / totalMins are optional in source data; when omitted they
// are computed from modules. This keeps declared totals honest.
// ─────────────────────────────────────────────────────────────────────
export interface Course {
  id:             string;
  title:          string;
  slug:           string;
  tagline:        string;
  description:    string;
  category:       CourseCategory;
  targetBand:     WealthBand[];   // which Wealth Score bands this unlocks for
  difficulty:     Difficulty;
  totalMins?:     number;         // computed if omitted
  totalLessons?:  number;         // computed if omitted
  scoreImpact:    number;         // max Wealth Score points for this course
  modules:        Module[];
  prerequisites:  string[];       // course IDs
  icon:           string;         // emoji
  featured:       boolean;
  saRelevant:     boolean;        // explicitly SA-focused
  tags:           string[];
}

/** Flatten all lessons across a course's modules (in order). */
export function getCourseLessons(course: Course): Lesson[] {
  return [...course.modules]
    .sort((a, b) => a.order - b.order)
    .flatMap(m => [...m.lessons].sort((a, b) => a.order - b.order));
}

/** Resolved (computed) totals for a course. */
export function getCourseTotals(course: Course): { totalLessons: number; totalMins: number } {
  const lessons = getCourseLessons(course);
  return {
    totalLessons: course.totalLessons ?? lessons.length,
    totalMins:    course.totalMins    ?? lessons.reduce((a, l) => a + l.durationMins, 0),
  };
}

// ─────────────────────────────────────────────────────────────────────
// Learning Path
// ─────────────────────────────────────────────────────────────────────
export interface LearningPath {
  band:        WealthBand;
  title:       string;
  description: string;
  courses:     string[];          // ordered course IDs
  unlockScore: number;
}

// ─────────────────────────────────────────────────────────────────────
// User Progress
// ─────────────────────────────────────────────────────────────────────
export interface UserProgress {
  userId:          string;
  courseId:        string;
  lessonId:        string;
  completedAt:     Date;
  quizScore?:      number;
  actionCompleted: boolean;
  scoreEarned:     number;
}

export interface CourseProgress {
  courseId:         string;
  lessonsCompleted: number;
  totalLessons:     number;
  scoreEarned:      number;
  maxScore:         number;
  pct:              number;
  completedAt?:     Date;
}

export interface AcademyStats {
  totalLessonsCompleted: number;
  totalScoreEarned:      number;
  coursesCompleted:      number;
  coursesInProgress:     number;
  currentStreak:         number;   // days
  longestStreak:         number;
}

/** A single persisted lesson-completion record (localStorage shape). */
export interface LessonProgressRecord {
  courseId:    string;
  lessonId:    string;
  completedAt: string;            // ISO date
  quizScore?:  number;
  quizPassed:  boolean;
  actionDone:  boolean;
  scoreEarned: number;
}
