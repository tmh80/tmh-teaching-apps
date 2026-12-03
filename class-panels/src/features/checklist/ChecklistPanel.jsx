/* Checklist Panel — 100% preserved work/missing-work tracking grid,
   restyled cleanly for Warm Paper & Chalkboard with hand-inked SVG icons. */

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CHECK_COLOURS, checkColour } from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import {
  CHECK_CYCLE,
  CHECK_SORTS,
  CHECK_STATUSES,
  OVERDUE_STYLE,
  cellStatus,
  checkStatus,
  dueDateTime,
  fmtDue,
  isFlagged,
  isOverdue,
  sortStudents,
  withCell,
} from '../../engine/checklistLogic.js';
import { ChecklistColumnEditor } from './ChecklistEditors.jsx';
import { PanelHeader } from '../../ui/Primitives.jsx';
import { IconCheck, IconCopy, IconFlag, IconPlus } from '../../ui/Icons.jsx';

const CK_NAME_W = 180, CK_COL_W = 90, CK_ROW_H = 34, CK_ADD_W = 36;

export default function ChecklistPanel({
  activeClass,
  classes,
  data,
  onChange,
  onCopyItems,
  categories,
  onChangeCategories,
  now,
  focus,
  onFocusHandled,
}) {
  const [cellMenu, setCellMenu] = useState(null);
  const [noteDraft, setNoteDraft] = useState(null);
  const [colEditor, setColEditor] = useState(null);
  const [pendingOpenCol, setPendingOpenCol] = useState(null);
  const [dragColId, setDragColId] = useState(null);
  const [dropIdx, setDropIdx] = useState(null);
  const [editingLegend, setEditingLegend] = useState(null);
  const [hl, setHl] = useState(null);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState([]);
  const [copyMenu, setCopyMenu] = useState(null);
  const [copyTargets, setCopyTargets] = useState([]);
  const [copyDue, setCopyDue] = useState(true);
  const [notice, setNotice] = useState(null);
  const [sortKey, setSortKey] = useState('roster');

  const cellMenuRef = useRef(null);
  const colEditorRef = useRef(null);
  const copyMenuRef = useRef(null);

  const students = activeClass?.students || [];
  const columns = data?.columns || [];
  const rows = sortStudents(students, sortKey);
  const labelOf = colour => (categories || []).find(c => c.colour === colour)?.label || '';

  useEffect(() => {
    if (!cellMenu) return;
    const away = e => { if (cellMenuRef.current?.contains(e.target) || e.target.closest?.('[data-help-btn]')) return; setCellMenu(null); setNoteDraft(null); };
    const esc = e => { if (e.key === 'Escape') { setCellMenu(null); setNoteDraft(null); } };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [cellMenu]);

  useEffect(() => {
    if (!colEditor) return;
    const away = e => { if (colEditorRef.current?.contains(e.target) || e.target.closest?.('[data-help-btn]')) return; setColEditor(null); };
    const esc = e => { if (e.key === 'Escape') setColEditor(null); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [colEditor]);

  useEffect(() => {
    if (!copyMenu) return;
    const away = e => { if (copyMenuRef.current?.contains(e.target) || e.target.closest?.('[data-help-btn],[data-ck-copy-btn]')) return; setCopyMenu(null); };
    const esc = e => { if (e.key === 'Escape') setCopyMenu(null); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [copyMenu]);

  useEffect(() => { setSelecting(false); setSelected([]); setCopyMenu(null); setCopyTargets([]); }, [activeClass?.id]);
  useEffect(() => { load('checklist-sort', 'roster').then(v => { if (CHECK_SORTS.some(x => x.id === v)) setSortKey(v); }); }, []);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 4000); return () => clearTimeout(t); }, [notice]);

  useEffect(() => {
    if (!focus) return;
    setHl({ studentId: focus.studentId, colId: focus.colId || null });
    setTimeout(() => document.getElementById(focus.colId ? `ck-cell-${focus.colId}-${focus.studentId}` : `ck-row-${focus.studentId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' }), 80);
    setTimeout(() => setHl(null), 1500);
    onFocusHandled?.();
  }, [focus]);

  useEffect(() => {
    if (!pendingOpenCol) return;
    const el = document.getElementById(`ck-th-${pendingOpenCol}`);
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const r = el.getBoundingClientRect();
    setColEditor({ colId: pendingOpenCol, x: r.left, y: r.bottom });
    setPendingOpenCol(null);
  }, [pendingOpenCol, columns.length]);

  const updateCol = (id, patch) => onChange(d => ({ ...d, columns: d.columns.map(c => (c.id === id ? { ...c, ...patch } : c)) }));
  const addColumn = () => {
    const id = `c-${Date.now()}`;
    onChange(d => ({ ...d, columns: [...d.columns, { id, name: 'New item', colour: null, due: null, dueTime: null, flag: false, flagIf: ['none'], flagOnlyOverdue: false }] }));
    setCellMenu(null); setPendingOpenCol(id);
  };
  const deleteCol = id => {
    onChange(d => { const cells = { ...d.cells }; delete cells[id]; return { ...d, columns: d.columns.filter(c => c.id !== id), cells }; });
    setColEditor(null);
  };
  const bulkMark = (colId, status) => onChange(d => {
    let n = d;
    students.forEach(st => { if (cellStatus(n, colId, st.id) === 'none') n = withCell(n, colId, st.id, { status }); });
    return n;
  });
  const cycleCell = (colId, studentId) => {
    const next = CHECK_CYCLE[(CHECK_CYCLE.indexOf(cellStatus(data, colId, studentId)) + 1) % CHECK_CYCLE.length];
    onChange(d => withCell(d, colId, studentId, { status: next }));
  };
  const setStatus = (colId, studentId, status) => { onChange(d => withCell(d, colId, studentId, { status })); setCellMenu(null); setNoteDraft(null); };
  const saveNote = (colId, studentId, note) => { onChange(d => withCell(d, colId, studentId, { note })); setCellMenu(null); setNoteDraft(null); };
  const moveColumn = (fromId, toIdx) => onChange(d => {
    const cols = [...d.columns];
    const from = cols.findIndex(c => c.id === fromId);
    if (from < 0) return d;
    const [m] = cols.splice(from, 1);
    cols.splice(toIdx > from ? toIdx - 1 : toIdx, 0, m);
    return { ...d, columns: cols };
  });

  const otherClasses = (classes || []).filter(c => c.id !== activeClass?.id && !c.isDemo);
  const doCopy = async () => {
    const ids = columns.filter(c => selected.includes(c.id)).map(c => c.id);
    const targets = otherClasses.filter(c => copyTargets.includes(c.id));
    if (!ids.length || !targets.length) return;
    await onCopyItems(ids, targets.map(c => c.id), copyDue);
    setNotice(`Copied ${ids.length} item${ids.length === 1 ? '' : 's'} to ${targets.map(c => c.name).join(', ')}`);
    setCopyMenu(null); setCopyTargets([]); setSelected([]); setSelecting(false);
  };
  const setLabel = (colour, text) => {
    const rest = (categories || []).filter(c => c.colour !== colour);
    onChangeCategories(text.trim() ? [...rest, { colour, label: text.trim() }] : rest);
  };

  if (!activeClass) {
    return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)', background: 'var(--bg-canvas)' }}>No class selected</div>;
  }

  const anyFlagged = columns.some(c => c.flag);
  const owedBy = st => columns.filter(col => {
    const status = cellStatus(data, col.id, st.id);
    return anyFlagged ? isFlagged(col, status, now) : (status === 'notdone' || (status === 'none' && (!col.due || isOverdue(col, status, now))));
  }).map(c => c.name);

  const usedColours = new Set(columns.map(c => c.colour).filter(Boolean));
  const legendColours = CHECK_COLOURS.filter(c => usedColours.has(c.label) || labelOf(c.label));
  const fromIdx = dragColId ? columns.findIndex(c => c.id === dragColId) : -1;
  const dropValid = dragColId != null && dropIdx != null && dropIdx !== fromIdx && dropIdx !== fromIdx + 1;
  const menuCol = cellMenu ? columns.find(c => c.id === cellMenu.colId) : null;
  const menuStudent = cellMenu ? students.find(s => s.id === cellMenu.studentId) : null;
  const editorCol = colEditor ? columns.find(c => c.id === colEditor.colId) : null;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)', overflow: 'hidden' }}>
      <PanelHeader
        eyebrow="Checklist"
        title={activeClass.name}
        badge={
          <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: 'var(--ochre-soft)', color: 'var(--ochre)', border: '1px solid var(--ochre)' }}>
            Teacher View
          </span>
        }
        actions={
          <>
            <button
              type="button"
              className={`cp-btn sm ${selecting ? 'ochre' : 'ghost'}`}
              disabled={!columns.length}
              onClick={() => { setColEditor(null); setCellMenu(null); setCopyMenu(null); if (selecting) setSelected([]); setSelecting(!selecting); }}
            >
              <IconCopy size={13} /> {selecting ? 'Done' : 'Copy Items'}
            </button>
            <button type="button" className="cp-btn sm primary" onClick={addColumn}>
              <IconPlus size={13} /> Add Item
            </button>
          </>
        }
      />

      {selecting && (
        <div style={{ padding: '7px 14px', borderBottom: '1.5px solid var(--border-soft)', background: 'var(--ochre-soft)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', flexShrink: 0 }}>
          <span style={{ fontWeight: 700 }}>{selected.length ? `${selected.length} selected` : 'Tick items to copy to another class'}</span>
          <button type="button" className="cp-btn sm ghost" onClick={() => setSelected(columns.map(c => c.id))}>All</button>
          {selected.length > 0 && <button type="button" className="cp-btn sm ghost" onClick={() => setSelected([])}>Clear</button>}
          <button
            type="button"
            data-ck-copy-btn
            className="cp-btn sm primary"
            disabled={!selected.length || !otherClasses.length}
            onClick={e => { if (copyMenu) { setCopyMenu(null); return; } const r = e.currentTarget.getBoundingClientRect(); setCopyMenu({ x: r.right, y: r.bottom + 4 }); }}
            style={{ marginLeft: 'auto' }}
          >
            Copy to class…
          </button>
        </div>
      )}

      {notice && (
        <div style={{ padding: '6px 14px', borderBottom: '1.5px solid var(--border-soft)', background: 'var(--accent-soft)', color: 'var(--accent)', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <IconCheck size={14} /> {notice}
        </div>
      )}

      {/* Category Colour Legend */}
      <div style={{ padding: '7px 14px', borderBottom: '1.5px solid var(--border-soft)', background: 'var(--bg-surface)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {legendColours.length === 0 && (
          <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)', fontStyle: 'italic' }}>
            Colour-code work by category inside any column's editor, then name each colour here.
          </span>
        )}
        {legendColours.map(c => {
          const editing = editingLegend?.colour === c.label;
          const commit = () => { setLabel(c.label, editingLegend.text); setEditingLegend(null); };
          return (
            <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '2px 9px 2px 7px', borderRadius: '99px', background: c.bg, border: `1.4px solid ${c.border}` }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: c.text }} />
              {editing ? (
                <input
                  value={editingLegend.text}
                  onChange={e => setEditingLegend({ colour: c.label, text: e.target.value })}
                  onBlur={commit}
                  onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setEditingLegend(null); }}
                  autoFocus
                  placeholder="Label…"
                  style={{ width: '92px', border: 'none', background: 'transparent', outline: 'none', fontSize: '11.5px', fontWeight: 700, color: c.text }}
                />
              ) : (
                <span
                  onClick={() => setEditingLegend({ colour: c.label, text: labelOf(c.label) })}
                  style={{ fontSize: '11.5px', fontWeight: 700, color: labelOf(c.label) ? c.text : '#776d62', fontStyle: labelOf(c.label) ? 'normal' : 'italic', cursor: 'text' }}
                >
                  {labelOf(c.label) || 'Add label'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Scrollable Checklist Grid */}
      <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
        {!students.length ? (
          <div style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: '13px', fontStyle: 'italic', marginTop: '40px' }}>Add students to {activeClass.name} first</div>
        ) : columns.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: '13px', fontStyle: 'italic', marginTop: '40px' }}>No checklist items yet — click "+ Add Item" above</div>
        ) : (
          <table style={{ borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed', width: CK_NAME_W + columns.length * CK_COL_W + CK_ADD_W }}>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, top: 0, zIndex: 5, width: CK_NAME_W, minWidth: CK_NAME_W, background: 'var(--bg-surface)', borderBottom: '2px solid var(--border-ink)', borderRight: '2px solid var(--border-ink)', padding: '7px 8px', textAlign: 'left', verticalAlign: 'bottom' }}>
                  <select
                    className="cp-select"
                    value={sortKey}
                    onChange={e => { setSortKey(e.target.value); save('checklist-sort', e.target.value); }}
                    style={{ width: '100%', padding: '3px 5px', fontSize: '11px', fontWeight: 700 }}
                  >
                    {CHECK_SORTS.map(o => <option key={o.id} value={o.id}>{o.id === 'roster' ? 'Student · roster' : `Student · ${o.label.toLowerCase()}`}</option>)}
                  </select>
                </th>
                {columns.map((col, i) => {
                  const cc = checkColour(col.colour);
                  const dt = dueDateTime(col);
                  const pastDue = !!dt && now > dt.getTime();
                  const barL = dropValid && dropIdx === i;
                  const barR = dropValid && dropIdx === columns.length && i === columns.length - 1;
                  const isTicked = selecting && selected.includes(col.id);
                  return (
                    <th
                      key={col.id}
                      id={`ck-th-${col.id}`}
                      className={i === columns.length - 1 ? 'ck-th-last' : undefined}
                      draggable={!selecting}
                      onClick={e => {
                        if (selecting) { setSelected(s => (s.includes(col.id) ? s.filter(x => x !== col.id) : [...s, col.id])); return; }
                        if (colEditor?.colId === col.id) { setColEditor(null); return; }
                        const r = e.currentTarget.getBoundingClientRect();
                        setCellMenu(null);
                        setColEditor({ colId: col.id, x: r.left, y: r.bottom });
                      }}
                      onDragStart={e => { e.dataTransfer.setData('text/plain', col.id); setDragColId(col.id); setColEditor(null); setCellMenu(null); }}
                      onDragOver={e => {
                        if (!dragColId) return;
                        e.preventDefault();
                        const r = e.currentTarget.getBoundingClientRect();
                        const idx = e.clientX < r.left + r.width / 2 ? i : i + 1;
                        if (idx !== dropIdx) setDropIdx(idx);
                      }}
                      onDrop={e => { e.preventDefault(); if (dragColId && dropIdx != null) moveColumn(dragColId, dropIdx); setDragColId(null); setDropIdx(null); }}
                      onDragEnd={() => { setDragColId(null); setDropIdx(null); }}
                      title={selecting ? 'Tick to copy' : `${col.name} — click to edit, drag to reorder`}
                      style={{
                        position: 'sticky', top: 0, zIndex: 3, width: CK_COL_W, minWidth: CK_COL_W, padding: 0, verticalAlign: 'top',
                        background: isTicked ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        borderBottom: '2px solid var(--border-ink)', borderRight: '1px solid var(--border-soft)',
                        cursor: selecting ? 'pointer' : 'grab', userSelect: 'none',
                        opacity: dragColId === col.id ? 0.4 : 1,
                        boxShadow: barL ? 'inset 3px 0 0 var(--accent)' : barR ? 'inset -3px 0 0 var(--accent)' : 'none',
                      }}
                    >
                      <div style={{ height: '5px', background: col.colour ? cc.text : 'var(--border-soft)' }} />
                      <div style={{ padding: '6px 6px 7px', textAlign: 'left', position: 'relative' }}>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-1)', lineHeight: 1.2, display: 'flex', alignItems: 'flex-start', gap: '3px' }}>
                          {col.flag && <IconFlag size={11} style={{ color: 'var(--terra)', marginTop: '2px' }} />}
                          <span style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{col.name}</span>
                        </div>
                        {col.due && (
                          <div style={{ fontSize: '10px', fontWeight: 700, color: pastDue ? 'var(--terra)' : 'var(--ink-muted)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {fmtDue(col)}
                          </div>
                        )}
                      </div>
                    </th>
                  );
                })}
                <th className="ck-add-th" style={{ position: 'sticky', top: 0, zIndex: 3, width: CK_ADD_W, background: 'transparent', borderBottom: '2px solid var(--border-ink)' }}>
                  <button type="button" className="ck-add cp-btn sm icon" onClick={addColumn} title="Add next item" style={{ margin: '8px auto 0' }}>
                    <IconPlus size={12} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(st => {
                const owed = owedBy(st);
                const rowHl = hl?.studentId === st.id;
                return (
                  <tr key={st.id} id={`ck-row-${st.id}`}>
                    <td style={{ position: 'sticky', left: 0, zIndex: 2, height: CK_ROW_H, padding: '0 10px', background: rowHl ? 'var(--ochre-soft)' : 'var(--bg-surface)', borderRight: '2px solid var(--border-ink)', borderBottom: '1px solid var(--border-soft)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '13px', fontWeight: 700, color: 'var(--ink-1)' }} title={st.name}>{st.name}</span>
                        {owed.length > 0 && (
                          <span title={`Owes ${owed.length}: ${owed.join(', ')}`} style={{ fontSize: '10.5px', fontWeight: 700, padding: '1px 7px', borderRadius: '99px', background: 'var(--terra-soft)', color: 'var(--terra)', flexShrink: 0 }}>
                            {owed.length}
                          </span>
                        )}
                      </div>
                    </td>
                    {columns.map(col => {
                      const status = cellStatus(data, col.id, st.id);
                      const entry = data.cells?.[col.id]?.[st.id];
                      const s = checkStatus(status);
                      const overdue = isOverdue(col, status, now);
                      const cellHl = hl?.studentId === st.id && hl?.colId === col.id;
                      return (
                        <td key={col.id} id={`ck-cell-${col.id}-${st.id}`} style={{ padding: 0, height: CK_ROW_H, borderRight: '1px solid var(--border-soft)', borderBottom: '1px solid var(--border-soft)' }}>
                          <div
                            className="ck-cell"
                            onClick={() => cycleCell(col.id, st.id)}
                            onContextMenu={e => { e.preventDefault(); setColEditor(null); setNoteDraft(null); setCellMenu({ colId: col.id, studentId: st.id, x: e.clientX, y: e.clientY }); }}
                            title={`${st.name} — ${col.name}: ${overdue ? 'Overdue' : s.label}${entry?.note ? `\nNote: ${entry.note}` : ''}\nClick to cycle · Right-click for menu`}
                            style={{
                              position: 'relative', height: CK_ROW_H, display: 'flex', alignItems: 'center', justifyContent: 'center',
                              background: overdue ? OVERDUE_STYLE.bg : s.bg,
                              color: overdue ? OVERDUE_STYLE.text : s.text,
                              boxShadow: overdue ? `inset 0 0 0 1.5px ${OVERDUE_STYLE.border}` : 'none',
                              outline: cellHl ? '2.5px solid var(--accent)' : 'none', outlineOffset: '-2px',
                              fontSize: '14px', fontWeight: 700, cursor: 'pointer', userSelect: 'none',
                            }}
                          >
                            {overdue ? '!' : s.short}
                            {entry?.note && <span style={{ position: 'absolute', top: '4px', right: '4px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--slate)' }} />}
                            <button
                              type="button"
                              className="ck-caret"
                              onClick={e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); setColEditor(null); setNoteDraft(null); setCellMenu({ colId: col.id, studentId: st.id, x: r.left, y: r.bottom + 2 }); }}
                              style={{ position: 'absolute', bottom: 0, right: 0, background: 'none', border: 'none', padding: '0 3px', fontSize: '9px', color: 'inherit', cursor: 'pointer' }}
                            >
                              ▾
                            </button>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              <tr>
                <td style={{ position: 'sticky', left: 0, bottom: 0, zIndex: 2, padding: '6px 10px', background: 'var(--bg-surface)', borderRight: '2px solid var(--border-ink)', borderTop: '2px solid var(--border-ink)', fontSize: '10px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
                  Sorted
                </td>
                {columns.map(col => {
                  const cnt = students.filter(st => ['done', 'late', 'na'].includes(cellStatus(data, col.id, st.id))).length;
                  return (
                    <td key={col.id} className="cp-mono" style={{ position: 'sticky', bottom: 0, zIndex: 1, padding: '6px', background: 'var(--bg-surface)', borderRight: '1px solid var(--border-soft)', borderTop: '2px solid var(--border-ink)', fontSize: '11px', fontWeight: 700, color: cnt === students.length ? 'var(--accent)' : 'var(--ink-2)', textAlign: 'center' }}>
                      {cnt}/{students.length}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        )}
      </div>

      {/* Right-click Cell Status & Note Menu */}
      {cellMenu && menuCol && menuStudent && createPortal(
        <div
          ref={cellMenuRef}
          onMouseDown={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            left: Math.max(8, Math.min(cellMenu.x, window.innerWidth - 228)),
            top: Math.max(8, Math.min(cellMenu.y, window.innerHeight - 310)),
            zIndex: 650, width: '216px',
            background: 'var(--bg-surface)', color: 'var(--ink-1)',
            border: '2px solid var(--border-ink)', borderRadius: '12px',
            boxShadow: 'var(--shadow-pop)', padding: '8px', display: 'flex', flexDirection: 'column', gap: '3px',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--ink-2)', padding: '2px 6px 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {menuStudent.name} · {menuCol.name}
          </div>
          {noteDraft === null ? (
            <>
              {CHECK_STATUSES.map(s => {
                const cur = cellStatus(data, menuCol.id, menuStudent.id) === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatus(menuCol.id, menuStudent.id, s.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 6px', borderRadius: '7px', border: 'none', background: cur ? 'var(--bg-subtle)' : 'transparent', cursor: 'pointer', textAlign: 'left', color: 'var(--ink-1)' }}
                  >
                    <span style={{ width: '22px', height: '18px', borderRadius: '5px', background: s.bg, border: '1px solid var(--border-soft)', color: s.text, fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.short}</span>
                    <span style={{ flex: 1, fontSize: '12px', fontWeight: cur ? 700 : 500 }}>{s.label}</span>
                    {cur && <IconCheck size={12} style={{ color: 'var(--accent)' }} />}
                  </button>
                );
              })}
              <div style={{ height: '1px', background: 'var(--border-soft)', margin: '3px 0' }} />
              <button
                type="button"
                className="cp-btn sm ghost"
                onClick={() => setNoteDraft(data.cells?.[menuCol.id]?.[menuStudent.id]?.note || '')}
                style={{ justifyContent: 'flex-start' }}
              >
                {data.cells?.[menuCol.id]?.[menuStudent.id]?.note ? 'Edit note…' : 'Add note…'}
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '2px 4px' }}>
              <input className="cp-input" autoFocus value={noteDraft} onChange={e => setNoteDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') saveNote(menuCol.id, menuStudent.id, noteDraft.trim()); }} placeholder="Note…" />
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="cp-btn sm primary" onClick={() => saveNote(menuCol.id, menuStudent.id, noteDraft.trim())} style={{ flex: 1 }}>Save</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => setNoteDraft(null)} style={{ flex: 1 }}>Back</button>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}

      {/* Copy-to-Class Popover */}
      {copyMenu && createPortal(
        <div
          ref={copyMenuRef}
          onMouseDown={e => e.stopPropagation()}
          style={{
            position: 'fixed',
            left: Math.max(8, Math.min(copyMenu.x - 240, window.innerWidth - 248)),
            top: Math.min(copyMenu.y, window.innerHeight - 280),
            zIndex: 650, width: '238px',
            background: 'var(--bg-surface)', color: 'var(--ink-1)',
            border: '2px solid var(--border-ink)', borderRadius: '12px',
            boxShadow: 'var(--shadow-pop)', padding: '10px', display: 'flex', flexDirection: 'column', gap: '7px',
          }}
        >
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Copy to classes</div>
          <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {otherClasses.map(c => (
              <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', cursor: 'pointer', padding: '3px 2px' }}>
                <input type="checkbox" checked={copyTargets.includes(c.id)} onChange={() => setCopyTargets(t => (t.includes(c.id) ? t.filter(x => x !== c.id) : [...t, c.id]))} style={{ accentColor: 'var(--accent)' }} />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: 'var(--ink-2)', borderTop: '1px solid var(--border-soft)', paddingTop: '7px', cursor: 'pointer' }}>
            <input type="checkbox" checked={copyDue} onChange={() => setCopyDue(v => !v)} style={{ accentColor: 'var(--accent)' }} />
            Keep due dates
          </label>
          <button type="button" className="cp-btn sm primary" disabled={!copyTargets.length} onClick={doCopy}>
            Copy {selected.length} item{selected.length === 1 ? '' : 's'}
          </button>
        </div>,
        document.body
      )}

      {colEditor && editorCol && (
        <ChecklistColumnEditor
          key={editorCol.id}
          col={editorCol}
          x={colEditor.x}
          y={colEditor.y}
          categories={categories}
          onChangeCategories={onChangeCategories}
          boxRef={colEditorRef}
          onUpdate={patch => updateCol(editorCol.id, patch)}
          onBulk={status => bulkMark(editorCol.id, status)}
          onDelete={() => deleteCol(editorCol.id)}
        />
      )}
    </div>
  );
}
