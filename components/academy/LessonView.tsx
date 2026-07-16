'use client';

import { useState, useCallback, CSSProperties } from 'react';
import type { Lesson } from '../../types/academy';

const T = {
  bg:         'var(--wf-bg)',
  bgCard:     'var(--wf-bg-card)',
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
  red:        '#EF4444',
} as const;

interface LessonViewProps {
  lesson:     Lesson;
  onComplete: (quizScore?: number, actionDone?: boolean) => void;
}

type Phase = 'reading' | 'quiz' | 'action' | 'done';

// ─────────────────────────────────────────────────────────────────────
// Minimal, safe markdown-ish renderer.
// No dangerouslySetInnerHTML: everything is rendered as React text nodes,
// so cell/paragraph content is auto-escaped by React.
// Supports: ## / ### headings, > blockquote, | tables, - / * bullets,
//           **bold**, `code`, and ordered list lines (1. ).
// ─────────────────────────────────────────────────────────────────────

function renderInline(text: string): React.ReactNode[] {
  // Split on **bold** and `code` while keeping the delimiters.
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return <strong key={i} style={{ color: T.text }}>{part.slice(2, -2)}</strong>;
    }
    if (/^`[^`]+`$/.test(part)) {
      return (
        <code key={i} style={{
          fontFamily: T.mono, fontSize: '0.85em',
          background: T.goldDim, color: T.gold,
          padding: '1px 5px', borderRadius: 4,
        }}>{part.slice(1, -1)}</code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function isTableRow(line: string): boolean {
  return line.includes('|') && line.trim().length > 0;
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?[\s:|-]*\|?\s*$/.test(line) && line.includes('-');
}

function isBullet(line: string): boolean {
  return /^\s*[-*]\s+/.test(line);
}

function isOrdered(line: string): boolean {
  return /^\s*\d+\.\s+/.test(line);
}

const headingStyle: CSSProperties = {
  fontFamily: 'var(--wf-serif)', fontSize: 20, color: 'var(--wf-gold)',
  margin: '24px 0 8px', lineHeight: 1.3,
};
const h3Style: CSSProperties = {
  fontFamily: 'var(--wf-sans)', fontSize: 15, fontWeight: 700,
  margin: '18px 0 6px', color: 'var(--wf-text)',
};
const paraStyle: CSSProperties = {
  margin: '0 0 14px', fontFamily: 'var(--wf-sans)',
  fontSize: 15, lineHeight: 1.8, color: 'var(--wf-text)',
};

function renderBody(md: string): React.ReactNode {
  const lines = md.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line separator.
    if (line.trim() === '') { i++; continue; }

    // Headings.
    if (line.startsWith('## ')) {
      blocks.push(<h2 key={key++} style={headingStyle}>{renderInline(line.slice(3))}</h2>);
      i++; continue;
    }
    if (line.startsWith('### ')) {
      blocks.push(<h3 key={key++} style={h3Style}>{renderInline(line.slice(4))}</h3>);
      i++; continue;
    }

    // Blockquote (consecutive > lines).
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      blocks.push(
        <blockquote key={key++} style={{
          borderLeft: `3px solid ${T.gold}`, paddingLeft: 16,
          margin: '16px 0', color: T.textMuted, fontStyle: 'italic',
          fontFamily: 'var(--wf-sans)', fontSize: 14, lineHeight: 1.7,
        }}>{renderInline(quoteLines.join(' '))}</blockquote>
      );
      continue;
    }

    // Table (consecutive | lines).
    if (isTableRow(line) && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const tableLines: string[] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        tableLines.push(lines[i]);
        i++;
      }
      const rows = tableLines.filter(r => !isTableSeparator(r));
      blocks.push(
        <div key={key++} style={{ overflowX: 'auto', margin: '16px 0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <tbody>
              {rows.map((row, ri) => {
                const cells = row.split('|').map(c => c.trim()).filter((_, ci, arr) => {
                  // drop leading/trailing empty cells from outer pipes
                  if (ci === 0 && arr[0] === '') return false;
                  if (ci === arr.length - 1 && arr[arr.length - 1] === '') return false;
                  return true;
                });
                const isHeader = ri === 0;
                return (
                  <tr key={ri}>
                    {cells.map((cell, ci) => (
                      <td key={ci} style={{
                        padding: '8px 12px',
                        border: `1px solid ${T.border}`,
                        background: isHeader ? T.bgCard : 'transparent',
                        color: isHeader ? T.gold : T.text,
                        fontFamily: isHeader ? T.mono : T.sans,
                        fontSize: isHeader ? 11 : 13,
                        fontWeight: isHeader ? 700 : 400,
                        whiteSpace: 'normal',
                      }}>{renderInline(cell)}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet list (consecutive - / * lines).
    if (isBullet(line)) {
      const items: string[] = [];
      while (i < lines.length && isBullet(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={key++} style={{
          margin: '0 0 14px', paddingLeft: 22, listStyle: 'none',
          fontFamily: 'var(--wf-sans)', fontSize: 15, lineHeight: 1.8, color: T.text,
        }}>
          {items.map((it, ii) => (
            <li key={ii} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <span style={{ color: T.gold }}>▸</span>
              <span>{renderInline(it)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (consecutive "1. " lines).
    if (isOrdered(line)) {
      const items: string[] = [];
      while (i < lines.length && isOrdered(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={key++} style={{
          margin: '0 0 14px', paddingLeft: 22,
          fontFamily: 'var(--wf-sans)', fontSize: 15, lineHeight: 1.8, color: T.text,
        }}>
          {items.map((it, ii) => (
            <li key={ii} style={{ marginBottom: 6 }}>{renderInline(it)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (gather until blank line).
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('## ') &&
      !lines[i].startsWith('### ') &&
      !lines[i].startsWith('> ') &&
      !isTableRow(lines[i]) &&
      !isBullet(lines[i]) &&
      !isOrdered(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(<p key={key++} style={paraStyle}>{renderInline(paraLines.join(' '))}</p>);
  }

  return <div style={{ fontSize: 15, lineHeight: 1.8, color: T.text }}>{blocks}</div>;
}

export function LessonView({ lesson, onComplete }: LessonViewProps) {
  const [phase, setPhase]           = useState<Phase>('reading');
  const [answers, setAnswers]       = useState<Record<string, number>>({});
  const [submitted, setSubmitted]   = useState(false);
  const [quizScore, setQuizScore]   = useState<number>(0);
  const [actionDone, setActionDone] = useState(false);
  const [finishing, setFinishing]   = useState(false); // guards double-complete

  const hasQuiz   = !!lesson.quiz;
  const hasAction = !!lesson.action;

  const submitQuiz = () => {
    if (!lesson.quiz) return;
    const correct = lesson.quiz.questions.filter(q => answers[q.id] === q.correct).length;
    const score = Math.round((correct / lesson.quiz.questions.length) * 100);
    setQuizScore(score);
    setSubmitted(true);
  };

  const quizPassed = submitted && lesson.quiz ? quizScore >= lesson.quiz.passMark : false;

  // Guarded completion — prevents the double-call race where
  // handleFinish() + the action button both fired onComplete.
  const finish = useCallback(
    (qScore?: number, aDone?: boolean) => {
      if (finishing) return;
      setFinishing(true);
      setPhase('done');
      onComplete(hasQuiz ? qScore : undefined, aDone ?? false);
    },
    [finishing, hasQuiz, onComplete],
  );

  const handleContinueFromQuiz = () => {
    if (hasAction) setPhase('action');
    else finish(quizScore, false);
  };

  if (phase === 'done') {
    const actionBonus = actionDone ? (lesson.action?.scoreBonus ?? 0) : 0;
    return (
      <div style={{ textAlign: 'center', padding: '48px 24px' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }} aria-hidden="true">⚡</div>
        <h2 style={{ fontFamily: T.serif, color: T.gold, fontSize: 24, margin: '0 0 8px' }}>
          Lesson Complete
        </h2>
        <p style={{ color: T.textMuted, fontSize: 14 }}>
          +{lesson.scoreImpact}{actionDone ? ` +${actionBonus} action bonus` : ''} Wealth Score points earned
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '24px' }}>
      {/* Lesson header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontFamily: T.mono, fontSize: 9, color: T.textDim, letterSpacing: '0.1em', marginBottom: 8 }}>
          {lesson.durationMins} MIN · +{lesson.scoreImpact} PTS
        </div>
        <h1 style={{ fontFamily: T.serif, fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: 700, color: T.text, margin: '0 0 4px' }}>
          {lesson.title}
        </h1>
        <p style={{ color: T.textMuted, fontSize: 14, margin: 0 }}>{lesson.description}</p>
      </div>

      {/* Phase: Reading */}
      {phase === 'reading' && (
        <>
          {renderBody(lesson.content.body)}

          {lesson.content.saContext && (
            <div style={{
              background: T.goldDim, border: `1px solid ${T.borderGold}`,
              borderRadius: 10, padding: '14px 16px', margin: '20px 0',
            }}>
              <div style={{ fontFamily: T.mono, fontSize: 9, color: T.gold, letterSpacing: '0.1em', marginBottom: 6 }}>
                🇿🇦 SA CONTEXT
              </div>
              <p style={{ color: T.text, fontSize: 13, lineHeight: 1.7, margin: 0 }}>
                {lesson.content.saContext}
              </p>
            </div>
          )}

          {lesson.content.tools && lesson.content.tools.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              {lesson.content.tools.map(t => (
                <a key={t.name} href={t.url} target="_blank" rel="noopener noreferrer"
                   style={{ display: 'block', marginBottom: 8, textDecoration: 'none' }}>
                  <div style={{
                    background: T.bgCard, border: `1px solid ${T.border}`,
                    borderRadius: 8, padding: '10px 14px',
                  }}>
                    <div style={{ fontFamily: T.mono, fontSize: 11, color: T.gold }}>{t.name} ↗</div>
                    <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{t.note}</div>
                  </div>
                </a>
              ))}
            </div>
          )}

          <div style={{
            background: T.bgCard, border: `1px solid ${T.border}`,
            borderRadius: 10, padding: '16px', margin: '20px 0',
          }}>
            <div style={{ fontFamily: T.mono, fontSize: 9, color: T.textDim, letterSpacing: '0.1em', marginBottom: 10 }}>
              KEY TAKEAWAYS
            </div>
            {lesson.content.keyTakeaways.map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-start' }}>
                <span style={{ color: T.gold, marginTop: 1 }}>▸</span>
                <span style={{ fontSize: 13, color: T.text, lineHeight: 1.6 }}>{t}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => (hasQuiz ? setPhase('quiz') : hasAction ? setPhase('action') : finish())}
            style={{
              background: T.gold, color: T.bg, border: 'none',
              borderRadius: 10, padding: '14px 28px', fontSize: 14,
              fontWeight: 700, cursor: 'pointer', fontFamily: T.sans,
              letterSpacing: '0.04em', width: '100%', marginTop: 8,
            }}
          >
            {hasQuiz ? 'Take Quiz →' : hasAction ? 'Complete Action →' : 'Mark Complete ✓'}
          </button>
        </>
      )}

      {/* Phase: Quiz */}
      {phase === 'quiz' && lesson.quiz && (
        <div>
          <div style={{ fontFamily: T.mono, fontSize: 10, color: T.gold, letterSpacing: '0.1em', marginBottom: 20 }}>
            QUIZ — PASS MARK: {lesson.quiz.passMark}%
          </div>

          {lesson.quiz.questions.map((q, qi) => (
            <div key={q.id} style={{
              background: T.bgCard, border: `1px solid ${T.border}`,
              borderRadius: 10, padding: '16px', marginBottom: 14,
            }}>
              <p style={{ fontWeight: 600, fontSize: 14, margin: '0 0 12px', color: T.text }}>{qi + 1}. {q.question}</p>
              {q.options.map((opt, oi) => {
                const chosen  = answers[q.id] === oi;
                const correct = submitted && oi === q.correct;
                const wrong   = submitted && chosen && oi !== q.correct;
                return (
                  <button
                    key={oi}
                    onClick={() => !submitted && setAnswers(prev => ({ ...prev, [q.id]: oi }))}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left',
                      background: correct ? `${T.green}18` : wrong ? `${T.red}18` : chosen ? T.goldDim : 'transparent',
                      border: `1px solid ${correct ? T.green : wrong ? T.red : chosen ? T.gold : T.border}`,
                      borderRadius: 8, padding: '10px 14px', marginBottom: 6,
                      fontSize: 13, color: T.text, cursor: submitted ? 'default' : 'pointer',
                      fontFamily: T.sans, transition: 'all 0.15s',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
              {submitted && (
                <p style={{ fontSize: 12, color: T.textMuted, margin: '8px 0 0', fontStyle: 'italic' }}>
                  {q.explain}
                </p>
              )}
            </div>
          ))}

          {!submitted ? (
            <button
              onClick={submitQuiz}
              disabled={Object.keys(answers).length < lesson.quiz.questions.length}
              style={{
                background: Object.keys(answers).length >= lesson.quiz.questions.length ? T.gold : `${T.gold}44`,
                color: Object.keys(answers).length >= lesson.quiz.questions.length ? T.bg : `${T.gold}88`,
                border: 'none', borderRadius: 10, padding: '14px 28px',
                fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: T.sans,
                width: '100%', marginTop: 8,
              }}
            >
              Submit Quiz
            </button>
          ) : (
            <div>
              <div style={{
                textAlign: 'center', padding: '16px',
                background: quizPassed ? `${T.green}18` : `${T.red}18`,
                border: `1px solid ${quizPassed ? T.green : T.red}`,
                borderRadius: 10, marginBottom: 12,
              }}>
                <div style={{ fontFamily: T.serif, fontSize: 28, color: quizPassed ? T.green : T.red }}>
                  {quizScore}%
                </div>
                <div style={{ fontFamily: T.mono, fontSize: 10, color: T.textMuted, letterSpacing: '0.1em' }}>
                  {quizPassed ? 'PASSED' : `FAILED — NEED ${lesson.quiz.passMark}%`}
                </div>
              </div>
              <button
                onClick={handleContinueFromQuiz}
                style={{
                  background: T.gold, color: T.bg, border: 'none',
                  borderRadius: 10, padding: '14px 28px', fontSize: 14,
                  fontWeight: 700, cursor: 'pointer', fontFamily: T.sans, width: '100%',
                }}
              >
                {hasAction ? 'Complete Action →' : 'Finish Lesson ✓'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Phase: Real-World Action */}
      {phase === 'action' && lesson.action && (
        <div>
          <div style={{ fontFamily: T.mono, fontSize: 9, color: T.gold, letterSpacing: '0.1em', marginBottom: 16 }}>
            REAL-WORLD ACTION · +{lesson.action.scoreBonus} BONUS PTS
          </div>
          <h2 style={{ fontFamily: T.serif, fontSize: 22, color: T.text, margin: '0 0 8px' }}>
            {lesson.action.title}
          </h2>
          <p style={{ color: T.textMuted, fontSize: 14, marginBottom: 20 }}>
            {lesson.action.description}
          </p>

          <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 10, padding: '16px', marginBottom: 20 }}>
            {lesson.action.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
                <div style={{
                  minWidth: 22, height: 22, borderRadius: '50%',
                  background: T.goldDim, border: `1px solid ${T.borderGold}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: T.mono, fontSize: 10, color: T.gold,
                }}>
                  {i + 1}
                </div>
                <span style={{ fontSize: 13, color: T.text, lineHeight: 1.6, paddingTop: 2 }}>{step}</span>
              </div>
            ))}
          </div>

          <div style={{
            background: T.goldDim, border: `1px solid ${T.borderGold}`,
            borderRadius: 8, padding: '12px 14px', marginBottom: 20, fontSize: 12,
            color: T.textMuted,
          }}>
            💡 {lesson.action.verifyHint}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => { setActionDone(true); finish(hasQuiz ? quizScore : undefined, true); }}
              style={{
                flex: 1, background: T.gold, color: T.bg, border: 'none',
                borderRadius: 10, padding: '14px', fontSize: 14,
                fontWeight: 700, cursor: 'pointer', fontFamily: T.sans,
              }}
            >
              ✓ I did this (+{lesson.action.scoreBonus} pts)
            </button>
            <button
              onClick={() => finish(hasQuiz ? quizScore : undefined, false)}
              style={{
                flex: 0.5, background: 'transparent', color: T.textMuted,
                border: `1px solid ${T.border}`, borderRadius: 10, padding: '14px',
                fontSize: 13, cursor: 'pointer', fontFamily: T.sans,
              }}
            >
              Skip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
