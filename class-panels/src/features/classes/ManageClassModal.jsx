/* Manage Class & Roster Modal — spreadsheet import, student tags, Cold Call
   exclusion, and pairing-history mode (combined vs separate). */

import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_SEAT_TAGS, parseRoster, phKey, tagColorDefault } from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import { Modal, Toggle } from '../../ui/Primitives.jsx';
import { IconClose, IconPlus, IconStudio } from '../../ui/Icons.jsx';

export default function ManageClassModal({ classToEdit, onSave, onClose }) {
  const [name, setName] = useState(classToEdit.name);
  const [students, setStudents] = useState(classToEdit.students.map(s => ({ ...s, tags: s.tags || [] })));
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [addForm, setAddForm] = useState({ name: '', gender: 'M', grade: '', coldCallExcluded: false, tags: [] });
  const [avTags, setAvTags] = useState(classToEdit.availableTags || DEFAULT_SEAT_TAGS);
  const [phMode, setPhMode] = useState('combined');
  const [groupsHistoryCount, setGroupsHistoryCount] = useState(0);
  const [seatingHistoryCount, setSeatingHistoryCount] = useState(0);

  const loadCounts = useCallback(mode => {
    if (mode === 'separate') {
      load(phKey(classToEdit.id, 'separate', 'groups'), {}).then(ph => setGroupsHistoryCount(Object.keys(ph || {}).length));
      load(phKey(classToEdit.id, 'separate', 'seating'), {}).then(ph => setSeatingHistoryCount(Object.keys(ph || {}).length));
    } else {
      load(phKey(classToEdit.id, 'combined'), {}).then(ph => {
        const c = Object.keys(ph || {}).length;
        setGroupsHistoryCount(c); setSeatingHistoryCount(c);
      });
    }
  }, [classToEdit.id]);

  useEffect(() => {
    load(`sl-${classToEdit.id}`, null).then(l => {
      if (l?.tags?.length) setAvTags(prev => [...new Set([...prev, ...l.tags])]);
    });
    load(`ph-mode-${classToEdit.id}`, 'combined').then(m => {
      const mode = m === 'separate' ? 'separate' : 'combined';
      setPhMode(mode); loadCounts(mode);
    });
  }, [classToEdit.id, loadCounts]);

  const MAX_STUDENTS = 200;

  const handleImport = () => {
    const parsed = parseRoster(importText);
    if (!parsed.length) { setImportFeedback('Could not parse any students — check format.'); return; }
    const trimmed = parsed.slice(0, MAX_STUDENTS);
    setStudents(trimmed); setImportText('');
    setImportFeedback(`Imported ${trimmed.length} students.`);
    setEditingId(null); setEditForm(null);
  };

  const handleAdd = () => {
    if (!addForm.name.trim() || students.length >= MAX_STUDENTS) return;
    setStudents(p => [...p, { id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...addForm, name: addForm.name.trim() }]);
    setAddForm(p => ({ ...p, name: '', coldCallExcluded: false, tags: [] }));
  };

  const handleSave = () => {
    const finalStudents = editingId && editForm ? students.map(s => (s.id === editForm.id ? { ...editForm } : s)) : students;
    onSave({ ...classToEdit, name: name.trim() || 'Untitled class', students: finalStudents, availableTags: avTags, isDemo: false });
  };

  const toggleTag = (form, setForm, tag) =>
    setForm(p => ({ ...p, tags: p.tags.includes(tag) ? p.tags.filter(t => t !== tag) : [...p.tags, tag] }));

  const lbl = { fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' };

  return (
    <Modal
      title="Manage Class & Roster"
      maxWidth={600}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="cp-btn ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="cp-btn primary" onClick={handleSave}>Save Class</button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <div style={lbl}>Class Name</div>
          <input className="cp-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Year 10A Science" style={{ width: '100%', fontSize: '15px', fontWeight: 700 }} />
        </div>

        {classToEdit.isDemo && (
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--ochre-soft)', border: '1.5px solid var(--ochre)', fontSize: '12px', fontWeight: 700 }}>
            This is demo data. Import your real roster below or edit students manually — saving replaces the demo.
          </div>
        )}

        {/* Spreadsheet Import */}
        <div style={{ padding: '12px 14px', borderRadius: '11px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)' }}>
          <div style={lbl}>Paste Roster from Spreadsheet</div>
          <textarea
            className="cp-input cp-mono"
            rows={3}
            value={importText}
            onChange={e => setImportText(e.target.value)}
            placeholder={'Name, Gender, Grade, LS, EAL (one student per line)\nOliver Chen\tM\t10\tno\tyes'}
            style={{ width: '100%', fontSize: '12px', marginBottom: '8px', resize: 'vertical' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button type="button" className="cp-btn sm primary" disabled={!importText.trim()} onClick={handleImport}>
              Import (replaces roster)
            </button>
            {importFeedback && <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent)' }}>{importFeedback}</span>}
          </div>
        </div>

        {/* Roster List */}
        <div>
          <div style={lbl}>Roster ({students.length}/{MAX_STUDENTS})</div>
          <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', padding: '6px', borderRadius: '11px', border: '1.5px solid var(--border-soft)', background: 'var(--bg-subtle)' }}>
            {students.length === 0 && <div style={{ padding: '20px', textAlign: 'center', color: 'var(--ink-muted)', fontStyle: 'italic' }}>No students yet</div>}
            {students.map(s => (
              confirmDeleteId === s.id ? (
                <div key={s.id} style={{ padding: '8px 10px', borderRadius: '9px', background: 'var(--terra-soft)', border: '1.4px solid var(--terra)' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--terra)', marginBottom: '6px' }}>
                    Remove {s.name}? Clears them from seating, groups &amp; checklist.
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button type="button" className="cp-btn sm danger" onClick={() => { setStudents(p => p.filter(x => x.id !== s.id)); setConfirmDeleteId(null); }}>Remove</button>
                    <button type="button" className="cp-btn sm ghost" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                  </div>
                </div>
              ) : editingId === s.id ? (
                <div key={s.id} style={{ padding: '9px', borderRadius: '9px', background: 'var(--accent-soft)', border: '1.5px solid var(--accent)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input className="cp-input" value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} style={{ flex: 1, padding: '4px 8px' }} />
                    <select className="cp-select" value={editForm.gender} onChange={e => setEditForm(p => ({ ...p, gender: e.target.value }))} style={{ width: '56px', padding: '4px' }}>
                      <option value="M">M</option><option value="F">F</option><option value="">—</option>
                    </select>
                    <input className="cp-input" value={editForm.grade || ''} onChange={e => setEditForm(p => ({ ...p, grade: e.target.value.replace(/\D/g, '').slice(0, 2) }))} placeholder="Gr" style={{ width: '44px', textAlign: 'center', padding: '4px' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      className={`cp-btn sm ${editForm.coldCallExcluded ? 'danger-soft' : 'ghost'}`}
                      onClick={() => setEditForm(p => ({ ...p, coldCallExcluded: !p.coldCallExcluded }))}
                    >
                      No Cold Call
                    </button>
                    {avTags.map(tag => {
                      const has = (editForm.tags || []).includes(tag);
                      const tc = tagColorDefault(tag);
                      return (
                        <button key={tag} type="button" onClick={() => toggleTag(editForm, setEditForm, tag)} style={{ padding: '3px 8px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: 700, border: `1.4px solid ${has ? tc.t : 'var(--border-soft)'}`, background: has ? tc.b : 'var(--bg-elevated)', color: has ? tc.t : 'var(--ink-2)' }}>
                          {tag}
                        </button>
                      );
                    })}
                    <button type="button" className="cp-btn sm primary" onClick={() => { setStudents(p => p.map(x => (x.id === editForm.id ? { ...editForm } : x))); setEditingId(null); }} style={{ marginLeft: 'auto' }}>Done</button>
                  </div>
                </div>
              ) : (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 9px', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-faint)' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
                  {s.gender && <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 5px', borderRadius: '5px', background: 'var(--bg-subtle)', color: 'var(--ink-2)' }}>{s.gender}</span>}
                  {s.grade && <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 5px', borderRadius: '5px', background: 'var(--bg-subtle)', color: 'var(--ink-2)' }}>{s.grade}</span>}
                  {(s.tags || []).map(tag => {
                    const tc = tagColorDefault(tag);
                    return <span key={tag} style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '5px', background: tc.b, color: tc.t }}>{tag}</span>;
                  })}
                  {s.coldCallExcluded && <span style={{ fontSize: '10px', fontWeight: 700, padding: '1px 6px', borderRadius: '5px', background: 'var(--terra-soft)', color: 'var(--terra)' }}>No CC</span>}
                  <button type="button" onClick={() => { setEditingId(s.id); setEditForm({ ...s, tags: s.tags || [] }); }} title="Edit student" style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex', padding: '2px' }}><IconStudio size={13} /></button>
                  <button type="button" onClick={() => setConfirmDeleteId(s.id)} title="Remove student" style={{ background: 'none', border: 'none', color: 'var(--terra)', cursor: 'pointer', display: 'flex', padding: '2px' }}><IconClose size={14} /></button>
                </div>
              )
            ))}
          </div>
        </div>

        {/* Add Single Student */}
        <div style={{ padding: '12px 14px', borderRadius: '11px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={lbl}>Add Student</div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <input className="cp-input" value={addForm.name} onChange={e => setAddForm(p => ({ ...p, name: e.target.value }))} onKeyDown={e => e.key === 'Enter' && handleAdd()} placeholder="Full name" style={{ flex: 1, minWidth: '140px' }} />
            <select className="cp-select" value={addForm.gender} onChange={e => setAddForm(p => ({ ...p, gender: e.target.value }))} style={{ width: '58px' }}>
              <option value="M">M</option><option value="F">F</option><option value="">—</option>
            </select>
            <input className="cp-input" value={addForm.grade} onChange={e => setAddForm(p => ({ ...p, grade: e.target.value.replace(/\D/g, '').slice(0, 2) }))} placeholder="Gr" style={{ width: '48px', textAlign: 'center' }} />
            <button type="button" className="cp-btn sm primary" onClick={handleAdd}><IconPlus size={13} /> Add</button>
          </div>
        </div>

        {/* Pairing History */}
        <div style={{ padding: '12px 14px', borderRadius: '11px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={lbl}>Smart Shuffle Pairing History</div>
          <Toggle
            checked={phMode === 'combined'}
            onChange={v => {
              const next = v ? 'combined' : 'separate';
              setPhMode(next); save(`ph-mode-${classToEdit.id}`, next); loadCounts(next);
            }}
            label="Share pairing history between Groups & Seating"
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink-2)' }}>
            <span>
              {phMode === 'combined'
                ? `${groupsHistoryCount} recorded pairings`
                : `Groups: ${groupsHistoryCount} · Seating: ${seatingHistoryCount}`}
            </span>
            {(groupsHistoryCount > 0 || seatingHistoryCount > 0) && (
              <button
                type="button"
                className="cp-btn sm danger-soft"
                onClick={() => {
                  save(phKey(classToEdit.id, 'combined'), {});
                  save(phKey(classToEdit.id, 'separate', 'groups'), {});
                  save(phKey(classToEdit.id, 'separate', 'seating'), {});
                  loadCounts(phMode);
                }}
              >
                Clear history
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
