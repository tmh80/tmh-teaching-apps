/* Pure seating randomiser, smart tags, and cluster best-fit reseating */

import { ruleStudentIds } from '../ui/Primitives.jsx';
import { fisherYates, checkGroupConflicts } from './groupGenerator.js';

const GENDER_TAG_MAP = { Girl: 'F', Boy: 'M' };

export const isSmartTag = t =>
  t.startsWith('Grade ') || Object.prototype.hasOwnProperty.call(GENDER_TAG_MAP, t);

export const gradeSmartTags = students =>
  [...new Set((students || []).map(s => s.grade).filter(Boolean))]
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
    .map(g => `Grade ${g}`);

export function studentSatisfiesTag(student, tag) {
  if (tag.startsWith('Grade ')) return (student?.grade || '') === tag.slice(6).trim();
  if (GENDER_TAG_MAP[tag]) return (student?.gender || '') === GENDER_TAG_MAP[tag];
  return (student?.tags || []).includes(tag);
}

export function studentMatchesSeat(student, seat) {
  if (!seat || !seat.tags || !seat.tags.length) return true;
  return seat.tagRule === 'AND'
    ? seat.tags.every(t => studentSatisfiesTag(student, t))
    : seat.tags.some(t => studentSatisfiesTag(student, t));
}

export function clusterSeatsByGroup(seatsArr) {
  const map = new Map();
  (seatsArr || []).forEach(s => {
    const key = s.groupId || `__solo_${s.id}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(s.id);
  });
  return [...map.values()];
}

/* Best-fit reseat: keeps students from the same old table cluster together in
   the smallest target table cluster that fits them whole. */
export function bestFitReseat(oldSeats, targetSeats) {
  const oldClusters = clusterSeatsByGroup((oldSeats || []).filter(s => s.used && s.studentId))
    .map(seatIds => seatIds.map(id => oldSeats.find(s => s.id === id).studentId))
    .sort((a, b) => b.length - a.length);

  const buckets = clusterSeatsByGroup((targetSeats || []).filter(s => s.used && !s.unavailable))
    .map(seatIds => ({ remaining: [...seatIds] }));

  const assignment = {};
  oldClusters.forEach(cluster => {
    let left = [...cluster];
    while (left.length > 0) {
      const avail = buckets.filter(b => b.remaining.length > 0);
      if (!avail.length) break;
      const exact = avail
        .filter(b => b.remaining.length >= left.length)
        .sort((a, b) => a.remaining.length - b.remaining.length)[0];
      const choice = exact || avail.sort((a, b) => b.remaining.length - a.remaining.length)[0];
      const take = Math.min(choice.remaining.length, left.length);
      for (let i = 0; i < take; i++) assignment[choice.remaining.shift()] = left.shift();
    }
  });

  return targetSeats.map(s => (assignment[s.id] ? { ...s, studentId: assignment[s.id], locked: false } : s));
}

export function randomizeSeating({ students, seats, rules, smartShuffle, hardTagRules, pairingHistory }) {
  const studentById = id => students.find(s => s.id === id);
  const usedSeats = seats.filter(s => s.used && !s.unavailable);
  const lockedIds = new Set(usedSeats.filter(s => s.locked && s.studentId).map(s => s.studentId));
  const freeSeats = usedSeats.filter(s => !s.locked);
  const pool = students.filter(s => !lockedIds.has(s.id));
  const taggedSeats = freeSeats.filter(s => (s.tags || []).length > 0);
  const untaggedSeats = freeSeats.filter(s => !(s.tags || []).length);

  const applicableRules = (rules || []).filter(
    r => r.type !== 'together' || ruleStudentIds(r).every(id => pool.some(s => s.id === id))
  );

  const tryAssign = shuffled => {
    const p = [...shuffled];
    const assign = {};
    const unmatchedTagged = [];
    for (const seat of taggedSeats) {
      const idx = p.findIndex(st => studentMatchesSeat(st, seat));
      if (idx >= 0) {
        assign[seat.id] = p[idx].id;
        p.splice(idx, 1);
      } else {
        unmatchedTagged.push(seat);
      }
    }
    for (const seat of untaggedSeats) {
      if (!p.length) break;
      assign[seat.id] = p.shift().id;
    }
    if (!hardTagRules) {
      for (const seat of unmatchedTagged) {
        if (!p.length) break;
        assign[seat.id] = p.shift().id;
      }
    }
    return assign;
  };

  const seatGroupId = {};
  seats.forEach(s => { if (s.groupId) seatGroupId[s.id] = s.groupId; });

  const scoreAssign = assign => {
    if (!smartShuffle) return 0;
    const clusters = {};
    Object.entries(assign).forEach(([seatId, sid]) => {
      const gid = seatGroupId[seatId] || seatId;
      if (!clusters[gid]) clusters[gid] = [];
      clusters[gid].push(sid);
    });
    let score = 0;
    Object.values(clusters).forEach(sids => {
      for (let i = 0; i < sids.length; i++) {
        for (let j = i + 1; j < sids.length; j++) {
          score += (pairingHistory || {})[[sids[i], sids[j]].sort().join('-')] || 0;
        }
      }
    });
    return score;
  };

  const conflictsFor = assign => {
    const clusters = {};
    seats.forEach(s => {
      const gid = seatGroupId[s.id] || s.id;
      if (!clusters[gid]) clusters[gid] = [];
      const occupant = s.locked && s.studentId ? s.studentId : assign[s.id];
      if (occupant) clusters[gid].push(occupant);
    });
    const grouped = Object.values(clusters).map(ids => ids.map(studentById).filter(Boolean));
    return checkGroupConflicts(grouped, applicableRules, students);
  };

  const MAX = smartShuffle ? 40 : 120;
  let bestAssign = null;
  let bestScore = Infinity;
  let bestConflictCount = Infinity;

  for (let i = 0; i < MAX; i++) {
    const assign = tryAssign(fisherYates(pool));
    const conflicts = conflictsFor(assign);
    if (conflicts.length === 0) {
      const score = scoreAssign(assign);
      if (!smartShuffle) { bestAssign = assign; bestConflictCount = 0; break; }
      if (score < bestScore) { bestScore = score; bestAssign = assign; bestConflictCount = 0; }
    } else if (conflicts.length < bestConflictCount) {
      bestConflictCount = conflicts.length;
      bestAssign = assign;
    }
  }

  const nextSeats = seats.map(s => {
    if (!s.used || s.unavailable) return { ...s, studentId: null };
    if (s.locked && s.studentId) return s;
    return { ...s, studentId: bestAssign?.[s.id] || null };
  });

  let nextHistory = pairingHistory || {};
  if (bestAssign) {
    const clusters = {};
    nextSeats.forEach(s => {
      if (!s.studentId) return;
      const gid = seatGroupId[s.id] || s.id;
      if (!clusters[gid]) clusters[gid] = [];
      clusters[gid].push(s.studentId);
    });
    nextHistory = { ...nextHistory };
    Object.values(clusters).forEach(sids => {
      for (let i = 0; i < sids.length; i++) {
        for (let j = i + 1; j < sids.length; j++) {
          const key = [sids[i], sids[j]].sort().join('-');
          nextHistory[key] = (nextHistory[key] || 0) + 1;
        }
      }
    });
  }

  return {
    nextSeats,
    conflicts: bestAssign ? conflictsFor(bestAssign) : [],
    nextHistory,
    placed: !!bestAssign,
  };
}
