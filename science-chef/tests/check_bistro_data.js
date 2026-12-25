#!/usr/bin/env node
/* ==========================================================================
   Chef Pat's Secret Bistro — Data Matrix, Science Model & Grade 6 Audit
   Usage: node science-chef/tests/check_bistro_data.js
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const DATA_PATH = path.resolve(__dirname, '../src/25-bistro-data.js');
const ASSETS_DIR = path.resolve(__dirname, '../assets');

require(DATA_PATH);
const B = globalThis.SC.bistroData;
assert(B, 'SC.bistroData missing');

/* 1. Verify counts & diet coverage */
const mains = B.FOODS.filter(f => f.role === 'main');
const sides = B.FOODS.filter(f => f.role === 'side');
assert.strictEqual(mains.length, 9, 'Expected 9 mains');
assert.strictEqual(sides.length, 7, 'Expected 7 sides');
assert(mains.some(f => f.diet === 'meat'), 'Need meat options');
assert(mains.some(f => f.diet === 'veg'), 'Need veg options');
assert(mains.some(f => f.diet === 'vegan'), 'Need vegan options');

/* 2. Check all referenced sprite assets exist on disk */
const missingSprites = [];
const referencedKeys = new Set([
  'bistro-backdrop', 'bistro-plate', 'bistro-sunburst',
  'bistro-pat-kiss', 'bistro-pat-skeptic', 'bistro-pat-laugh', 'bistro-pip-judge',
  'bistro-fx-steam', 'bistro-fx-fizz', 'bistro-fx-sparkle', 'bistro-fx-dubious'
]);
for (const f of B.FOODS) {
  for (const key of Object.values(f.sprites)) referencedKeys.add(key);
}
for (const st of B.STATIONS) {
  if (st.icon) referencedKeys.add(st.icon);
}
for (const key of referencedKeys) {
  const p = path.join(ASSETS_DIR, `${key}.webp`);
  if (!fs.existsSync(p)) missingSprites.push(key);
}

/* 3. Exhaustive sanity sweep over realistic food/station/heat/time combos */
let comboCount = 0;
for (const f of B.FOODS) {
  for (const st of B.STATIONS) {
    for (const h of B.HEATS) {
      for (const t of B.TIMES) {
        for (const prep of f.prepOptions) {
          const r = B.simulatePiece({ foodId: f.id, stationId: st.id, prepId: prep, helperId: 'none', heatId: h.id, timeId: t.id });
          assert(r.spriteKey && r.stage, `Bad stage for ${f.id}`);
          assert(r.nameParts && r.nameParts.adj, `Bad name parts for ${f.id}`);
          assert(['none', 'physical', 'chemical', 'both'].includes(r.changeType));
          comboCount++;
        }
      }
    }
  }
}

/* 4. Key chemistry invariant tests */
const butterMelt = B.simulatePiece({ foodId: 'butter', stationId: 'pan', heatId: 'low', timeId: '60' });
assert.strictEqual(butterMelt.changeType, 'physical', 'Gentle butter melt must be physical');
assert.strictEqual(butterMelt.reversible, true);

const butterBrown = B.simulatePiece({ foodId: 'butter', stationId: 'pan', heatId: 'high', timeId: '900' });
assert.strictEqual(butterBrown.changeType, 'chemical', 'High long butter must flip to chemical');
assert.strictEqual(butterBrown.reversible, false);

const sugarDissolve = B.simulatePiece({ foodId: 'sugar', stationId: 'bowl', helperId: 'water', heatId: 'off', timeId: '60' });
assert.strictEqual(sugarDissolve.outcome, 'dissolved');
assert.strictEqual(sugarDissolve.changeType, 'physical');

const sugarCaramel = B.simulatePiece({ foodId: 'sugar', stationId: 'pan', heatId: 'medium', timeId: '300' });
assert.strictEqual(sugarCaramel.outcome, 'perfect');
assert.strictEqual(sugarCaramel.changeType, 'chemical');

const appleBrown = B.simulatePiece({ foodId: 'apple', stationId: 'air', heatId: 'off', timeId: '900' });
assert.strictEqual(appleBrown.outcome, 'browned_air');
assert.strictEqual(appleBrown.changeType, 'chemical');

const appleLemon = B.simulatePiece({ foodId: 'apple', stationId: 'air', helperId: 'lemon', heatId: 'off', timeId: '900' });
assert.strictEqual(appleLemon.outcome, 'fresh_guarded');

const berryBoil = B.simulatePiece({ foodId: 'berryice', stationId: 'pot', heatId: 'high', timeId: '900' });
assert.strictEqual(berryBoil.changeType, 'physical', 'Boiling berry ice MUST be physical');
assert(berryBoil.traps.includes('boiling_not_chem'));

