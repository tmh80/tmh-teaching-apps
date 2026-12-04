/* Manage Groups — Streamlined Activity Groups Workbench
   • Bidirectional Seating ↔ Groups Sync:
     - "Import from Seating": pulls your current classroom table groups + names.
     - "Send to Seating": seats each group together at matching classroom tables.
   • Clear separation between "Waiting to be placed" and "Absent / Sitting out".
   • Auto-saves working groups without nagging exit modals; calm "Record Pairings"
     button for Smart Shuffle history + "Save Preset…" for named archives.
   • 100% themed for both Warm Paper & Chalkboard. */

import { useState, useEffect, useRef, useMemo } from 'react';
import { EARTHY_COLORS, phKey, uid } from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import { migrateClassSeatingLayout } from '../../store/migrations.js';
import {
  calcSizes,
  checkGroupConflicts,
  fillRemainingGroups,
  recordGroupPairings,
  redealGroups,
  runGroupGenerator,
} from '../../engine/groupGenerator.js';
import { applyGroupsToSeating, importGroupsFromSeating } from '../../engine/seatingGroupSync.js';
import { FlagDots } from '../checklist/ChecklistEditors.jsx';
import {
  RuleEditor,
  Toggle,
  ZoomControl,
  ruleStudentIds,
  useElementWidth,
  usePinchZoom,
} from '../../ui/Primitives.jsx';
import {
  IconAlert,
  IconArrowDown,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconClose,
  IconDice,
  IconFlag,
  IconFolder,
  IconPlus,
  IconSave,
  IconShuffle,
  IconSync,
  IconTrash,
  IconUndo,
} from '../../ui/Icons.jsx';

function GroupCard({ group, index, vertical, name, onRename, onRemove, onStudentMD, draggingId, isDragOver, dragOverInsert, flagsByStudent }) {
  const col = EARTHY_COLORS[index % EARTHY_COLORS.length];
  const insertAt = dragOverInsert && dragOverInsert.bucket === index ? dragOverInsert.index : null;

  return (
    <div
      data-group-card
      data-group-idx={index}
      style={{
        borderRadius: '14px',
        background: col.bg,
        border: isDragOver ? `2.5px solid ${col.border}` : '2px solid var(--border-ink)',
        boxShadow: 'var(--shadow-ink-sm)',
        padding: '12px 14px',
        ...(vertical ? { width: '100%' } : { minWidth: `${Math.max(176, (name || '').length * 11 + 48)}px`, flex: '0 0 auto' }),
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        color: '#231e19',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <input
          className="cp-hand"
          value={name || ''}
          onChange={e => onRename(index, e.target.value)}
          onFocus={e => e.target.select()}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') e.target.blur(); }}
          maxLength={24}
          placeholder={`Group ${index + 1}`}
          title="Click to rename this group"
          spellCheck={false}
          style={{
            flex: 1, minWidth: 0, fontSize: '16px', fontWeight: 700, color: col.text,
            background: 'transparent', border: 'none', borderBottom: `1.5px dashed ${col.border}`,
            padding: '0 0 2px', outline: 'none',
          }}
        />
        {onRemove && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            title="Remove this group (its students move to Waiting)"
            style={{ background: 'none', border: 'none', color: col.text, opacity: 0.65, cursor: 'pointer', display: 'flex', padding: '2px' }}
          >
            <IconClose size={14} />
          </button>
        )}
      </div>

      {group.map((s, ri) => {
        const before = insertAt === ri;
        const after = insertAt === ri + 1 && ri === group.length - 1;
        return (
          <div
            key={s.id}
            data-student-row
            data-student-id={s.id}
            data-row-index={ri}
            onMouseDown={e => onStudentMD(s.id, index, e)}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              fontSize: '13.5px', fontWeight: 700, color: '#231e19',
              padding: '5px 9px', borderRadius: '8px',
              background: '#fffdf8', border: '1.5px solid #231e19',
              cursor: 'grab', userSelect: 'none',
              opacity: draggingId === s.id ? 0.35 : 1,
              boxShadow: before ? `0 -3px 0 0 ${col.border}` : after ? `0 3px 0 0 ${col.border}` : 'none',
            }}
          >
            <span style={{ flex: 1, minWidth: 0 }}>{s.name}</span>
            <FlagDots flags={flagsByStudent?.get(s.id)} size={8} />
          </div>
        );
      })}

      {group.length === 0 && (
        <div style={{ fontSize: '11.5px', color: col.text, opacity: 0.7, fontStyle: 'italic', padding: '6px 2px' }}>
          Drop students here
        </div>
      )}
    </div>
  );
}

