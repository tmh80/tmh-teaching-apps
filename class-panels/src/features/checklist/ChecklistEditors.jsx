import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { checkColour } from '../../store/models.js';
import {
  CHECK_STATUSES,
  checklistItemsForStudent,
  checkStatus,
  withCell,
} from '../../engine/checklistLogic.js';
import { IconArrowRight, IconFlag } from '../../ui/Icons.jsx';

/* Coloured dots next to a student's name for flagged checklist items.
   Overdue ones get a crisp terracotta ring; tooltip lists every item. */
export function FlagDots({ flags, scale = 1, size = 10, max = 3, onClick }) {
  if (!flags || !flags.length) return null;
  const shown = flags.slice(0, max);
  const extra = flags.length - shown.length;
  const tip = flags
    .map(f => `${f.name} — ${f.overdue ? 'overdue' : checkStatus(f.status).label.toLowerCase()}`)
    .join('\n');

  return (
    <span
      title={tip}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2.5 * scale,
        flexShrink: 0,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {shown.map(f => (
        <span
          key={f.colId}
          style={{
            display: 'inline-block',
            width: size * scale,
            height: size * scale,
            borderRadius: '50%',
            background: checkColour(f.colour).text,
            border: `${Math.max(1, 1.4 * scale)}px solid #fffdf8`,
            boxShadow: f.overdue
              ? `0 0 0 ${2 * scale}px #b84f39`
              : '0 1px 2px rgba(35,30,25,0.28)',
            margin: f.overdue ? 1.5 * scale : 0,
          }}
        />
      ))}
      {extra > 0 && (
        <span
          style={{
            fontSize: Math.max(8, size * 0.9) * scale,
            fontWeight: 700,
            color: 'var(--ink-2)',
            lineHeight: 1,
          }}
        >
          +{extra}
        </span>
      )}
    </span>
  );
}

