'use client';

import { useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { COURSES_BY_ID } from '../../../../data/courses';
import { getCourseLessons, getCourseTotals } from '../../../../types/academy';
import { useAcademyProgress } from '../../../../hooks/useAcademyProgress';
import type { Module, Lesson } from '../../../../types/academy';

const T = {
  bg:         'var(--wf-bg)',
  bgCard:     'var(--wf-bg-card)',
  bgCardHvr:  '#131318',
  border:     'var(--wf-border)',
  borderGold: 'var(--wf-border-gold)',
  gold:       'var(--wf-gold)',
  goldDim:    'var(--wf-gold-dim)',
  text:       'var(--wf-text)',
  textMuted:  'var(--wf-text-muted)',
  textDim:    'var(--wf-text-dim)',
  mono:       'var(--wf-mono)',
  serif:      'var(--wf-serif)',
  sans:       'var(--wf-sans)',
  green:      '#22C55E',
} as const;

const TYPE_ICON: Record<string, string> = {
  article:     '📖',
  video:       '🎬',
  interactive: '⚡',
  quiz:        '🧠',
  action:      '🎯',
};

interface LessonRowProps {
  lesson:    Lesson;
  completed: boolean;
  locked:    boolean;
  current:   boolean;
  onClick:   () => void;
}

function LessonRow({ lesson, completed, locked, current, onClick }: LessonRowProps) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={locked}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display:    'flex',
        alignItems: 'center',
        gap:        14,
        width:      '100%',
        padding:    '14px 16px',
        background: current
          ? T.goldDim
          : hov && !locked ? T.bgCardHvr : 'transparent',
        border:       `1px solid ${current ? T.borderGold : 'transparent'}`,
        borderRadius: 10,
        cursor:       locked ? 'not-allowed' : 'pointer',
        opacity:      locked ? 0.4 : 1,
        transition:   'all 0.15s',
        textAlign:    'left',
      }}
    >
      {/* Status indicator */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        background: completed ? T.green : current ? T.goldDim : T.bgCard,
        border:     `1.5px solid ${completed ? T.green : current ? T.gold : T.border}`,
        display:    'flex', alignItems: 'center', justifyContent: 'center',
        fontSize:   12,
      }}>
        {completed ? '✓' : locked ? '🔒' : TYPE_ICON[lesson.type] ?? '📖'}
      </div>

      {/* Title + meta */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize:   14, fontWeight: 600, color: completed ? T.textMuted : T.text,
          textDecoration: completed ? 'line-through' : 'none',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {lesson.title}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 2 }}>
          <span style={{ fontFamily: T.mono, fontSize: 10, color: T.textDim }}>
            {lesson.durationMins} min
          </span>
          {lesson.quiz && (
            <span style={{ fontFamily: T.mono, fontSize: 10, color: T.textDim }}>quiz</span>
          )}
          {lesson.action && (
            <span style={{ fontFamily: T.mono, fontSize: 10, color: T.textDim }}>action</span>
          )}
        </div>
      </div>

      {/* Score badge */}
      <div style={{
        fontFamily: T.mono, fontSize: 10, color: T.gold,
        background: T.goldDim, border: `1px solid ${T.borderGold}`,
        borderRadius: 4, padding: '2px 8px', flexShrink: 0,
      }}>
        +{lesson.scoreImpact}
      </div>
    </button>
  );
}

