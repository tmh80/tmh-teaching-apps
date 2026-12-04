/* Bidirectional Seating ↔ Groups Sync Engine
   1) importGroupsFromSeating: turns occupied classroom table groups (benches,
      pods, hexagons) into Manage Groups cards with their table names intact.
   2) applyGroupsToSeating: seats activity groups into the classroom's physical
      table groups so teammates sit together (smart best-fit by table capacity). */

import { clusterSeatsByGroup, extractApartPairs } from './seatingRandomiser.js';
import { getSeatPhysicalPos } from './trapezoidGeometry.js';

export function importGroupsFromSeating({ seats, tableGroups, students }) {
  const byId = new Map((students || []).map(s => [s.id, s]));
  const resultGroups = [];
  const groupNames = [];
  const placedIds = new Set();

  // First pull every named Table Group in order
  (tableGroups || []).forEach((tg, idx) => {
    const members = (tg.seatIds || [])
      .map(seatId => (seats || []).find(s => s.id === seatId))
      .filter(s => s && s.used && !s.unavailable && s.studentId && byId.has(s.studentId))
      .map(s => byId.get(s.studentId));
    if (members.length > 0) {
      members.forEach(m => placedIds.add(m.id));
      resultGroups.push(members);
      groupNames.push(tg.label ? tg.label : `Table ${idx + 1}`);
    }
  });

  // Any seated students sitting at ungrouped solo desks become a single group (or individual solo if preferred)
  const soloSeated = (seats || [])
    .filter(s => !s.groupId && s.used && !s.unavailable && s.studentId && byId.has(s.studentId) && !placedIds.has(s.studentId))
    .map(s => byId.get(s.studentId));
  if (soloSeated.length > 0) {
    soloSeated.forEach(m => placedIds.add(m.id));
    resultGroups.push(soloSeated);
    groupNames.push('Solo Desks');
  }

  return {
    groups: resultGroups,
    groupNames,
    placedCount: placedIds.size,
  };
}