/* Student's outstanding checklist items shown inside name-click popups */
export function StudentChecklistSection({ studentId, checklist, now, onChange, onOpen }) {
  const items = checklistItemsForStudent(checklist, studentId, now, false);
  return (
    <div>
      <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '5px' }}>
        Checklist
      </div>
      {items.length === 0 ? (
        <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)', fontStyle: 'italic', marginBottom: '6px' }}>
          Nothing outstanding
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '8px' }}>
          {items.map(it => (
            <div key={it.colId} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '9px', height: '9px', borderRadius: '50%',
                  background: checkColour(it.colour).text, flexShrink: 0,
                  boxShadow: it.overdue ? '0 0 0 1.5px var(--bg-surface), 0 0 0 3px var(--terra)' : 'none',
                  margin: it.overdue ? '2px' : 0,
                }}
              />
              <span
                title={it.overdue ? `${it.name} — overdue` : it.name}
                style={{
                  fontSize: '12px', fontWeight: 700,
                  color: it.overdue || it.status === 'notdone' ? 'var(--terra)' : 'var(--ink-1)',
                  flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}
              >
                {it.name}
              </span>
              <select
                className="cp-select"
                value={it.status}
                onChange={e => onChange?.(withCell(checklist, it.colId, studentId, { status: e.target.value }))}
                title={`Set this student's status for "${it.name}"`}
                style={{ width: '108px', padding: '3px 5px', fontSize: '11px' }}
              >
                {CHECK_STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        className="cp-btn sm ghost"
        onClick={onOpen}
        title="Open the Checklist tab at this student"
        style={{ width: '100%', borderStyle: 'dashed' }}
      >
        Open in Checklist <IconArrowRight size={13} />
      </button>
    </div>
  );
}

/* Column Editor Popover for ChecklistPanel */
export function ChecklistColumnEditor({ col, x, y, categories, onChangeCategories, onUpdate, onBulk, onDelete, boxRef }) {
  const labelOf = colour => (categories || []).find(c => c.colour === colour)?.label || '';
  const [nameDraft, setNameDraft] = useState(col.name);
  const [labelDraft, setLabelDraft] = useState(labelOf(col.colour));
  const [confirmDel, setConfirmDel] = useState(false);

  const commitName = () => {
    const n = nameDraft.trim();
    if (n && n !== col.name) onUpdate({ name: n });
  };
  const commitLabel = () => {
    if (!col.colour) return;
    const t = labelDraft.trim();
    if (t === labelOf(col.colour)) return;
    const rest = (categories || []).filter(c => c.colour !== col.colour);
    onChangeCategories(t ? [...rest, { colour: col.colour, label: t }] : rest);
  };
  const commitRef = useRef(null);
  commitRef.current = () => { commitName(); commitLabel(); };
  useEffect(() => () => commitRef.current(), []);

  const flagIf = col.flagIf?.length ? col.flagIf : ['none'];
  const toggleFlagIf = id => {
    const next = flagIf.includes(id) ? flagIf.filter(s => s !== id) : [...flagIf, id];
    if (!next.length) {
      onUpdate({ flag: false, flagIf: ['none'], flagOnlyOverdue: false });
      return;
    }
    onUpdate({ flagIf: next, ...(next.includes('none') ? {} : { flagOnlyOverdue: false }) });
  };

  const left = Math.max(8, Math.min(x, window.innerWidth - 296));
  const top = Math.min(y + 4, Math.max(8, window.innerHeight - 480));
  const lbl = { fontSize: '9.5px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '4px' };

  return createPortal(
    <div
      ref={boxRef}
      onMouseDown={e => e.stopPropagation()}
      style={{
        position: 'fixed', left, top, width: '280px',
        maxHeight: window.innerHeight - top - 8, overflowY: 'auto',
        zIndex: 650, background: 'var(--bg-surface)', color: 'var(--ink-1)',
        border: '2px solid var(--border-ink)', borderRadius: '13px',
        boxShadow: 'var(--shadow-pop)', padding: '12px 14px',
        display: 'flex', flexDirection: 'column', gap: '11px',
      }}
    >
      <div>
        <div style={lbl}>Item name</div>
        <input
          className="cp-input"
          value={nameDraft}
          onChange={e => setNameDraft(e.target.value)}
          onBlur={commitName}
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          onFocus={e => e.target.select()}
          autoFocus
          placeholder="Item name…"
          style={{ width: '100%' }}
        />
      </div>

      <div>
        <div style={lbl}>Category colour</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            type="button"
            onClick={() => { commitLabel(); onUpdate({ colour: null }); setLabelDraft(''); }}
            title="No category"
            style={{
              width: '20px', height: '20px', borderRadius: '50%',
              border: !col.colour ? '2.2px solid var(--ink-1)' : '2px dashed var(--ink-muted)',
              background: 'var(--bg-elevated)', cursor: 'pointer', padding: 0,
            }}
          />
          {['Blue', 'Green', 'Amber', 'Purple', 'Teal', 'Pink', 'Grey', 'Red'].map(cname => {
            const c = checkColour(cname);
            return (
              <button
                key={cname}
                type="button"
                onClick={() => { commitLabel(); onUpdate({ colour: cname }); setLabelDraft(labelOf(cname)); }}
                title={labelOf(cname) ? `${cname} — ${labelOf(cname)}` : cname}
                style={{
                  width: '20px', height: '20px', borderRadius: '50%',
                  background: c.text,
                  border: col.colour === cname ? '2.5px solid var(--ink-1)' : '1.5px solid transparent',
                  boxShadow: col.colour === cname ? '0 0 0 1.5px var(--bg-surface) inset' : 'none',
                  cursor: 'pointer', padding: 0,
                }}
              />
            );
          })}
        </div>
        {col.colour && (
          <input
            className="cp-input"
            value={labelDraft}
            onChange={e => setLabelDraft(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
            placeholder={`What does ${col.colour} mean? (e.g. Lab Report)`}
            style={{ width: '100%', marginTop: '7px', fontSize: '12px' }}
          />
        )}
      </div>

      <div>
        <div style={lbl}>Due date</div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <input
            className="cp-input"
            type="date"
            value={col.due || ''}
            onChange={e => {
              const v = e.target.value || null;
              onUpdate(v ? { due: v } : { due: null, dueTime: null, flagOnlyOverdue: false });
            }}
            style={{ flex: 1, minWidth: 0, padding: '5px 6px', fontSize: '11.5px' }}
          />
          <input
            className="cp-input"
            type="time"
            value={col.dueTime || ''}
            disabled={!col.due}
            onChange={e => onUpdate({ dueTime: e.target.value || null })}
            style={{ width: '84px', padding: '5px 6px', fontSize: '11.5px', opacity: col.due ? 1 : 0.4 }}
          />
          {col.due && (
            <button
              type="button"
              className="cp-btn sm ghost"
              onClick={() => onUpdate({ due: null, dueTime: null, flagOnlyOverdue: false })}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div>
        <button
          type="button"
          className={`cp-btn sm ${col.flag ? 'primary' : 'ghost'}`}
          onClick={() => onUpdate(col.flag ? { flag: false } : { flag: true, flagIf })}
          style={{ width: '100%', justifyContent: 'flex-start' }}
        >
          <IconFlag size={14} />
          Flag on Seating Chart
        </button>
        {col.flag && (
          <div style={{ margin: '8px 0 0 4px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={lbl}>Flag if…</div>
            {CHECK_STATUSES.map(s => (
              <div key={s.id}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', cursor: 'pointer', padding: '1px 0' }}>
                  <input
                    type="checkbox"
                    checked={flagIf.includes(s.id)}
                    onChange={() => toggleFlagIf(s.id)}
                    style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
                  />
                  {s.label}
                </label>
                {s.id === 'none' && flagIf.includes('none') && (
                  <label
                    style={{
                      display: 'flex', alignItems: 'center', gap: '7px',
                      fontSize: '11.5px', marginLeft: '20px',
                      color: col.due ? 'var(--ink-2)' : 'var(--ink-muted)',
                      cursor: col.due ? 'pointer' : 'default',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={!!col.flagOnlyOverdue && !!col.due}
                      disabled={!col.due}
                      onChange={e => onUpdate({ flagOnlyOverdue: e.target.checked })}
                      style={{ accentColor: 'var(--accent)' }}
                    />
                    Only once overdue
                  </label>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <button type="button" className="cp-btn sm ghost" onClick={() => onBulk('done')} style={{ justifyContent: 'flex-start' }}>
          Mark all blank as Done
        </button>
        <button type="button" className="cp-btn sm ghost" onClick={() => onBulk('na')} style={{ justifyContent: 'flex-start' }}>
          Mark all blank as N/A
        </button>
      </div>

      {!confirmDel ? (
        <button type="button" className="cp-btn sm danger-soft" onClick={() => setConfirmDel(true)}>
          Delete item
        </button>
      ) : (
        <div>
          <div style={{ fontSize: '12px', color: 'var(--terra)', fontWeight: 700, marginBottom: '7px' }}>
            Delete "{col.name}"? This removes everyone's status for it.
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button type="button" className="cp-btn sm danger" onClick={onDelete} style={{ flex: 1 }}>Delete</button>
            <button type="button" className="cp-btn sm ghost" onClick={() => setConfirmDel(false)} style={{ flex: 1 }}>Cancel</button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
