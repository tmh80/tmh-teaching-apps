/* Classroom Designer — Cosy Mini-Game Room Builder Studio
   Build reusable room blueprints (walls, flooring, sinks, aquarium, plants,
   exact classroom tables, workbenches, rotatable trapezoids that magnetically
   snap into hexagons), then click-and-drag to group tables! */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  FLOORING_OPTIONS,
  uid,
  createStarterScienceRoom,
} from '../../store/models.js';
import {
  SH,
  SW,
  TRAP_BASE,
  TRAP_H,
  findTrapezoidSnap,
  getSeatBox,
  normAngle,
  rectTableLayout,
  rotateRectSeats90,
  snapGrid,
} from '../../engine/trapezoidGeometry.js';
import { audio } from '../../engine/timerAudio.js';
import RoomRenderer from '../room-canvas/RoomRenderer.jsx';
import FurnitureTray from './FurnitureTray.jsx';
import { ZoomControl, usePinchZoom } from '../../ui/Primitives.jsx';
import {
  IconArrowLeft,
  IconCheck,
  IconCopy,
  IconLasso,
  IconMove,
  IconPlus,
  IconRotate,
  IconSound,
  IconTrash,
  IconUndo,
} from '../../ui/Icons.jsx';

const ROOM_SIZES = [
  { id: 'standard', label: 'Standard',  w: 1080, h: 680 },
  { id: 'long',     label: 'Long Lab',  w: 1360, h: 720 },
  { id: 'large',    label: 'Extra Big', w: 1440, h: 880 },
];

const nextGroupLabel = groups => {
  const nums = (groups || []).map(g => parseInt(String(g.label || '').replace(/\D/g, ''), 10)).filter(n => !isNaN(n));
  return `Table ${nums.length ? Math.max(...nums) + 1 : 1}`;
};

