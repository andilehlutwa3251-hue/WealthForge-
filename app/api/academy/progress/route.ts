import { NextResponse } from 'next/server';
import { COURSES_BY_ID } from '@/data/courses';
import { getCourseLessons } from '@/types/academy';

/**
 * DB-free academy progress API.
 *
 * The original module imported `next-auth`, `prisma`, `@/lib/auth`, and
 * `@/lib/prisma` — none of which exist in this repo. That made the route
 * (and therefore lesson completion) crash at request time. This replacement
 * keeps the same request/response contract but requires no database or auth
 * provider, so the end-to-end lesson flow works immediately.
 *
 * The client (`useAcademyProgress`) already persists progress to localStorage
 * and treats this endpoint as best-effort. When a real database + auth layer
 * is added later, swap the body of these handlers for the Prisma transaction
 * from the original module — the wire format is intentionally identical.
 */

export const runtime = 'nodejs';

/* ── GET /api/academy/progress ──────────────────────────────────────────
   Returns an empty-but-valid progress payload. The client hook owns the
   real state (localStorage); this endpoint is here so any direct fetch
   (e.g. AcademyStatsWidget) gets a 200 with the expected shape instead of
   a 401 or a crash.                                                       */
export async function GET() {
  return NextResponse.json({
    lessonProgress: [],
    courseProgress:  [],
    stats: {
      totalLessonsCompleted: 0,
      totalScoreEarned:      0,
      coursesCompleted:      0,
      coursesInProgress:     0,
      currentStreak:         0,
      longestStreak:         0,
    },
  });
}

/* ── POST /api/academy/progress ─────────────────────────────────────────
   Validates the lesson exists, computes the score with the same formula as
   the client hook, and echoes it back. No persistence server-side (the
   client persists locally); this simply confirms the completion was
   well-formed so the UI can react.                                        */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { courseId, lessonId, quizScore, actionDone, timeSpentSecs } = body as {
    courseId:      string;
    lessonId:      string;
    quizScore?:    number;
    actionDone?:   boolean;
    timeSpentSecs: number;
  };

  if (!courseId || !lessonId) {
    return NextResponse.json(
      { error: 'courseId and lessonId are required' },
      { status: 400 },
    );
  }

  const course = COURSES_BY_ID[courseId];
  if (!course) {
    return NextResponse.json({ error: 'Unknown course' }, { status: 404 });
  }

  const lesson = getCourseLessons(course).find(l => l.id === lessonId);
  if (!lesson) {
    return NextResponse.json({ error: 'Unknown lesson' }, { status: 404 });
  }

  // Same scoring logic as useAcademyProgress.markComplete.
  const quizPassed  = lesson.quiz ? (quizScore ?? 0) >= lesson.quiz.passMark : true;
  const actionBonus = actionDone ? (lesson.action?.scoreBonus ?? 0) : 0;
  const baseScore   = quizPassed ? lesson.scoreImpact : Math.floor(lesson.scoreImpact * 0.5);
  const scoreEarned = baseScore + actionBonus;

  return NextResponse.json({
    success:        true,
    scoreEarned,
    quizPassed,
    courseId,
    lessonId,
    timeSpentSecs:  timeSpentSecs ?? 0,
    // Hint to the client that a DB-backed implementation would set this
    // when the same lesson is POSTed twice. The localStorage hook already
    // guards against double-awards, so this is informational only.
    alreadyCompleted: false,
  });
}
