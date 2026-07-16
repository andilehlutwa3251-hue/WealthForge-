import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  CourseProgress,
  AcademyStats,
  LessonProgressRecord,
} from '../types/academy';
import { ALL_COURSES, COURSES_BY_ID } from '../data/courses';
import { getCourseLessons, getCourseTotals } from '../types/academy';

// ─────────────────────────────────────────────────────────────────────
// Persistence (localStorage). In production this would be the API/DB; the
// shape mirrors the API response so swapping in the network layer later is
// a drop-in change.
// ─────────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'wf_academy_progress_v1';
const STREAK_KEY  = 'wf_academy_streak_v1';

interface StreakRecord {
  currentStreak: number;
  longestStreak: number;
  lastActivityAt: string; // ISO date (day, not time)
  totalDays:     number;
}

const DEFAULT_STATS: AcademyStats = {
  totalLessonsCompleted: 0,
  totalScoreEarned:      0,
  coursesCompleted:      0,
  coursesInProgress:     0,
  currentStreak:         0,
  longestStreak:         0,
};

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function readRecords(): LessonProgressRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LessonProgressRecord[]) : [];
  } catch {
    return [];
  }
}

function writeRecords(records: LessonProgressRecord[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    /* storage may be unavailable (private mode) — fail silently */
  }
}

function readStreak(): StreakRecord | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    return raw ? (JSON.parse(raw) as StreakRecord) : null;
  } catch {
    return null;
  }
}

function writeStreak(streak: StreakRecord): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
  } catch {
    /* ignore */
  }
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function diffDays(a: Date, b: Date): number {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86_400_000);
}

/** Update streak for a new activity today (idempotent within the same day). */
function bumpStreak(): StreakRecord {
  const now    = new Date();
  const today  = startOfDay(now);
  const prev   = readStreak();

  if (!prev) {
    const rec: StreakRecord = {
      currentStreak: 1,
      longestStreak: 1,
      lastActivityAt: today.toISOString(),
      totalDays:      1,
    };
    writeStreak(rec);
    return rec;
  }

  const last = startOfDay(new Date(prev.lastActivityAt));
  const d    = diffDays(today, last);

  // Same day → no change.
  if (d === 0) return prev;

  const newStreak = d === 1 ? prev.currentStreak + 1 : 1;
  const rec: StreakRecord = {
    currentStreak: newStreak,
    longestStreak: Math.max(newStreak, prev.longestStreak),
    lastActivityAt: today.toISOString(),
    totalDays:      prev.totalDays + 1,
  };
  writeStreak(rec);
  return rec;
}

// ─────────────────────────────────────────────────────────────────────
// Derived state from raw records
// ─────────────────────────────────────────────────────────────────────

function buildCourseProgress(records: LessonProgressRecord[]): Record<string, CourseProgress> {
  const byCourse: Record<string, LessonProgressRecord[]> = {};
  for (const r of records) {
    (byCourse[r.courseId] ??= []).push(r);
  }

  const out: Record<string, CourseProgress> = {};
  for (const course of ALL_COURSES) {
    const recs     = byCourse[course.id] ?? [];
    const { totalLessons, totalMins: _ } = getCourseTotals(course);
    const done     = recs.length;
    const score    = recs.reduce((a, r) => a + r.scoreEarned, 0);
    const pct      = totalLessons > 0 ? Math.round((done / totalLessons) * 100) : 0;
    const completedAt = pct === 100
      ? new Date(recs.reduce((a, r) => (a > r.completedAt ? a : r.completedAt), recs[0]?.completedAt ?? ''))
      : undefined;

    out[course.id] = {
      courseId:         course.id,
      lessonsCompleted: done,
      totalLessons,
      scoreEarned:      score,
      maxScore:         course.scoreImpact,
      pct,
      completedAt,
    };
  }
  return out;
}

