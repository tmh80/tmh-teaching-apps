#!/usr/bin/env node
/* ==========================================================================
   Science Chef Academy — Build Task Feasibility, Science Model & Language Audit
   Usage: node science-chef/tests/check_build_tasks.js
   Checks:
     1. Every Build Task (1–4) passes ALL 4 live checks for a valid build.
     2. Wrong/incomplete builds leave the exact expected live checks GREY.
     3. Every Build Task question has MYP Year 1 `obj` tags, `model`, and no
        choice-length specificity pattern.
     4. Open Investigation calibrated science functions match Research Question
        model answers & expected patterns (sugar decay, pancake rise, yeast peak).
     5. Grade 6 Language Charter audit (zero banned adult jargon & UK/US traps).
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const ws = require('../src/22-workshop-builders.js');

let failures = 0;
function check(cond, msg) {
  if (!cond) {
    console.error('  ✗ FAIL:', msg);
    failures++;
  } else {
    console.log('  ✓', msg);
  }
}

console.log('1. Checking Build Task 1 (Build a Melting Ice Cube) feasibility...');
{
  const valid = ws.evaluateBuildTask('bt1_melting_ice', {
    bt1Cold: { water: 16, temp: -12, pull: 85 },
    bt1Warm: { water: 16, temp: 25, pull: 50 }
  });
  check(valid.length === 4 && valid.every(c => c.pass), 'BT1 valid build passes all 4 live checks');

  const wrongCount = ws.evaluateBuildTask('bt1_melting_ice', {
    bt1Cold: { water: 16, temp: -12, pull: 85 },
    bt1Warm: { water: 12, temp: 25, pull: 50 }
  });
  check(wrongCount.find(c => c.id === 'same_count').pass === false, 'BT1 changing particle count keeps same_count check GREY');

  const wrongGas = ws.evaluateBuildTask('bt1_melting_ice', {
    bt1Cold: { water: 16, temp: -12, pull: 85 },
    bt1Warm: { water: 16, temp: 110, pull: 10 }
  });
  check(wrongGas.find(c => c.id === 'warm').pass === false && wrongGas.find(c => c.id === 'liquid_close').pass === false,
    'BT1 overheating to steam keeps warm & liquid_close checks GREY');
}

console.log('2. Checking Build Task 2 (Prove Empty Space & Dissolving) feasibility...');
{
  const valid = ws.evaluateBuildTask('bt2_empty_space', {
    probedEmpty: true,
    bt2Gas: { air: 12, pull: 5, plunger: 70, probedEmpty: true },
    bt2Sugar: { water: 14, sugar: 6, stirred: true, temp: 22, plunger: 0, totalBefore: 20, totalAfter: 20 }
  });
  check(valid.length === 4 && valid.every(c => c.pass), 'BT2 valid build passes all 4 live checks');

  const noProbe = ws.evaluateBuildTask('bt2_empty_space', {
    probedEmpty: false,
    bt2Gas: { air: 12, pull: 5, plunger: 70, probedEmpty: false },
    bt2Sugar: { water: 14, sugar: 6, stirred: true, temp: 22, plunger: 0, totalBefore: 20, totalAfter: 20 }
  });
  check(noProbe.find(c => c.id === 'empty_probe').pass === false, 'BT2 skipping Empty-Space Probe leaves empty_probe GREY');

  const unstirred = ws.evaluateBuildTask('bt2_empty_space', {
    probedEmpty: true,
    bt2Gas: { air: 12, pull: 5, plunger: 70, probedEmpty: true },
    bt2Sugar: { water: 14, sugar: 6, stirred: false, temp: 22, plunger: 0, totalBefore: 20, totalAfter: 20 }
  });
  check(unstirred.find(c => c.id === 'sugar_mix').pass === false, 'BT2 unstirred sugar leaves sugar_mix GREY');
}

console.log('3. Checking Build Task 3 (Baking Soda vs. Baking Powder Showdown) feasibility...');
{
  const r1 = ws.resolveKitchenReaction('baking_soda', 'water', 'mix', 22);
  const r2 = ws.resolveKitchenReaction('baking_soda', 'lemon', 'mix', 22);
  const r3 = ws.resolveKitchenReaction('baking_powder', 'water', 'mix', 22);
  check(!r1.fizz && r1.changeType === 'Physical change', 'Reaction model: Baking Soda + Water = NO fizz (Physical)');
  check(r2.fizz && r2.changeType === 'Chemical change', 'Reaction model: Baking Soda + Lemon = BIG fizz (Chemical)');
  check(r3.fizz && r3.changeType === 'Chemical change', 'Reaction model: Baking Powder + Water = INSTANT fizz (Chemical)');

  const valid = ws.evaluateBuildTask('bt3_fizz_showdown', {
    logs: [
      { ing1: 'baking_soda', ing2: 'water', trigger: 'mix', temp: 22, fizz: false, changeType: 'Physical change' },
      { ing1: 'baking_soda', ing2: 'lemon', trigger: 'mix', temp: 22, fizz: true, changeType: 'Chemical change' },
      { ing1: 'baking_powder', ing2: 'water', trigger: 'mix', temp: 22, fizz: true, changeType: 'Chemical change' }
    ]
  });
  check(valid.length === 4 && valid.every(c => c.pass), 'BT3 valid cold-bowl showdown passes all 4 live checks');

  const stoveOn = ws.evaluateBuildTask('bt3_fizz_showdown', {
    logs: [
      { ing1: 'baking_soda', ing2: 'water', trigger: 'heat', temp: 80, fizz: false, changeType: 'Physical change' },
      { ing1: 'baking_soda', ing2: 'lemon', trigger: 'mix', temp: 22, fizz: true, changeType: 'Chemical change' },
      { ing1: 'baking_powder', ing2: 'water', trigger: 'mix', temp: 22, fizz: true, changeType: 'Chemical change' }
    ]
  });
  check(stoveOn.find(c => c.id === 'stove_off').pass === false && stoveOn.find(c => c.id === 'bs_water').pass === false,
    'BT3 turning stove ON leaves stove_off & bs_water checks GREY');
}

console.log('4. Checking Build Task 4 (Heat Trap Detective) feasibility...');
{
  const butterHot = ws.resolveKitchenReaction('butter', '', 'heat', 60);
  const eggHot = ws.resolveKitchenReaction('egg', '', 'heat', 80);
  check(butterHot.changeType === 'Physical change' && butterHot.reversible === true, 'Reaction model: Heated Butter = Physical & reversible');
  check(eggHot.changeType === 'Chemical change' && eggHot.reversible === false, 'Reaction model: Heated Egg = Chemical & irreversible');

  const valid = ws.evaluateBuildTask('bt4_heat_trap', {
    logs: [
      { ing1: 'butter', ing2: '', trigger: 'heat', temp: 60, changeType: 'Physical change', cooled: true },
      { ing1: 'egg', ing2: '', trigger: 'heat', temp: 80, changeType: 'Chemical change', cooled: true }
    ]
  });
  check(valid.length === 4 && valid.every(c => c.pass), 'BT4 valid heated + cooled tests pass all 4 live checks');

  const notCooled = ws.evaluateBuildTask('bt4_heat_trap', {
    logs: [
      { ing1: 'butter', ing2: '', trigger: 'heat', temp: 60, changeType: 'Physical change', cooled: false },
      { ing1: 'egg', ing2: '', trigger: 'heat', temp: 80, changeType: 'Chemical change', cooled: false }
    ]
  });
  check(notCooled.find(c => c.id === 'h_phys_cool').pass === false && notCooled.find(c => c.id === 'h_chem_cool').pass === false,
    'BT4 skipping Cool Back Down leaves both cool-down checks GREY');
}

console.log('5. Checking Build Task questions (MYP strands, model answers, no specificity pattern)...');
for (const t of ws.BUILD_TASKS) {
  check(Array.isArray(t.obj) && t.obj.length > 0, `${t.id} has MYP Year 1 strands (${t.obj.join(', ')})`);
  check(Array.isArray(t.rubric) && t.rubric.length >= 3, `${t.id} has marking rubric (${t.rubric.length} rows)`);
  check(!!t.modelBuild && Array.isArray(t.exampleResults) && t.exampleResults.length >= 2, `${t.id} has modelBuild + exampleResults`);
  for (const q of t.questions) {
    check(Array.isArray(q.obj) && q.obj.length > 0, `${t.id}/${q.id} has obj tags`);
    check(!!q.model, `${t.id}/${q.id} has model answer`);
    if (q.type === 'explain') {
      check(Array.isArray(q.words) && q.words.length >= 4 && Array.isArray(q.checklist) && q.checklist.length >= 2,
        `${t.id}/${q.id} explain has words-to-use + checklist`);
    }
    if (q.type === 'mcq' && Array.isArray(q.options)) {
      const lens = q.options.map(o => o.length);
      const ansLen = lens[q.answer];
      const maxDistractor = Math.max(...lens.filter((_, i) => i !== q.answer));
      check(ansLen <= maxDistractor * 1.35, `${t.id}/${q.id} MCQ has no specificity length pattern (ans=${ansLen}, maxDist=${maxDistractor})`);
    }
  }
}

console.log('6. Checking Open Investigation calibrated science models...');
{
  const s10 = ws.sugarDissolveSeconds(10, 1);
  const s25 = ws.sugarDissolveSeconds(25, 1);
  const s70 = ws.sugarDissolveSeconds(70, 1);
  check(s10 > s25 && s25 > s70 && s10 > 60 && s70 < 18, `Sugar dissolve decays with heat (10°C=${s10}s, 25°C=${s25}s, 70°C=${s70}s)`);

  const pPlain = ws.pancakeRiseCm('plain', 'water', 1);
  const pSodaW = ws.pancakeRiseCm('soda', 'water', 1);
  const pSodaS = ws.pancakeRiseCm('soda', 'sour', 1);
  const pPowW = ws.pancakeRiseCm('powder', 'water', 1);
  check(pSodaW < 2.0 && pSodaS > 4.0 && pPowW > 4.0 && pPlain < pPowW,
    `Pancake rise matches Class 6 (plain=${pPlain}, soda+water=${pSodaW}, soda+sour=${pSodaS}, powder+water=${pPowW} cm)`);

  const y5 = ws.yeastRiseCm(5, 1);
  const y35 = ws.yeastRiseCm(35, 1);
  const y75 = ws.yeastRiseCm(75, 1);
  check(y5 < 1.0 && y35 > 5.0 && y75 < 0.6, `Yeast curve peaks warm & stops hot (5°C=${y5}, 35°C=${y35}, 75°C=${y75} cm)`);
}

console.log('7. Running Grade 6 Language Charter & UK/US trap scan across science-chef/src/*.js...');
{
  const srcDir = path.resolve(__dirname, '../src');
  const banned = [
    /\bthermal energy\b/i, /\bkinetic energy\b/i, /\bintermolecular\b/i,
    /\bplateau\b/i, /\boxidation\b/i, /\bcombustion\b/i, /\bpH\b/,
    /\bacid-base\b/i, /\bneutralisation\b/i, /\bapparatus\b/i,
    /\bsynthesise\b/i, /\btorch\b/i, /\bhob\b/i, /\bbiscuit\b/i
  ];
  const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.js')).sort();
  let hits = [];
  for (const f of files) {
    const txt = fs.readFileSync(path.join(srcDir, f), 'utf8');
    // Ignore comments
    const noComments = txt.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const rx of banned) {
      const m = noComments.match(rx);
      if (m) hits.push(`${f}: "${m[0]}"`);
    }
  }
  check(hits.length === 0, `Zero banned jargon or UK/US traps across ${files.length} JS files${hits.length ? ' — FOUND: ' + hits.join(', ') : ''}`);
}

if (failures > 0) {
  console.error(`\nFAILED with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nALL BUILD-TASK FEASIBILITY & SCIENCE MODEL CHECKS PASSED!');
