import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconClose, IconFit, IconMinus, IconPlus } from './Icons.jsx';

/* Tracks an element's rendered width via ResizeObserver so panels adapt cleanly. */
export function useElementWidth(ref) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    setWidth(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

/* Trackpad pinch-to-zoom (ctrlKey + wheel in Chromium/Electron). */
export function usePinchZoom(ref, setZoom, min = 0.4, max = 2.2, active = true) {
  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el) return;
    const onWheel = e => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setZoom(z => {
        const next = z * (1 - e.deltaY * 0.01);
        return Math.min(max, Math.max(min, +next.toFixed(2)));
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [ref, setZoom, min, max, active]);
}

/* Anchored portal menu — never clipped by overflow-y:auto sidebars. */
export function useAnchoredMenu() {
  const [pos, setPos] = useState(null);
  const anchorRef = useRef(null);
  const menuRef = useRef(null);

  const toggle = (alignRight = false) => {
    if (pos) { setPos(null); return; }
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const margin = 10;
    const spaceBelow = window.innerHeight - r.bottom - margin;
    const spaceAbove = r.top - margin;
    const horiz = alignRight
      ? { right: Math.max(8, window.innerWidth - r.right) }
      : { left: Math.max(8, Math.min(r.left, window.innerWidth - 240)) };
    if (spaceBelow >= 170 || spaceBelow >= spaceAbove) {
      setPos({ ...horiz, top: r.bottom + 6, maxHeight: Math.max(140, spaceBelow - 6) });
    } else {
      setPos({ ...horiz, bottom: window.innerHeight - r.top + 6, maxHeight: Math.max(140, spaceAbove - 6) });
    }
  };

  useEffect(() => {
    if (!pos) return;
    const away = e => {
      if (anchorRef.current?.contains(e.target)) return;
      if (menuRef.current?.contains(e.target)) return;
      if (e.target.closest?.('[data-help-btn]')) return;
      setPos(null);
    };
    const onKey = e => { if (e.key === 'Escape') setPos(null); };
    const dismiss = () => setPos(null);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', dismiss);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', dismiss);
    };
  }, [pos]);

  return { pos, anchorRef, menuRef, toggle, close: () => setPos(null) };
}

export function Popover({ menu, children, width, style }) {
  if (!menu.pos) return null;
  return createPortal(
    <div
      ref={menu.menuRef}
      onMouseDown={e => e.stopPropagation()}
      style={{
        position: 'fixed',
        ...(menu.pos.left != null ? { left: menu.pos.left } : { right: menu.pos.right }),
        ...(menu.pos.top != null ? { top: menu.pos.top } : { bottom: menu.pos.bottom }),
        maxHeight: menu.pos.maxHeight,
        overflowY: 'auto',
        zIndex: 600,
        width,
        minWidth: width ? `min(${width}, calc(100vw - 16px))` : 'min(210px, calc(100vw - 16px))',
        maxWidth: 'calc(100vw - 16px)',
        background: 'var(--bg-surface)',
        color: 'var(--ink-1)',
        border: '2px solid var(--border-ink)',
        borderRadius: '13px',
        boxShadow: 'var(--shadow-pop)',
        padding: '10px',
        animation: 'fadeIn 0.12s ease',
        ...style,
      }}
    >
      {children}
    </div>,
    document.body
  );
}