function buildStats(
  courseProgress: Record<string, CourseProgress>,
  records: LessonProgressRecord[],
): AcademyStats {
  const all = Object.values(courseProgress);
  return {
    totalLessonsCompleted: records.length,
    totalScoreEarned:      all.reduce((a, c) => a + c.scoreEarned, 0),
    coursesCompleted:      all.filter(c => c.pct === 100).length,
    coursesInProgress:     all.filter(c => c.pct > 0 && c.pct < 100).length,
    currentStreak:         readStreak()?.currentStreak ?? 0,
    longestStreak:         readStreak()?.longestStreak ?? 0,
  };
}

// ─────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────

interface ProgressState {
  courseProgress:   Record<string, CourseProgress>;
  stats:            AcademyStats;
  completedLessonIds: Set<string>;
  loading:          boolean;
  error:            string | null;
}

export function useAcademyProgress() {
  const [state, setState] = useState<ProgressState>({
    courseProgress:     {},
    stats:              DEFAULT_STATS,
    completedLessonIds: new Set<string>(),
    loading:            true,
    error:              null,
  });

  // Re-hydrate from localStorage. Runs only on the client.
  const refresh = useCallback(() => {
    const records = readRecords();
    const courseProgress = buildCourseProgress(records);
    const completedLessonIds = new Set(records.map(r => r.lessonId));
    setState({
      courseProgress,
      stats: buildStats(courseProgress, records),
      completedLessonIds,
      loading: false,
      error:   null,
    });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  // Keep multiple tabs / components in sync.
  useEffect(() => {
    if (!isBrowser()) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === STREAK_KEY) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const markComplete = useCallback(
    async (
      courseId:    string,
      lessonId:    string,
      quizScore?:  number,
      actionDone?: boolean,
      timeSpentSecs = 0,
    ) => {
      const course = COURSES_BY_ID[courseId];
      const lesson = course
        ? getCourseLessons(course).find(l => l.id === lessonId)
        : undefined;

      if (!course || !lesson) {
        return { error: 'Unknown course or lesson' };
      }

      const records = readRecords();
      const existing = records.find(r => r.lessonId === lessonId);

      // Idempotent: re-completion does not double-award.
      if (existing) {
        return { alreadyCompleted: true, scoreEarned: existing.scoreEarned };
      }

      const quizPassed  = lesson.quiz ? (quizScore ?? 0) >= lesson.quiz.passMark : true;
      const actionBonus = actionDone ? (lesson.action?.scoreBonus ?? 0) : 0;
      const baseScore   = quizPassed ? lesson.scoreImpact : Math.floor(lesson.scoreImpact * 0.5);
      const scoreEarned = baseScore + actionBonus;

      const record: LessonProgressRecord = {
        courseId,
        lessonId,
        completedAt: new Date().toISOString(),
        quizScore,
        quizPassed,
        actionDone: actionDone ?? false,
        scoreEarned,
      };

      writeRecords([...records, record]);
      bumpStreak();

      // Optimistic local refresh.
      refresh();

      // Best-effort sync to the server API (no DB required server-side).
      try {
        await fetch('/api/academy/progress', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({
            courseId, lessonId, quizScore, actionDone, timeSpentSecs,
          }),
        });
      } catch {
        /* offline / API unavailable — progress is already persisted locally */
      }

      return { success: true, scoreEarned, quizPassed };
    },
    [refresh],
  );

  const getCourseProgress = useCallback(
    (courseId: string): CourseProgress | null => state.courseProgress[courseId] ?? null,
    [state.courseProgress],
  );

  // FIXED: previously this returned true whenever *any* course had >0
  // completed lessons. Now it checks the actual completed-lesson set.
  const isLessonComplete = useCallback(
    (lessonId: string): boolean => state.completedLessonIds.has(lessonId),
    [state.completedLessonIds],
  );

  const totalScoreEarned = useMemo(
    () => state.stats.totalScoreEarned,
    [state.stats.totalScoreEarned],
  );

  return {
    ...state,
    totalScoreEarned,
    markComplete,
    getCourseProgress,
    isLessonComplete,
    refresh,
  };
}
