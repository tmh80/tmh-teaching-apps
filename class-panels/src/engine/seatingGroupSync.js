/* Bidirectional Seating ↔ Groups Sync Engine
   1) importGroupsFromSeating: turns occupied classroom table groups (benches,
      pods, hexagons) into Manage Groups cards with their table names intact.
   2) applyGroupsToSeating: seats activity groups into the classroom's physical
      table groups so teammates sit together (smart best-fit by table capacity). */

import { clusterSeatsByGroup } from './seatingRandomiser.js';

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

export function applyGroupsToSeating({ activityGroups, seats, tableGroups }) {
  const usableSeats = (seats || []).filter(s => s.used && !s.unavailable);
  if (!usableSeats.length) {
    return { nextSeats: seats, placedCount: 0, unplacedCount: activityGroups.flat().length, splitCount: 0 };
  }

  // Build table buckets (each Table Group is one bucket; ungrouped solo desks are 1-seat buckets)
  const bucketSeatLists = clusterSeatsByGroup(usableSeats);
  const buckets = bucketSeatLists.map(seatIds => ({
    seatIds,
    remaining: [...seatIds],
  }));

  // Sort incoming activity groups largest-first so big teams claim big benches/hexagons first
  const teams = (activityGroups || [])
    .map(g => g.map(s => (typeof s === 'string' ? s : s.id)).filter(Boolean))
    .filter(g => g.length > 0)
    .sort((a, b) => b.length - a.length);

  const assignment = {};
  let placedCount = 0;
  let unplacedCount = 0;
  let splitCount = 0;

  for (const team of teams) {
    let left = [...team];
    let bucketsUsedForTeam = 0;

    while (left.length > 0) {
      const avail = buckets.filter(b => b.remaining.length > 0);
      if (!avail.length) {
        unplacedCount += left.length;
        break;
      }
      // Prefer an EMPTY bucket that fits the team with minimal leftover seats
      const emptyExact = avail
        .filter(b => b.remaining.length === b.seatIds.length && b.remaining.length >= left.length)
        .sort((a, b) => a.remaining.length - b.remaining.length)[0];
      // Next prefer ANY bucket that fits the remaining members whole
      const anyExact = avail
        .filter(b => b.remaining.length >= left.length)
        .sort((a, b) => a.remaining.length - b.remaining.length)[0];
      // Otherwise take the largest available bucket and split
      const largest = avail.sort((a, b) => b.remaining.length - a.remaining.length)[0];

      const choice = emptyExact || anyExact || largest;
      const take = Math.min(choice.remaining.length, left.length);
      for (let i = 0; i < take; i++) {
        assignment[choice.remaining.shift()] = left.shift();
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
