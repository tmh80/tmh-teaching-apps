/* Global Fair Cold Call — No-Repeat "Popsicle Stick" Bag + Seating Desk Spotlight
   Works anywhere in the app (not trapped inside Timer!), tracks who hasn't been
   called yet per class, skips No CC students, and spotlights their desk on Live Seating. */

import { IconClose, IconColdCall, IconUndo } from '../../ui/Icons.jsx';

export default function ColdCallBanner({ student, remaining, total, onNext, onReset, onDismiss }) {
  if (!student) return null;
  return (
    <div
      style={{
        padding: '10px 18px',
        background: 'var(--ochre-soft)',
        borderBottom: '2px solid var(--border-ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        flexShrink: 0,
        animation: 'coldCallReveal 0.25s cubic-bezier(0.34,1.56,0.64,1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '4px 10px', borderRadius: '8px',
            background: 'var(--ochre)', color: '#231e19',
            border: '1.6px solid var(--border-ink)',
            fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase',
          }}
        >
          <IconColdCall size={13} /> Cold Call
        </span>
        <span className="cp-hand" style={{ fontSize: '26px', fontWeight: 700, color: 'var(--ink-1)', lineHeight: 1 }}>
          {student.name}
        </span>
        <span className="cp-mono" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--ink-2)' }}>
          {remaining} / {total} left in bag
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button type="button" className="cp-btn sm ochre" onClick={onNext} title="Draw the next student from the remaining bag">
          <IconColdCall size={13} /> Next Student
        </button>
        <button type="button" className="cp-btn sm ghost" onClick={onReset} title="Put all eligible students back into the bag">
          <IconUndo size={13} /> Reset Bag
        </button>
        <button type="button" className="cp-btn sm ghost icon" onClick={onDismiss} title="Dismiss Cold Call">
          <IconClose size={14} />
        </button>
      </div>
    </div>
  );
}