const coldFizz = B.simulatePiece({ foodId: 'fizzcup', stationId: 'bowl', helperId: 'soda', heatId: 'off', timeId: '60' });
assert.strictEqual(coldFizz.changeType, 'chemical');
assert.strictEqual(coldFizz.usedHeat, false);

const pancakeFluff = B.simulatePiece({ foodId: 'pancake', stationId: 'pan', helperId: 'powder', heatId: 'medium', timeId: '300' });
assert.strictEqual(pancakeFluff.outcome, 'puffed');

const yeastPizza = B.simulatePiece({ foodId: 'pizza', stationId: 'oven', helperId: 'yeast', heatId: 'medium', timeId: '300' });
assert.strictEqual(yeastPizza.outcome, 'puffed');

const yeastBoil = B.simulatePiece({ foodId: 'pizza', stationId: 'pot', helperId: 'yeast', heatId: 'high', timeId: '300' });
assert.strictEqual(yeastBoil.outcome, 'yeast_killed');

/* 5. Test progression unlocks across Classes 1–6 */
const makeStore = (badges, unlockAll = false) => ({
  get: (k, d) => k === 'bistro.unlockAll' ? unlockAll : (badges[k] !== undefined ? badges[k] : d)
});
const u0 = B.getUnlocked(makeStore({}));
assert.strictEqual(u0.bistroOpen, false, 'Locked before Class 1');
const u1 = B.getUnlocked(makeStore({ 'badges.class1_pantry': true }));
assert.strictEqual(u1.bistroOpen, true, 'Open after Class 1');
assert.strictEqual(u1.unlockedFoods.length, 6, '3 mains + 3 sides after Class 1');
const u6 = B.getUnlocked(makeStore({ 'badges.class6_test': true }));
assert.strictEqual(u6.unlockedFoods.length, 16, 'All 16 foods unlocked at Class 6');
const uOverride = B.getUnlocked(makeStore({}, true));
assert.strictEqual(uOverride.unlockedFoods.length, 16, 'Override unlocks everything');

/* 6. Test plate naming & interview evaluator */
const plate = B.simulatePlate(
  { foodId: 'egg', stationId: 'pan', heatId: 'medium', timeId: '300' },
  { foodId: 'butter', stationId: 'pan', heatId: 'low', timeId: '60' },
  'contrast'
);
assert.strictEqual(plate.aimRes.ok, true, 'Egg + melted butter satisfies 1 Physical + 1 Chemical');
const ev = B.evaluateInterview(plate, {
  r1Hit: 'yes',
  r1Note: 'The egg turned white and firm while butter melted smoothly.',
  r2MainType: 'chemical',
  r2SideType: 'physical',
  r2Clues: ['perm_colour', 'state_change'],
  r3Why: 'Heat made the butter particles move faster so they slid apart into a liquid physical change.',
  r4WhatIf: 'If I heated butter much longer on high it would turn brown and become a chemical change.'
});
assert.strictEqual(ev.score, 6, `Expected 6/6, got ${ev.score}: ${JSON.stringify(ev.feedback)}`);

/* 7. Grade 6 Language Charter banned-jargon check */
const rawSrc = fs.readFileSync(DATA_PATH, 'utf8');
// Strip comments so we only scan actual code/strings
const noComments = rawSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const banned = [
  /\bpH\b/i, /\bacid\b/i, /\bacidic\b/i, /\bbase\b/i, /\balkali/i,
  /thermal energy/i, /kinetic energy/i, /\boxidiz|\boxidis|\boxidation/i,
  /\bcombustion\b/i, /\bplateau\b/i, /\bmolecular\b/i, /\bintermolecular\b/i,
  /\bcatalyst\b/i, /\benzyme\b/i, /\bbicarbonate\b/i, /\bneutralis|\bneutraliz/i
];
const hits = banned.filter(rx => rx.test(noComments)).map(rx => rx.toString());
assert.strictEqual(hits.length, 0, `Banned Grade 6 jargon found: ${hits.join(', ')}`);

console.log(`PASS check_bistro_data.js`);
console.log(`  Foods: ${mains.length} mains + ${sides.length} sides = ${B.FOODS.length}`);
console.log(`  Combos tested: ${comboCount}`);
console.log(`  Sample plate name: "${plate.dishName}" (${ev.score}/${ev.maxScore} — ${ev.stamp})`);
if (missingSprites.length) {
  console.log(`  WARN missing sprites (${missingSprites.length}): ${missingSprites.join(', ')}`);
  process.exitCode = 2;
} else {
  console.log(`  All ${referencedKeys.size} referenced WebP sprites verified on disk!`);
}
