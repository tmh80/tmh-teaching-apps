/* Lossless migration from legacy single-file ClassPanels data to the modular
   two-layer Room Blueprint + Class Seating schema. */

import { DEFAULT_SEAT_TAGS, LEGACY_SEAT_TAGS, createStarterScienceRoom, uid } from './models.js';
import { load, save } from './storage.js';

/* Normalise a saved theme name to 'paper' | 'chalkboard'. */
export function normaliseTheme(raw) {
  if (raw === 'blackboard' || raw === 'chalkboard') return 'chalkboard';
  return 'paper';
}

/* Self-heal (seats, groups) pair so groups[] is always the single source of truth. */
export function repairSeatGroups(seatsIn, groupsIn) {
  const seatIds = new Set((seatsIn || []).map(s => s.id));
  const seen = new Set();
  const cleanedGroups = [];
  (groupsIn || []).forEach(g => {
    const valid = (g.seatIds || []).filter(id => seatIds.has(id) && !seen.has(id));
    if (valid.length >= 2) {
      valid.forEach(id => seen.add(id));
      cleanedGroups.push({ ...g, seatIds: valid });
    }
  });
  const groupOf = {};
  cleanedGroups.forEach(g => g.seatIds.forEach(id => { groupOf[id] = g.id; }));
  const repairedSeats = (seatsIn || []).map(s => {
    const gid = groupOf[s.id] || null;
    return s.groupId === gid ? s : { ...s, groupId: gid };
  });
  return { seats: repairedSeats, groups: cleanedGroups };
}

/* Convert a legacy `sl-${classId}` layout (with roomItems[] mixing teacher desk,
   board, door) into the clean two-layer format (backgroundItems + movableItems
   + seats + trapezoids + groups + roomMeta) without dropping any student seats. */
export function migrateClassSeatingLayout(raw) {
  if (!raw) return null;

  // Already v2? Just repair groups & ensure arrays exist.
  if (raw.version >= 2) {
    const { seats, groups } = repairSeatGroups(raw.seats || [], raw.groups || []);
    return {
      version: 2,
      roomMeta: {
        width: 1080,
        height: 680,
        flooring: 'paper',
        tableStyle: 'oak',
        ...(raw.roomMeta || {}),
      },
      backgroundItems: raw.backgroundItems || [],
      movableItems: raw.movableItems || [],
      tables: raw.tables || [],
      trapezoids: raw.trapezoids || [],
      seatRoleLabels: raw.seatRoleLabels || {},
      seats,
      groups,
      tags: (raw.tags?.length ? raw.tags : DEFAULT_SEAT_TAGS).filter(t => !LEGACY_SEAT_TAGS.has(t)),
      rules: raw.rules || [],
    };
  }

  // Legacy v1 layout: scale coordinates cleanly if desks were tightly packed at 114x52
  const bgItems = [];
  const movableItems = [];
  (raw.roomItems || []).forEach(item => {
    if (item.type === 'desk') {
      movableItems.push({ id: item.id || uid(), type: 'teacher-desk', x: item.x, y: item.y, rotation: item.rotation || 0, style: 'oak' });
    } else {
      bgItems.push({ ...item, id: item.id || uid(), rotation: item.rotation || 0 });
    }
  });

  // Scale old 114x52 grid coordinates gently (~1.2x) so upgraded 136x64 desks don't overlap
  const scaleX = 136 / 114;
  const scaleY = 64 / 52;
  const rawSeats = (raw.seats || []).map(s => ({
    ...s,
    kind: s.kind || 'rect',
    x: Math.round((s.x || 0) * scaleX),
    y: Math.round((s.y || 0) * scaleY),
    rotation: s.rotation || 0,
    style: s.style || 'oak',
    tags: (s.tags || []).filter(t => !LEGACY_SEAT_TAGS.has(t)),
    tagRule: s.tagRule || 'OR',
    used: s.used !== false,
    unavailable: !!s.unavailable,
  }));

  const scaledBg = bgItems.map(r => ({ ...r, x: Math.round((r.x || 0) * scaleX), y: Math.round((r.y || 0) * scaleY) }));
  const scaledMv = movableItems.map(r => ({ ...r, x: Math.round((r.x || 0) * scaleX), y: Math.round((r.y || 0) * scaleY) }));

  const { seats, groups } = repairSeatGroups(rawSeats, raw.groups || []);
  const maxX = Math.max(960, ...seats.map(s => s.x + 180), ...scaledBg.map(r => r.x + 280));
  const maxY = Math.max(620, ...seats.map(s => s.y + 120), ...scaledBg.map(r => r.y + 120));

  return {
    version: 2,
    roomMeta: {
      width: Math.ceil(maxX / 20) * 20,
      height: Math.ceil(maxY / 20) * 20,
      flooring: 'paper',
      tableStyle: 'oak',
    },
    backgroundItems: scaledBg,
    movableItems: scaledMv,
    tables: [],
    trapezoids: [],
    seatRoleLabels: {},
    seats,
    groups,
    tags: (raw.tags?.length ? raw.tags : DEFAULT_SEAT_TAGS).filter(t => !LEGACY_SEAT_TAGS.has(t)),
    rules: raw.rules || [],
  };
}

