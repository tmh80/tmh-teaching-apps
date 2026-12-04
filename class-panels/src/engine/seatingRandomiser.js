/* Pure seating randomiser, spatial Keep-Apart distance maximiser, smart tags, and cluster best-fit reseating */

import { ruleStudentIds } from '../ui/Primitives.jsx';
import { fisherYates, checkGroupConflicts } from './groupGenerator.js';
import { getSeatPhysicalPos } from './trapezoidGeometry.js';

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

/* Extract all unique unordered Keep-Apart student pairs from classroom rules */
export function extractApartPairs(rules) {
  const seen = new Set();
  const pairs = [];
  (rules || []).forEach(r => {
    if (r.type !== 'apart') return;
    const ids = ruleStudentIds(r);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const key = [ids[i], ids[j]].sort().join('::');
        if (!seen.has(key)) {
          seen.add(key);
          pairs.push([ids[i], ids[j]]);
        }
      }
    }
  });
  return pairs;
}

/* Returns true when some students are already seated AND unplaced students + empty usable seats remain.
   In that state, clicking Randomise fills the remaining empty seats without disturbing already-seated students! */
export function shouldFillRemainingSeats(students, seats) {
  const usable = (seats || []).filter(s => s.used && !s.unavailable);
  const validStudentIds = new Set((students || []).map(s => s.id));
  const seatedIds = new Set(usable.map(s => s.studentId).filter(id => id && validStudentIds.has(id)));
  const hasSeated = seatedIds.size > 0;
  const hasUnplaced = (students || []).some(st => !seatedIds.has(st.id));
  const hasEmptySeat = usable.some(s => !s.studentId || !validStudentIds.has(s.studentId));
  return hasSeated && hasUnplaced && hasEmptySeat;
}