/* Unified Toggle switch — replaces 7 inconsistent hand-coded toggles. */
export function Toggle({ checked, onChange, label, title, compact = false, icon }) {
  const w = compact ? 30 : 34;
  const h = compact ? 17 : 19;
  const knob = compact ? 11 : 13;
  return (
    <button
      type="button"
      onClick={() => onChange?.(!checked)}
      title={title}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        background: 'none',
        border: 'none',
        padding: '2px 0',
        cursor: 'pointer',
        color: checked ? 'var(--ink-1)' : 'var(--ink-2)',
        fontSize: compact ? '11.5px' : '12.5px',
        fontWeight: 700,
        userSelect: 'none',
      }}
    >
      <span
        style={{
          width: w,
          height: h,
          borderRadius: h,
          border: '1.6px solid var(--border-ink)',
          background: checked ? 'var(--accent)' : 'var(--bg-subtle)',
          position: 'relative',
          flexShrink: 0,
          transition: 'background 0.18s ease',
        }}
      >
        <span
          style={{
            width: knob,
            height: knob,
            borderRadius: '50%',
            background: checked ? 'var(--ink-on-accent)' : 'var(--ink-muted)',
            border: '1.2px solid var(--border-ink)',
            position: 'absolute',
            top: '50%',
            transform: 'translateY(-50%)',
            left: checked ? w - knob - 4 : 2,
            transition: 'left 0.18s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </span>
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
}

/* Unified Modal shell — themed for both Warm Paper & Chalkboard. */
export function Modal({ title, subtitle, onClose, maxWidth = 480, children, footer }) {
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 700,
        background: 'rgba(20, 17, 14, 0.42)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div
        className="cp-card"
        style={{
          width: '100%',
          maxWidth,
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.16s ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '16px 20px',
            background: 'var(--bg-header)',
            borderBottom: '2px solid var(--border-ink)',
            flexShrink: 0,
          }}
        >
          <div>
            <h2 className="cp-hand" style={{ fontSize: '20px', lineHeight: 1.1, color: 'var(--ink-1)' }}>
              {title}
            </h2>
            {subtitle && (
              <div style={{ fontSize: '12px', color: 'var(--ink-2)', marginTop: '2px' }}>{subtitle}</div>
            )}
          </div>
          <button type="button" className="cp-btn ghost icon" onClick={onClose} title="Close">
            <IconClose size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px' }}>{children}</div>

        {footer && (
          <div
            style={{
              padding: '12px 20px',
              background: 'var(--bg-subtle)',
              borderTop: '1.5px solid var(--border-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '8px',
              flexShrink: 0,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/* Unified PanelHeader — themed cleanly for both Warm Paper & Chalkboard. */
export function PanelHeader({ eyebrow, title, badge, actions }) {
  return (
    <div
      style={{
        padding: '10px 16px',
        background: 'var(--bg-surface)',
        borderBottom: '2px solid var(--border-ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <div style={{ minWidth: 0 }}>
          {eyebrow && (
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
              {eyebrow}
            </div>
          )}
          <div className="cp-hand" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ink-1)', lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {title}
          </div>
        </div>
        {badge}
      </div>
      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {actions}
        </div>
      )}
    </div>
  );
}

/* Unified ZoomControl with optional Fit-to-Screen button for long classrooms. */
export function ZoomControl({ zoom, onChange, onFit, min = 0.4, max = 2.2, step = 0.15 }) {
  const clamp = v => Math.min(max, Math.max(min, +v.toFixed(2)));
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '2px',
        background: 'var(--bg-elevated)',
        border: '1.8px solid var(--border-ink)',
        borderRadius: '10px',
        padding: '2px',
        boxShadow: 'var(--shadow-ink-sm)',
      }}
    >
      {onFit && (
        <button
          type="button"
          onClick={onFit}
          title="Fit whole classroom to screen"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '4px',
            height: '26px', padding: '0 7px', borderRadius: '7px',
            border: 'none', background: 'transparent', color: 'var(--ink-1)',
            fontSize: '11px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          <IconFit size={13} /> Fit
        </button>
      )}
      <button
        type="button"
        onClick={() => onChange(clamp(zoom - step))}
        title="Zoom out"
        style={{ width: '26px', height: '26px', borderRadius: '7px', border: 'none', background: 'transparent', color: 'var(--ink-1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <IconMinus size={13} />
      </button>
      <button
        type="button"
        onClick={() => onChange(1)}
        title="Reset zoom to 100%"
        className="cp-mono"
        style={{ minWidth: '42px', height: '26px', padding: '0 4px', borderRadius: '7px', border: 'none', background: 'transparent', color: 'var(--ink-2)', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
      >
        {Math.round(zoom * 100)}%
      </button>
      <button
        type="button"
        onClick={() => onChange(clamp(zoom + step))}
        title="Zoom in"
        style={{ width: '26px', height: '26px', borderRadius: '7px', border: 'none', background: 'transparent', color: 'var(--ink-1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <IconPlus size={13} />
      </button>
    </div>
  );
}

/* Reusable Keep-Apart / Keep-Together Rule Editor (supports 2+ students per rule). */
export function ruleStudentIds(r) {
  return r.studentIds || [r.aId, r.bId].filter(Boolean);
}

export function RuleEditor({ rules, onChange, students, title = 'Keep apart / together', uid }) {
  const [newRule, setNewRule] = useState({ type: 'apart', studentIds: [] });
  const makeId = uid || (() => Math.random().toString(36).slice(2, 9));

  return (
    <div>
      {title && (
        <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.6px', color: 'var(--ink-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
          {title}
        </div>
      )}
      {rules.length === 0 && (
        <div style={{ fontSize: '12px', color: 'var(--ink-muted)', fontStyle: 'italic', marginBottom: '8px' }}>
          No rules yet
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '10px' }}>
        {rules.map(r => {
          const named = ruleStudentIds(r).map(id => students.find(s => s.id === id)).filter(Boolean);
          if (named.length < 2) return null;
          const apart = r.type === 'apart';
          return (
            <div
              key={r.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '5px 8px', borderRadius: '8px',
                background: apart ? 'var(--terra-soft)' : 'var(--accent-soft)',
                border: `1.4px solid ${apart ? 'var(--terra)' : 'var(--accent)'}`,
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 700, color: apart ? 'var(--terra)' : 'var(--accent)', textTransform: 'uppercase', flexShrink: 0 }}>
                {apart ? 'Apart' : 'Together'}
              </span>
              <span
                style={{ fontSize: '11.5px', fontWeight: 600, flex: 1, color: 'var(--ink-1)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                title={named.map(s => s.name).join(', ')}
              >
                {named.map(s => s.name.split(' ')[0]).join(', ')}
              </span>
              <button
                type="button"
                onClick={() => onChange(rules.filter(x => x.id !== r.id))}
                title="Remove rule"
                style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', padding: '0 2px', display: 'flex' }}
              >
                <IconClose size={13} />
              </button>
            </div>
          );
        })}
      </div>

      {students.length >= 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {['apart', 'together'].map(t => {
              const active = newRule.type === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setNewRule(p => ({ ...p, type: t }))}
                  style={{
                    flex: 1, padding: '5px 0', borderRadius: '7px', cursor: 'pointer',
                    fontSize: '11px', fontWeight: 700,
                    border: `1.5px solid ${active ? (t === 'apart' ? 'var(--terra)' : 'var(--accent)') : 'var(--border-soft)'}`,
                    background: active ? (t === 'apart' ? 'var(--terra-soft)' : 'var(--accent-soft)') : 'var(--bg-elevated)',
                    color: active ? (t === 'apart' ? 'var(--terra)' : 'var(--accent)') : 'var(--ink-2)',
                  }}
                >
                  {t === 'apart' ? 'Keep apart' : 'Keep together'}
                </button>
              );
            })}
          </div>
          {newRule.studentIds.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {newRule.studentIds.map(id => {
                const st = students.find(s => s.id === id);
                if (!st) return null;
                const apart = newRule.type === 'apart';
                return (
                  <span
                    key={id}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '4px',
                      fontSize: '11px', fontWeight: 700, padding: '2px 5px 2px 8px',
                      borderRadius: '99px',
                      background: apart ? 'var(--terra-soft)' : 'var(--accent-soft)',
                      color: apart ? 'var(--terra)' : 'var(--accent)',
                    }}
                  >
                    {st.name.split(' ')[0]}
                    <button
                      type="button"
                      onClick={() => setNewRule(p => ({ ...p, studentIds: p.studentIds.filter(x => x !== id) }))}
                      style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 0 }}
                    >
                      <IconClose size={11} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
          <select
            className="cp-select"
            value=""
            onChange={e => {
              const id = e.target.value;
              if (id) setNewRule(p => ({ ...p, studentIds: [...p.studentIds, id] }));
            }}
            style={{ fontSize: '12px', padding: '5px 8px' }}
          >
            <option value="">{newRule.studentIds.length ? '+ Add another student…' : '+ Pick a student…'}</option>
            {students.filter(s => !newRule.studentIds.includes(s.id)).map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <button
            type="button"
            className="cp-btn sm primary"
            disabled={newRule.studentIds.length < 2}
            onClick={() => {
              if (newRule.studentIds.length < 2) return;
              onChange([...rules, { id: makeId(), type: newRule.type, studentIds: newRule.studentIds }]);
              setNewRule(p => ({ ...p, studentIds: [] }));
            }}
          >
            + Add rule{newRule.studentIds.length >= 2 ? ` (${newRule.studentIds.length})` : ''}
          </button>
        </div>
      )}
    </div>
  );
}
