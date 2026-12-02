import { useState, useEffect } from 'react';
import { IconHelp } from './Icons.jsx';

/* Hover-anything help overlay — shows any element's title attribute in a crisp
   hand-inked tooltip without intercepting clicks. Double-click anywhere to exit. */
export default function HelpOverlay({ active }) {
  const [hover, setHover] = useState(null);

  useEffect(() => {
    if (!active) return;
    const restore = el => {
      if (el.dataset.helpTitle != null) {
        el.setAttribute('title', el.dataset.helpTitle);
        delete el.dataset.helpTitle;
      }
    };
    const onOver = e => {
      const el = e.target.closest?.('[title]');
      if (!el) return;
      const text = el.getAttribute('title');
      if (!text) return;
      el.dataset.helpTitle = text;
      el.removeAttribute('title');
      setHover({ text, rect: el.getBoundingClientRect(), el });
    };
    const onOut = e => {
      const el = e.target.closest?.('[data-help-title]');
      if (!el) return;
      restore(el);
      setHover(h => (h && h.el === el ? null : h));
    };
    document.addEventListener('mouseover', onOver, true);
    document.addEventListener('mouseout', onOut, true);
    return () => {
      document.removeEventListener('mouseover', onOver, true);
      document.removeEventListener('mouseout', onOut, true);
      document.querySelectorAll('[data-help-title]').forEach(restore);
      setHover(null);
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      <div
        style={{
          position: 'fixed', left: '50%', bottom: '16px', transform: 'translateX(-50%)',
          zIndex: 900, background: 'var(--accent)', color: 'var(--ink-on-accent)',
          border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-ink)',
          padding: '7px 16px', borderRadius: '99px', fontSize: '12.5px', fontWeight: 700,
          pointerEvents: 'none', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '7px',
        }}
      >
        <IconHelp size={15} />
        Help mode — hover anything to learn, double-click anywhere to exit
      </div>
      {hover && (() => {
        const { rect, text } = hover;
        const maxW = 270;
        const left = Math.max(maxW / 2 + 10, Math.min(window.innerWidth - maxW / 2 - 10, rect.left + rect.width / 2));
        const spaceBelow = window.innerHeight - rect.bottom;
        const above = spaceBelow < 96 && rect.top > 96;
        const top = above ? rect.top - 8 : rect.bottom + 8;
        return (
          <div
            style={{
              position: 'fixed', left, top,
              transform: `translate(-50%, ${above ? '-100%' : '0'})`,
              zIndex: 901, maxWidth: `${maxW}px`,
              background: 'var(--bg-surface)', color: 'var(--ink-1)',
              padding: '10px 13px', borderRadius: '11px',
              border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-pop)',
              fontSize: '12.5px', lineHeight: 1.45, pointerEvents: 'none',
              animation: 'fadeIn 0.12s ease',
            }}
          >
            {text}
          </div>
        );
      })()}
    </>
  );
}