/* Load Room Blueprints (migrating legacy `ta-saved-layouts` once, and ensuring at
   least one starter Science Lab blueprint exists on first launch). */
export async function loadRoomBlueprints() {
  const existing = await load('cp-rooms', null);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing.map(r => ({ ...r, tables: r.tables || [], seatRoleLabels: r.seatRoleLabels || {} }));
  }

  const legacyTemplates = await load('ta-saved-layouts', []);
  const migrated = (legacyTemplates || []).map(tpl => {
    const m = migrateClassSeatingLayout(tpl);
    return {
      id: tpl.id || uid(),
      name: tpl.name || 'Imported Room',
      width: m.roomMeta.width,
      height: m.roomMeta.height,
      flooring: m.roomMeta.flooring,
      tableStyle: m.roomMeta.tableStyle,
      seatRoleLabels: m.seatRoleLabels || {},
      backgroundItems: m.backgroundItems,
      movableItems: m.movableItems,
      tables: m.tables || [],
      trapezoids: m.trapezoids,
      seats: m.seats.map(s => ({ ...s, studentId: null, locked: false })),
      groups: m.groups,
      createdAt: tpl.createdAt || Date.now(),
    };
  });

  const rooms = migrated.length ? migrated : [createStarterScienceRoom()];
  await save('cp-rooms', rooms);
  return rooms;
}

/* Clone a Room Blueprint into a fresh set of IDs for importing into a class. */
export function instantiateRoomForClass(room, prevSeats = [], bestFitFn = null) {
  const seatIdMap = {};
  const trapIdMap = {};
  const tableIdMap = {};

  const tables = (room.tables || []).map(tb => {
    const nid = uid();
    tableIdMap[tb.id] = nid;
    return { ...tb, id: nid };
  });

  const trapezoids = (room.trapezoids || []).map(t => {
    const nid = uid();
    trapIdMap[t.id] = nid;
    return { ...t, id: nid };
  });

  const blankSeats = (room.seats || []).map(s => {
    const nid = uid();
    seatIdMap[s.id] = nid;
    return {
      ...s,
      id: nid,
      tableId: s.tableId ? (tableIdMap[s.tableId] || s.tableId) : undefined,
      trapId: s.trapId ? (trapIdMap[s.trapId] || s.trapId) : undefined,
      studentId: null,
      locked: false,
    };
  });

  const groups = (room.groups || []).map(g => ({
    ...g,
    id: uid(),
    seatIds: g.seatIds.map(id => seatIdMap[id] || id),
  }));

  const groupOf = {};
  groups.forEach(g => g.seatIds.forEach(id => { groupOf[id] = g.id; }));
  const linkedSeats = blankSeats.map(s => ({ ...s, groupId: groupOf[s.id] || null }));

  const seated = bestFitFn && prevSeats.length ? bestFitFn(prevSeats, linkedSeats) : linkedSeats;

  return {
    version: 2,
    roomMeta: {
      width: room.width || 1080,
      height: room.height || 680,
      flooring: room.flooring || 'paper',
      tableStyle: room.tableStyle || 'oak',
      sourceRoomId: room.id,
      sourceRoomName: room.name,
    },
    backgroundItems: (room.backgroundItems || []).map(b => ({ ...b, id: uid() })),
    movableItems: (room.movableItems || []).map(m => ({ ...m, id: uid() })),
    tables,
    trapezoids,
    seatRoleLabels: { ...(room.seatRoleLabels || {}) },
    seats: seated,
    groups,
  };
}