export function randomizeSeating({
  students,
  seats,
  tables = [],
  trapezoids = [],
  rules,
  smartShuffle,
  hardTagRules,
  pairingHistory,
  fillRemaining = true,
}) {
  const studentMap = new Map((students || []).map(s => [s.id, s]));
  const studentById = id => studentMap.get(id);
  const usedSeats = seats.filter(s => s.used && !s.unavailable);
  const isFillRemaining = fillRemaining && shouldFillRemainingSeats(students, seats);

  // In fill-remaining mode, every currently seated student stays right where they are (without permanently locking them).
  // Otherwise (empty room, all students already seated, or no empty seats left), only explicitly locked seats stay fixed.
  const fixedSeats = isFillRemaining
    ? usedSeats.filter(s => s.studentId && studentMap.has(s.studentId))
    : usedSeats.filter(s => s.locked && s.studentId && studentMap.has(s.studentId));
  const fixedSeatIds = new Set(fixedSeats.map(s => s.id));
  const fixedStudentIds = new Set(fixedSeats.map(s => s.studentId));
  const freeSeats = usedSeats.filter(s => !fixedSeatIds.has(s.id));
  const pool = students.filter(s => !fixedStudentIds.has(s.id));
  const taggedSeats = freeSeats.filter(s => (s.tags || []).length > 0);
  const untaggedSeats = freeSeats.filter(s => !(s.tags || []).length);

  const applicableRules = (rules || []).filter(r => {
    if (r.type !== 'together') return true;
    const ids = ruleStudentIds(r);
    return ids.every(id => pool.some(s => s.id === id) || fixedStudentIds.has(id));
  });

  // Physical chair coordinates in room space so Keep-Apart pushes students to opposite ends of the room
  const tableMap = new Map((tables || []).map(t => [t.id, t]));
  const trapMap = new Map((trapezoids || []).map(t => [t.id, t]));
  const seatPos = new Map();
  usedSeats.forEach(s => {
    seatPos.set(s.id, getSeatPhysicalPos(s, trapMap, tableMap));
  });

  const apartPairs = extractApartPairs(applicableRules);
  const apartStudentIds = new Set();
  apartPairs.forEach(([a, b]) => { apartStudentIds.add(a); apartStudentIds.add(b); });
  const hasApart = apartPairs.length > 0;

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
      if (!sid) return;
      const gid = seatGroupId[seatId] || seatId;
      if (!clusters[gid]) clusters[gid] = [];
      clusters[gid].push(sid);
    });
    fixedSeats.forEach(s => {
      const gid = seatGroupId[s.id] || s.id;
      if (!clusters[gid]) clusters[gid] = [];
      clusters[gid].push(s.studentId);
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

  /* Measure physical chair-to-chair separation for all Keep-Apart pairs:
     minDist guarantees NO apart pair ends up on nearby tables/adjacent chairs,
     and avgDist pushes every apart pair as far across the room as possible. */
  const apartMetrics = assign => {
    if (!hasApart) return { seatedApart: 0, minDist: Infinity, avgDist: Infinity };
    const studentSeatPos = new Map();
    fixedSeats.forEach(s => {
      const pos = seatPos.get(s.id);
      if (pos) studentSeatPos.set(s.studentId, pos);
    });
    Object.entries(assign).forEach(([seatId, sid]) => {
      if (!sid) return;
      const pos = seatPos.get(seatId);
      if (pos) studentSeatPos.set(sid, pos);
    });

    let minDist = Infinity;
    let sumDist = 0;
    let count = 0;
    let seatedApart = 0;
    for (const sid of apartStudentIds) {
      if (studentSeatPos.has(sid)) seatedApart++;
    }
    for (const [u, v] of apartPairs) {
      const pu = studentSeatPos.get(u);
      const pv = studentSeatPos.get(v);
      if (!pu || !pv) continue;
      const d = Math.hypot(pu.x - pv.x, pu.y - pv.y);
      if (d < minDist) minDist = d;
      sumDist += d;
      count++;
    }
    if (count === 0) return { seatedApart, minDist: 0, avgDist: 0 };
    return { seatedApart, minDist, avgDist: sumDist / count };
  };

  const conflictsFor = assign => {
    const clusters = {};
    seats.forEach(s => {
      const gid = seatGroupId[s.id] || s.id;
      if (!clusters[gid]) clusters[gid] = [];
      const occupant = fixedSeatIds.has(s.id) ? s.studentId : assign[s.id];
      if (occupant) clusters[gid].push(occupant);
    });
    const grouped = Object.values(clusters).map(ids => ids.map(studentById).filter(Boolean));
    return checkGroupConflicts(grouped, applicableRules, students);
  };

  const isBetterThan = (cand, best) => {
    if (!best) return true;
    if (cand.conflictCount !== best.conflictCount) return cand.conflictCount < best.conflictCount;
    if (hasApart) {
      if (cand.apart.seatedApart !== best.apart.seatedApart) {
        return cand.apart.seatedApart > best.apart.seatedApart;
      }
      if (Math.abs(cand.apart.minDist - best.apart.minDist) > 1) {
        return cand.apart.minDist > best.apart.minDist;
      }
      if (Math.abs(cand.apart.avgDist - best.apart.avgDist) > 1) {
        return cand.apart.avgDist > best.apart.avgDist;
      }
    }
    return cand.smart < best.smart;
  };

  // Phase 1: Multi-restart valid sampling
  const MAX = hasApart ? (smartShuffle ? 80 : 120) : (smartShuffle ? 40 : 120);
  let bestState = null;

  for (let i = 0; i < MAX; i++) {
    const assign = tryAssign(fisherYates(pool));
    const conflictCount = conflictsFor(assign).length;
    const apart = hasApart ? apartMetrics(assign) : { seatedApart: 0, minDist: Infinity, avgDist: Infinity };
    const smart = conflictCount === 0 && smartShuffle ? scoreAssign(assign) : Infinity;
    const cand = { assign, conflictCount, apart, smart };
    if (isBetterThan(cand, bestState)) {
      bestState = cand;
      if (conflictCount === 0 && !smartShuffle && !hasApart) break;
    }
  }

  // Phase 2: Targeted local-swap hill climbing for Keep-Apart students so they always reach
  // opposite ends / farthest outer seats in the classroom (while preserving all fixed seats, tags, locks, and together rules!)
  if (hasApart && bestState) {
    const cur = { ...bestState.assign };
    let curConflict = bestState.conflictCount;
    let curApart = bestState.apart;
    let curSmart = bestState.smart;

    const movableApartStudents = [...apartStudentIds].filter(id => !fixedStudentIds.has(id));
    const seatCanTake = (sid, seat, prevOccupant) => {
      if (!sid) return true;
      if (!seat.tags || !seat.tags.length) return true;
      const st = studentById(sid);
      if (studentMatchesSeat(st, seat)) return true;
      if (hardTagRules) return false;
      // Soft tag mode: never downgrade a matched tagged seat into an unmatched student
      return !prevOccupant || !studentMatchesSeat(studentById(prevOccupant), seat);
    };

    for (let pass = 0; pass < 24; pass++) {
      let improved = false;
      const order = fisherYates(movableApartStudents);

      for (const sA of order) {
        const seatA = freeSeats.find(s => cur[s.id] === sA);
        if (!seatA) continue;

        let bestSwapSeat = null;
        let bestSwapState = { conflictCount: curConflict, apart: curApart, smart: curSmart };

        for (const seatB of freeSeats) {
          if (seatB.id === seatA.id) continue;
          const sB = cur[seatB.id] || null;
          if (!seatCanTake(sA, seatB, sB)) continue;
          if (!seatCanTake(sB, seatA, sA)) continue;

          // Try swap
          cur[seatA.id] = sB;
          cur[seatB.id] = sA;

          const cCount = conflictsFor(cur).length;
          if (cCount <= bestSwapState.conflictCount) {
            const cApart = apartMetrics(cur);
            const cSmart = cCount === 0 && smartShuffle ? scoreAssign(cur) : Infinity;
            const cand = { conflictCount: cCount, apart: cApart, smart: cSmart };
            if (isBetterThan(cand, bestSwapState)) {
              bestSwapState = cand;
              bestSwapSeat = seatB;
            }
          }

          // Revert trial swap
          cur[seatA.id] = sA;
          cur[seatB.id] = sB;
        }

        if (bestSwapSeat) {
          const sB = cur[bestSwapSeat.id] || null;
          cur[seatA.id] = sB;
          cur[bestSwapSeat.id] = sA;
          curConflict = bestSwapState.conflictCount;
          curApart = bestSwapState.apart;
          curSmart = bestSwapState.smart;
          improved = true;
        }
      }

      if (!improved) break;
    }

    bestState = { assign: cur, conflictCount: curConflict, apart: curApart, smart: curSmart };
  }

  const bestAssign = bestState?.assign || null;

  const nextSeats = seats.map(s => {
    if (!s.used || s.unavailable) return { ...s, studentId: null };
    if (fixedSeatIds.has(s.id)) return s;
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
    filledRemaining: isFillRemaining,
  };
}
