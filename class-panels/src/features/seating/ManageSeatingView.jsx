/* Manage Seating — Two-Layer Seating Workbench
   • Room background (walls, sinks, doors, aquarium, plants) stays locked.
   • Default mode ("Seat Students"): frictionless drag-and-drop with INSTANT
     SWAP (no conflict modal!), per-seat locks, tags, rules, and smart Randomise.
   • Toggle ("Move & Rotate Tables"): move, rotate (60° trapezoids with magnetic
     hexagon snapping, 90° rect tables & teacher's desk), or regroup tables on
     the fly (e.g. 3-table groups → 4-table groups) without touching room decor.
   • Bidirectional Groups sync: "Seat from Groups" (current or saved presets)
     and "Send to Groups". */

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  DEFAULT_SEAT_TAGS,
  EARTHY_COLORS,
  LEGACY_SEAT_TAGS,
  fmtArrangementDate,
  phKey,
  tagColorDefault,
  uid,
} from '../../store/models.js';
import { load, save } from '../../store/storage.js';
import { instantiateRoomForClass, migrateClassSeatingLayout } from '../../store/migrations.js';
import {
  SH,
  SW,
  TRAP_H,
  findTrapezoidSnap,
  getSeatBox,
  getTableMetrics,
  normAngle,
  rectTableLayout,
  rotateRectSeats90,
  snapGrid,
} from '../../engine/trapezoidGeometry.js';
import {
  bestFitReseat,
  gradeSmartTags,
  randomizeSeating,
  shouldFillRemainingSeats,
  studentMatchesSeat,
} from '../../engine/seatingRandomiser.js';
import { applyGroupsToSeating, importGroupsFromSeating } from '../../engine/seatingGroupSync.js';
import { audio } from '../../engine/timerAudio.js';
import RoomRenderer from '../room-canvas/RoomRenderer.jsx';
import { FlagDots, StudentChecklistSection } from '../checklist/ChecklistEditors.jsx';
import {
  Modal,
  Popover,
  RuleEditor,
  Toggle,
  ZoomControl,
  useAnchoredMenu,
  usePinchZoom,
} from '../../ui/Primitives.jsx';
import {
  IconAlert,
  IconArrowLeft,
  IconCamera,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconClose,
  IconDice,
  IconFlag,
  IconFolder,
  IconHexagon,
  IconHistory,
  IconLasso,
  IconMove,
  IconPlus,
  IconRoom,
  IconRotate,
  IconRules,
  IconSearch,
  IconSeating,
  IconSettings,
  IconSync,
  IconTag,
  IconTrash,
  IconTrapezoid,
  IconUndo,
} from '../../ui/Icons.jsx';

