/* Always-visible Top-Bar Active Class Pill & Class Switcher */

import { useState } from 'react';
import { Popover, useAnchoredMenu } from '../../ui/Primitives.jsx';
import { IconArrowRight, IconChevronDown, IconClose, IconPlus } from '../../ui/Icons.jsx';

export default function ClassSwitcher({
  classes,
  activeClassId,
  onSetActiveClass,
  onNewClass,
  onManageClass,
  onDeleteClass,
  compact = false,
}) {
  const menu = useAnchoredMenu();
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const activeClass = classes.find(c => c.id === activeClassId);

  return (
    <div ref={menu.anchorRef} className="no-drag" style={{ minWidth: 0 }}>
      <button
        type="button"
        className="cp-btn sm"
        onClick={() => { setConfirmDeleteId(null); menu.toggle(false); }}
        title="Switch active class or manage roster"
        style={{ gap: compact ? '5px' : '7px', padding: compact ? '3px 8px' : '5px 11px', maxWidth: '100%' }}
      >
        <span style={{ width: compact ? '7px' : '9px', height: compact ? '7px' : '9px', borderRadius: '50%', background: 'var(--accent)', border: '1.5px solid var(--border-ink)', flexShrink: 0 }} />
        <span className="cp-hand" style={{ fontSize: compact ? '13.5px' : '15px', fontWeight: 700, maxWidth: compact ? '84px' : '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {activeClass?.name || 'No class'}
        </span>
        <IconChevronDown size={11} />
      </button>

      <Popover menu={menu} width="248px">
        <div style={{ paddingBottom: '8px', borderBottom: '1.5px solid var(--border-soft)', marginBottom: '6px' }}>
          <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Active class</div>
          <div className="cp-hand" style={{ fontSize: '17px', fontWeight: 700 }}>{activeClass?.name || 'None'}</div>
          {activeClass?.isDemo ? (
            <div style={{ fontSize: '11px', color: 'var(--ochre)', fontWeight: 700 }}>Demo class — click Manage Roster to replace</div>
          ) : activeClass ? (
            <div style={{ fontSize: '11px', color: 'var(--ink-2)' }}>{activeClass.students.length} students</div>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingBottom: '8px', borderBottom: '1.5px solid var(--border-soft)', marginBottom: '8px' }}>
          {classes.map(c => (
            confirmDeleteId === c.id ? (
              <div key={c.id} style={{ padding: '8px', borderRadius: '9px', background: 'var(--terra-soft)', border: '1.4px solid var(--terra)' }}>
                <div style={{ fontSize: '11.5px', color: 'var(--terra)', fontWeight: 700, marginBottom: '6px' }}>
                  Delete "{c.name}"? Removes roster, seating, groups &amp; checklist.
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button type="button" className="cp-btn sm danger" onClick={() => { onDeleteClass(c.id); setConfirmDeleteId(null); menu.close(); }} style={{ flex: 1 }}>Delete</button>
                  <button type="button" className="cp-btn sm ghost" onClick={() => setConfirmDeleteId(null)} style={{ flex: 1 }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '4px', borderRadius: '8px', background: c.id === activeClassId ? 'var(--accent-soft)' : 'transparent' }}>
                <button
                  type="button"
                  onClick={() => { onSetActiveClass(c.id); menu.close(); }}
                  style={{
                    flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: '7px',
                    padding: '6px 8px', border: 'none', background: 'none', cursor: 'pointer',
                    color: c.id === activeClassId ? 'var(--accent)' : 'var(--ink-1)',
                    fontWeight: c.id === activeClassId ? 700 : 600, fontSize: '13px', textAlign: 'left',
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: c.id === activeClassId ? 'var(--accent)' : 'var(--border-soft)', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
                  {c.isDemo && <span style={{ fontSize: '9.5px', color: 'var(--ochre)', fontWeight: 700, marginLeft: 'auto' }}>demo</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(c.id)}
                  title={`Delete ${c.name}`}
                  style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', padding: '5px 7px', display: 'flex' }}
                >
                  <IconClose size={13} />
                </button>
              </div>
            )
          ))}
          <button
            type="button"
            className="cp-btn sm ghost"
            onClick={() => { onNewClass(); menu.close(); }}
            style={{ justifyContent: 'flex-start', marginTop: '3px' }}
          >
            <IconPlus size={13} /> New class
          </button>
        </div>

        <button
          type="button"
          className="cp-btn sm primary"
          onClick={() => { onManageClass(); menu.close(); }}
          style={{ width: '100%', justifyContent: 'space-between' }}
        >
          <span>Manage class &amp; roster</span>
          <IconArrowRight size={13} />
        </button>
      </Popover>
    </div>
  );
}