export default function RoomDesignerView({
  rooms,
  onSaveRooms,
  activeClass,
  onApplyRoomToActiveClass,
  onBack,
}) {
  const [activeRoomId, setActiveRoomId] = useState(rooms[0]?.id || null);
  const room = rooms.find(r => r.id === activeRoomId) || rooms[0];

  const [tool, setTool] = useState('build'); // 'build' | 'group'
  const [tableFinish, setTableFinish] = useState(room?.tableStyle || 'oak');
  const [sfxOn, setSfxOn] = useState(true);
  const [zoom, setZoom] = useState(0.95);
  const [toast, setToast] = useState(null);

  const [selSeatIds, setSelSeatIds] = useState(new Set());
  const [selTrapIds, setSelTrapIds] = useState(new Set());
  const [selBgId, setSelBgId] = useState(null);
  const [selMovableId, setSelMovableId] = useState(null);
  const [selGroupId, setSelGroupId] = useState(null);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [dragDelta, setDragDelta] = useState(null);
  const [snapGhost, setSnapGhost] = useState(null);
  const [rubberBand, setRubberBand] = useState(null);

  const undoRef = useRef([]);
  const [canUndo, setCanUndo] = useState(false);
  const scrollRef = useRef(null);
  const canvasInnerRef = useRef(null);

  usePinchZoom(scrollRef, setZoom, 0.4, 2.0, true);

  useEffect(() => {
    audio.uiSfx = sfxOn;
  }, [sfxOn]);

  useEffect(() => {
    if (!room && rooms.length) setActiveRoomId(rooms[0].id);
  }, [room, rooms]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const clearSelection = () => {
    setSelSeatIds(new Set());
    setSelTrapIds(new Set());
    setSelBgId(null);
    setSelMovableId(null);
    setSelGroupId(null);
  };

  const commitRoom = useCallback((updater, pushUndo = true) => {
    if (!room) return;
    if (pushUndo) {
      undoRef.current = [...undoRef.current, room].slice(-25);
      setCanUndo(true);
    }
    const nextRoom = typeof updater === 'function' ? updater(room) : updater;
    const nextRooms = rooms.map(r => (r.id === room.id ? nextRoom : r));
    onSaveRooms(nextRooms);
  }, [room, rooms, onSaveRooms]);

  const handleUndo = useCallback(() => {
    if (!undoRef.current.length || !room) return;
    const prev = undoRef.current[undoRef.current.length - 1];
    undoRef.current = undoRef.current.slice(0, -1);
    setCanUndo(undoRef.current.length > 0);
    onSaveRooms(rooms.map(r => (r.id === room.id ? prev : r)));
    clearSelection();
  }, [room, rooms, onSaveRooms]);

  const toCanvasCoords = (clientX, clientY) => {
    const el = canvasInnerRef.current;
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    return { x: (clientX - r.left) / zoom, y: (clientY - r.top) / zoom };
  };

  /* ── Room Blueprint management ── */
  const handleNewRoom = () => {
    const nr = {
      id: `room-${uid()}`,
      name: `Room ${rooms.length + 1}`,
      width: 1080,
      height: 680,
      flooring: 'paper',
      tableStyle: tableFinish,
      backgroundItems: [
        { id: uid(), type: 'board', x: 380, y: 26, rotation: 0 },
        { id: uid(), type: 'door', x: 24, y: 24, rotation: 0 },
      ],
      movableItems: [
        { id: uid(), type: 'teacher-desk', x: 740, y: 38, rotation: 0, style: tableFinish },
      ],
      trapezoids: [],
      seats: [],
      groups: [],
      createdAt: Date.now(),
    };
    onSaveRooms([...rooms, nr]);
    setActiveRoomId(nr.id);
    undoRef.current = [];
    setCanUndo(false);
    clearSelection();
    audio.pop(480);
  };

  const handleDuplicateRoom = () => {
    if (!room) return;
    const copy = {
      ...JSON.parse(JSON.stringify(room)),
      id: `room-${uid()}`,
      name: `${room.name} (Copy)`,
      createdAt: Date.now(),
    };
    onSaveRooms([...rooms, copy]);
    setActiveRoomId(copy.id);
    setToast(`Duplicated "${room.name}"`);
  };

  const handleDeleteRoom = () => {
    if (!room || rooms.length <= 1) return;
    const rest = rooms.filter(r => r.id !== room.id);
    onSaveRooms(rest);
    setActiveRoomId(rest[0].id);
    clearSelection();
  };

  /* ── Add furniture / tables / decor (smart open-floor placement) ── */
  const stampOffset = () => snapGrid(((room.seats.length + room.trapezoids.length + room.backgroundItems.length) * 24) % 240);

  const findOpenSpot = (boxW, boxH) => {
    const rw = room.width || 1080;
    const rh = room.height || 680;
    const trapMap = new Map((room.trapezoids || []).map(t => [t.id, t]));
    const occupied = [
      ...(room.seats || []).filter(s => s.kind !== 'trap-seat').map(s => getSeatBox(s, trapMap)),
      ...(room.trapezoids || []).map(t => ({ x: t.x - TRAP_BASE / 2, y: t.y - TRAP_H / 2, w: TRAP_BASE, h: TRAP_H })),
      ...(room.movableItems || []).map(m => ({ x: m.x, y: m.y, w: 170, h: 76 })),
    ];
    const pad = 20;
    const overlaps = (x, y) => occupied.some(o =>
      x < o.x + o.w + pad && x + boxW + pad > o.x && y < o.y + o.h + pad && y + boxH + pad > o.y
    );
    // Scan floor grid from middle-left to bottom-right for first collision-free spot
    for (let y = 144; y <= rh - boxH - 44; y += 32) {
      for (let x = 72; x <= rw - boxW - 140; x += 32) {
        if (!overlaps(x, y)) return { x: snapGrid(x), y: snapGrid(y) };
      }
    }
    const off = stampOffset();
    return { x: snapGrid(Math.min(rw - boxW - 40, 120 + off)), y: snapGrid(Math.min(rh - boxH - 40, 160 + (off % 180))) };
  };

  const addRectTable = (n, orientation = 'H', isWorkbench = false) => {
    const lay = rectTableLayout(n, orientation);
    const cols = Math.max(...lay.map(l => l.c)) + 1;
    const rows = Math.max(...lay.map(l => l.r)) + 1;
    const { x: ox, y: oy } = findOpenSpot(cols * (SW + 4), rows * (SH + 4));
    const style = isWorkbench ? 'slate' : tableFinish;
    if (n === 1) {
      const ns = { id: uid(), kind: 'rect', groupId: null, x: ox, y: oy, rotation: 0, style, isWorkbench, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false };
      commitRoom(r => ({ ...r, seats: [...r.seats, ns] }));
      setSelSeatIds(new Set([ns.id]));
    } else {
      const gid = uid();
      const ns = lay.map(l => ({
        id: uid(), kind: 'rect', groupId: gid,
        x: ox + l.c * (SW + 4), y: oy + l.r * (SH + 4),
        rotation: 0, style, isWorkbench, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false,
      }));
      const ng = { id: gid, seatIds: ns.map(s => s.id), label: isWorkbench ? `Bench ${room.groups.length + 1}` : nextGroupLabel(room.groups) };
      commitRoom(r => ({ ...r, seats: [...r.seats, ...ns], groups: [...r.groups, ng] }));
      setSelSeatIds(new Set(ns.map(s => s.id)));
      setSelGroupId(gid);
    }
    audio.pop(420);
  };

  const addTrapezoid = (seatCount = 3) => {
    const spot = findOpenSpot(TRAP_BASE, TRAP_H);
    const trapId = uid();
    const trap = { id: trapId, x: snapGrid(spot.x + TRAP_BASE / 2), y: snapGrid(spot.y + TRAP_H / 2), rotation: 0, seatCount, style: tableFinish };
    const gid = seatCount >= 2 ? uid() : null;
    const newSeats = Array.from({ length: seatCount }, (_, slotIndex) => ({
      id: uid(), kind: 'trap-seat', trapId, slotIndex, groupId: gid,
      x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false,
    }));
    commitRoom(r => ({
      ...r,
      trapezoids: [...(r.trapezoids || []), trap],
      seats: [...r.seats, ...newSeats],
      groups: gid ? [...r.groups, { id: gid, seatIds: newSeats.map(s => s.id), label: nextGroupLabel(r.groups) }] : r.groups,
    }));
    clearSelection();
    setSelTrapIds(new Set([trapId]));
    audio.pop(460);
  };

  const addHexagon = () => {
    const spot = findOpenSpot(TRAP_BASE, TRAP_H * 2);
    const cx = snapGrid(spot.x + TRAP_BASE / 2);
    const cy = snapGrid(spot.y + TRAP_H / 2);
    const t1 = { id: uid(), x: cx, y: cy, rotation: 0, seatCount: 3, style: tableFinish };
    const t2 = { id: uid(), x: cx, y: cy + TRAP_H, rotation: 180, seatCount: 3, style: tableFinish };
    const gid = uid();
    const seats1 = [0, 1, 2].map(slotIndex => ({ id: uid(), kind: 'trap-seat', trapId: t1.id, slotIndex, groupId: gid, x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false }));
    const seats2 = [0, 1, 2].map(slotIndex => ({ id: uid(), kind: 'trap-seat', trapId: t2.id, slotIndex, groupId: gid, x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false }));
    const allNew = [...seats1, ...seats2];
    commitRoom(r => ({
      ...r,
      trapezoids: [...(r.trapezoids || []), t1, t2],
      seats: [...r.seats, ...allNew],
      groups: [...r.groups, { id: gid, seatIds: allNew.map(s => s.id), label: `Hex ${r.groups.length + 1}` }],
    }));
    clearSelection();
    setSelTrapIds(new Set([t1.id, t2.id]));
    setSelGroupId(gid);
    audio.snap();
  };

  const addTeacherDesk = () => {
    const item = { id: uid(), type: 'teacher-desk', x: 700, y: 48, rotation: 0, style: tableFinish };
    commitRoom(r => ({ ...r, movableItems: [...(r.movableItems || []), item] }));
    clearSelection();
    setSelMovableId(item.id);
    audio.pop(360);
  };

  const addBgItem = type => {
    const off = stampOffset();
    const item = { id: uid(), type, x: 100 + off, y: 100 + (off % 180), rotation: 0 };
    commitRoom(r => ({ ...r, backgroundItems: [...(r.backgroundItems || []), item] }));
    clearSelection();
    setSelBgId(item.id);
    audio.pop(510);
  };

  /* ── Rotation handlers (60° for trapezoids, 90° for rect tables & fixtures) ── */
  const rotateBgItem = id => {
    commitRoom(r => ({
      ...r,
      backgroundItems: r.backgroundItems.map(b => (b.id === id ? { ...b, rotation: normAngle((b.rotation || 0) + 90) } : b)),
    }));
    audio.pop(560);
  };

  const rotateMovableItem = id => {
    commitRoom(r => ({
      ...r,
      movableItems: r.movableItems.map(m => (m.id === id ? { ...m, rotation: normAngle((m.rotation || 0) + 90) } : m)),
    }));
    audio.pop(560);
  };

  const rotateTrapezoid = id => {
    commitRoom(r => ({
      ...r,
      trapezoids: (r.trapezoids || []).map(t => (t.id === id ? { ...t, rotation: normAngle((t.rotation || 0) + 60) } : t)),
    }));
    audio.pop(560);
  };

  const rotateSelected = () => {
    if (selBgId) { rotateBgItem(selBgId); return; }
    if (selMovableId) { rotateMovableItem(selMovableId); return; }
    if (selTrapIds.size > 0) {
      commitRoom(r => ({
        ...r,
        trapezoids: (r.trapezoids || []).map(t => (selTrapIds.has(t.id) ? { ...t, rotation: normAngle((t.rotation || 0) + 60) } : t)),
      }));
      audio.pop(560);
      return;
    }
    if (selSeatIds.size > 0) {
      commitRoom(r => ({ ...r, seats: rotateRectSeats90(r.seats, selSeatIds) }));
      audio.pop(560);
    }
  };

  /* Change selected trapezoid seat count (1, 2, or max 3) */
  const setTrapezoidSeatCount = (trapId, nextCount) => {
    const count = Math.max(1, Math.min(3, nextCount));
    commitRoom(r => {
      const trap = (r.trapezoids || []).find(t => t.id === trapId);
      if (!trap) return r;
      const existing = r.seats.filter(s => s.trapId === trapId).sort((a, b) => (a.slotIndex || 0) - (b.slotIndex || 0));
      const gid = existing[0]?.groupId || null;
      let nextSeats = r.seats.filter(s => s.trapId !== trapId);
      const kept = existing.slice(0, count).map((s, idx) => ({ ...s, slotIndex: idx }));
      while (kept.length < count) {
        kept.push({ id: uid(), kind: 'trap-seat', trapId, slotIndex: kept.length, groupId: gid, x: 0, y: 0, tags: [], tagRule: 'OR', studentId: null, locked: false, used: true, unavailable: false });
      }
      nextSeats = [...nextSeats, ...kept];
      const removedIds = new Set(existing.slice(count).map(s => s.id));
      const addedIds = kept.filter(k => !existing.some(e => e.id === k.id)).map(k => k.id);
      let nextGroups = r.groups.map(g => {
        if (g.id !== gid) return { ...g, seatIds: g.seatIds.filter(id => !removedIds.has(id)) };
        return { ...g, seatIds: [...g.seatIds.filter(id => !removedIds.has(id)), ...addedIds] };
      }).filter(g => g.seatIds.length >= 2);
      const validGids = new Set(nextGroups.map(g => g.id));
      nextSeats = nextSeats.map(s => (s.groupId && !validGids.has(s.groupId) ? { ...s, groupId: null } : s));
      return {
        ...r,
        trapezoids: r.trapezoids.map(t => (t.id === trapId ? { ...t, seatCount: count } : t)),
        seats: nextSeats,
        groups: nextGroups,
      };
    });
  };

  /* Apply table finish to selected tables/trapezoids/teacher desk */
  const applyFinishToSelected = finish => {
    setTableFinish(finish);
    if (!selSeatIds.size && !selTrapIds.size && !selMovableId) return;
    commitRoom(r => ({
      ...r,
      seats: r.seats.map(s => (selSeatIds.has(s.id) ? { ...s, style: finish, isWorkbench: finish === 'slate' } : s)),
      trapezoids: (r.trapezoids || []).map(t => (selTrapIds.has(t.id) ? { ...t, style: finish } : t)),
      movableItems: (r.movableItems || []).map(m => (m.id === selMovableId ? { ...m, style: finish } : m)),
    }));
  };

  /* Delete selected items */
  const handleDeleteSelected = useCallback(() => {
    if (!selBgId && !selMovableId && !selTrapIds.size && !selSeatIds.size) return;
    commitRoom(r => {
      const removedSeatIds = new Set(selSeatIds);
      r.seats.forEach(s => { if (s.trapId && selTrapIds.has(s.trapId)) removedSeatIds.add(s.id); });
      const nextBg = selBgId ? r.backgroundItems.filter(b => b.id !== selBgId) : r.backgroundItems;
      const nextMv = selMovableId ? r.movableItems.filter(m => m.id !== selMovableId) : r.movableItems;
      const nextTraps = (r.trapezoids || []).filter(t => !selTrapIds.has(t.id));
      let nextSeats = r.seats.filter(s => !removedSeatIds.has(s.id));
      const nextGroups = r.groups
        .map(g => ({ ...g, seatIds: g.seatIds.filter(id => !removedSeatIds.has(id)) }))
        .filter(g => g.seatIds.length >= 2);
      const validGids = new Set(nextGroups.map(g => g.id));
      nextSeats = nextSeats.map(s => (s.groupId && !validGids.has(s.groupId) ? { ...s, groupId: null } : s));
      return { ...r, backgroundItems: nextBg, movableItems: nextMv, trapezoids: nextTraps, seats: nextSeats, groups: nextGroups };
    });
    clearSelection();
  }, [selBgId, selMovableId, selTrapIds, selSeatIds, commitRoom]);

  /* Group a set of seat IDs (used by Click-and-Drag Group Tables lasso!) */
  const groupSeatsTogether = (seatIdList, customName) => {
    if (seatIdList.length < 2) return;
    const targetSet = new Set(seatIdList);
    commitRoom(r => {
      const cleanedGroups = r.groups
        .map(g => ({ ...g, seatIds: g.seatIds.filter(id => !targetSet.has(id)) }))
        .filter(g => g.seatIds.length >= 2);
      const newGid = uid();
      const label = (customName || '').trim() || nextGroupLabel(cleanedGroups);
      const nextGroups = [...cleanedGroups, { id: newGid, seatIds: seatIdList, label }];
      const gMap = {};
      nextGroups.forEach(g => g.seatIds.forEach(id => { gMap[id] = g.id; }));
      const nextSeats = r.seats.map(s => ({ ...s, groupId: gMap[s.id] || null }));
      return { ...r, seats: nextSeats, groups: nextGroups };
    });
    audio.snap();
  };

  const ungroupSelected = () => {
    const ids = new Set(selSeatIds);
    room.seats.forEach(s => { if (s.trapId && selTrapIds.has(s.trapId)) ids.add(s.id); });
    if (selGroupId) {
      const g = room.groups.find(x => x.id === selGroupId);
      g?.seatIds.forEach(id => ids.add(id));
    }
    if (!ids.size) return;
    commitRoom(r => {
      const nextGroups = r.groups
        .map(g => ({ ...g, seatIds: g.seatIds.filter(id => !ids.has(id)) }))
        .filter(g => g.seatIds.length >= 2);
      const gMap = {};
      nextGroups.forEach(g => g.seatIds.forEach(id => { gMap[id] = g.id; }));
      return { ...r, seats: r.seats.map(s => ({ ...s, groupId: gMap[s.id] || null })), groups: nextGroups };
    });
    setSelGroupId(null);
  };

  const renameGroup = (groupId, label) => {
    commitRoom(r => ({
      ...r,
      groups: r.groups.map(g => (g.id === groupId ? { ...g, label: label.trim().slice(0, 22) } : g)),
    }));
  };

  /* Keyboard shortcuts: R to rotate, Delete/Backspace to remove, Cmd/Ctrl+Z to Undo */
  const kbRef = useRef({});
  kbRef.current = { rotateSelected, handleDeleteSelected, handleUndo };
  useEffect(() => {
    const h = e => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); kbRef.current.handleUndo(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); kbRef.current.handleDeleteSelected(); }
      else if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); kbRef.current.rotateSelected(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  /* ── Drag handlers ── */
  const handleBgMD = (e, id) => {
    if (e.button !== 0 || tool !== 'build') return;
    e.stopPropagation(); e.preventDefault();
    clearSelection(); setSelBgId(id);
    const item = room.backgroundItems.find(b => b.id === id);
    if (!item) return;
    const sx = e.clientX, sy = e.clientY;
    let cx = item.x, cy = item.y;
    const mm = e2 => {
      cx = snapGrid(Math.max(12, item.x + (e2.clientX - sx) / zoom));
      cy = snapGrid(Math.max(12, item.y + (e2.clientY - sy) / zoom));
      onSaveRooms(rooms.map(r => (r.id === room.id ? { ...r, backgroundItems: r.backgroundItems.map(b => (b.id === id ? { ...b, x: cx, y: cy } : b)) } : r)));
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      if (cx !== item.x || cy !== item.y) {
        commitRoom(r => ({ ...r, backgroundItems: r.backgroundItems.map(b => (b.id === id ? { ...b, x: cx, y: cy } : b)) }));
      }
    };
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  const handleMovableMD = (e, id) => {
    if (e.button !== 0 || tool !== 'build') return;
    e.stopPropagation(); e.preventDefault();
    clearSelection(); setSelMovableId(id);
    const item = room.movableItems.find(m => m.id === id);
    if (!item) return;
    const sx = e.clientX, sy = e.clientY;
    let cx = item.x, cy = item.y;
    const mm = e2 => {
      cx = snapGrid(Math.max(12, item.x + (e2.clientX - sx) / zoom));
      cy = snapGrid(Math.max(12, item.y + (e2.clientY - sy) / zoom));
      onSaveRooms(rooms.map(r => (r.id === room.id ? { ...r, movableItems: r.movableItems.map(m => (m.id === id ? { ...m, x: cx, y: cy } : m)) } : r)));
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      if (cx !== item.x || cy !== item.y) {
        commitRoom(r => ({ ...r, movableItems: r.movableItems.map(m => (m.id === id ? { ...m, x: cx, y: cy } : m)) }));
      }
    };
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  /* Trapezoid drag with MAGNETIC HEXAGON SNAPPING! */
  const handleTrapMD = (e, trapId) => {
    if (e.button !== 0 || tool !== 'build') return;
    e.stopPropagation(); e.preventDefault();
    clearSelection();
    setSelTrapIds(new Set([trapId]));
    const trap = (room.trapezoids || []).find(t => t.id === trapId);
    if (!trap) return;
    const others = (room.trapezoids || []).filter(t => t.id !== trapId);
    const sx = e.clientX, sy = e.clientY;
    let lastSnap = null;
    let dx = 0, dy = 0;

    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      const cand = { ...trap, x: Math.max(80, trap.x + dx), y: Math.max(80, trap.y + dy) };
      lastSnap = findTrapezoidSnap(cand, others, 46);
      setSnapGhost(lastSnap);
      setDragDelta({ trapIds: new Set([trapId]), ids: new Set(), dx: cand.x - trap.x, dy: cand.y - trap.y });
    };

    const mu = () => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      setDragDelta(null);
      setSnapGhost(null);
      if (lastSnap) {
        const snapRes = lastSnap;
        commitRoom(r => {
          const nextTraps = r.trapezoids.map(t => (t.id === trapId ? { ...t, x: snapRes.x, y: snapRes.y, rotation: snapRes.rotation } : t));
          // If snapped into a Hexagon, auto-merge both trapezoids into one shared Table Group!
          if (snapRes.snapType === 'hexagon') {
            const partnerSeats = r.seats.filter(s => s.trapId === snapRes.partnerId);
            const mySeats = r.seats.filter(s => s.trapId === trapId);
            const allHexIds = [...partnerSeats.map(s => s.id), ...mySeats.map(s => s.id)];
            const allHexSet = new Set(allHexIds);
            const cleanedGroups = r.groups
              .map(g => ({ ...g, seatIds: g.seatIds.filter(id => !allHexSet.has(id)) }))
              .filter(g => g.seatIds.length >= 2);
            const gid = uid();
            const nextGroups = [...cleanedGroups, { id: gid, seatIds: allHexIds, label: `Hex ${cleanedGroups.length + 1}` }];
            const gMap = {};
            nextGroups.forEach(g => g.seatIds.forEach(id => { gMap[id] = g.id; }));
            return { ...r, trapezoids: nextTraps, groups: nextGroups, seats: r.seats.map(s => ({ ...s, groupId: gMap[s.id] || null })) };
          }
          return { ...r, trapezoids: nextTraps };
        });
        audio.snap();
        if (lastSnap.snapType === 'hexagon') setToast('Snapped into a Hexagon table group!');
      } else if (dx !== 0 || dy !== 0) {
        const nx = Math.max(80, trap.x + dx);
        const ny = Math.max(80, trap.y + dy);
        commitRoom(r => ({
          ...r,
          trapezoids: r.trapezoids.map(t => (t.id === trapId ? { ...t, x: nx, y: ny } : t)),
        }));
      }
    };
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  /* Rectangular seat drag */
  const handleSeatMD = (e, seatId) => {
    if (e.button !== 0 || tool !== 'build') return;
    e.stopPropagation(); e.preventDefault();
    const s = room.seats.find(x => x.id === seatId);
    if (!s || s.kind === 'trap-seat') return;

    const dragIds = selSeatIds.has(seatId) ? new Set(selSeatIds) : new Set([seatId]);
    if (!selSeatIds.has(seatId)) {
      clearSelection();
      setSelSeatIds(dragIds);
    }
    const sx = e.clientX, sy = e.clientY;
    let dx = 0, dy = 0;

    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      setDragDelta({ ids: dragIds, trapIds: new Set(), dx, dy });
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      setDragDelta(null);
      if (dx !== 0 || dy !== 0) {
        commitRoom(r => ({
          ...r,
          seats: r.seats.map(x => (dragIds.has(x.id) ? { ...x, x: Math.max(20, x.x + dx), y: Math.max(20, x.y + dy) } : x)),
        }));
      }
    };
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  /* Whole Table Group drag via tab */
  const handleGroupTabMD = (e, groupId) => {
    if (e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    const g = room.groups.find(x => x.id === groupId);
    if (!g) return;
    const seatIds = new Set(g.seatIds);
    const trapIds = new Set(room.seats.filter(s => seatIds.has(s.id) && s.trapId).map(s => s.trapId));
    clearSelection();
    setSelGroupId(groupId);
    setSelSeatIds(seatIds);
    setSelTrapIds(trapIds);

    const sx = e.clientX, sy = e.clientY;
    let dx = 0, dy = 0;
    const mm = e2 => {
      dx = snapGrid((e2.clientX - sx) / zoom);
      dy = snapGrid((e2.clientY - sy) / zoom);
      setDragDelta({ ids: seatIds, trapIds, dx, dy });
    };
    const mu = () => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      setDragDelta(null);
      if (dx !== 0 || dy !== 0) {
        commitRoom(r => ({
          ...r,
          seats: r.seats.map(x => (seatIds.has(x.id) && x.kind !== 'trap-seat' ? { ...x, x: Math.max(20, x.x + dx), y: Math.max(20, x.y + dy) } : x)),
          trapezoids: (r.trapezoids || []).map(t => (trapIds.has(t.id) ? { ...t, x: Math.max(80, t.x + dx), y: Math.max(80, t.y + dy) } : t)),
        }));
      }
    };
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  /* Canvas rubber-band selection (in Build mode) OR Click-and-Drag Group Lasso (in Group mode!) */
  const handleCanvasMD = e => {
    if (e.button !== 0) return;
    const { x: x1, y: y1 } = toCanvasCoords(e.clientX, e.clientY);
    let moved = false;
    const trapMap = new Map((room.trapezoids || []).map(t => [t.id, t]));

    const mm = e2 => {
      const { x: x2, y: y2 } = toCanvasCoords(e2.clientX, e2.clientY);
      if (!moved && (Math.abs(x2 - x1) > 6 || Math.abs(y2 - y1) > 6)) moved = true;
      if (moved) setRubberBand({ x1, y1, x2, y2, mode: tool });
    };
    const mu = e2 => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
      setRubberBand(null);
      if (!moved) {
        clearSelection();
        return;
      }
      const { x: x2, y: y2 } = toCanvasCoords(e2.clientX, e2.clientY);
      const rx = Math.min(x1, x2), ry = Math.min(y1, y2);
      const rw = Math.abs(x2 - x1), rh = Math.abs(y2 - y1);
      const hitSeats = [];
      const hitTraps = new Set();
      room.seats.forEach(s => {
        const b = getSeatBox(s, trapMap);
        if (b.x + b.w > rx && b.x < rx + rw && b.y + b.h > ry && b.y < ry + rh) {
          hitSeats.push(s.id);
          if (s.trapId) hitTraps.add(s.trapId);
        }
      });
      // Include all sibling seats of any touched trapezoid so trapezoids group cleanly
      room.seats.forEach(s => {
        if (s.trapId && hitTraps.has(s.trapId) && !hitSeats.includes(s.id)) hitSeats.push(s.id);
      });

      if (tool === 'group' && hitSeats.length >= 2) {
        groupSeatsTogether(hitSeats);
        setToast(`Grouped ${hitSeats.length} seats into a table group!`);
      } else {
        clearSelection();
        setSelSeatIds(new Set(hitSeats));
        setSelTrapIds(hitTraps);
      }
    };
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
  };

  if (!room) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <button type="button" className="cp-btn primary" onClick={() => onSaveRooms([createStarterScienceRoom()])}>
          Create Starter Science Room
        </button>
      </div>
    );
  }

  const selectedTrap = selTrapIds.size === 1 ? (room.trapezoids || []).find(t => t.id === Array.from(selTrapIds)[0]) : null;
  const hasSelection = !!(selBgId || selMovableId || selTrapIds.size || selSeatIds.size);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-app)', overflow: 'hidden' }}>
      {/* Studio Top Bar */}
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
          <button type="button" className="cp-btn sm" onClick={onBack} title="Return to your live classroom panels">
            <IconArrowLeft size={14} /> Classroom
          </button>
          <span className="cp-hand" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--accent)' }}>
            Classroom Designer
          </span>

          {/* Room selector + inline rename */}
          <select
            className="cp-select"
            value={room.id}
            onChange={e => { setActiveRoomId(e.target.value); clearSelection(); undoRef.current = []; setCanUndo(false); }}
            title="Switch between your saved rooms"
            style={{ fontSize: '12.5px', fontWeight: 700, padding: '5px 8px' }}
          >
            {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input
            className="cp-input"
            value={room.name}
            onChange={e => commitRoom(r => ({ ...r, name: e.target.value }), false)}
            title="Rename this classroom"
            style={{ width: '138px', fontSize: '12.5px', fontWeight: 700, padding: '5px 8px' }}
          />
          <button type="button" className="cp-btn sm ghost" onClick={handleNewRoom} title="Create a blank room"><IconPlus size={13} /> New</button>
          <button type="button" className="cp-btn sm ghost" onClick={handleDuplicateRoom} title="Duplicate this room"><IconCopy size={13} /></button>
          {rooms.length > 1 && (
            <button type="button" className="cp-btn sm danger-soft" onClick={handleDeleteRoom} title="Delete this room"><IconTrash size={13} /></button>
          )}
        </div>

        {/* Mode toggle (Build vs. Drag-to-Group) + Apply to Active Class */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', padding: '2px', borderRadius: '10px', background: 'var(--bg-subtle)', border: '1.6px solid var(--border-ink)', gap: '2px' }}>
            <button
              type="button"
              className={`cp-btn sm ${tool === 'build' ? 'primary' : 'ghost'}`}
              onClick={() => setTool('build')}
              title="Place, move, rotate, and decorate your room"
              style={{ border: 'none', boxShadow: 'none' }}
            >
              <IconMove size={13} /> Build &amp; Decorate
            </button>
            <button
              type="button"
              className={`cp-btn sm ${tool === 'group' ? 'ochre' : 'ghost'}`}
              onClick={() => setTool('group')}
              title="Click and drag a lasso across tables to group them together"
              style={{ border: 'none', boxShadow: 'none' }}
            >
              <IconLasso size={13} /> Group Tables
            </button>
          </div>

          <button
            type="button"
            className={`cp-btn sm ${sfxOn ? 'ghost' : 'ghost'}`}
            onClick={() => setSfxOn(v => !v)}
            title={sfxOn ? 'Mute placement sounds' : 'Turn on soft wooden placement sounds'}
            style={{ opacity: sfxOn ? 1 : 0.45 }}
          >
            <IconSound size={14} />
          </button>

          {activeClass && (
            <button
              type="button"
              className="cp-btn sm primary"
              onClick={() => {
                onApplyRoomToActiveClass?.(room);
                setToast(`Imported "${room.name}" into ${activeClass.name}!`);
              }}
              title={`Import "${room.name}" into ${activeClass.name}'s Manage Seating (existing students stay seated via best-fit)`}
            >
              <IconCheck size={14} /> Use for {activeClass.name}
            </button>
          )}
        </div>
      </div>

      {/* Room Shell Options + Selection Action Bar */}
      <div
        style={{
          padding: '7px 14px',
          background: 'var(--bg-subtle)',
          borderBottom: '1.5px solid var(--border-soft)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '12px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, color: 'var(--ink-2)' }}>
            Room size:
            <select
              className="cp-select"
              value={ROOM_SIZES.find(s => s.w === room.width && s.h === room.height)?.id || 'standard'}
              onChange={e => {
                const sz = ROOM_SIZES.find(s => s.id === e.target.value);
                if (sz) commitRoom(r => ({ ...r, width: sz.w, height: sz.h }));
              }}
              style={{ padding: '3px 6px', fontSize: '11.5px' }}
            >
              {ROOM_SIZES.map(s => <option key={s.id} value={s.id}>{s.label} ({s.w}×{s.h})</option>)}
            </select>
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700, color: 'var(--ink-2)' }}>
            Floor:
            <select
              className="cp-select"
              value={room.flooring || 'paper'}
              onChange={e => commitRoom(r => ({ ...r, flooring: e.target.value }))}
              style={{ padding: '3px 6px', fontSize: '11.5px' }}
            >
              {FLOORING_OPTIONS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>

          <span style={{ color: 'var(--ink-muted)', fontSize: '11.5px' }}>
            {tool === 'group'
              ? 'Drag a box across desks or trapezoids to group them · Double-click any label to rename'
              : 'Press R (or double-click) to rotate · Drag trapezoids together to snap into a Hexagon'}
          </span>
        </div>

        {/* Contextual Selection Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {selectedTrap && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 7px', borderRadius: '8px', background: 'var(--bg-elevated)', border: '1.4px solid var(--border-soft)' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--ink-2)' }}>Seats:</span>
              {[1, 2, 3].map(cnt => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setTrapezoidSeatCount(selectedTrap.id, cnt)}
                  style={{
                    width: '22px', height: '22px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px', fontWeight: 700,
                    border: '1.4px solid var(--border-ink)',
                    background: (selectedTrap.seatCount || 3) === cnt ? 'var(--accent)' : 'var(--bg-surface)',
                    color: (selectedTrap.seatCount || 3) === cnt ? 'var(--ink-on-accent)' : 'var(--ink-1)',
                  }}
                >
                  {cnt}
                </button>
              ))}
            </div>
          )}

          {hasSelection && (
            <>
              <button type="button" className="cp-btn sm ochre" onClick={rotateSelected} title="Rotate selected (R)">
                <IconRotate size={13} /> Rotate
              </button>
              {(selSeatIds.size >= 2) && (
                <button type="button" className="cp-btn sm" onClick={() => groupSeatsTogether(Array.from(selSeatIds))} title="Combine selected seats into one Table Group">
                  <IconLasso size={13} /> Group
                </button>
              )}
              {(selGroupId || Array.from(selSeatIds).some(id => room.seats.find(s => s.id === id)?.groupId)) && (
                <button type="button" className="cp-btn sm ghost" onClick={ungroupSelected}>
                  Ungroup
                </button>
              )}
              <button type="button" className="cp-btn sm danger-soft" onClick={handleDeleteSelected} title="Delete selected (Backspace)">
                <IconTrash size={13} /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Studio Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        <FurnitureTray
          tableFinish={tableFinish}
          onSetTableFinish={applyFinishToSelected}
          onAddRectTable={(n, o) => addRectTable(n, o, false)}
          onAddWorkbench={n => addRectTable(n, 'H', true)}
          onAddTrapezoid={addTrapezoid}
          onAddHexagon={addHexagon}
          onAddTeacherDesk={addTeacherDesk}
          onAddBgItem={addBgItem}
        />

        {/* Scrollable Room Canvas */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <div
            ref={scrollRef}
            onMouseDown={handleCanvasMD}
            style={{
              position: 'absolute',
              inset: 0,
              overflow: 'auto',
              display: 'flex',
              justifyContent: 'safe center',
              alignItems: 'safe center',
              padding: '32px',
              backgroundColor: 'var(--bg-canvas)',
              backgroundImage: 'radial-gradient(circle, var(--bg-canvas-dot) 1.3px, transparent 1.3px)',
              backgroundSize: '26px 26px',
              cursor: tool === 'group' ? 'crosshair' : 'default',
            }}
          >
            <div ref={canvasInnerRef} style={{ zoom, flexShrink: 0 }}>
              <RoomRenderer
                mode="designer"
                roomMeta={{ width: room.width, height: room.height, flooring: room.flooring, tableStyle: room.tableStyle }}
                backgroundItems={room.backgroundItems || []}
                movableItems={room.movableItems || []}
                trapezoids={room.trapezoids || []}
                seats={room.seats || []}
                groups={room.groups || []}
                selectedSeatIds={selSeatIds}
                selectedTrapIds={selTrapIds}
                selectedBgId={selBgId}
                selectedMovableId={selMovableId}
                selectedGroupId={selGroupId}
                dragDelta={dragDelta}
                snapGhost={snapGhost}
                rubberBand={rubberBand}
                onBgItemMouseDown={handleBgMD}
                onBgItemRotate={rotateBgItem}
                onMovableItemMouseDown={handleMovableMD}
                onMovableItemRotate={rotateMovableItem}
                onTrapMouseDown={handleTrapMD}
                onTrapRotate={rotateTrapezoid}
                onSeatMouseDown={handleSeatMD}
                onSeatClick={(e, sid) => {
                  const multi = e.shiftKey || e.metaKey || e.ctrlKey;
                  setSelBgId(null); setSelMovableId(null); setSelGroupId(null);
                  if (multi) {
                    setSelSeatIds(p => { const n = new Set(p); n.has(sid) ? n.delete(sid) : n.add(sid); return n; });
                  } else {
                    setSelSeatIds(new Set([sid]));
                    const s = room.seats.find(x => x.id === sid);
                    setSelTrapIds(s?.trapId ? new Set([s.trapId]) : new Set());
                  }
                }}
                onSeatRotate={sid => {
                  commitRoom(r => ({ ...r, seats: rotateRectSeats90(r.seats, new Set([sid])) }));
                  audio.pop(560);
                }}
                onGroupTabMouseDown={handleGroupTabMD}
                onGroupRename={renameGroup}
                inlineEditingGroupId={editingGroupId}
                onStartInlineGroupEdit={setEditingGroupId}
                onFinishInlineGroupEdit={() => setEditingGroupId(null)}
              />
            </div>
          </div>

          {/* Floating Undo + Zoom + Toast */}
          {canUndo && (
            <button
              type="button"
              className="cp-btn sm"
              onClick={handleUndo}
              title="Undo last room edit (Cmd+Z)"
              style={{ position: 'absolute', bottom: '14px', left: '14px', zIndex: 40 }}
            >
              <IconUndo size={13} /> Undo
            </button>
          )}

          <div style={{ position: 'absolute', bottom: '14px', right: '14px', zIndex: 40 }}>
            <ZoomControl zoom={zoom} onChange={setZoom} />
          </div>

          {toast && (
            <div
              style={{
                position: 'absolute', top: '14px', left: '50%', transform: 'translateX(-50%)',
                zIndex: 50, padding: '8px 16px', borderRadius: '99px',
                background: 'var(--accent)', color: 'var(--ink-on-accent)',
                border: '2px solid var(--border-ink)', boxShadow: 'var(--shadow-ink)',
                fontSize: '12.5px', fontWeight: 700, animation: 'fadeIn 0.15s ease',
              }}
            >
              {toast}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