/* Manage Seat Tags modal */
function ManageSeatTagsModal({ avTags, orphanTags, colorFor, onSetColor, onDelete, onAdd, students, onToggleStudent, onClose }) {
  const allTags = [...avTags.map(t => ({ name: t, orphan: false })), ...orphanTags.map(t => ({ name: t, orphan: true }))];
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('');
  const [newTag, setNewTag] = useState('');

  const handleAdd = () => {
    const t = newTag.trim();
    if (!t || avTags.includes(t)) return;
    onAdd(t);
    setNewTag('');
    setExpanded(t);
    setFilter('');
  };

  return (
    <Modal
      title="Manage Seat Tags"
      subtitle="Add tags, pick colours, and assign which students match each tag."
      maxWidth={430}
      onClose={onClose}
      footer={<button type="button" className="cp-btn primary" onClick={onClose}>Done</button>}
    >
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        <input
          className="cp-input"
          value={newTag}
          onChange={e => setNewTag(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="New tag (e.g. Front Row, Lab Helper)…"
          style={{ flex: 1 }}
        />
        <button type="button" className="cp-btn primary" onClick={handleAdd}><IconPlus size={14} /> Add</button>
      </div>

      {allTags.length === 0 ? (
        <div style={{ padding: '18px 0', textAlign: 'center', color: 'var(--ink-muted)', fontStyle: 'italic' }}>No tags yet — add one above.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {allTags.map(({ name, orphan }) => {
            const tc = colorFor(name);
            const matchCount = (students || []).filter(s => (s.tags || []).includes(name)).length;
            const isOpen = expanded === name;
            const filtered = filter.trim()
              ? (students || []).filter(s => s.name.toLowerCase().includes(filter.trim().toLowerCase()))
              : (students || []);

            return (
              <div key={name} style={{ padding: '10px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1.5px solid var(--border-soft)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, padding: '2px 9px', borderRadius: '7px', background: tc.b, color: tc.t, border: `1px solid ${tc.t}44` }}>{name}</span>
                  {orphan && <span style={{ fontSize: '10px', color: 'var(--ink-muted)' }}>from imported room</span>}
                  {!orphan && matchCount === 0 && <span style={{ fontSize: '10px', color: 'var(--terra)', fontWeight: 700 }}>0 students</span>}
                  <button
                    type="button"
                    className="cp-btn sm ghost"
                    onClick={() => onDelete(name)}
                    style={{ marginLeft: 'auto', color: 'var(--terra)' }}
                  >
                    Delete
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  {EARTHY_COLORS.map((c, idx) => {
                    const active = colorFor(name).t === c.text;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onSetColor(name, idx)}
                        title={c.label}
                        style={{
                          width: '20px', height: '20px', borderRadius: '50%',
                          background: c.bg,
                          border: active ? `2.5px solid ${c.text}` : '1.5px solid var(--border-soft)',
                          cursor: 'pointer', padding: 0,
                        }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => { setExpanded(isOpen ? null : name); setFilter(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '12px', fontWeight: 700, padding: 0, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  {isOpen ? <IconChevronUp size={13} /> : <IconChevronDown size={13} />}
                  Students ({matchCount})
                </button>

                {isOpen && (
                  <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-soft)', paddingTop: '8px' }}>
                    {students.length > 4 && (
                      <input
                        className="cp-input"
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        autoFocus
                        placeholder="Filter students…"
                        style={{ width: '100%', padding: '5px 8px', fontSize: '12px', marginBottom: '6px' }}
                      />
                    )}
                    <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {filtered.map(s => {
                        const has = (s.tags || []).includes(name);
                        return (
                          <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', cursor: 'pointer', padding: '2px 0' }}>
                            <input type="checkbox" checked={has} onChange={() => onToggleStudent(s.id, name, has)} style={{ accentColor: 'var(--accent)' }} />
                            {s.name}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

export default function ManageSeatingView({
  activeClass,
  rooms,
  checklist,
  onChangeChecklist,
  flagsByStudent,
  now,
  showFlags,
  onSetShowFlags,
  firstNameOnly,
  onGoToChecklist,
  onUpdateStudentTags,
  onOpenRoomDesigner,
  onOpenManageGroups,
  onBack,
  onLayoutChanged,
}) {
  const [layout, setLayout] = useState(null);
  const [seatHistory, setSeatHistory] = useState([]);
  const [tagColors, setTagColors] = useState({});
  const [smartShuffle, setSmartShuffle] = useState(false);
  const [hardTagRules, setHardTagRules] = useState(true);
  const [phMode, setPhMode] = useState('combined');
  const [pairingHistory, setPairingHistory] = useState({});
  const [conflicts, setConflicts] = useState([]);
  const [currentGp, setCurrentGp] = useState(null);
  const [savedGroupings, setSavedGroupings] = useState([]);

  // Editor sub-mode: 'seat' (default — drag moves students only!) vs 'move' (move/rotate/regroup tables!)
  const [subMode, setSubMode] = useState('seat'); // 'seat' | 'move' | 'group-lasso'
  const [rosterSearch, setRosterSearch] = useState('');
  const [rosterOpen, setRosterOpen] = useState(true);
  const [showManageTags, setShowManageTags] = useState(false);
  const [zoom, setZoom] = useState(0.95);
  const [toast, setToast] = useState(null);

  const [selSeatIds, setSelSeatIds] = useState(new Set());
  const [selTableIds, setSelTableIds] = useState(new Set());
  const [selTrapIds, setSelTrapIds] = useState(new Set());
  const [selMovableId, setSelMovableId] = useState(null);
  const [selGroupId, setSelGroupId] = useState(null);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [dragDelta, setDragDelta] = useState(null);
  const [snapGhost, setSnapGhost] = useState(null);
  const [rubberBand, setRubberBand] = useState(null);
  const [studentDrag, setStudentDrag] = useState(null);
  const [swapTargetSeatId, setSwapTargetSeatId] = useState(null);
  const [nameClick, setNameClick] = useState(null);

  const undoRef = useRef([]);
  const [canUndo, setCanUndo] = useState(false);
  const scrollRef = useRef(null);
  const innerRef = useRef(null);
  const layoutRef = useRef(null);
  layoutRef.current = layout;

  const optionsMenu = useAnchoredMenu();
  const roomsMenu = useAnchoredMenu();
  const historyMenu = useAnchoredMenu();
  const groupsSyncMenu = useAnchoredMenu();
  const addTableMenu = useAnchoredMenu();
  const rulesMenu = useAnchoredMenu();

  usePinchZoom(scrollRef, setZoom, 0.4, 2.2, true);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!nameClick) return;
    const h = () => setNameClick(null);
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [nameClick]);

  /* Load class seating layout & related metadata */
  useEffect(() => {
    if (!activeClass?.id) return;
    undoRef.current = [];
    setCanUndo(false);
    setConflicts([]);
    setSelSeatIds(new Set());
    setSelTrapIds(new Set());
    setSelMovableId(null);
    setSelGroupId(null);

    Promise.all([
      load(`sl-${activeClass.id}`, null),
      load(`sh-${activeClass.id}`, []),
      load(`tag-colors-${activeClass.id}`, {}),
      load(`ph-mode-${activeClass.id}`, 'combined'),
      load('seating-rand-opts', {}),
      load(`gp-${activeClass.id}`, null),
      load(`gg-${activeClass.id}`, []),
    ]).then(async ([rawSl, sh, tc, pm, randOpts, gp, gg]) => {
      setSeatHistory(sh || []);
      setTagColors(tc || {});
      const mode = pm === 'separate' ? 'separate' : 'combined';
      setPhMode(mode);
      setSmartShuffle(!!randOpts?.smartShuffle);
      setHardTagRules(randOpts?.hardTagRules !== false);
      setCurrentGp(gp);
      setSavedGroupings(gg || []);
      const ph = await load(phKey(activeClass.id, mode, 'seating'), {});
      setPairingHistory(ph || {});

      if (rawSl) {
        const migrated = migrateClassSeatingLayout(rawSl);
        setLayout(migrated);
        if (!rawSl.version || rawSl.version < 2) {
          save(`sl-${activeClass.id}`, migrated);
        }
      } else if (rooms?.length) {
        // First time opening this class: seed from the first Room Blueprint!
        const fresh = {
          ...instantiateRoomForClass(rooms[0]),
          tags: DEFAULT_SEAT_TAGS,
          rules: [],
        };
        setLayout(fresh);
        save(`sl-${activeClass.id}`, fresh);
      } else {
        setLayout({
          version: 2,
          roomMeta: { width: 1080, height: 680, flooring: 'paper', tableStyle: 'oak' },
          backgroundItems: [],
          movableItems: [],
          trapezoids: [],
          seats: [],
          groups: [],
          tags: DEFAULT_SEAT_TAGS,
          rules: [],
        });
      }
    });
  }, [activeClass?.id]);

  /* Persist layout changes + push undo snapshot */
  const commitLayout = useCallback((updater, pushUndo = true) => {
    if (!activeClass?.id) return;
    setLayout(prev => {
      if (!prev) return prev;
      if (pushUndo) {
        undoRef.current = [...undoRef.current, prev].slice(-25);
        setCanUndo(true);
      }
      const next = typeof updater === 'function' ? updater(prev) : updater;
      save(`sl-${activeClass.id}`, next);
      onLayoutChanged?.();
      return next;
    });
  }, [activeClass?.id, onLayoutChanged]);

  const handleUndo = useCallback(() => {
    if (!undoRef.current.length || !activeClass?.id) return;
    const prev = undoRef.current[undoRef.current.length - 1];
    undoRef.current = undoRef.current.slice(0, -1);
    setCanUndo(undoRef.current.length > 0);
    setLayout(prev);
    save(`sl-${activeClass.id}`, prev);
    onLayoutChanged?.();
  }, [activeClass?.id, onLayoutChanged]);

  /* Self-heal if roster changes while Manage Seating is open */
  useEffect(() => {
    if (!activeClass || !layout) return;
    const valid = new Set((activeClass.students || []).map(s => s.id));
    if (layout.seats.some(s => s.studentId && !valid.has(s.studentId))) {
      commitLayout(prev => ({
        ...prev,
        seats: prev.seats.map(s => (s.studentId && !valid.has(s.studentId) ? { ...s, studentId: null, locked: false } : s)),
      }), false);
    }
  }, [activeClass?.students]);

  const students = activeClass?.students || [];
  const seats = layout?.seats || [];
  const tables = layout?.tables || [];
  const trapezoids = layout?.trapezoids || [];
  const groups = layout?.groups || [];
  const avTags = layout?.tags || DEFAULT_SEAT_TAGS;
  const rules = layout?.rules || [];

  const placedIds = useMemo(() => new Set(seats.map(s => s.studentId).filter(Boolean)), [seats]);
  const unplaced = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return students
      .filter(s => !placedIds.has(s.id))
      .filter(s => !q || s.name.toLowerCase().includes(q));
  }, [students, placedIds, rosterSearch]);

  const colorFor = useCallback(tag => {
    const idx = tagColors[tag];
    if (idx != null) {
      const c = EARTHY_COLORS[idx % EARTHY_COLORS.length];
      return { t: c.text, b: c.bg };
    }
    return tagColorDefault(tag);
  }, [tagColors]);

  const setTagColor = (tag, idx) => {
    const next = { ...tagColors, [tag]: idx };
    setTagColors(next);
    if (activeClass?.id) save(`tag-colors-${activeClass.id}`, next);
  };

  const orphanTags = useMemo(() => {
    const set = new Set();
    seats.forEach(s => (s.tags || []).forEach(t => { if (!avTags.includes(t) && !LEGACY_SEAT_TAGS.has(t)) set.add(t); }));
    return [...set];
  }, [seats, avTags]);

  const toggleStudentTagHere = (studentId, tag, has) => {
    const st = students.find(s => s.id === studentId);
    if (!st) return;
    const nextTags = has ? (st.tags || []).filter(t => t !== tag) : [...(st.tags || []), tag];
    onUpdateStudentTags?.(activeClass.id, studentId, nextTags);
  };

  /* ── Student placement & INSTANT DRAG-TO-SWAP! ── */
  const toCanvasCoords = (clientX, clientY) => {
    const el = innerRef.current;
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    return { x: (clientX - r.left) / zoom, y: (clientY - r.top) / zoom };
  };

  const findSeatAtPoint = (mx, my, currentLayout) => {
    const trapMap = new Map((currentLayout.trapezoids || []).map(t => [t.id, t]));
    const tableMap = new Map((currentLayout.tables || []).map(t => [t.id, t]));
    return (currentLayout.seats || []).find(s => {
      if (!s.used || s.unavailable) return false;
      const b = getSeatBox(s, trapMap, null, tableMap);
      return mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
    });
  };

  const startStudentDrag = (e, studentId, fromSeatId = null) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const st = students.find(s => s.id === studentId);
    if (!st) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;

    const mm = e2 => {
      if (!dragging) {
        if (Math.hypot(e2.clientX - startX, e2.clientY - startY) < 5) return;
        dragging = true;
      }
      setStudentDrag({ studentId, name: st.name, fromSeatId, x: e2.clientX, y: e2.clientY });
      const cur = layoutRef.current;
      if (!cur) return;
      const { x: mx, y: my } = toCanvasCoords(e2.clientX, e2.clientY);
      const hit = findSeatAtPoint(mx, my, cur);
      setSwapTargetSeatId(hit && hit.id !== fromSeatId && hit.studentId ? hit.id : null);
    };

    const mu = e2 => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      setSwapTargetSeatId(null);
      setStudentDrag(null);
      if (!dragging) return;

      const cur = layoutRef.current;
      if (!cur) return;
      const sr = scrollRef.current?.getBoundingClientRect();
      // Drop back onto left roster sidebar → unseat student
      if (fromSeatId && sr && e2.clientX < sr.left) {
        commitLayout(prev => ({
          ...prev,
          seats: prev.seats.map(s => (s.id === fromSeatId ? { ...s, studentId: null, locked: false } : s)),
        }));
        return;
      }

      const { x: mx, y: my } = toCanvasCoords(e2.clientX, e2.clientY);
      const target = findSeatAtPoint(mx, my, cur);
      if (!target || target.id === fromSeatId) return;

      // INSTANT SWAP if target is occupied, otherwise direct seat placement!
      commitLayout(prev => {
        const existingOccupant = target.studentId;
        return {
          ...prev,
          seats: prev.seats.map(s => {
            if (s.id === target.id) return { ...s, studentId, locked: false };
            if (fromSeatId && s.id === fromSeatId) return { ...s, studentId: existingOccupant || null, locked: false };
            return s;
          }),
        };
      });
      audio.pop(480);
    };

    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  /* ── Seating actions: Randomise, Snapshots, Import Room, Sync with Groups ── */
  const handleRandomise = () => {
    if (!layout) return;
    const res = randomizeSeating({
      students,
      seats: layout.seats,
      tables: layout.tables || [],
      trapezoids: layout.trapezoids || [],
      rules: layout.rules || [],
      smartShuffle,
      hardTagRules,
      pairingHistory,
    });
    commitLayout(prev => ({ ...prev, seats: res.nextSeats }));
    setConflicts(res.placed ? res.conflicts : []);
    if (res.placed && activeClass?.id) {
      setPairingHistory(res.nextHistory);
      save(phKey(activeClass.id, phMode, 'seating'), res.nextHistory);
      if (res.filledRemaining) {
        setToast('Randomised remaining students — already-seated students kept in place');
      }
    }
    audio.snap();
  };

  const handleSaveSnapshot = () => {
    if (!layout || !activeClass?.id) return;
    const entry = {
      id: uid(),
      name: fmtArrangementDate(Date.now()),
      createdAt: Date.now(),
      layout: JSON.parse(JSON.stringify(layout)),
    };
    const next = [entry, ...seatHistory].slice(0, 12);
    setSeatHistory(next);
    save(`sh-${activeClass.id}`, next);
    setToast(`Saved seating snapshot (${entry.name})`);
  };

  const handleRestoreSnapshot = entry => {
    const snapLayout = entry.layout ? migrateClassSeatingLayout(entry.layout) : migrateClassSeatingLayout(entry);
    if (!snapLayout) return;
    commitLayout(prev => ({
      ...snapLayout,
      tags: prev.tags,
      rules: prev.rules,
    }));
    historyMenu.close();
    setToast(`Restored snapshot (${entry.name})`);
  };

  const handleImportRoomBlueprint = room => {
    const next = instantiateRoomForClass(room, layout?.seats || [], bestFitReseat);
    commitLayout(prev => ({
      ...next,
      tags: prev.tags || DEFAULT_SEAT_TAGS,
      rules: prev.rules || [],
    }));
    roomsMenu.close();
    setToast(`Imported "${room.name}" (kept students seated via best-fit)`);
  };

  /* Bidirectional Sync: Seat from Groups! */
  const handleSeatFromGroups = (groupIdsList, label) => {
    if (!layout) return;
    const res = applyGroupsToSeating({
      activityGroups: groupIdsList,
      seats: layout.seats,
      tableGroups: layout.groups,
      rules: layout.rules || [],
      tables: layout.tables || [],
      trapezoids: layout.trapezoids || [],
    });
    commitLayout(prev => ({ ...prev, seats: res.nextSeats }));
    groupsSyncMenu.close();
    const extra = res.unplacedCount > 0 ? ` (${res.unplacedCount} unplaced — need more seats)` : '';
    setToast(`Seated ${res.placedCount} students from ${label}${extra}`);
    audio.snap();
  };

  /* Bidirectional Sync: Push current Seating tables straight into Manage Groups! */
  const handlePushToGroups = async () => {
    if (!layout || !activeClass?.id) return;
    const imported = importGroupsFromSeating({
      seats: layout.seats,
      tableGroups: layout.groups,
      students,
    });
    if (!imported.groups.length) {
      setToast('Seat some students first before sending to Groups');
      return;
    }
    const existingGp = (await load(`gp-${activeClass.id}`, null)) || {};
    const nextGp = {
      mode: existingGp.mode || 'size',
      sizeVal: existingGp.sizeVal || '4',
      countVal: existingGp.countVal || String(imported.groups.length),
      fairness: !!existingGp.fairness,
      groupRules: existingGp.groupRules || [],
      finalised: false,
      groupNames: imported.groupNames,
      resultGroupIds: imported.groups.map(g => g.map(s => s.id)),
      ungroupedIds: existingGp.ungroupedIds || [],
    };
    await save(`gp-${activeClass.id}`, nextGp);
    setCurrentGp(nextGp);
    groupsSyncMenu.close();
    setToast(`Sent ${imported.groups.length} table groups to Manage Groups!`);
  };

  const handleUpdateSeatRoleLabel = (letter, label) => {
    commitLayout(p => {
      const next = { ...(p.seatRoleLabels || {}) };
      if (label) next[letter] = label;
      else delete next[letter];
      return { ...p, seatRoleLabels: next };
    });
  };

  /* ── On-the-fly Table Move / Rotate / Add / Regroup (when Move & Rotate Tables is ON!) ── */
  const addQuickRectTable = (n, o = 'H', isWorkbench = false) => {
    const off = snapGrid(((seats.length + tables.length) * 18) % 180);
    const style = isWorkbench ? 'slate' : (layout?.roomMeta?.tableStyle || 'oak');
    if (n === 1) {
      const ns = { id: uid(), kind: 'rect', groupId: null, x: 110 + off, y: 140 + (off % 140), rotation: 0, style, isWorkbench, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false };
      commitLayout(p => ({ ...p, seats: [...p.seats, ns] }));
    } else {
      const rotation = o === 'V' ? 90 : 0;
      const variant = n === 4 ? (isWorkbench ? '4-bench' : '4-table') : n === 3 ? '3-bench' : '2-bench';
      const tblId = uid();
      const gid = uid();
      const tbl = {
        id: tblId, variant, seatCount: n,
        x: snapGrid(240 + off), y: snapGrid(220 + (off % 140)),
        rotation, style, isWorkbench,
      };
      const ns = Array.from({ length: n }, (_, slotIndex) => ({
        id: uid(), kind: 'table-seat', tableId: tblId, slotIndex, groupId: gid,
        x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false,
      }));
      commitLayout(p => ({
        ...p,
        tables: [...(p.tables || []), tbl],
        seats: [...p.seats, ...ns],
        groups: [...p.groups, { id: gid, seatIds: ns.map(s => s.id), label: isWorkbench ? `Lab Bench ${p.groups.length + 1}` : `Table ${p.groups.length + 1}` }],
      }));
      setSelTableIds(new Set([tblId]));
      setSelSeatIds(new Set(ns.map(s => s.id)));
      setSelGroupId(gid);
    }
    addTableMenu.close();
    audio.pop(420);
  };

  const addQuickTrapezoid = (makeHex = false) => {
    const off = snapGrid((trapezoids.length * 36) % 180);
    const cx = 340 + off, cy = 240 + (off % 140);
    const style = layout?.roomMeta?.tableStyle || 'oak';
    if (makeHex) {
      const t1 = { id: uid(), x: cx, y: cy, rotation: 0, seatCount: 3, style };
      const t2 = { id: uid(), x: cx, y: cy + TRAP_H, rotation: 180, seatCount: 3, style };
      const gid = uid();
      const s1 = [0, 1, 2].map(slotIndex => ({ id: uid(), kind: 'trap-seat', trapId: t1.id, slotIndex, groupId: gid, x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false }));
      const s2 = [0, 1, 2].map(slotIndex => ({ id: uid(), kind: 'trap-seat', trapId: t2.id, slotIndex, groupId: gid, x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false }));
      commitLayout(p => ({ ...p, trapezoids: [...(p.trapezoids || []), t1, t2], seats: [...p.seats, ...s1, ...s2], groups: [...p.groups, { id: gid, seatIds: [...s1, ...s2].map(x => x.id), label: `Hex ${p.groups.length + 1}` }] }));
      audio.snap();
    } else {
      const t = { id: uid(), x: cx, y: cy, rotation: 0, seatCount: 3, style };
      const gid = uid();
      const s = [0, 1, 2].map(slotIndex => ({ id: uid(), kind: 'trap-seat', trapId: t.id, slotIndex, groupId: gid, x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false }));
      commitLayout(p => ({ ...p, trapezoids: [...(p.trapezoids || []), t], seats: [...p.seats, ...s], groups: [...p.groups, { id: gid, seatIds: s.map(x => x.id), label: `Table ${p.groups.length + 1}` }] }));
      audio.pop(460);
    }
    addTableMenu.close();
  };

  const rotateTableById = id => {
    commitLayout(p => ({ ...p, tables: (p.tables || []).map(tb => (tb.id === id ? { ...tb, rotation: normAngle((tb.rotation || 0) + 90) } : tb)) }));
    audio.pop(560);
  };

  const rotateSelectedFurniture = () => {
    if (selMovableId) {
      commitLayout(p => ({ ...p, movableItems: p.movableItems.map(m => (m.id === selMovableId ? { ...m, rotation: normAngle((m.rotation || 0) + 90) } : m)) }));
      audio.pop(560);
      return;
    }
    if (selTableIds.size > 0) {
      commitLayout(p => ({ ...p, tables: (p.tables || []).map(tb => (selTableIds.has(tb.id) ? { ...tb, rotation: normAngle((tb.rotation || 0) + 90) } : tb)) }));
      audio.pop(560);
      return;
    }
    if (selTrapIds.size > 0) {
      commitLayout(p => ({ ...p, trapezoids: (p.trapezoids || []).map(t => (selTrapIds.has(t.id) ? { ...t, rotation: normAngle((t.rotation || 0) + 60) } : t)) }));
      audio.pop(560);
      return;
    }
    if (selSeatIds.size > 0) {
      const expanded = new Set(selSeatIds);
      selSeatIds.forEach(sid => {
        const s = seats.find(x => x.id === sid);
        if (s?.groupId) seats.filter(x => x.groupId === s.groupId).forEach(x => expanded.add(x.id));
      });
      commitLayout(p => ({ ...p, seats: rotateRectSeats90(p.seats, expanded) }));
      audio.pop(560);
    }
  };

  const groupSeatsTogether = seatIdList => {
    if (seatIdList.length < 2) return;
    const targetSet = new Set(seatIdList);
    commitLayout(p => {
      const cleaned = p.groups.map(g => ({ ...g, seatIds: g.seatIds.filter(id => !targetSet.has(id)) })).filter(g => g.seatIds.length >= 2);
      const gid = uid();
      const nextGroups = [...cleaned, { id: gid, seatIds: seatIdList, label: `Table ${cleaned.length + 1}` }];
      const gMap = {};
      nextGroups.forEach(g => g.seatIds.forEach(id => { gMap[id] = g.id; }));
      return { ...p, groups: nextGroups, seats: p.seats.map(s => ({ ...s, groupId: gMap[s.id] || null })) };
    });
    audio.snap();
  };

  const ungroupSelected = () => {
    const ids = new Set(selSeatIds);
    seats.forEach(s => {
      if (s.trapId && selTrapIds.has(s.trapId)) ids.add(s.id);
      if (s.tableId && selTableIds.has(s.tableId)) ids.add(s.id);
    });
    if (selGroupId) groups.find(g => g.id === selGroupId)?.seatIds.forEach(id => ids.add(id));
    if (!ids.size) return;
    commitLayout(p => {
      const nextGroups = p.groups.map(g => ({ ...g, seatIds: g.seatIds.filter(id => !ids.has(id)) })).filter(g => g.seatIds.length >= 2);
      const gMap = {};
      nextGroups.forEach(g => g.seatIds.forEach(id => { gMap[id] = g.id; }));
      return { ...p, groups: nextGroups, seats: p.seats.map(s => ({ ...s, groupId: gMap[s.id] || null })) };
    });
    setSelGroupId(null);
  };

  const deleteSelectedTables = () => {
    if (!selSeatIds.size && !selTableIds.size && !selTrapIds.size && !selMovableId) return;
    commitLayout(p => {
      const remSeats = new Set(selSeatIds);
      p.seats.forEach(s => {
        if (s.trapId && selTrapIds.has(s.trapId)) remSeats.add(s.id);
        if (s.tableId && selTableIds.has(s.tableId)) remSeats.add(s.id);
      });
      const nextMv = selMovableId ? p.movableItems.filter(m => m.id !== selMovableId) : p.movableItems;
      const nextTables = (p.tables || []).filter(tb => !selTableIds.has(tb.id));
      const nextTraps = (p.trapezoids || []).filter(t => !selTrapIds.has(t.id));
      let nextSeats = p.seats.filter(s => !remSeats.has(s.id));
      const nextGroups = p.groups.map(g => ({ ...g, seatIds: g.seatIds.filter(id => !remSeats.has(id)) })).filter(g => g.seatIds.length >= 2);
      const validGids = new Set(nextGroups.map(g => g.id));
      nextSeats = nextSeats.map(s => (s.groupId && !validGids.has(s.groupId) ? { ...s, groupId: null } : s));
      return { ...p, movableItems: nextMv, tables: nextTables, trapezoids: nextTraps, seats: nextSeats, groups: nextGroups };
    });
    setSelSeatIds(new Set()); setSelTableIds(new Set()); setSelTrapIds(new Set()); setSelMovableId(null); setSelGroupId(null);
  };

  /* Keyboard shortcuts: Cmd/Ctrl+Z undo, R rotate in Move mode, Delete in Move mode */
  const kbRef = useRef({});
  kbRef.current = { handleUndo, rotateSelectedFurniture, deleteSelectedTables, subMode };
  useEffect(() => {
    const h = e => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); kbRef.current.handleUndo(); }
      else if (kbRef.current.subMode === 'move' && e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); kbRef.current.rotateSelectedFurniture(); }
      else if (kbRef.current.subMode === 'move' && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); kbRef.current.deleteSelectedTables(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  /* Drag handlers in Move Tables mode */
  const handleMovableMD = (e, id) => {
    if (e.button !== 0 || subMode !== 'move') return;
    e.stopPropagation(); e.preventDefault();
    setSelSeatIds(new Set()); setSelTrapIds(new Set()); setSelGroupId(null); setSelMovableId(id);
    const item = (layout?.movableItems || []).find(m => m.id === id);
    if (!item) return;
    const sx = e.clientX, sy = e.clientY;
    let cx = item.x, cy = item.y;
    const mm = e2 => {
      cx = snapGrid(Math.max(12, item.x + (e2.clientX - sx) / zoom));
      cy = snapGrid(Math.max(12, item.y + (e2.clientY - sy) / zoom));
      setLayout(p => ({ ...p, movableItems: p.movableItems.map(m => (m.id === id ? { ...m, x: cx, y: cy } : m)) }));
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      if (cx !== item.x || cy !== item.y) commitLayout(p => ({ ...p, movableItems: p.movableItems.map(m => (m.id === id ? { ...m, x: cx, y: cy } : m)) }));
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  const handleTrapMD = (e, trapId) => {
    if (e.button !== 0 || subMode !== 'move') return;
    e.stopPropagation(); e.preventDefault();
    setSelSeatIds(new Set()); setSelMovableId(null); setSelGroupId(null); setSelTrapIds(new Set([trapId]));
    const trap = trapezoids.find(t => t.id === trapId);
    if (!trap) return;
    const others = trapezoids.filter(t => t.id !== trapId);
    const sx = e.clientX, sy = e.clientY;
    let lastSnap = null, dx = 0, dy = 0;

    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      const cand = { ...trap, x: Math.max(80, trap.x + dx), y: Math.max(80, trap.y + dy) };
      lastSnap = findTrapezoidSnap(cand, others, 46);
      setSnapGhost(lastSnap);
      setDragDelta({ trapIds: new Set([trapId]), ids: new Set(), dx: cand.x - trap.x, dy: cand.y - trap.y });
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      setDragDelta(null); setSnapGhost(null);
      if (lastSnap) {
        const sr = lastSnap;
        commitLayout(p => ({ ...p, trapezoids: p.trapezoids.map(t => (t.id === trapId ? { ...t, x: sr.x, y: sr.y, rotation: sr.rotation } : t)) }));
        audio.snap();
      } else if (dx !== 0 || dy !== 0) {
        commitLayout(p => ({ ...p, trapezoids: p.trapezoids.map(t => (t.id === trapId ? { ...t, x: Math.max(80, trap.x + dx), y: Math.max(80, trap.y + dy) } : t)) }));
      }
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  const handleSeatMoveMD = (e, seatId) => {
    if (e.button !== 0 || subMode !== 'move') return;
    e.stopPropagation(); e.preventDefault();
    const s = seats.find(x => x.id === seatId);
    if (!s || s.kind === 'trap-seat') return;
    const dragIds = selSeatIds.has(seatId) ? new Set(selSeatIds) : new Set([seatId]);
    setSelMovableId(null); setSelTrapIds(new Set()); setSelGroupId(null); setSelSeatIds(dragIds);
    const sx = e.clientX, sy = e.clientY;
    let dx = 0, dy = 0;
    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      setDragDelta({ ids: dragIds, trapIds: new Set(), dx, dy });
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      setDragDelta(null);
      if (dx !== 0 || dy !== 0) {
        commitLayout(p => ({ ...p, seats: p.seats.map(x => (dragIds.has(x.id) ? { ...x, x: Math.max(20, x.x + dx), y: Math.max(20, x.y + dy) } : x)) }));
      }
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  const handleTableMoveMD = (e, tableId) => {
    if (e.button !== 0 || subMode !== 'move') return;
    e.stopPropagation(); e.preventDefault();
    const tbl = tables.find(t => t.id === tableId);
    if (!tbl) return;
    const dragTableIds = selTableIds.has(tableId) ? new Set(selTableIds) : new Set([tableId]);
    if (!selTableIds.has(tableId)) {
      setSelTableIds(dragTableIds);
      setSelTrapIds(new Set());
      setSelMovableId(null);
      const mySeatIds = seats.filter(s => s.tableId === tableId).map(s => s.id);
      setSelSeatIds(new Set(mySeatIds));
      setSelGroupId(seats.find(s => s.tableId === tableId)?.groupId || null);
    }
    const sx = e.clientX, sy = e.clientY;
    let dx = 0, dy = 0;
    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      setDragDelta({ tableIds: dragTableIds, trapIds: new Set(), ids: new Set(), dx, dy });
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      setDragDelta(null);
      if (dx !== 0 || dy !== 0) {
        commitLayout(p => ({ ...p, tables: (p.tables || []).map(tb => (dragTableIds.has(tb.id) ? { ...tb, x: Math.max(100, tb.x + dx), y: Math.max(76, tb.y + dy) } : tb)) }));
      }
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  const handleGroupTabMD = (e, groupId) => {
    if (e.button !== 0 || subMode === 'seat') return;
    e.stopPropagation(); e.preventDefault();
    const g = groups.find(x => x.id === groupId);
    if (!g) return;
    const sIds = new Set(g.seatIds);
    const tIds = new Set(seats.filter(s => sIds.has(s.id) && s.trapId).map(s => s.trapId));
    const tbIds = new Set(seats.filter(s => sIds.has(s.id) && s.tableId).map(s => s.tableId));
    setSelGroupId(groupId); setSelSeatIds(sIds); setSelTrapIds(tIds); setSelTableIds(tbIds); setSelMovableId(null);
    const sx = e.clientX, sy = e.clientY;
    let dx = 0, dy = 0;
    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      setDragDelta({ ids: sIds, tableIds: tbIds, trapIds: tIds, dx, dy });
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      setDragDelta(null);
      if (dx !== 0 || dy !== 0) {
        commitLayout(p => ({
          ...p,
          seats: p.seats.map(x => (sIds.has(x.id) && x.kind !== 'trap-seat' && x.kind !== 'table-seat' ? { ...x, x: Math.max(20, x.x + dx), y: Math.max(20, x.y + dy) } : x)),
          tables: (p.tables || []).map(tb => (tbIds.has(tb.id) ? { ...tb, x: Math.max(100, tb.x + dx), y: Math.max(76, tb.y + dy) } : tb)),
          trapezoids: (p.trapezoids || []).map(t => (tIds.has(t.id) ? { ...t, x: Math.max(80, t.x + dx), y: Math.max(80, t.y + dy) } : t)),
        }));
      }
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  const handleCanvasMD = e => {
    if (e.button !== 0 || !layout) return;
    const { x: x1, y: y1 } = toCanvasCoords(e.clientX, e.clientY);
    let moved = false;
    const trapMap = new Map(trapezoids.map(t => [t.id, t]));
    const tableMap = new Map(tables.map(t => [t.id, t]));
    const mm = e2 => {
      const { x: x2, y: y2 } = toCanvasCoords(e2.clientX, e2.clientY);
      if (!moved && (Math.abs(x2 - x1) > 6 || Math.abs(y2 - y1) > 6)) moved = true;
      if (moved) setRubberBand({ x1, y1, x2, y2, mode: subMode === 'group-lasso' ? 'group' : 'select' });
    };
    const mu = e2 => {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      setRubberBand(null);
      if (!moved) {
        setSelSeatIds(new Set()); setSelTableIds(new Set()); setSelTrapIds(new Set()); setSelMovableId(null); setSelGroupId(null);
        return;
      }
      const { x: x2, y: y2 } = toCanvasCoords(e2.clientX, e2.clientY);
      const rx = Math.min(x1, x2), ry = Math.min(y1, y2), rw = Math.abs(x2 - x1), rh = Math.abs(y2 - y1);
      const hits = [];
      const hitTraps = new Set();
      const hitTables = new Set();
      seats.forEach(s => {
        const b = getSeatBox(s, trapMap, null, tableMap);
        if (b.x + b.w > rx && b.x < rx + rw && b.y + b.h > ry && b.y < ry + rh) {
          hits.push(s.id);
          if (s.trapId) hitTraps.add(s.trapId);
          if (s.tableId) hitTables.add(s.tableId);
        }
      });
      seats.forEach(s => {
        if ((s.trapId && hitTraps.has(s.trapId) || s.tableId && hitTables.has(s.tableId)) && !hits.includes(s.id)) hits.push(s.id);
      });

      if (subMode === 'group-lasso' && hits.length >= 2) {
        groupSeatsTogether(hits);
        setToast(`Grouped ${hits.length} seats!`);
      } else {
        setSelSeatIds(new Set(hits));
        setSelTrapIds(hitTraps);
        setSelTableIds(hitTables);
      }
    };
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
  };

  if (!activeClass || !layout) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-muted)' }}>
        Loading seating workbench…
      </div>
    );
  }

  const selSeats = Array.from(selSeatIds).map(id => seats.find(s => s.id === id)).filter(Boolean);
  const smartTags = [...gradeSmartTags(students), 'Girl', 'Boy'];
  const hasCurrentGroups = !!(currentGp?.resultGroupIds?.some(g => g.length > 0));

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-app)', overflow: 'hidden' }}>
      {/* Top Workbench Toolbar */}
      <div
        style={{
          padding: '9px 14px',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="cp-btn sm" onClick={onBack}>
            <IconArrowLeft size={14} /> Classroom
          </button>
          <div>
            <span className="cp-hand" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent)' }}>
              Manage Seating
            </span>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--ink-2)', marginLeft: '8px' }}>
              {activeClass.name}
            </span>
          </div>

          {/* Primary Mode Switch: Seat Students vs Move & Rotate Tables vs Group Lasso */}
          <div style={{ display: 'inline-flex', padding: '2px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1.6px solid var(--border-ink)', gap: '2px' }}>
            <button
              type="button"
              className={`cp-btn sm ${subMode === 'seat' ? 'primary' : 'ghost'}`}
              onClick={() => setSubMode('seat')}
              title="Drag students onto seats (drop on an occupied seat to swap instantly). Tables and room decor stay locked."
              style={{ border: 'none', boxShadow: 'none' }}
            >
              <IconSeating size={13} /> Seat Students
            </button>
            <button
              type="button"
              className={`cp-btn sm ${subMode === 'move' ? 'ochre' : 'ghost'}`}
              onClick={() => setSubMode('move')}
              title="Move, rotate, add, or remove tables, workbenches, trapezoids & teacher's desk (walls, sinks & decor stay locked!)"
              style={{ border: 'none', boxShadow: 'none' }}
            >
              <IconMove size={13} /> Move &amp; Rotate Tables
            </button>
            <button
              type="button"
              className={`cp-btn sm ${subMode === 'group-lasso' ? 'ochre' : 'ghost'}`}
              onClick={() => setSubMode('group-lasso')}
              title="Click and drag a box over desks/trapezoids to reassign table groups (e.g. 3-pods → 4-pods)"
              style={{ border: 'none', boxShadow: 'none' }}
            >
              <IconLasso size={13} /> Regroup
            </button>
          </div>
        </div>

        {/* Right Actions: Randomise, Clear Seats, Groups Sync, Import Room, Rules, Snapshot, Options */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {(() => {
            const willFillRest = shouldFillRemainingSeats(students, seats);
            return (
              <button
                type="button"
                className="cp-btn sm primary"
                onClick={handleRandomise}
                title={willFillRest ? 'Randomly place remaining unseated students into empty seats while keeping already-seated students put' : 'Randomly reshuffle all unlocked students respecting locks, seat tags, and rules'}
              >
                <IconDice size={14} /> {willFillRest ? 'Randomise Rest' : 'Randomise'}
              </button>
            );
          })()}
          <button
            type="button"
            className="cp-btn sm ghost"
            disabled={placedIds.size === 0}
            onClick={() => {
              commitLayout(p => ({ ...p, seats: p.seats.map(s => ({ ...s, studentId: null, locked: false })) }));
              setSelSeatIds(new Set());
              setRosterOpen(true);
              setConflicts([]);
              setToast('Cleared all seats — click Undo to restore');
            }}
            title="Remove all students from their seats back to the Unplaced list"
          >
            <IconClose size={13} /> Clear Seats
          </button>

          {/* Groups ↔ Seating Sync Popover */}
          <div ref={groupsSyncMenu.anchorRef}>
            <button
              type="button"
              className="cp-btn sm ochre"
              onClick={() => groupsSyncMenu.toggle(true)}
              title="Bring students in from Manage Groups, or send these table groups to Manage Groups"
            >
              <IconSync size={14} /> Groups Sync <IconChevronDown size={11} />
            </button>
          </div>
          <Popover menu={groupsSyncMenu} width="260px">
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
              Bring in from Groups
            </div>
            <button
              type="button"
              className="cp-btn sm primary"
              disabled={!hasCurrentGroups}
              onClick={() => handleSeatFromGroups(currentGp.resultGroupIds, 'current Groups')}
              style={{ width: '100%', justifyContent: 'flex-start', marginBottom: '6px' }}
              title="Seat each current Manage Groups team together at a matching classroom table"
            >
              <IconSync size={13} /> Seat current Groups ({hasCurrentGroups ? currentGp.resultGroupIds.filter(g => g.length).length : 0})
            </button>
            {savedGroupings.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--ink-muted)', marginTop: '2px' }}>Saved Group Presets:</div>
                {savedGroupings.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    className="cp-btn sm ghost"
                    onClick={() => handleSeatFromGroups(g.groupIds, `"${g.name}"`)}
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            )}
            <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: '8px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <button
                type="button"
                className="cp-btn sm"
                onClick={handlePushToGroups}
                style={{ width: '100%', justifyContent: 'flex-start' }}
                title="Copy these seated table groups into Manage Groups"
              >
                <IconCheck size={13} /> Send table groups → Manage Groups
              </button>
              <button
                type="button"
                className="cp-btn sm ghost"
                onClick={() => { groupsSyncMenu.close(); onOpenManageGroups?.(); }}
                style={{ width: '100%', justifyContent: 'flex-start' }}
              >
                Open Manage Groups…
              </button>
            </div>
          </Popover>

          {/* Import Room from Designer */}
          <div ref={roomsMenu.anchorRef}>
            <button type="button" className="cp-btn sm" onClick={() => roomsMenu.toggle(true)} title="Import a classroom from Classroom Designer">
              <IconRoom size={14} /> Room <IconChevronDown size={11} />
            </button>
          </div>
          <Popover menu={roomsMenu} width="240px">
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
              Import from Classroom Designer
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
              {(rooms || []).map(r => (
                <button
                  key={r.id}
                  type="button"
                  className="cp-btn sm ghost"
                  onClick={() => handleImportRoomBlueprint(r)}
                  style={{ width: '100%', justifyContent: 'space-between' }}
                >
                  <span>{r.name}</span>
                  <span style={{ fontSize: '10.5px', color: 'var(--ink-muted)' }}>{r.seats.length} seats</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="cp-btn sm primary"
              onClick={() => { roomsMenu.close(); onOpenRoomDesigner?.(); }}
              style={{ width: '100%' }}
            >
              <IconRoom size={13} /> Open Classroom Designer
            </button>
          </Popover>

          {/* Rules & Tags Popover right in the toolbar (no wasted permanent sidebar!) */}
          <div ref={rulesMenu.anchorRef}>
            <button
              type="button"
              className={`cp-btn sm ${rules.length > 0 ? 'ochre' : ''}`}
              onClick={() => rulesMenu.toggle(true)}
              title="Classroom seating rules (keep apart / together) & seat tags"
            >
              <IconRules size={14} /> Rules{rules.length > 0 ? ` (${rules.length})` : ''}
            </button>
          </div>
          <Popover menu={rulesMenu} width="310px">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Seat Tags</span>
                  <button
                    type="button"
                    onClick={() => { rulesMenu.close(); setShowManageTags(true); }}
                    style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                  >
                    Manage tags
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {avTags.map(t => {
                    const tc = colorFor(t);
                    return (
                      <span key={t} style={{ fontSize: '10.5px', fontWeight: 700, padding: '2px 7px', borderRadius: '6px', background: tc.b, color: tc.t, border: `1px solid ${tc.t}44` }}>
                        {t}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: '10px' }}>
                <RuleEditor
                  rules={rules}
                  onChange={nr => commitLayout(p => ({ ...p, rules: nr }))}
                  students={students}
                  uid={uid}
                />
              </div>
            </div>
          </Popover>

          <button type="button" className="cp-btn sm" onClick={handleSaveSnapshot} title="Save a snapshot of who is sitting where right now">
            <IconCamera size={14} /> Snapshot
          </button>

          <div ref={historyMenu.anchorRef}>
            <button type="button" className="cp-btn sm ghost" onClick={() => historyMenu.toggle(true)} title="Restore a previous seating snapshot">
              <IconHistory size={14} /> {seatHistory.length > 0 ? seatHistory.length : ''}
            </button>
          </div>
          <Popover menu={historyMenu} width="220px">
            <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '6px' }}>
              Previous Snapshots
            </div>
            {seatHistory.length === 0 ? (
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)', fontStyle: 'italic' }}>No snapshots saved yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {seatHistory.map(h => (
                  <div key={h.id} style={{ display: 'flex', gap: '4px' }}>
                    <button type="button" className="cp-btn sm ghost" onClick={() => handleRestoreSnapshot(h)} style={{ flex: 1, justifyContent: 'flex-start' }}>
                      {h.name}
                    </button>
                    <button
                      type="button"
                      className="cp-btn sm ghost"
                      onClick={() => {
                        const next = seatHistory.filter(x => x.id !== h.id);
                        setSeatHistory(next);
                        save(`sh-${activeClass.id}`, next);
                      }}
                      title="Delete snapshot"
                    >
                      <IconClose size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Popover>

          {/* Options popover */}
          <div ref={optionsMenu.anchorRef}>
            <button type="button" className="cp-btn sm ghost" onClick={() => optionsMenu.toggle(true)} title="Randomise & display options">
              <IconSettings size={14} />
            </button>
          </div>
          <Popover menu={optionsMenu} width="235px">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Toggle
                checked={smartShuffle}
                onChange={v => { setSmartShuffle(v); save('seating-rand-opts', { smartShuffle: v, hardTagRules }); }}
                label="Smart shuffle"
                title="Avoid sitting students with recent tablemates"
              />
              <Toggle
                checked={!hardTagRules}
                onChange={v => { const nextHard = !v; setHardTagRules(nextHard); save('seating-rand-opts', { smartShuffle, hardTagRules: nextHard }); }}
                label="Best-fit (fill tagged seats)"
                title="Fill tagged seats with remaining students instead of leaving them empty"
              />
              <Toggle
                checked={showFlags}
                onChange={onSetShowFlags}
                label="Show checklist flags"
                icon={<IconFlag size={13} />}
              />
            </div>
          </Popover>
        </div>
      </div>

      {/* Contextual Secondary Bar when in Move & Rotate Tables or Regroup mode */}
      {subMode !== 'seat' && (
        <div
          style={{
            padding: '7px 14px',
            background: 'var(--ochre-soft)',
            borderBottom: '1.5px solid var(--ochre)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '12px',
            flexShrink: 0,
          }}
        >
          <span style={{ fontWeight: 700, color: 'var(--ink-1)' }}>
            {subMode === 'move'
              ? 'Move & Rotate Mode: click or drag any table, trapezoid, workbench, or Teacher\'s Desk (walls, sinks & decor stay locked). Press R to rotate!'
              : 'Regroup Mode: drag a box across tables/desks to combine them into a table group (e.g. 3-pods → 4-pods).'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div ref={addTableMenu.anchorRef}>
              <button type="button" className="cp-btn sm" onClick={() => addTableMenu.toggle(true)}>
                <IconPlus size={13} /> Add Table <IconChevronDown size={11} />
              </button>
            </div>
            <Popover menu={addTableMenu} width="224px">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(4, 'H')} style={{ justifyContent: 'flex-start' }}>4-Seat Table (Horizontal)</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(4, 'V')} style={{ justifyContent: 'flex-start' }}>4-Seat Table (Vertical)</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(3, 'H')} style={{ justifyContent: 'flex-start' }}>3-Seat Table (Horizontal)</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(3, 'V')} style={{ justifyContent: 'flex-start' }}>3-Seat Table (Vertical)</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(2, 'H')} style={{ justifyContent: 'flex-start' }}>2-Seat Table</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(1, 'H')} style={{ justifyContent: 'flex-start' }}>1 Solo Desk</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickRectTable(4, 'H', true)} style={{ justifyContent: 'flex-start' }}>Lab Workbench (4 seats)</button>
                <button type="button" className="cp-btn sm ghost" onClick={() => addQuickTrapezoid(false)} style={{ justifyContent: 'flex-start' }}><IconTrapezoid size={14} /> Trapezoid (3)</button>
                <button type="button" className="cp-btn sm ochre" onClick={() => addQuickTrapezoid(true)} style={{ justifyContent: 'flex-start' }}><IconHexagon size={14} /> Hexagon Pair (6)</button>
              </div>
            </Popover>

            {(selSeatIds.size > 0 || selTableIds.size > 0 || selTrapIds.size > 0 || selMovableId) && (
              <>
                <button type="button" className="cp-btn sm ochre" onClick={rotateSelectedFurniture}><IconRotate size={13} /> Rotate</button>
                {selSeatIds.size >= 2 && (
                  <button type="button" className="cp-btn sm" onClick={() => groupSeatsTogether(Array.from(selSeatIds))}><IconLasso size={13} /> Group</button>
                )}
                {(selGroupId || selSeats.some(s => s.groupId)) && (
                  <button type="button" className="cp-btn sm ghost" onClick={ungroupSelected}>Ungroup</button>
                )}
                <button type="button" className="cp-btn sm danger-soft" onClick={deleteSelectedTables}><IconTrash size={13} /></button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Body — Full-Width Canvas with Smart Collapsible Unplaced Drawer & Contextual Seat Inspector */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        {/* Left Roster Sidebar — shown only when unplaced students remain (or conflicts exist) & user hasn't collapsed it */}
        {rosterOpen && (unplaced.length > 0 || conflicts.length > 0) && (
          <div
            style={{
              width: '196px',
              flexShrink: 0,
              background: 'var(--bg-surface)',
              borderRight: '2px solid var(--border-ink)',
              display: 'flex',
              flexDirection: 'column',
              padding: '10px',
              gap: '8px',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.6px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
                Unplaced
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '1px 7px', borderRadius: '99px', background: 'var(--ochre-soft)', color: 'var(--ochre)' }}>
                  {unplaced.length} / {students.length}
                </span>
                <button
                  type="button"
                  onClick={() => setRosterOpen(false)}
                  title="Hide unplaced list to give the room full width"
                  style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex', padding: '2px' }}
                >
                  <IconClose size={13} />
                </button>
              </div>
            </div>

            {unplaced.length > 6 && (
              <div style={{ position: 'relative' }}>
                <IconSearch size={13} style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                <input
                  className="cp-input"
                  value={rosterSearch}
                  onChange={e => setRosterSearch(e.target.value)}
                  placeholder="Filter roster…"
                  style={{ width: '100%', padding: '5px 8px 5px 26px', fontSize: '12px' }}
                />
              </div>
            )}

            {conflicts.length > 0 && (
              <div style={{ padding: '8px', borderRadius: '9px', background: 'var(--terra-soft)', border: '1.5px solid var(--terra)', fontSize: '11px', color: 'var(--terra)' }}>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                  <IconAlert size={13} /> Rule conflicts ({conflicts.length})
                </div>
                {conflicts.map((c, i) => <div key={i}>· {c}</div>)}
              </div>
            )}

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', paddingRight: '2px' }}>
              {unplaced.map(st => {
                const stFlags = flagsByStudent?.get(st.id) || [];
                return (
                  <div
                    key={st.id}
                    onMouseDown={e => startStudentDrag(e, st.id, null)}
                    title="Drag onto any seat (drop on an occupied seat to swap)"
                    style={{
                      display: 'flex', alignItems: 'center', gap: '5px',
                      padding: '6px 8px', borderRadius: '9px',
                      background: 'var(--bg-elevated)',
                      border: '1.6px solid var(--border-ink)',
                      boxShadow: '1px 1px 0px var(--border-ink)',
                      fontSize: '12.5px', fontWeight: 700, color: 'var(--ink-1)',
                      cursor: 'grab', userSelect: 'none',
                    }}
                  >
                    <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{st.name}</span>
                    {st.gender && <span style={{ fontSize: '9.5px', fontWeight: 700, padding: '1px 4px', borderRadius: '4px', background: 'var(--bg-subtle)', color: 'var(--ink-2)' }}>{st.gender}</span>}
                    <FlagDots flags={stFlags} size={7} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Center Room Canvas */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {/* Compact Floating Roster Pill when Unplaced Drawer is tucked away or everyone is seated */}
          {(!rosterOpen || (unplaced.length === 0 && conflicts.length === 0)) && (
            <button
              type="button"
              className={`cp-btn sm ${unplaced.length > 0 ? 'ochre' : ''}`}
              onClick={() => { if (unplaced.length > 0 || conflicts.length > 0) setRosterOpen(true); }}
              title={unplaced.length > 0 ? 'Show unplaced students' : 'All students are seated!'}
              style={{
                position: 'absolute', top: '12px', left: '12px', zIndex: 38,
                cursor: unplaced.length > 0 ? 'pointer' : 'default',
              }}
            >
              {unplaced.length > 0
                ? `${unplaced.length} Unplaced`
                : `All ${students.length} seated`}
            </button>
          )}

          <div
            ref={scrollRef}
            onMouseDown={handleCanvasMD}
            style={{
              position: 'absolute', inset: 0, overflow: 'auto',
              display: 'flex', justifyContent: 'safe center', alignItems: 'safe center',
              padding: '30px',
              backgroundColor: 'var(--bg-canvas)',
              backgroundImage: 'radial-gradient(circle, var(--bg-canvas-dot) 1.3px, transparent 1.3px)',
              backgroundSize: '26px 26px',
              cursor: subMode === 'group-lasso' ? 'crosshair' : 'default',
            }}
          >
            <div ref={innerRef} style={{ zoom, flexShrink: 0 }}>
              <RoomRenderer
                mode={subMode === 'seat' ? 'manage-seat' : 'manage-move'}
                roomMeta={layout.roomMeta}
                backgroundItems={layout.backgroundItems || []}
                movableItems={layout.movableItems || []}
                tables={tables}
                trapezoids={trapezoids}
                seats={seats}
                groups={groups}
                students={students}
                seatRoleLabels={layout.seatRoleLabels || {}}
                onUpdateSeatRoleLabel={handleUpdateSeatRoleLabel}
                flagsByStudent={flagsByStudent}
                showFlags={showFlags}
                firstNameOnly={firstNameOnly}
                selectedSeatIds={selSeatIds}
                selectedTableIds={selTableIds}
                selectedTrapIds={selTrapIds}
                selectedMovableId={selMovableId}
                selectedGroupId={selGroupId}
                dragDelta={dragDelta}
                snapGhost={snapGhost}
                rubberBand={rubberBand}
                swapTargetSeatId={swapTargetSeatId}
                colorForTag={colorFor}
                studentMatchesSeat={studentMatchesSeat}
                onMovableItemMouseDown={handleMovableMD}
                onMovableItemRotate={id => {
                  commitLayout(p => ({ ...p, movableItems: p.movableItems.map(m => (m.id === id ? { ...m, rotation: normAngle((m.rotation || 0) + 90) } : m)) }));
                  audio.pop(560);
                }}
                onTableMouseDown={handleTableMoveMD}
                onTableRotate={rotateTableById}
                onTrapMouseDown={handleTrapMD}
                onTrapRotate={id => {
                  commitLayout(p => ({ ...p, trapezoids: p.trapezoids.map(t => (t.id === id ? { ...t, rotation: normAngle((t.rotation || 0) + 60) } : t)) }));
                  audio.pop(560);
                }}
                onSeatMouseDown={handleSeatMoveMD}
                onSeatRotate={id => {
                  const s = seats.find(x => x.id === id);
                  if (s?.tableId) { rotateTableById(s.tableId); return; }
                  const expanded = new Set([id]);
                  if (s?.groupId) seats.filter(x => x.groupId === s.groupId).forEach(x => expanded.add(x.id));
                  commitLayout(p => ({ ...p, seats: rotateRectSeats90(p.seats, expanded) }));
                  audio.pop(560);
                }}
                onSeatClick={(e, sid) => {
                  const multi = e.shiftKey || e.metaKey || e.ctrlKey;
                  setSelMovableId(null); setSelGroupId(null);
                  const s = seats.find(x => x.id === sid);
                  if (subMode === 'move' && s?.tableId && !multi) {
                    setSelTableIds(new Set([s.tableId]));
                    setSelTrapIds(new Set());
                    setSelSeatIds(new Set(seats.filter(x => x.tableId === s.tableId).map(x => x.id)));
                    setSelGroupId(s.groupId || null);
                    return;
                  }
                  if (multi) {
                    setSelSeatIds(p => { const n = new Set(p); n.has(sid) ? n.delete(sid) : n.add(sid); return n; });
                  } else {
                    setSelSeatIds(new Set([sid]));
                    setSelTableIds(s?.tableId ? new Set([s.tableId]) : new Set());
                    setSelTrapIds(s?.trapId ? new Set([s.trapId]) : new Set());
                  }
                }}
                onGroupTabMouseDown={handleGroupTabMD}
                onGroupRename={(gid, lbl) => commitLayout(p => ({ ...p, groups: p.groups.map(g => (g.id === gid ? { ...g, label: lbl.trim().slice(0, 22) } : g)) }))}
                inlineEditingGroupId={editingGroupId}
                onStartInlineGroupEdit={setEditingGroupId}
                onFinishInlineGroupEdit={() => setEditingGroupId(null)}
                onStudentDragStart={startStudentDrag}
                onStudentNameClick={setNameClick}
                onFlagClick={setNameClick}
                onToggleLock={sid => commitLayout(p => ({ ...p, seats: p.seats.map(s => (s.id === sid && s.studentId ? { ...s, locked: !s.locked } : s)) }))}
                onRemoveFromSeat={sid => commitLayout(p => ({ ...p, seats: p.seats.map(s => (s.id === sid ? { ...s, studentId: null, locked: false } : s)) }))}
              />
            </div>
          </div>

          {canUndo && (
            <button type="button" className="cp-btn sm" onClick={handleUndo} title="Undo (Cmd+Z)" style={{ position: 'absolute', bottom: '14px', left: '14px', zIndex: 40 }}>
              <IconUndo size={13} /> Undo
            </button>
          )}
          <div style={{ position: 'absolute', bottom: '14px', right: '14px', zIndex: 40 }}>
            <ZoomControl
              zoom={zoom}
              onChange={setZoom}
              onFit={() => {
                const el = scrollRef.current;
                if (!el || !layout?.roomMeta) return;
                const s = Math.min((el.clientWidth - 48) / (layout.roomMeta.width || 1180), (el.clientHeight - 48) / ((layout.roomMeta.height || 660) + 56), 1.6);
                setZoom(Math.max(0.4, +s.toFixed(2)));
              }}
            />
          </div>

          {toast && (
            <div style={{ position: 'absolute', top: '14px', left: '50%', transform: 'translateX(-50%)', zIndex: 50, padding: '8px 16px', borderRadius: '99px', background: 'var(--accent)', color: 'var(--ink-on-accent)', border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-ink)', fontSize: '12.5px', fontWeight: 700, animation: 'fadeIn 0.15s ease' }}>
              {toast}
            </div>
          )}
        </div>

        {/* Contextual Right Seat Inspector — ONLY shown when one or more seats are selected! */}
        {subMode === 'seat' && selSeats.length > 0 && (() => {
          const singleSeat = selSeats.length === 1 ? selSeats[0] : null;
          const occupant = singleSeat?.studentId ? students.find(st => st.id === singleSeat.studentId) : null;
          const occTags = occupant?.tags || [];
          const addableOccTags = avTags.filter(t => !occTags.includes(t));
          return (
            <div
              style={{
                width: '236px',
                flexShrink: 0,
                background: 'var(--bg-surface)',
                borderLeft: '2px solid var(--border-ink)',
                padding: '12px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <span className="cp-hand" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ink-1)' }}>
                  {occupant ? occupant.name : selSeats.length === 1 ? 'Selected Seat' : `${selSeats.length} Seats`}
                </span>
                <button
                  type="button"
                  onClick={() => { setSelSeatIds(new Set()); setSelTableIds(new Set()); setSelTrapIds(new Set()); }}
                  title="Close inspector"
                  style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex', padding: '2px' }}
                >
                  <IconClose size={14} />
                </button>
              </div>

              {/* Occupied Student Quick Actions + Student Tags + Checklist */}
              {occupant && singleSeat && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingBottom: '10px', borderBottom: '1.5px solid var(--border-soft)' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      className={`cp-btn sm ${singleSeat.locked ? 'primary' : 'ghost'}`}
                      onClick={() => commitLayout(p => ({ ...p, seats: p.seats.map(s => (s.id === singleSeat.id ? { ...s, locked: !s.locked } : s)) }))}
                      style={{ flex: 1 }}
                    >
                      {singleSeat.locked ? 'Locked' : 'Lock Seat'}
                    </button>
                    {!singleSeat.locked && (
                      <button
                        type="button"
                        className="cp-btn sm danger-soft"
                        onClick={() => commitLayout(p => ({ ...p, seats: p.seats.map(s => (s.id === singleSeat.id ? { ...s, studentId: null, locked: false } : s)) }))}
                      >
                        Unseat
                      </button>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '4px' }}>
                      Student Tags
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                      {occTags.length === 0 && <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)', fontStyle: 'italic' }}>None</span>}
                      {occTags.map(t => {
                        const tc = colorFor(t);
                        return (
                          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10.5px', fontWeight: 700, padding: '2px 5px 2px 7px', borderRadius: '99px', background: tc.b, color: tc.t }}>
                            {t}
                            <button type="button" onClick={() => toggleStudentTagHere(occupant.id, t, true)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 0 }}>
                              <IconClose size={10} />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                    {addableOccTags.length > 0 && (
                      <select className="cp-select" value="" onChange={e => { if (e.target.value) toggleStudentTagHere(occupant.id, e.target.value, false); }} style={{ width: '100%', padding: '4px 6px', fontSize: '11.5px' }}>
                        <option value="">+ Add student tag…</option>
                        {addableOccTags.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    )}
                  </div>

                  <StudentChecklistSection
                    studentId={occupant.id}
                    checklist={checklist}
                    now={now}
                    onChange={onChangeChecklist}
                    onOpen={() => onGoToChecklist?.({ studentId: occupant.id })}
                  />
                </div>
              )}

              {/* Seat Availability & Seat Tags */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  type="button"
                  className={`cp-btn sm ${selSeats.every(s => s.unavailable) ? 'danger-soft' : 'ghost'}`}
                  onClick={() => {
                    const makeUnavail = selSeats.some(s => !s.unavailable);
                    commitLayout(p => ({
                      ...p,
                      seats: p.seats.map(s => (selSeatIds.has(s.id) ? { ...s, unavailable: makeUnavail, studentId: makeUnavail ? null : s.studentId, locked: false } : s)),
                    }));
                  }}
                >
                  {selSeats.every(s => s.unavailable) ? 'Mark Seat Available' : 'Mark Seat Unavailable'}
                </button>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>Seat Tags</span>
                    <button type="button" onClick={() => setShowManageTags(true)} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '11px', fontWeight: 700, cursor: 'pointer', padding: 0 }}>
                      <IconTag size={12} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {[...avTags, ...orphanTags, ...smartTags].map(tag => {
                      const tc = colorFor(tag);
                      const has = selSeats.every(s => (s.tags || []).includes(tag));
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            commitLayout(p => ({
                              ...p,
                              seats: p.seats.map(s => {
                                if (!selSeatIds.has(s.id)) return s;
                                const cur = s.tags || [];
                                return { ...s, tags: has ? cur.filter(x => x !== tag) : [...new Set([...cur, tag])] };
                              }),
                            }));
                          }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '7px',
                            padding: '5px 8px', borderRadius: '8px', cursor: 'pointer',
                            border: `1.5px solid ${has ? tc.t : 'var(--border-soft)'}`,
                            background: has ? tc.b : 'var(--bg-elevated)',
                            color: has ? tc.t : 'var(--ink-2)',
                            fontSize: '12px', fontWeight: has ? 700 : 600, textAlign: 'left',
                          }}
                        >
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: has ? tc.t : 'var(--border-soft)' }} />
                          <span style={{ flex: 1 }}>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selSeats.length === 1 && (selSeats[0].tags || []).length > 1 && (
                  <div>
                    <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '1.4px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '5px' }}>
                      Tag Rule
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {['OR', 'AND'].map(v => {
                        const active = (selSeats[0].tagRule || 'OR') === v;
                        return (
                          <button
                            key={v}
                            type="button"
                            className={`cp-btn sm ${active ? 'primary' : 'ghost'}`}
                            onClick={() => commitLayout(p => ({ ...p, seats: p.seats.map(s => (selSeatIds.has(s.id) ? { ...s, tagRule: v } : s)) }))}
                            style={{ flex: 1 }}
                          >
                            {v}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Student Drag Ghost */}
      {studentDrag && (
        <div
          style={{
            position: 'fixed', left: studentDrag.x + 14, top: studentDrag.y - 16,
            zIndex: 800, pointerEvents: 'none', padding: '6px 13px',
            borderRadius: '9px', background: 'var(--accent)', color: 'var(--ink-on-accent)',
            border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-ink)',
            fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap',
          }}
        >
          {studentDrag.name}
        </div>
      )}

      {/* Name-Click Popup (Student Tags + Outstanding Checklist) */}
      {nameClick && (() => {
        const st = students.find(s => s.id === nameClick.studentId);
        if (!st) return null;
        const stTags = st.tags || [];
        const addable = avTags.filter(t => !stTags.includes(t));
        return (
          <div
            onMouseDown={e => e.stopPropagation()}
            style={{
              position: 'fixed',
              left: Math.max(130, Math.min(window.innerWidth - 130, nameClick.x)),
              top: Math.min(window.innerHeight - 240, nameClick.y + 8),
              transform: 'translateX(-50%)',
              zIndex: 650, width: '240px',
              background: 'var(--bg-surface)', color: 'var(--ink-1)',
              border: '2px solid var(--border-ink)', borderRadius: '13px',
              boxShadow: 'var(--shadow-pop)', padding: '11px 13px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span className="cp-hand" style={{ fontSize: '16px', fontWeight: 700 }}>{st.name}</span>
              <button type="button" onClick={() => setNameClick(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', display: 'flex' }}>
                <IconClose size={14} />
              </button>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <div style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: '4px' }}>Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                {stTags.length === 0 && <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)', fontStyle: 'italic' }}>None</span>}
                {stTags.map(t => {
                  const tc = colorFor(t);
                  return (
                    <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10.5px', fontWeight: 700, padding: '2px 5px 2px 7px', borderRadius: '99px', background: tc.b, color: tc.t }}>
                      {t}
                      <button type="button" onClick={() => toggleStudentTagHere(st.id, t, true)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', padding: 0 }}>
                        <IconClose size={10} />
                      </button>
                    </span>
                  );
                })}
              </div>
              {addable.length > 0 && (
                <select className="cp-select" value="" onChange={e => { if (e.target.value) toggleStudentTagHere(st.id, e.target.value, false); }} style={{ width: '100%', padding: '4px 6px', fontSize: '11.5px' }}>
                  <option value="">+ Add tag…</option>
                  {addable.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              )}
            </div>
            <StudentChecklistSection
              studentId={st.id}
              checklist={checklist}
              now={now}
              onChange={onChangeChecklist}
              onOpen={() => { onGoToChecklist?.({ studentId: st.id }); setNameClick(null); }}
            />
          </div>
        );
      })()}

      {showManageTags && (
        <ManageSeatTagsModal
          avTags={avTags}
          orphanTags={orphanTags}
          colorFor={colorFor}
          onSetColor={setTagColor}
          onAdd={t => commitLayout(p => ({ ...p, tags: [...(p.tags || []), t] }))}
          onDelete={t => {
            commitLayout(p => ({
              ...p,
              tags: (p.tags || []).filter(x => x !== t),
              seats: p.seats.map(s => ({ ...s, tags: (s.tags || []).filter(x => x !== t) })),
            }));
            students.forEach(s => { if ((s.tags || []).includes(t)) onUpdateStudentTags?.(activeClass.id, s.id, s.tags.filter(x => x !== t)); });
          }}
          students={students}
          onToggleStudent={toggleStudentTagHere}
          onClose={() => setShowManageTags(false)}
        />
      )}
    </div>
  );
}