export default function ManageGroupsView({
  activeClass,
  flagsByStudent,
  showFlags,
  onSetShowFlags,
  onBack,
  onOpenManageSeating,
  onGroupsChanged,
  onSeatingChanged,
}) {
  const [mode, setMode] = useState('size');
  const [sizeVal, setSizeVal] = useState('4');
  const [countVal, setCountVal] = useState('5');
  const [fairness, setFairness] = useState(false);
  const [result, setResult] = useState(null); // { groups: Student[][], absent: Student[] }
  const [prevResult, setPrevResult] = useState(null);
  const [groupNames, setGroupNames] = useState([]);
  const [pairingHistory, setPairingHistory] = useState({});
  const [phMode, setPhMode] = useState('combined');
  const [seatingLayout, setSeatingLayout] = useState(null);
  const [groupRules, setGroupRules] = useState([]);
  const [pairingsLogged, setPairingsLogged] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [savedGroupings, setSavedGroupings] = useState([]);
  const [showSavePreset, setShowSavePreset] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [inputError, setInputError] = useState('');
  const [toast, setToast] = useState(null);

  const [gzoom, setGzoom] = useState(1);
  const [groupDrag, setGroupDrag] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);
  const [dragOverInsert, setDragOverInsert] = useState(null);

  const containerRef = useRef(null);
  const bodyRef = useRef(null);
  const currentRef = useRef(null);
  const panelWidth = useElementWidth(containerRef);
  const vertical = panelWidth > 0 && panelWidth / gzoom < 440;

  usePinchZoom(bodyRef, setGzoom, 0.6, 2.0, !!activeClass);

  const students = activeClass?.students || [];
  const n = students.length;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  /* Load class groups, seating layout (for bidirectional sync), pairing history & saved presets */
  useEffect(() => {
    if (!activeClass?.id) return;
    setLoaded(false);
    setResult(null);
    setPrevResult(null);
    setGroupNames([]);
    setPairingsLogged(false);
    const cls = activeClass;

    load(`ph-mode-${cls.id}`, 'combined').then(m => {
      const pm = m === 'separate' ? 'separate' : 'combined';
      setPhMode(pm);
      return Promise.all([
        load(phKey(cls.id, pm, 'groups'), {}),
        load(`sl-${cls.id}`, null),
        load(`gp-${cls.id}`, null),
        load(`gg-${cls.id}`, []),
      ]);
    }).then(([ph, rawSl, gp, gg]) => {
      setPairingHistory(ph || {});
      const sl = migrateClassSeatingLayout(rawSl);
      setSeatingLayout(sl);
      setSavedGroupings(gg || []);
      const seatRules = (sl?.rules || []).filter(r => r.type === 'apart' || r.type === 'together');

      if (gp) {
        setMode(gp.mode === 'count' ? 'count' : 'size');
        setSizeVal(gp.sizeVal || '4');
        setCountVal(gp.countVal || '5');
        setFairness(!!gp.fairness);
        const rulesList = gp.groupRules || (gp.ruleSource === 'custom' ? gp.customRules || [] : seatRules);
        setGroupRules(rulesList);
        setPairingsLogged(!!gp.finalised);
        setGroupNames(gp.groupNames || []);
        if (gp.resultGroupIds?.length) {
          const groups = gp.resultGroupIds.map(ids => ids.map(id => cls.students.find(s => s.id === id)).filter(Boolean));
          const absent = (gp.ungroupedIds || []).map(id => cls.students.find(s => s.id === id)).filter(Boolean);
          setResult({ groups, absent });
        }
      } else {
        setMode('size'); setSizeVal('4'); setCountVal('5'); setFairness(false); setGroupRules(seatRules);
      }
      setLoaded(true);
    });
  }, [activeClass?.id]);

  /* Auto-save working groups */
  useEffect(() => {
    if (!activeClass?.id || !loaded) return;
    save(`gp-${activeClass.id}`, {
      mode,
      sizeVal,
      countVal,
      fairness,
      groupRules,
      finalised: pairingsLogged,
      groupNames,
      resultGroupIds: result ? result.groups.map(g => g.map(s => s.id)) : null,
      ungroupedIds: result ? (result.absent || []).map(s => s.id) : [],
    });
    onGroupsChanged?.();
  }, [activeClass?.id, loaded, mode, sizeVal, countVal, fairness, groupRules, pairingsLogged, groupNames, result]);

  const waiting = useMemo(() => {
    if (!result) return [];
    const placed = new Set(result.groups.flat().map(s => s.id));
    const abs = new Set((result.absent || []).map(s => s.id));
    return students.filter(s => !placed.has(s.id) && !abs.has(s.id));
  }, [result, students]);

  const conflicts = useMemo(
    () => (result ? checkGroupConflicts(result.groups, groupRules, students, groupNames) : []),
    [result, groupRules, students, groupNames]
  );

  const seatRules = useMemo(
    () => (seatingLayout?.rules || []).filter(r => r.type === 'apart' || r.type === 'together'),
    [seatingLayout]
  );
  const ruleSig = r => `${r.type}:${ruleStudentIds(r).slice().sort().join(',')}`;
  const importableRules = useMemo(() => {
    const have = new Set(groupRules.map(ruleSig));
    return seatRules.filter(r => !have.has(ruleSig(r)));
  }, [groupRules, seatRules]);

  const previewLabel = useMemo(() => {
    if (!n) return '';
    const numG = mode === 'count'
      ? Math.max(1, Math.min(n, parseInt(countVal, 10) || 4))
      : Math.max(1, Math.ceil(n / Math.max(2, parseInt(sizeVal, 10) || 3)));
    const sz = calcSizes(n, Math.min(numG, n));
    const min = Math.min(...sz), max = Math.max(...sz);
    return min === max ? `${numG} groups of ${min}` : `${numG} groups (${min}–${max} students)`;
  }, [n, mode, sizeVal, countVal]);

  /* ── Bidirectional Seating ↔ Groups Sync! ── */
  const seatedStudentCount = useMemo(
    () => (seatingLayout?.seats || []).filter(s => s.used && !s.unavailable && s.studentId).length,
    [seatingLayout]
  );

  const handleImportFromSeating = () => {
    if (!seatingLayout) return;
    const imported = importGroupsFromSeating({
      seats: seatingLayout.seats,
      tableGroups: seatingLayout.groups,
      students,
    });
    if (!imported.groups.length) {
      setToast('No seated students found in Manage Seating yet');
      return;
    }
    setPrevResult(result ? { result, groupNames, pairingsLogged } : null);
    setResult({ groups: imported.groups, absent: result?.absent || [] });
    setGroupNames(imported.groupNames);
    setPairingsLogged(false);
    setToast(`Imported ${imported.groups.length} table groups (${imported.placedCount} students) from Seating!`);
    setTimeout(() => currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const handleSendToSeating = async () => {
    if (!result || !activeClass?.id) return;
    if (!seatingLayout || !seatingLayout.seats?.length) {
      setToast('Set up a classroom in Classroom Designer / Manage Seating first');
      return;
    }
    const res = applyGroupsToSeating({
      activityGroups: result.groups,
      seats: seatingLayout.seats,
      tableGroups: seatingLayout.groups,
      rules: seatingLayout.rules || [],
      tables: seatingLayout.tables || [],
      trapezoids: seatingLayout.trapezoids || [],
    });
    const nextSl = { ...seatingLayout, seats: res.nextSeats };
    await save(`sl-${activeClass.id}`, nextSl);
    setSeatingLayout(nextSl);
    onSeatingChanged?.();
    const extra = res.unplacedCount > 0 ? ` (${res.unplacedCount} unplaced)` : '';
    setToast(`Seated ${res.placedCount} students into classroom tables${extra}!`);
  };

  /* ── Group Generation & Editing ── */
  const handleGenerate = () => {
    if (!n) return;
    const absentIds = new Set((result?.absent || []).map(s => s.id));
    const pool = students.filter(s => !absentIds.has(s.id));
    let targetSize = null, numFixed = null;
    if (mode === 'size') {
      const sz = parseInt(sizeVal, 10);
      if (!sz || sz < 2) { setInputError('Group size must be at least 2.'); return; }
      targetSize = Math.min(pool.length || n, sz);
    } else {
      const cnt = parseInt(countVal, 10);
      if (!cnt || cnt < 1) { setInputError('Enter at least 1 group.'); return; }
      numFixed = Math.min(pool.length || n, cnt);
    }
    setInputError('');
    const res = runGroupGenerator(pool, targetSize, numFixed, groupRules, fairness, pairingHistory);
    setPrevResult(result ? { result, groupNames, pairingsLogged } : null);
    setResult({ groups: res.groups, absent: result?.absent || [] });
    setGroupNames([]);
    setPairingsLogged(false);
    setTimeout(() => currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const handleRedeal = () => {
    if (!result) return;
    const res = redealGroups({
      students,
      groupCount: result.groups.length,
      absentIds: (result.absent || []).map(s => s.id),
      rules: groupRules,
      fairness,
      pairingHistory,
    });
    setPrevResult({ result, groupNames, pairingsLogged });
    setResult({ groups: res.groups, absent: res.absent });
    setPairingsLogged(false);
  };

  const handleFillRemaining = () => {
    if (!result || !waiting.length || !result.groups.length) return;
    const res = fillRemainingGroups({
      groups: result.groups,
      waiting,
      rules: groupRules,
      fairness,
      pairingHistory,
      students,
    });
    setPrevResult({ result, groupNames, pairingsLogged });
    setResult({ groups: res.groups, absent: result.absent || [] });
    setPairingsLogged(false);
  };

  const handleUndo = () => {
    if (!prevResult) return;
    setResult(prevResult.result);
    setGroupNames(prevResult.groupNames);
    setPairingsLogged(prevResult.pairingsLogged);
    setPrevResult(null);
  };

  const handleRecordPairings = () => {
    if (!result || !activeClass?.id) return;
    const nextPH = recordGroupPairings(result.groups, pairingHistory);
    setPairingHistory(nextPH);
    save(phKey(activeClass.id, phMode, 'groups'), nextPH);
    setPairingsLogged(true);
    setToast('Pairings recorded for Smart Shuffle!');
  };

  const savePreset = name => {
    if (!result || !activeClass?.id) return;
    const entry = {
      id: uid(),
      name: name.trim(),
      groupIds: result.groups.map(g => g.map(s => s.id)),
      names: result.groups.map((_, i) => groupNames[i] || ''),
      createdAt: Date.now(),
    };
    const next = [...savedGroupings, entry];
    setSavedGroupings(next);
    save(`gg-${activeClass.id}`, next);
    setToast(`Saved preset "${entry.name}"`);
  };

  const loadPreset = g => {
    const pairs = g.groupIds
      .map((ids, i) => ({ members: ids.map(id => students.find(s => s.id === id)).filter(Boolean), name: (g.names || [])[i] || '' }))
      .filter(p => p.members.length > 0);
    setGroupNames(pairs.map(p => p.name));
    setResult({ groups: pairs.map(p => p.members), absent: [] });
    setPairingsLogged(false);
    setToast(`Loaded "${g.name}"`);
  };

  /* Drag-and-drop between groups, Waiting, and Absent */
  const moveStudent = (studentId, fromBucket, toBucket, insertIndex) => {
    if (fromBucket === toBucket) return;
    setResult(prev => {
      if (!prev) return prev;
      const groups = prev.groups.map(g => [...g]);
      const absent = [...(prev.absent || [])];
      let st = students.find(s => s.id === studentId);
      if (!st) return prev;

      if (fromBucket === 'absent') {
        const i = absent.findIndex(s => s.id === studentId);
        if (i >= 0) absent.splice(i, 1);
      } else if (typeof fromBucket === 'number') {
        const i = groups[fromBucket].findIndex(s => s.id === studentId);
        if (i >= 0) groups[fromBucket].splice(i, 1);
      }

      if (toBucket === 'absent') {
        absent.push(st);
      } else if (typeof toBucket === 'number') {
        const at = Math.max(0, Math.min(insertIndex ?? groups[toBucket].length, groups[toBucket].length));
        groups[toBucket].splice(at, 0, st);
      }
      // dropping to 'waiting' simply leaves them out of groups and absent!
      return { groups, absent };
    });
    setPairingsLogged(false);
  };

  const startGroupDrag = (studentId, name, fromBucket, e) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    setGroupDrag({ studentId, name, fromBucket, x: e.clientX, y: e.clientY });

    const readTarget = e2 => {
      const el = document.elementFromPoint(e2.clientX, e2.clientY);
      const card = el?.closest('[data-group-card]');
      if (!card) return null;
      const raw = card.dataset.groupIdx;
      const bucket = raw === 'absent' || raw === 'waiting' ? raw : parseInt(raw, 10);
      const row = el.closest('[data-student-row]');
      if (row && typeof bucket === 'number') {
        const ri = parseInt(row.dataset.rowIndex, 10);
        const r = row.getBoundingClientRect();
        return { bucket, index: e2.clientY > r.top + r.height / 2 ? ri + 1 : ri };
      }
      return { bucket, index: typeof bucket === 'number' ? (result?.groups[bucket]?.length || 0) : 0 };
    };

    const mm = e2 => {
      setGroupDrag(p => (p ? { ...p, x: e2.clientX, y: e2.clientY } : null));
      const t = readTarget(e2);
      setDragOverIdx(t ? t.bucket : null);
      setDragOverInsert(t);
    };
    const mu = e2 => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      const t = readTarget(e2);
      if (t) moveStudent(studentId, fromBucket, t.bucket, t.index);
      setGroupDrag(null); setDragOverIdx(null); setDragOverInsert(null);
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  if (!activeClass) {
    return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)' }}>No class selected</div>;
  }

  return (
    <div ref={containerRef} style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)', overflow: 'hidden', position: 'relative' }}>
      {/* Top Bar */}
      <div
        style={{
          padding: '9px 14px',
          background: 'var(--bg-surface)',
          borderBottom: '2px solid var(--border-ink)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button type="button" className="cp-btn sm" onClick={onBack}>
            <IconArrowLeft size={14} /> Classroom
          </button>
          <span className="cp-hand" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent)' }}>
            Manage Groups
          </span>
          <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--ink-2)' }}>
            {activeClass.name} · {n} students
          </span>
        </div>

        {/* Bidirectional Seating ↔ Groups Sync Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="cp-btn sm ochre"
            disabled={!seatedStudentCount}
            onClick={handleImportFromSeating}
            title={seatedStudentCount ? `Import your current classroom table groups (${seatedStudentCount} seated students)` : 'Seat students in Manage Seating first'}
          >
            <IconArrowDown size={13} /> Import from Seating
          </button>
          {result && result.groups.some(g => g.length > 0) && (
            <button
              type="button"
              className="cp-btn sm primary"
              onClick={handleSendToSeating}
              title="Seat each of these groups together at matching tables in your classroom"
            >
              <IconSync size={13} /> Send to Seating
            </button>
          )}
          <button type="button" className="cp-btn sm ghost" onClick={onOpenManageSeating}>
            Manage Seating <IconArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Working Groups Section */}
        {result && (
          <div ref={currentRef} className="cp-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div className="cp-hand" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ink-1)' }}>Current Groups</div>
                <div style={{ fontSize: '12px', color: 'var(--ink-2)' }}>
                  Drag students between groups, click any header to rename, or drag into Absent to sit someone out.
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                {prevResult && (
                  <button type="button" className="cp-btn sm ghost" onClick={handleUndo}><IconUndo size={13} /> Undo</button>
                )}
                {waiting.length > 0 && (
                  <button type="button" className="cp-btn sm primary" onClick={handleFillRemaining}>
                    <IconDice size={13} /> Place Waiting ({waiting.length})
                  </button>
                )}
                <button type="button" className="cp-btn sm" onClick={handleRedeal}>
                  <IconShuffle size={13} /> Randomise All
                </button>
                <ZoomControl zoom={gzoom} onChange={setGzoom} min={0.6} max={1.8} step={0.1} />
              </div>
            </div>

            {conflicts.length > 0 && (
              <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--terra-soft)', border: '1.5px solid var(--terra)', color: 'var(--terra)', fontSize: '12px' }}>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                  <IconAlert size={14} /> Rule conflicts ({conflicts.length})
                </div>
                {conflicts.map((c, i) => <div key={i}>· {c}</div>)}
                <div style={{ fontSize: '11px', marginTop: '4px', opacity: 0.85 }}>Drag students between the cards below to adjust manually.</div>
              </div>
            )}

            <div style={{ zoom: gzoom, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={vertical ? { display: 'flex', flexDirection: 'column', gap: '10px' } : { display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {result.groups.map((group, i) => (
                  <GroupCard
                    key={i}
                    group={group}
                    index={i}
                    vertical={vertical}
                    name={groupNames[i]}
                    onRename={(idx, v) => setGroupNames(p => { const a = [...p]; a[idx] = v; return a; })}
                    onRemove={idx => {
                      setResult(p => ({ ...p, groups: p.groups.filter((_, j) => j !== idx) }));
                      setGroupNames(p => p.filter((_, j) => j !== idx));
                    }}
                    onStudentMD={startGroupDrag}
                    draggingId={groupDrag?.studentId}
                    isDragOver={dragOverIdx === i}
                    dragOverInsert={dragOverInsert}
                    flagsByStudent={showFlags ? flagsByStudent : null}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setResult(p => ({ ...p, groups: [...p.groups, []] }))}
                  style={{
                    minWidth: '124px', minHeight: '90px', borderRadius: '14px',
                    border: '2px dashed var(--border-soft)', background: 'var(--bg-subtle)',
                    color: 'var(--ink-2)', cursor: 'pointer',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px',
                    fontWeight: 700, fontSize: '12px',
                  }}
                >
                  <IconPlus size={20} />
                  Add Group
                </button>
              </div>

              {/* Cleanly separated Waiting vs Absent / Sitting Out zones */}
              <div style={{ display: 'grid', gridTemplateColumns: panelWidth >= 660 ? '1fr 1fr' : '1fr', gap: '10px' }}>
                <div
                  data-group-card
                  data-group-idx="waiting"
                  style={{
                    borderRadius: '12px', padding: '10px 12px',
                    background: 'var(--bg-subtle)',
                    border: dragOverIdx === 'waiting' ? '2px solid var(--accent)' : '1.6px dashed var(--border-soft)',
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--ink-2)', marginBottom: '6px' }}>
                    Waiting to be placed ({waiting.length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {waiting.length === 0 && <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)', fontStyle: 'italic' }}>Everyone placed!</span>}
                    {waiting.map(s => (
                      <div
                        key={s.id}
                        onMouseDown={e => startGroupDrag(s.id, s.name, 'waiting', e)}
                        style={{ padding: '4px 9px', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1.5px solid var(--border-ink)', fontSize: '12.5px', fontWeight: 700, cursor: 'grab' }}
                      >
                        {s.name}
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  data-group-card
                  data-group-idx="absent"
                  style={{
                    borderRadius: '12px', padding: '10px 12px',
                    background: 'var(--terra-soft)',
                    border: dragOverIdx === 'absent' ? '2px solid var(--terra)' : '1.6px dashed var(--terra)',
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--terra)', marginBottom: '6px' }}>
                    Absent / Sitting Out ({(result.absent || []).length})
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {(result.absent || []).length === 0 && (
                      <span style={{ fontSize: '11.5px', color: 'var(--ink-2)', fontStyle: 'italic' }}>Drag absent students here — Randomise skips them.</span>
                    )}
                    {(result.absent || []).map(s => (
                      <div
                        key={s.id}
                        onMouseDown={e => startGroupDrag(s.id, s.name, 'absent', e)}
                        style={{ padding: '4px 9px', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1.5px dashed var(--terra)', fontSize: '12.5px', fontWeight: 700, cursor: 'grab' }}
                      >
                        {s.name}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer actions: Record Pairings + Save Preset */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderTop: '1.5px solid var(--border-soft)', paddingTop: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {!pairingsLogged ? (
                  <button type="button" className="cp-btn sm primary" onClick={handleRecordPairings} title="Save these pairings to Smart Shuffle history so future groups avoid repeats">
                    <IconCheck size={13} /> Record Pairings
                  </button>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '8px', background: 'var(--accent-soft)', color: 'var(--accent)', fontSize: '12px', fontWeight: 700 }}>
                    <IconCheck size={13} /> Pairings recorded
                  </span>
                )}

                {!showSavePreset ? (
                  <button type="button" className="cp-btn sm ghost" onClick={() => { setPresetName(''); setShowSavePreset(true); }}>
                    <IconSave size={13} /> Save Preset…
                  </button>
                ) : (
                  <div style={{ display: 'inline-flex', gap: '5px', alignItems: 'center' }}>
                    <input
                      className="cp-input"
                      autoFocus
                      value={presetName}
                      onChange={e => setPresetName(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && presetName.trim()) { savePreset(presetName); setShowSavePreset(false); } if (e.key === 'Escape') setShowSavePreset(false); }}
                      placeholder="e.g. Lab Investigation Teams"
                      style={{ width: '190px', padding: '4px 8px', fontSize: '12px' }}
                    />
                    <button type="button" className="cp-btn sm primary" onClick={() => { if (presetName.trim()) { savePreset(presetName); setShowSavePreset(false); } }}>Save</button>
                    <button type="button" className="cp-btn sm ghost" onClick={() => setShowSavePreset(false)}>Cancel</button>
                  </div>
                )}
              </div>
              <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>Working groups auto-save automatically.</span>
            </div>
          </div>
        )}

        {/* Build New Groups Card */}
        <div className="cp-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div className="cp-hand" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent)' }}>Build New Groups</div>
            <div style={{ fontSize: '12px', color: 'var(--ink-2)' }}>Choose group size or count, apply rules, and generate fresh teams.</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: panelWidth >= 680 ? '1fr 1fr' : '1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                onClick={() => setMode('size')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer',
                  border: `1.8px solid ${mode === 'size' ? 'var(--accent)' : 'var(--border-soft)'}`,
                  background: mode === 'size' ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 700 }}>Groups of</span>
                <input
                  className="cp-input cp-mono"
                  type="number" min="2" max={n}
                  value={sizeVal}
                  onChange={e => { setSizeVal(e.target.value); setInputError(''); }}
                  onClick={e => { e.stopPropagation(); setMode('size'); }}
                  style={{ width: '54px', textAlign: 'center', fontWeight: 700 }}
                />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>students</span>
              </div>

              <div
                onClick={() => setMode('count')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer',
                  border: `1.8px solid ${mode === 'count' ? 'var(--accent)' : 'var(--border-soft)'}`,
                  background: mode === 'count' ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 700 }}>Make</span>
                <input
                  className="cp-input cp-mono"
                  type="number" min="1" max={n}
                  value={countVal}
                  onChange={e => { setCountVal(e.target.value); setInputError(''); }}
                  onClick={e => { e.stopPropagation(); setMode('count'); }}
                  style={{ width: '54px', textAlign: 'center', fontWeight: 700 }}
                />
                <span style={{ fontSize: '13px', fontWeight: 700 }}>groups</span>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--ink-2)', fontWeight: 700, textAlign: 'center' }}>→ {previewLabel}</div>

              <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Toggle checked={fairness} onChange={setFairness} label={`Smart shuffle (${Object.keys(pairingHistory).length} pairings)`} />
                <Toggle checked={showFlags} onChange={onSetShowFlags} label="Show checklist flags in Groups" icon={<IconFlag size={13} />} />
              </div>
            </div>

            <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1.4px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Keep Apart / Together</span>
                <button
                  type="button"
                  className="cp-btn sm ghost"
                  disabled={!importableRules.length}
                  onClick={() => setGroupRules([...groupRules, ...importableRules.map(r => ({ ...r, id: uid() }))])}
                  title="Copy rules from Manage Seating"
                >
                  <IconArrowDown size={12} /> Import rules{importableRules.length ? ` (${importableRules.length})` : ''}
                </button>
              </div>
              <RuleEditor rules={groupRules} onChange={setGroupRules} students={students} title="" uid={uid} />
            </div>
          </div>

          {inputError && (
            <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'var(--terra-soft)', color: 'var(--terra)', fontSize: '12px', fontWeight: 700 }}>
              {inputError}
            </div>
          )}

          <button type="button" className="cp-btn lg primary" onClick={handleGenerate}>
            <IconDice size={16} /> {result ? 'Create New Groups (replaces current)' : 'Create Groups'}
          </button>
        </div>

        {/* Saved Presets */}
        {savedGroupings.length > 0 && (
          <div className="cp-card" style={{ padding: '14px 16px' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <IconFolder size={13} /> Saved Group Presets
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {savedGroupings.map(g => (
                <div key={g.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 6px 4px 10px', borderRadius: '9px', background: 'var(--bg-subtle)', border: '1.5px solid var(--border-ink)' }}>
                  <button type="button" onClick={() => loadPreset(g)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', color: 'var(--ink-1)' }}>
                    {g.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = savedGroupings.filter(x => x.id !== g.id);
                      setSavedGroupings(next);
                      save(`gg-${activeClass.id}`, next);
                    }}
                    title="Delete preset"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', display: 'flex' }}
                  >
                    <IconTrash size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {groupDrag && (
        <div style={{ position: 'fixed', left: groupDrag.x + 12, top: groupDrag.y + 8, zIndex: 800, pointerEvents: 'none', padding: '5px 12px', borderRadius: '9px', background: 'var(--accent)', color: 'var(--ink-on-accent)', border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-ink)', fontSize: '12.5px', fontWeight: 700 }}>
          {groupDrag.name}
        </div>
      )}

      {toast && (
        <div style={{ position: 'fixed', top: '64px', left: '50%', transform: 'translateX(-50%)', zIndex: 700, padding: '8px 16px', borderRadius: '99px', background: 'var(--accent)', color: 'var(--ink-on-accent)', border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-ink)', fontSize: '12.5px', fontWeight: 700, animation: 'fadeIn 0.15s ease' }}>
          {toast}
        </div>
      )}
    </div>
  );
}
