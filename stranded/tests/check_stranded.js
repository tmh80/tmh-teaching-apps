#!/usr/bin/env node
/* ==========================================================================
   Stranded — Automated Plan, Offline, & Grade 6 Language Validator
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { checkPlan } = require('../../shared/check-plan.js');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist', 'Stranded-offline.html');

// 1. Load chapter modules into sandbox to extract question plans
const sandbox = {
  window: {},
  WAB: {
    core: { $: () => null, $$: () => [], esc: s => String(s || ''), clamp: (v, a, b) => Math.max(a, Math.min(b, v)), shuffled: a => a.slice(), toast: () => {} },
    questions: { renderQuestionCard: () => ({}), renderDataTableHTML: () => '' },
    literacy: { renderCERBuilder: () => ({}) },
    particles: { SUBSTANCES: {}, create: () => ({}) },
    graphMaker: { create: () => ({}) }
  },
  STR: { chapters: [] },
  document: { createElement: () => ({ getContext: () => null }) },
  console
};
sandbox.window = sandbox;
vm.createContext(sandbox);

const srcFiles = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).sort();
for (const f of srcFiles) {
  if (/^1\d-ch\d/.test(f) || f === '01-glossary.js' || f === '25-chapters-registry.js') {
    vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), sandbox, { filename: f });
  }
}

const chapters = sandbox.STR.chapters.slice().sort((a, b) => a.num - b.num);
console.log(`Loaded ${chapters.length} chapter(s) for plan verification.`);

const sections = chapters.map(ch => ({
  id: ch.id,
  title: `Chapter ${ch.num}: ${ch.title}`,
  questions: ch.questions || []
}));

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
  if ((ch.misconceptions || []).length < 1) {
    warnings.push(`[${ch.id}] Missing misconceptions list.`);
  }
});

// 2. Grade 6 rule: ZERO 1-8 or /8 anywhere in Stranded source, plus check UK/US ambiguous words & leaking placeholders
const FORBIDDEN_G6 = [/\/8\b/, /\b1[–-]8\b/, /\b[1357][–-][2468]\b/];
const AMBIGUOUS_WORDS = [/\btorch\b/i, /\bpetrol\b/i];
const LEAKING_PLACEHOLDER = /placeholder\s*=\s*"[^"]*(?:e\.g\.|for example)/i;

for (const f of srcFiles) {
  const txt = fs.readFileSync(path.join(SRC, f), 'utf8');
  FORBIDDEN_G6.forEach(re => {
    const m = txt.match(re);
    if (m) errors.push(`[${f}] Forbidden numeric scale "${m[0]}" found — Grade 6 must use Beginning/Developing/Proficient/Mastering only!`);
  });
  const pm = txt.match(LEAKING_PLACEHOLDER);
  if (pm) errors.push(`[${f}] Answer-leaking placeholder "${pm[0]}" found — use neutral prompts without "e.g." or "for example"!`);
  AMBIGUOUS_WORDS.forEach(re => {
    const m = txt.match(re);
    if (m) warnings.push(`[${f}] UK/US ambiguous word "${m[0]}" found.`);
  });
}

// 3. Offline bundle size & external URL check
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
console.log('STRANDED_CHECK_PASS');