export function applyGroupsToSeating({ activityGroups, seats, tableGroups, rules = [], tables = [], trapezoids = [] }) {
  const usableSeats = (seats || []).filter(s => s.used && !s.unavailable);
  if (!usableSeats.length) {
    return { nextSeats: seats, placedCount: 0, unplacedCount: activityGroups.flat().length, splitCount: 0 };
  }

  const tableMap = new Map((tables || []).map(t => [t.id, t]));
  const trapMap = new Map((trapezoids || []).map(t => [t.id, t]));
  const seatById = new Map(usableSeats.map(s => [s.id, s]));
  const seatPos = new Map(usableSeats.map(s => [s.id, getSeatPhysicalPos(s, trapMap, tableMap)]));

  // Keep-Apart adjacency map so separated teams pick opposite tables & outer chairs
  const apartMap = new Map();
  extractApartPairs(rules).forEach(([a, b]) => {
    if (!apartMap.has(a)) apartMap.set(a, new Set());
    if (!apartMap.has(b)) apartMap.set(b, new Set());
    apartMap.get(a).add(b);
    apartMap.get(b).add(a);
  });

  // Build table buckets (each Table Group is one bucket; ungrouped solo desks are 1-seat buckets)
  const bucketSeatLists = clusterSeatsByGroup(usableSeats);
  const buckets = bucketSeatLists.map(seatIds => {
    const pts = seatIds.map(id => seatPos.get(id)).filter(Boolean);
    const cx = pts.length ? pts.reduce((a, p) => a + p.x, 0) / pts.length : 0;
    const cy = pts.length ? pts.reduce((a, p) => a + p.y, 0) / pts.length : 0;
    return { seatIds, remaining: [...seatIds], cx, cy };
  });

  // Sort incoming activity groups largest-first so big teams claim big benches/hexagons first
  const teams = (activityGroups || [])
    .map(g => g.map(s => (typeof s === 'string' ? s : s.id)).filter(Boolean))
    .filter(g => g.length > 0)
    .sort((a, b) => b.length - a.length);

  const assignment = {};
  const studentAssignedPos = new Map();
  let placedCount = 0;
  let unplacedCount = 0;
  let splitCount = 0;

  const minDistFromPlacedRivals = (memberIds, pt) => {
    let minD = Infinity;
    for (const sid of memberIds) {
      const rivals = apartMap.get(sid);
      if (!rivals) continue;
      for (const rId of rivals) {
        const rp = studentAssignedPos.get(rId);
        if (!rp) continue;
        const d = Math.hypot(pt.x - rp.x, pt.y - rp.y);
        if (d < minD) minD = d;
      }
    }
    return minD;
  };

  for (const team of teams) {
    let left = [...team];
    let bucketsUsedForTeam = 0;

    while (left.length > 0) {
      const avail = buckets.filter(b => b.remaining.length > 0);
      if (!avail.length) {
        unplacedCount += left.length;
        break;
      }

      const pickBestBucket = list => {
        if (!list.length) return null;
        // Primary: best capacity fit; Secondary: farthest physical distance from any already-placed Keep-Apart rival
        return [...list].sort((a, b) => {
          const capDiff = a.remaining.length - b.remaining.length;
          if (capDiff !== 0) return capDiff;
          const da = minDistFromPlacedRivals(left, { x: a.cx, y: a.cy });
          const db = minDistFromPlacedRivals(left, { x: b.cx, y: b.cy });
          if (da !== db) return db - da;
          return 0;
        })[0];
      };

      // Prefer an EMPTY bucket that fits the team (preferring farthest table when rivals exist)
      const emptyFits = avail.filter(b => b.remaining.length === b.seatIds.length && b.remaining.length >= left.length);
      const anyFits = avail.filter(b => b.remaining.length >= left.length);
      const largest = [...avail].sort((a, b) => {
        if (b.remaining.length !== a.remaining.length) return b.remaining.length - a.remaining.length;
        return minDistFromPlacedRivals(left, { x: b.cx, y: b.cy }) - minDistFromPlacedRivals(left, { x: a.cx, y: a.cy });
      })[0];

      // If any rival is already placed and multiple empty tables fit, prioritize spatial separation over small slack difference
      let choice = null;
      if (emptyFits.length > 1 && minDistFromPlacedRivals(left, { x: emptyFits[0].cx, y: emptyFits[0].cy }) < Infinity) {
        choice = [...emptyFits].sort((a, b) => {
          const da = minDistFromPlacedRivals(left, { x: a.cx, y: a.cy });
          const db = minDistFromPlacedRivals(left, { x: b.cx, y: b.cy });
          if (Math.abs(db - da) > 20) return db - da;
          return a.remaining.length - b.remaining.length;
        })[0];
      } else {
        choice = pickBestBucket(emptyFits) || pickBestBucket(anyFits) || largest;
      }

      const take = Math.min(choice.remaining.length, left.length);
      const batchStudents = left.splice(0, take);
      // Seat students with placed rivals first onto the farthest chairs in this table bucket!
      const orderedStudents = [...batchStudents].sort((a, b) => {
        const aHas = apartMap.has(a) && [...apartMap.get(a)].some(r => studentAssignedPos.has(r));
        const bHas = apartMap.has(b) && [...apartMap.get(b)].some(r => studentAssignedPos.has(r));
        return (bHas ? 1 : 0) - (aHas ? 1 : 0);
      });

      for (const sid of orderedStudents) {
        let pickIdx = 0;
        if (apartMap.has(sid) && choice.remaining.length > 1) {
          let bestD = -1;
          choice.remaining.forEach((seatId, idx) => {
            const p = seatPos.get(seatId);
            if (!p) return;
            const d = minDistFromPlacedRivals([sid], p);
            if (d < Infinity && d > bestD) { bestD = d; pickIdx = idx; }
          });
        }
        const chosenSeatId = choice.remaining.splice(pickIdx, 1)[0];
        assignment[chosenSeatId] = sid;
        const pos = seatPos.get(chosenSeatId);
        if (pos) studentAssignedPos.set(sid, pos);
        placedCount++;
      }
      bucketsUsedForTeam++;
    }
    if (bucketsUsedForTeam > 1) splitCount++;
  }

  const nextSeats = (seats || []).map(s => ({
    ...s,
    studentId: assignment[s.id] || null,
    locked: false,
  }));

  return { nextSeats, placedCount, unplacedCount, splitCount };
}