function ModuleSection({
  module: mod,
  completedLessonIds,
  currentLessonId,
  onSelectLesson,
}: {
  module:             Module;
  completedLessonIds: Set<string>;
  currentLessonId:    string | null;
  onSelectLesson:     (lessonId: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const done  = mod.lessons.filter(l => completedLessonIds.has(l.id)).length;
  const total = mod.lessons.length;

  return (
    <div style={{
      background: T.bgCard, border: `1px solid ${T.border}`,
      borderRadius: 12, overflow: 'hidden', marginBottom: 12,
    }}>
      {/* Module header */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 16px', background: 'transparent', border: 'none',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: T.text }}>{mod.title}</div>
          <div style={{
            fontFamily: T.mono, fontSize: 10, color: T.textDim,
            marginTop: 2, letterSpacing: '0.06em',
          }}>
            {done}/{total} LESSONS
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Mini progress */}
          <div style={{
            width: 60, height: 4, background: T.border, borderRadius: 2, overflow: 'hidden',
          }}>
            <div style={{
              width:      `${total > 0 ? (done / total) * 100 : 0}%`,
              height:     '100%',
              background: done === total ? T.green : T.gold,
              borderRadius: 2,
              transition: 'width 0.4s ease',
            }} />
          </div>
          <span style={{ color: T.textDim, fontSize: 12 }}>{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {/* Lessons */}
      {open && (
        <div style={{ padding: '0 8px 8px' }}>
          {mod.lessons.map((lesson, idx) => {
            // Locked if the previous lesson in the same module isn't done.
            const prevDone = idx === 0 || completedLessonIds.has(mod.lessons[idx - 1].id);
            return (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                completed={completedLessonIds.has(lesson.id)}
                locked={!prevDone && idx > 0}
                current={lesson.id === currentLessonId}
                onClick={() => onSelectLesson(lesson.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

interface CoursePageProps {
  params: Promise<{ courseId: string }>;
}

export default function CoursePage({ params }: CoursePageProps) {
  const router = useRouter();
  const [resolvedCourseId, setResolvedCourseId] = useState<string | null>(null);

  // Next.js 15: `params` is a Promise — must be awaited/unwrapped on the client.
  // We read it once in an effect and store the value in state.
  useState(() => {
    params.then(p => setResolvedCourseId(p.courseId));
    return undefined;
  });

  const { completedLessonIds, isLessonComplete, getCourseProgress, loading } =
    useAcademyProgress();

  const courseId = resolvedCourseId ?? '';
  const course = COURSES_BY_ID[courseId];

  // Current lesson = first incomplete lesson (the natural "up next" pointer).
  const allLessons = course ? getCourseLessons(course) : [];
  const currentLessonId = allLessons.find(l => !isLessonComplete(l.id))?.id ?? null;

  if (!course) {
    const notFound: CSSProperties = {
      minHeight: '100vh', background: T.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    };
    return (
      <div style={notFound}>
        <p style={{ color: T.textMuted, fontFamily: T.sans }}>
          {loading ? 'Loading…' : 'Course not found.'}
        </p>
      </div>
    );
  }

  const totals    = getCourseTotals(course);
  const totalDone = allLessons.filter(l => completedLessonIds.has(l.id)).length;
  const pct       = totals.totalLessons > 0
    ? Math.round((totalDone / totals.totalLessons) * 100)
    : 0;

  const nextLesson = allLessons.find(l => !isLessonComplete(l.id));

  return (
    <div style={{ minHeight: '100vh', background: T.bg, color: T.text, fontFamily: T.sans }}>

      {/* Header */}
      <div style={{ borderBottom: `1px solid ${T.border}`, padding: '24px 32px' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <button
            onClick={() => router.push('/academy')}
            style={{
              background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer',
              fontFamily: T.mono, fontSize: 11, letterSpacing: '0.08em', marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            ← ACADEMY
          </button>

          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ fontSize: 40 }}>{course.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: T.goldDim, border: `1px solid ${T.borderGold}`,
                borderRadius: 4, padding: '2px 10px', marginBottom: 8,
              }}>
                <span style={{
                  fontFamily: T.mono, fontSize: 9, color: T.gold, letterSpacing: '0.1em',
                }}>
                  {course.category.toUpperCase()} · {course.difficulty.toUpperCase()}
                </span>
              </div>
              <h1 style={{
                fontFamily: T.serif, fontSize: 'clamp(20px, 3vw, 28px)',
                fontWeight: 700, margin: '0 0 6px',
              }}>
                {course.title}
              </h1>
              <p style={{ color: T.textMuted, fontSize: 14, margin: '0 0 14px', lineHeight: 1.6 }}>
                {course.description}
              </p>

              {/* Stats — uses computed totals */}
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {[
                  { label: 'LESSONS',  val: totals.totalLessons.toString() },
                  { label: 'DURATION', val: `${totals.totalMins} min` },
                  { label: 'SCORE',    val: `+${course.scoreImpact} pts` },
                  { label: 'PROGRESS', val: `${pct}%` },
                ].map(s => (
                  <div key={s.label}>
                    <div style={{
                      fontFamily: T.mono, fontSize: 9, color: T.textDim, letterSpacing: '0.08em',
                    }}>{s.label}</div>
                    <div style={{
                      fontFamily: T.mono, fontSize: 14, color: T.gold, marginTop: 2,
                    }}>{s.val}</div>
                  </div>
                ))}
              </div>

              {/* Progress bar */}
              {pct > 0 && (
                <div style={{ marginTop: 14, background: T.border, borderRadius: 3, height: 4, maxWidth: 300 }}>
                  <div style={{
                    width: `${pct}%`, height: '100%', borderRadius: 3,
                    background: pct === 100 ? T.green : T.gold,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '24px 32px' }}>

        {/* Continue / Start CTA */}
        {nextLesson && (
          <button
            onClick={() => router.push(`/academy/${course.id}/${nextLesson.id}`)}
            style={{
              width: '100%', background: T.gold, color: T.bg, border: 'none',
              borderRadius: 12, padding: '16px', fontSize: 15, fontWeight: 700,
              cursor: 'pointer', fontFamily: T.sans, letterSpacing: '0.04em',
              marginBottom: 24,
            }}
          >
            {totalDone === 0 ? 'Start Course' : 'Continue'} → {nextLesson.title}
          </button>
        )}

        {pct === 100 && (
          <div style={{
            textAlign: 'center', padding: '20px', background: `${T.green}18`,
            border: `1px solid ${T.green}`, borderRadius: 12, marginBottom: 24,
          }}>
            <span style={{ fontSize: 24 }}>⚡</span>
            <div style={{ fontFamily: T.serif, fontSize: 18, color: T.green, marginTop: 6 }}>
              Course Complete — +{course.scoreImpact} Wealth Score earned
            </div>
          </div>
        )}

        {/* Module list */}
        {course.modules.map(mod => (
          <ModuleSection
            key={mod.id}
            module={mod}
            completedLessonIds={completedLessonIds}
            currentLessonId={currentLessonId}
            onSelectLesson={(lessonId) => router.push(`/academy/${course.id}/${lessonId}`)}
          />
        ))}
      </div>
    </div>
  );
}
