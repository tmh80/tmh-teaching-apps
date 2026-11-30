#!/usr/bin/env node
/* ==========================================================================
   WAB Science Shared Shell — Question Plan & Two-Way Skill Rule Checker
   Usage: node shared/check-plan.js path/to/plan.json
   Checks:
     1. MYP strand tags (obj) on every question
     2. Model answer / feedback present
     3. Question type diversity (min 5 types, max 2 mcq, no consecutive repeats)
     4. Hard Two-Way Skill Rule (forward <-> reverse directions paired)
     5. No specificity giveaway in choice options (right answer not >1.6x avg length)
   ========================================================================== */
'use strict';
const fs = require('fs');

const TWO_WAY_PAIRS = [
  ['data-to-text', 'text-to-data', 'Pair graph/data description with words -> graph'],
  ['claim-to-evidence', 'evidence-to-claim', 'Pair building a claim with selecting valid evidence for a claim'],
  ['question-to-method', 'method-to-variables', 'Pair planning a method with deducing variables from a method/table'],
  ['article-to-factors', 'claim-to-factors', 'Pair tagging article impacts with matching evidence to a decision'],
  ['scenario-to-model', 'model-to-scenario', 'Pair modelling a scenario with matching a story to a diagram/model']
];

function checkPlan(sections, opts = {}) {
  const errors = [];
  const warnings = [];
  const minTypes = opts.minTypes || 5;

  sections.forEach(sec => {
    const qs = sec.questions || [];
    const types = new Set(qs.map(q => q.type));
    const dirs = new Set(qs.map(q => q.dir).filter(Boolean));
    const mcqCount = qs.filter(q => q.type === 'mcq').length;

    if (qs.length >= minTypes && types.size < minTypes) {
      errors.push(`[${sec.id}] Only ${types.size} question types (need at least ${minTypes}).`);
    }
    if (mcqCount > 2) errors.push(`[${sec.id}] ${mcqCount} mcq items (max 2).`);

    for (let i = 1; i < qs.length; i++) {
      if (qs[i].type === qs[i - 1].type) {
        errors.push(`[${sec.id}] Two "${qs[i].type}" questions in a row (${qs[i - 1].id}, ${qs[i].id}).`);
      }
    }

    qs.forEach(q => {
      if (!Array.isArray(q.obj) || !q.obj.length) errors.push(`[${sec.id}/${q.id}] Missing MYP obj tag.`);
      if (!q.model && !q.feedback) errors.push(`[${sec.id}/${q.id}] Missing model answer/feedback.`);
      if (!q.dir) warnings.push(`[${sec.id}/${q.id}] Missing dir tag.`);
      if (!q.dataTable && typeof q.prompt === 'string') {
        const pairs = q.prompt.match(/\b\d+(?:\.\d+)?\s*(?:m|cm|km|s|kg|g|J|N|V|A|°C|W|kWh)\b/g) || [];
        if (pairs.length >= 6) {
          warnings.push(`[${sec.id}/${q.id}] Prompt has ${pairs.length} inline measurements without a dataTable. Whenever >2 comparative data points are provided, always use a table.`);
        }
      }
      if (q.type === 'mcq' && Array.isArray(q.options) && typeof q.answer === 'number') {
        const rightLen = String(q.options[q.answer] || '').length;
        const others = q.options.filter((_, idx) => idx !== q.answer).map(o => String(o).length);
        const avgOther = others.reduce((a, b) => a + b, 0) / (others.length || 1);
        if (avgOther > 0 && rightLen > avgOther * 1.65) {
          warnings.push(`[${sec.id}/${q.id}] Specificity warning: right option (${rightLen} chars) is much longer than distractors (avg ${Math.round(avgOther)}).`);
        }
      }
    });

    TWO_WAY_PAIRS.forEach(([a, b, tip]) => {
      if ((dirs.has(a) && !dirs.has(b)) || (dirs.has(b) && !dirs.has(a))) {
        errors.push(`[${sec.id}] Two-Way Skill Rule failed: has "${dirs.has(a) ? a : b}" without "${dirs.has(a) ? b : a}" (${tip}).`);
      }
    });
  });

  return { ok: errors.length === 0, errors, warnings };
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node shared/check-plan.js <plan.json>');
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const res = checkPlan(Array.isArray(data) ? data : data.sections || []);
  res.warnings.forEach(w => console.warn('WARN:', w));
  res.errors.forEach(e => console.error('FAIL:', e));
  if (res.ok) {
    console.log('PASS: Question plan satisfies MYP strands, diversity, and Two-Way Skill Rule.');
  } else {
    process.exit(1);
  }
}

module.exports = { checkPlan, TWO_WAY_PAIRS };
