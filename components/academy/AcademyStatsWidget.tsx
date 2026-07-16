'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import type { AcademyStats } from '../../types/academy';

const T = {
  bgCard:     'var(--wf-bg-card)',
  border:     'var(--wf-border)',
  borderGold: 'var(--wf-border-gold)',
  gold:       'var(--wf-gold)',
  goldDim:    'var(--wf-gold-dim)',
  text:       'var(--wf-text)',
  textMuted:  'var(--wf-text-muted)',
  textDim:    'var(--wf-text-dim)',
  mono:       'var(--wf-mono)',
  sans:       'var(--wf-sans)',
  bgDeep:     '#07070A',
} as const;

interface AcademyStatsWidgetProps {
  /** Pre-loaded stats from the useAcademyProgress hook. */
  stats:    AcademyStats | null;
  /** When true, show a skeleton placeholder. */
  loading?: boolean;
}

/**
 * Compact stats widget rendered on the waitlist / dashboard.
 *
 * FIXES vs original:
 *  - Removed `animationName: 'pulse'` (no keyframes were defined → no-op / warning).
 *  - No longer fetches `/api/academy/progress` itself (the page already owns the
 *    hook; passing stats down avoids a duplicate request + a 401 flash when the
 *    DB-free route has no session).
 *  - Uses CSS custom properties (design tokens) instead of hardcoded hex.
 */
export function AcademyStatsWidget({ stats, loading }: AcademyStatsWidgetProps) {
  if (loading) {
    const skeleton: CSSProperties = {
      background: T.bgCard,
      border:     `1px solid ${T.border}`,
      borderRadius: 12,
      padding:    '16px',
    };
    return (
      <div style={skeleton}>
        <div style={{ height: 60, background: T.border, borderRadius: 8 }} />
      </div>
    );
  }

  if (!stats) return null;

  const cellStyle: CSSProperties = {
    background: T.bgDeep,
    border:     `1px solid ${T.border}`,
    borderRadius: 8,
    padding:    '10px',
  };
  const cellVal: CSSProperties = {
    fontFamily: T.mono, fontSize: 16, color: T.text, fontWeight: 700,
  };
  const cellLabel: CSSProperties = {
    fontFamily: T.mono, fontSize: 8, color: T.textDim,
    marginTop: 2, letterSpacing: '0.08em',
  };

  return (
    <div style={{
      background: T.bgCard,
      border:     `1px solid ${T.borderGold}`,
      borderRadius: 12,
      padding:    '16px',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 14,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 16 }}>🎓</span>
          <span style={{
            fontFamily: T.sans, fontWeight: 700, fontSize: 13, color: T.text,
          }}>
            Academy
          </span>
        </div>
        <Link
          href="/academy"
          style={{
            fontFamily: T.mono, fontSize: 9, color: T.gold,
            textDecoration: 'none', letterSpacing: '0.08em',
          }}
        >
          VIEW ALL →
        </Link>
      </div>

      {/* Streak */}
      {stats.currentStreak > 0 && (
        <div style={{
          background: T.goldDim, border: `1px solid ${T.borderGold}`,
          borderRadius: 8, padding: '8px 12px', marginBottom: 12,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{ fontSize: 18 }}>🔥</span>
          <div>
            <div style={{
              fontFamily: T.mono, fontSize: 14, color: T.gold, fontWeight: 700,
            }}>
              {stats.currentStreak} day streak
            </div>
            <div style={{
              fontFamily: T.mono, fontSize: 9, color: T.textDim,
              letterSpacing: '0.06em',
            }}>
              LONGEST: {stats.longestStreak} DAYS
            </div>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          { label: 'LESSONS',     val: stats.totalLessonsCompleted.toString(), icon: '📖' },
          { label: 'SCORE',       val: `+${stats.totalScoreEarned}`,           icon: '⚡' },
          { label: 'COMPLETED',   val: stats.coursesCompleted.toString(),      icon: '✓' },
          { label: 'IN PROGRESS', val: stats.coursesInProgress.toString(),     icon: '▶' },
        ].map(s => (
          <div key={s.label} style={cellStyle}>
            <div style={{ fontSize: 14, marginBottom: 4 }}>{s.icon}</div>
            <div style={cellVal}>{s.val}</div>
            <div style={cellLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* No activity CTA */}
      {stats.totalLessonsCompleted === 0 && (
        <Link
          href="/academy"
          style={{
            display: 'block', textAlign: 'center', marginTop: 12,
            background: T.gold, color: T.bgDeep, border: 'none',
            borderRadius: 8, padding: '10px', fontSize: 13, fontWeight: 700,
            fontFamily: T.sans, letterSpacing: '0.04em', textDecoration: 'none',
          }}
        >
          Start Learning →
        </Link>
      )}
    </div>
  );
}
