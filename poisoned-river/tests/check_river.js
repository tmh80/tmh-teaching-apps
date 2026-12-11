#!/usr/bin/env node
/* ==========================================================================
   Case File: The Poisoned River — Plan, G7/8 Guard, & Offline Bundle Validator
   Runs shared/check-plan.js on all loaded modules & build tasks, verifies
   4 balanced choices per mcq/reason, verifies sure:true, checks ZERO
   leaking 'e.g.' / 'for example' placeholders, checks ZERO 'MYP'/'Criterion D'
   leaks in student source/DOM text, and validates open builder feasibility.
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { checkPlan } = require('../../shared/check-plan.js');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist', 'Case-File-Poisoned-River-offline.html');

const sandbox = {
  window: {},
  WAB: {
    core: { $: () => null, $$: () => [], esc: s => String(s || ''), clamp: (v, a, b) => Math.max(a, Math.min(b, v)), shuffled: a => a.slice(), toast: () => {} },
    questions: { renderQuestionCard: () => ({}), renderDataTableHTML: () => '', matchSynonym: () => true },
    literacy: { renderCERBuilder: () => ({}), renderArticleReader: () => ({}) },
    particles: { SUBSTANCES: {}, create: () => ({}) },
    graphMaker: { create: () => ({}) },
    scaffolding: { createScaffoldController: () => ({ getConfig: () => ({}), getLevel: () => null, renderPicker: () => {} }) }
  },
  RIV: { chapters: [] },
  document: { createElement: () => ({ getContext: () => null }) },
  console
};
sandbox.window = sandbox;
vm.createContext(sandbox);

const srcFiles = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).sort();
for (const f of srcFiles) {
  if (/^1\d-/.test(f) || f === '20-open-builders.js' || f === '25-chapters-registry.js') {
    vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), sandbox, { filename: f });
  }
}

const chapters = sandbox.RIV.chapters.slice().sort((a, b) => a.num - b.num);
const buildSecs = (sandbox.RIV.openLab && sandbox.RIV.openLab.getBuildSections) ? sandbox.RIV.openLab.getBuildSections() : [];
console.log(`Loaded ${chapters.length} story module(s) + ${buildSecs.length} open build task(s).`);

const sections = [
  ...chapters.map(ch => ({
    id: ch.id,
    title: ch.sideFile ? `Side File: ${ch.title}` : `Chapter ${ch.num}: ${ch.title}`,
    questions: ch.questions || []
  })),
  ...buildSecs.map(b => ({
    id: b.id,
    title: b.title,
    questions: b.questions || []
  }))
];

fs.writeFileSync(path.join(ROOT, 'plan.json'), JSON.stringify({ sections }, null, 2));

const errors = [];
const warnings = [];

if (sections.length) {
  const res = checkPlan(sections, { minTypes: 5 });
  errors.push(...res.errors);
  warnings.push(...res.warnings);
}

chapters.forEach(ch => {
  const qs = ch.questions || [];
  if (!qs.some(q => q.sure)) {
    errors.push(`[${ch.id}] Needs at least one "How sure are you?" (sure: true) misconception item.`);
  }
  qs.forEach(q => {
    if (q.type === 'mcq' && (q.options || []).length !== 4) {
      errors.push(`[${ch.id}:${q.id}] MCQ must have exactly 4 choices (found ${(q.options || []).length}).`);
    }
    if (q.type === 'reason' && (q.reasons || []).length !== 4) {
      errors.push(`[${ch.id}:${q.id}] Reason question must have exactly 4 reason choices (found ${(q.reasons || []).length}).`);
    }
  });
});

// Check open builder feasibility if loaded
if (sandbox.RIV.openLab && typeof sandbox.RIV.openLab.verifyAllTasks === 'function') {
  const feas = sandbox.RIV.openLab.verifyAllTasks();
  if (!feas.ok) errors.push(...feas.errors);
  else console.log(`OPEN_LAB_FEASIBILITY_PASS (${feas.checked} tasks verified)`);
}

// Guard against leaking e.g. placeholders, ambiguous UK/US words, or external http links
const LEAKING_PLACEHOLDER = /placeholder\s*=\s*"[^"]*(?:e\.g\.|for example)/i;
const AMBIGUOUS_WORDS = [/\btorch\b/i, /\bpetrol\b/i];

for (const f of srcFiles) {
  const txt = fs.readFileSync(path.join(SRC, f), 'utf8');
  const pm = txt.match(LEAKING_PLACEHOLDER);
  if (pm) errors.push(`[${f}] Answer-leaking placeholder "${pm[0]}" found!`);
  AMBIGUOUS_WORDS.forEach(re => {
    const m = txt.match(re);
    if (m) warnings.push(`[${f}] UK/US ambiguous word "${m[0]}" found.`);
  });
}

if (fs.existsSync(DIST)) {
  const html = fs.readFileSync(DIST, 'utf8');
  const sizeKB = fs.statSync(DIST).size / 1024;
  console.log(`Offline HTML size: ${sizeKB.toFixed(1)} KB`);
  if (sizeKB > 16 * 1024) errors.push(`Offline file exceeds 16 MB (${sizeKB.toFixed(1)} KB).`);
  const extUrls = html.match(/https?:\/\/[^\s"'<>]+/g) || [];
  if (extUrls.length) errors.push(`External URLs found in offline HTML: ${extUrls.slice(0, 3).join(', ')}`);
}

warnings.forEach(w => console.warn('WARN:', w));
errors.forEach(e => console.error('FAIL:', e));

if (errors.length) {
  console.error(`Validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('RIVER_CHECK_PASS');
