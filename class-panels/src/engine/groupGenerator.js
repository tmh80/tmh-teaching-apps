/* Pure group generation, redeal, fill-remaining, and rule-conflict checking */

import { ruleStudentIds } from '../ui/Primitives.jsx';

export function fisherYates(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function calcSizes(n, numGroups) {
  const base = Math.floor(n / numGroups);
  const extra = n % numGroups;
  return Array.from({ length: numGroups }, (_, i) => (i < extra ? base + 1 : base)).filter(s => s > 0);
}

export function scoreGrouping(groups, pairingHistory) {
  let score = 0;
  const ph = pairingHistory || {};
  groups.forEach(g => {
    for (let i = 0; i < g.length; i++) {
      for (let j = i + 1; j < g.length; j++) {
        const key = [g[i].id, g[j].id].sort().join('-');
        score += ph[key] || 0;
      }
    }
  });
  return score;
}

export function checkGroupConflicts(groups, rules, students, names) {
  const out = [];
  const apartRules = (rules || []).filter(r => r.type === 'apart');
  const togetherRules = (rules || []).filter(r => r.type === 'together');

  groups.forEach((g, gi) => {
    const ids = new Set(g.map(s => s.id));
    apartRules.forEach(r => {
      const ruleIds = ruleStudentIds(r);
      const clashing = ruleIds.filter(id => ids.has(id)).map(id => students.find(s => s.id === id)).filter(Boolean);
      if (clashing.length >= 2) {
        out.push(`Keep apart: ${clashing.map(s => s.name).join(', ')} are in ${(names && names[gi]) || `Group ${gi + 1}`}`);
      }
    });
  });

  togetherRules.forEach(r => {
    const ruleIds = ruleStudentIds(r);
    const named = ruleIds.map(id => students.find(s => s.id === id)).filter(Boolean);
    if (named.length < 2) return;
    const found = groups.some(g => {
      const ids = new Set(g.map(s => s.id));
      return ruleIds.every(id => ids.has(id));
    });
    if (!found) out.push(`Keep together: ${named.map(s => s.name).join(', ')} are in different groups`);
  });

  return out;
}

export function runGroupGenerator(students, targetSize, numGroupsFixed, rules, fairness, pairingHistory) {
  const n = students.length;
  if (!n) return { groups: [], conflicts: [] };
  const numGroups = numGroupsFixed || Math.max(1, Math.ceil(n / Math.max(1, targetSize)));
  const sizes = calcSizes(n, Math.min(numGroups, n));

  const assign = pool => {
    const groups = sizes.map(() => []);
    let idx = 0;
    sizes.forEach((sz, gi) => {
      for (let k = 0; k < sz && idx < pool.length; k++, idx++) groups[gi].push(pool[idx]);
    });
    return groups;
  };

  const MAX = fairness ? 40 : 120;
  let best = null;
  let bestConflicts = null;
  let bestScore = Infinity;

  for (let attempt = 0; attempt < MAX; attempt++) {
    const groups = assign(fisherYates(students));
    const conflicts = checkGroupConflicts(groups, rules, students);
    const score = scoreGrouping(groups, pairingHistory);

    if (conflicts.length === 0) {
      if (!fairness) return { groups, conflicts: [] };
      if (best === null || bestConflicts.length > 0 || score < bestScore) {
        bestScore = score;
        best = groups;
        bestConflicts = [];
      }
    } else if (best === null || conflicts.length < bestConflicts.length) {
      best = groups;
      bestConflicts = conflicts;
      bestScore = score;
    }
  }
  return { groups: best || [], conflicts: bestConflicts || [] };
}

export function redealGroups({ students, groupCount, absentIds, rules, fairness, pairingHistory }) {
  const keepOut = new Set(absentIds || []);
  const pool = students.filter(s => !keepOut.has(s.id));
  const poolIds = new Set(pool.map(s => s.id));
  const applicable = (rules || []).filter(r => r.type !== 'together' || ruleStudentIds(r).every(id => poolIds.has(id)));
  const count = Math.max(1, Math.min(groupCount || 1, pool.length || 1));
  const res = runGroupGenerator(pool, null, count, applicable, fairness, pairingHistory || {});
  const groups = [...res.groups];
  while (groups.length < (groupCount || 0)) groups.push([]);
  return { groups, absent: students.filter(s => keepOut.has(s.id)), conflicts: res.conflicts };
}

export function fillRemainingGroups({ groups, waiting, rules, fairness, pairingHistory, students }) {
  const placedIds = new Set(groups.flat().map(s => s.id));
  const poolIds = new Set([...placedIds, ...waiting.map(s => s.id)]);
  const applicable = (rules || []).filter(r => r.type !== 'together' || ruleStudentIds(r).every(id => poolIds.has(id)));
  if (!groups.length || !waiting.length) {
    return { groups, conflicts: checkGroupConflicts(groups, applicable, students) };
  }
  const MAX = fairness ? 40 : 120;
  let best = null;
  let bestConflicts = null;
  let bestScore = Infinity;
  for (let a = 0; a < MAX; a++) {
    const gs = groups.map(g => [...g]);
    fisherYates(waiting).forEach(st => {
      const min = Math.min(...gs.map(g => g.length));
      const cands = gs.map((_, i) => i).filter(i => gs[i].length === min);
      gs[cands[Math.floor(Math.random() * cands.length)]].push(st);
    });
    const conflicts = checkGroupConflicts(gs, applicable, students);
    const score = scoreGrouping(gs, pairingHistory || {});
    if (!best || conflicts.length < bestConflicts.length || (conflicts.length === bestConflicts.length && fairness && score < bestScore)) {
      best = gs;
      bestConflicts = conflicts;
      bestScore = score;
    }
    if (conflicts.length === 0 && !fairness) break;
  }
  return { groups: best, conflicts: bestConflicts };
}

export function recordGroupPairings(groups, existingHistory) {
  const next = { ...(existingHistory || {}) };
  (groups || []).forEach(group => {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = typeof group[i] === 'string' ? group[i] : group[i].id;
        const b = typeof group[j] === 'string' ? group[j] : group[j].id;
        const key = [a, b].sort().join('-');
        next[key] = (next[key] || 0) + 1;
      }
    }
  });
  return next;
}
