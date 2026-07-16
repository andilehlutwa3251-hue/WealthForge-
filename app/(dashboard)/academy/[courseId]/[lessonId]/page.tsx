'use client';

import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { COURSES_BY_ID } from '../../../../../data/courses';
import { getCourseLessons } from '../../../../../types/academy';
import { LessonView } from '../../../../../components/academy/LessonView';
import { useAcademyProgress } from '../../../../../hooks/useAcademyProgress';
import type { Lesson } from '../../../../../types/academy';

const T = {
  bg:        'var(--wf-bg)',
  bgCard:    'var(--wf-bg-card)',
  border:    'var(--wf-border)',
  gold:      'var(--wf-gold)',
  goldDim:   'var(--wf-gold-dim)',
  text:      'var(--wf-text)',
  textMuted: 'var(--wf-text-muted)',
  mono:      'var(--wf-mono)',
  sans:      'var(--wf-sans)',
  red:       '#EF4444',
} as const;

interface LessonPageProps {
  params: Promise<{ courseId: string; lessonId: string }>;
}

export default function LessonPage({ params }: LessonPageProps) {
  const router   = useRouter();
  const startRef = useRef(Date.now());

  const [resolvedParams, setResolvedParams] =
    useState<{ courseId: string; lessonId: string } | null>(null);
  const [lesson, setLesson]   = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast]     = useState('');
  const [error, setError]     = useState('');

  const { markComplete } = useAcademyProgress();

  // Next.js 15: `params` is a Promise — unwrap once.
  useEffect(() => {
    params.then(p => setResolvedParams(p));
  }, [params]);

  // Resolve the lesson from static course data once we have the ids.
  useEffect(() => {
    if (!resolvedParams) return;
    const course = COURSES_BY_ID[resolvedParams.courseId];
    if (!course) {
      setLesson(null);
      return;
    }
    const found = getCourseLessons(course).find(l => l.id === resolvedParams.lessonId);
    setLesson(found ?? null);
  }, [resolvedParams]);

  const handleComplete = async (quizScore?: number, actionDone?: boolean) => {
    if (!lesson || !resolvedParams) return;
    setLoading(true);
    setError('');
    const timeSpentSecs = Math.round((Date.now() - startRef.current) / 1000);

    try {
      // The hook persists to localStorage (always works) and best-effort
      // syncs to the API. We read its return value for the user feedback.
      const result = await markComplete(
        resolvedParams.courseId,
        resolvedParams.lessonId,
        quizScore,
        actionDone,
        timeSpentSecs,
      );

      if ('alreadyCompleted' in result && result.alreadyCompleted) {
        setToast('Already completed ✓');
      } else if ('success' in result && result.success) {
        setToast(`+${result.scoreEarned ?? 0} Wealth Score points earned!`);
      } else if ('error' in result) {
        setError(result.error ?? 'Failed to save progress.');
      }

      // Navigate to next lesson after a short delay so the toast is visible.
      setTimeout(() => {
        const course     = COURSES_BY_ID[resolvedParams.courseId];
        const allLessons = course ? getCourseLessons(course) : [];
        const idx = allLessons.findIndex(l => l.id === resolvedParams.lessonId);
        const next = allLessons[idx + 1];
        if (next) {
          router.push(`/academy/${resolvedParams.courseId}/${next.id}`);
        } else {
          router.push(`/academy/${resolvedParams.courseId}`);
        }
      }, 1500);
    } catch {
      setError('Failed to save progress. Your work is saved locally.');
    } finally {
      setLoading(false);
    }
  };

  const courseId = resolvedParams?.courseId ?? '';
  const lessonId = resolvedParams?.lessonId ?? '';
  const course     = COURSES_BY_ID[courseId];
  const allLessons = course ? getCourseLessons(course) : [];
  const lessonIdx  = allLessons.findIndex(l => l.id === lessonId);
  const nextLesson = allLessons[lessonIdx + 1];

  if (!lesson) {
    const notFound: CSSProperties = {
      minHeight: '100vh', background: T.bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    };
    return (
      <div style={notFound}>
        <p style={{ color: T.textMuted, fontFamily: T.sans }}>
          {course ? 'Lesson not found.' : 'Course not found.'}
        </p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: T.bg, color: T.text, fontFamily: T.sans }}>

      {/* Top nav */}
      <nav style={{
        borderBottom: `1px solid ${T.border}`, height: 52,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', position: 'sticky', top: 0,
        background: `${T.bg}EE`, backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)', zIndex: 100,
      }}>
        <button
          onClick={() => router.push(`/academy/${courseId}`)}
          style={{
            background: 'none', border: 'none', color: T.textMuted,
            fontFamily: T.mono, fontSize: 10, letterSpacing: '0.08em', cursor: 'pointer',
          }}
        >
          ← {course?.title ?? 'Course'}
        </button>

        {/* Lesson progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: T.mono, fontSize: 10, color: T.textMuted }}>
            {lessonIdx + 1} / {allLessons.length}
          </span>
          <div style={{ width: 80, height: 3, background: T.border, borderRadius: 2 }}>
            <div style={{
              width:      `${allLessons.length > 0 ? ((lessonIdx + 1) / allLessons.length) * 100 : 0}%`,
              height:     '100%', borderRadius: 2, background: T.gold,
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>

        {nextLesson && (
          <button
            onClick={() => router.push(`/academy/${courseId}/${nextLesson.id}`)}
            style={{
              background: 'none', border: `1px solid ${T.border}`,
              borderRadius: 6, padding: '5px 12px', color: T.textMuted,
              fontFamily: T.mono, fontSize: 10, letterSpacing: '0.06em', cursor: 'pointer',
            }}
          >
            NEXT →
          </button>
        )}
      </nav>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: T.gold, color: T.bg, borderRadius: 10, padding: '12px 24px',
          fontFamily: T.sans, fontWeight: 700, fontSize: 14, zIndex: 200,
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}>
          ⚡ {toast}
        </div>
      )}

      {/* Errors */}
      {error && (
        <div style={{
          background: `${T.red}18`, border: `1px solid ${T.red}`,
          borderRadius: 8, padding: '10px 16px', margin: '12px 24px',
          color: T.red, fontSize: 13, fontFamily: T.sans,
        }}>
          {error}
        </div>
      )}

      {/* Lesson content */}
      <LessonView lesson={lesson} onComplete={handleComplete} />

      {loading && (
        <div style={{
          position: 'fixed', inset: 0, background: '#07070A88',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300,
        }}>
          <div style={{
            fontFamily: T.mono, fontSize: 12, color: T.gold, letterSpacing: '0.1em',
          }}>
            SAVING PROGRESS...
          </div>
        </div>
      )}
    </div>
  );
}
