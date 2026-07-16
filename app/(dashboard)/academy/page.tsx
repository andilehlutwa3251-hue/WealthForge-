'use client';

import { useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import type { Course, WealthBand } from '../../../types/academy';
import { ALL_COURSES, LEARNING_PATHS } from '../../../data/courses';
import { getBand, getCourseTotals } from '../../../types/academy';
import { useAcademyProgress } from '../../../hooks/useAcademyProgress';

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
} as const;

const BAND_COLORS: Record<WealthBand, string> = {
  STARTER: '#6B7280',
  BUILDER: '#3B82F6',
  FORGER:  '#C9A84C',
  ELITE:   '#A855F7',
};

// The waitlist app has no authenticated user yet, so we derive a band from
// the score the learner has *earned through the academy* itself (starts at 0
// → STARTER, grows as lessons are completed). This keeps the learning-path
// guidance meaningful without a DB-backed Wealth Score.
function useLearnerBand(statsTotalScore: number): WealthBand {
  return getBand(statsTotalScore);
}

interface CourseCardProps {
  course:    Course;
  progress:  number;   // 0–100
  locked:    boolean;
  onSelect:  (id: string) => void;
}

function CourseCard({ course, progress, locked, onSelect }: CourseCardProps) {
  const [hov, setHov] = useState(false);
  const bandColor = BAND_COLORS[course.targetBand[0]];
  const totals = getCourseTotals(course);

  return (
    <button
      onClick={() => !locked && onSelect(course.id)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background:   hov && !locked ? T.bgCardHvr : T.bgCard,
        border:       `1px solid ${progress > 0 ? T.borderGold : T.border}`,
        borderRadius: 14,
        padding:      '20px',
        cursor:       locked ? 'not-allowed' : 'pointer',
        textAlign:    'left',
        transition:   'all 0.2s',
        opacity:      locked ? 0.45 : 1,
        position:     'relative',
        overflow:     'hidden',
      }}
    >
      {/* Glow for in-progress */}
      {progress > 0 && progress < 100 && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg, ${T.gold}00, ${T.gold}, ${T.gold}00)`,
        }} />
      )}

      {/* Icon + Lock */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: 12,
      }}>
        <span style={{ fontSize: 28 }}>{course.icon}</span>
        {locked
          ? <span style={{ fontSize: 12, color: T.textDim }}>🔒</span>
          : progress === 100
            ? <span style={{ fontSize: 12, color: T.gold }}>✓</span>
            : null}
      </div>

      {/* Band tag */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        background: `${bandColor}18`,
        border:     `1px solid ${bandColor}44`,
        borderRadius: 4, padding: '2px 8px', marginBottom: 8,
      }}>
        <span style={{
          fontFamily: T.mono, fontSize: 9, color: bandColor, letterSpacing: '0.1em',
        }}>
          {course.targetBand.join(' · ')}
        </span>
      </div>

      <h3 style={{
        fontFamily: T.sans, fontSize: 15, fontWeight: 700, color: T.text,
        margin: '0 0 6px', lineHeight: 1.3,
      }}>
        {course.title}
      </h3>
      <p style={{
        fontFamily: T.sans, fontSize: 12, color: T.textMuted,
        margin: '0 0 14px', lineHeight: 1.6,
      }}>
        {course.tagline}
      </p>

      {/* Stats row — uses computed totals */}
      <div style={{ display: 'flex', gap: 16, marginBottom: progress > 0 ? 12 : 0 }}>
        <span style={{ fontFamily: T.mono, fontSize: 10, color: T.textDim }}>
          {totals.totalLessons} lessons
        </span>
        <span style={{ fontFamily: T.mono, fontSize: 10, color: T.textDim }}>
          {totals.totalMins} min
        </span>
        <span style={{ fontFamily: T.mono, fontSize: 10, color: T.gold }}>
          +{course.scoreImpact} pts
        </span>
      </div>

      {/* Progress bar */}
      {progress > 0 && (
        <div style={{ background: T.border, borderRadius: 3, height: 3, marginTop: 4 }}>
          <div style={{
            width:        `${progress}%`,
            height:       '100%',
            borderRadius: 3,
            background:   progress === 100 ? T.gold : `linear-gradient(90deg, ${T.gold}88, ${T.gold})`,
            transition:   'width 0.5s ease',
          }} />
        </div>
      )}
    </button>
  );
}

export default function AcademyPage() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<'all' | WealthBand>('all');

  const { stats, getCourseProgress, loading } = useAcademyProgress();

  const userBand = useLearnerBand(stats.totalScoreEarned);

  // Real progress: pct from the hook, 0 if no record yet.
  const progressFor = (courseId: string): number =>
    getCourseProgress(courseId)?.pct ?? 0;

  // A course is locked if any prerequisite course is not 100% complete.
  const isLocked = (course: Course): boolean => {
    if (course.prerequisites.length === 0) return false;
    return course.prerequisites.some(prereq => progressFor(prereq) < 100);
  };

  const filtered = activeFilter === 'all'
    ? ALL_COURSES
    : ALL_COURSES.filter(c => c.targetBand.includes(activeFilter));

  const currentPath = LEARNING_PATHS.find(p => p.band === userBand) ?? LEARNING_PATHS[0];

  const completedCount   = ALL_COURSES.filter(c => progressFor(c.id) === 100).length;
  const inProgressCount  = ALL_COURSES.filter(c => {
    const p = progressFor(c.id);
    return p > 0 && p < 100;
  }).length;
  const totalScoreAvailable = ALL_COURSES.reduce((a, c) => a + c.scoreImpact, 0);

  const headerScoreBox: CSSProperties = {
    background: T.bgCard, border: `1px solid ${T.borderGold}`,
    borderRadius: 12, padding: '16px 20px', textAlign: 'center', minWidth: 130,
  };

  return (
    <div style={{ minHeight: '100vh', background: T.bg, color: T.text, fontFamily: T.sans }}>

      {/* ── Header ── */}
      <div style={{ borderBottom: `1px solid ${T.border}`, padding: '32px 32px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{
            display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 16,
          }}>
            <div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: T.goldDim, border: `1px solid ${T.borderGold}`,
                borderRadius: 20, padding: '4px 12px', marginBottom: 12,
              }}>
                <span style={{
                  fontFamily: T.mono, fontSize: 9, color: T.gold, letterSpacing: '0.1em',
                }}>
                  WEALTHFORGE ACADEMY
                </span>
              </div>
              <h1 style={{
                fontFamily: T.serif, fontSize: 'clamp(24px, 4vw, 36px)',
                fontWeight: 700, margin: '0 0 8px', lineHeight: 1.2,
              }}>
                Financial Education,<br />
                <em style={{ color: T.gold, fontStyle: 'italic' }}>Built for Africa.</em>
              </h1>
              <p style={{ color: T.textMuted, fontSize: 14, margin: 0, lineHeight: 1.6 }}>
                Complete lessons, earn Wealth Score points, build real knowledge.
              </p>
            </div>

            {/* Score widget */}
            <div style={headerScoreBox}>
              <div style={{
                fontFamily: T.mono, fontSize: 9, color: T.textMuted,
                letterSpacing: '0.1em', marginBottom: 4,
              }}>
                WEALTH SCORE
              </div>
              <div style={{
                fontFamily: T.serif, fontSize: 36, fontWeight: 700, color: T.gold, lineHeight: 1,
              }}>
                {stats.totalScoreEarned}
              </div>
              <div style={{
                fontFamily: T.mono, fontSize: 9, color: T.gold,
                marginTop: 4, letterSpacing: '0.1em',
              }}>{userBand}</div>
            </div>
          </div>

          {/* Active Learning Path */}
          <div style={{
            marginTop: 20, background: T.goldDim,
            border: `1px solid ${T.borderGold}`, borderRadius: 10, padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: 16 }}>🎯</span>
            <div>
              <div style={{
                fontFamily: T.mono, fontSize: 9, color: T.gold, letterSpacing: '0.1em',
              }}>
                YOUR PATH
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginTop: 1 }}>
                {currentPath.title} — {currentPath.description}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 32px' }}>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {(['all', 'STARTER', 'BUILDER', 'FORGER', 'ELITE'] as const).map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              style={{
                background:   activeFilter === f ? (f === 'all' ? T.gold : BAND_COLORS[f as WealthBand]) : 'transparent',
                color:        activeFilter === f ? (f === 'all' ? T.bg : '#FFF') : T.textMuted,
                border:       `1px solid ${activeFilter === f ? 'transparent' : T.border}`,
                borderRadius: 8, padding: '6px 14px',
                fontSize:     11, fontFamily: T.mono,
                letterSpacing:'0.08em', cursor: 'pointer',
                transition:   'all 0.15s',
              }}
            >
              {f === 'all' ? 'ALL COURSES' : f}
            </button>
          ))}
        </div>

        {/* Stats bar — real numbers */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: 1, background: T.border, borderRadius: 10,
          overflow: 'hidden', marginBottom: 28,
        }}>
          {[
            { label: 'COURSES',         val: ALL_COURSES.length.toString() },
            { label: 'COMPLETED',       val: completedCount.toString() },
            { label: 'IN PROGRESS',     val: inProgressCount.toString() },
            { label: 'SCORE AVAILABLE', val: `+${totalScoreAvailable}` },
          ].map(s => (
            <div key={s.label} style={{
              background: T.bgCard, padding: '14px 16px', textAlign: 'center',
            }}>
              <div style={{
                fontFamily: T.serif, fontSize: 22, fontWeight: 700, color: T.gold,
              }}>{s.val}</div>
              <div style={{
                fontFamily: T.mono, fontSize: 9, color: T.textDim,
                marginTop: 3, letterSpacing: '0.08em',
              }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Course grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: T.textMuted }}>
            <div style={{ fontFamily: T.mono, fontSize: 11, letterSpacing: '0.1em' }}>
              LOADING YOUR PROGRESS…
            </div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 14,
          }}>
            {filtered.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                progress={progressFor(course.id)}
                locked={isLocked(course)}
                onSelect={(id) => router.push(`/academy/${id}`)}
              />
            ))}
          </div>
        )}

        {filtered.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: T.textMuted }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🔒</div>
            <p style={{ fontFamily: T.mono, fontSize: 11, letterSpacing: '0.1em' }}>
              REACH {activeFilter} BAND TO UNLOCK THESE COURSES
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
