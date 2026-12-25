/* ==========================================================================
   WAB Science Shared Shell — Teacher Page & Toddle AI Marking Generator
   Generates:
     1. Live Toddle AI Task-Maker Prompt (no answers, no due date, MYP strands,
        supports sections + open-builder Build Tasks)
     2. Teacher-code locked Toddle AI Feedback Instructions + Written Answer Key
        (MYP Year 1 G6 bands & Year 3 G7/8 1–8, STATED bullet-point format,
        criterion totals, Build Task rubrics + model builds)
     3. Printable Blank Template, Answer Key & Marking Scheme sheets per item
   Exposes window.WAB.teacher
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  const LEVEL_CUTS = [1, 13, 26, 38, 51, 63, 76, 88];

  const MYP_STRANDS_Y1 = {
    Ai: 'outline scientific knowledge',
    Aii: 'apply scientific knowledge and understanding to solve problems set in familiar situations',
    Aiii: 'apply information to make judgments',
    Bi: 'outline a problem or research question to be tested by a scientific investigation',
    Bii: 'outline and explain a testable prediction using scientific reasoning',
    Ci: 'present collected and transformed data',
    Cii: 'interpret data and outline results using scientific reasoning',
    Ciii: 'discuss the validity of a prediction based on the outcome of the scientific investigation',
    Di: 'summarize the ways in which science is applied and used to address a specific problem or issue',
    Dii: 'describe and summarize the various implications of using science and its application in solving a specific problem or issue',
    Diii: 'apply scientific language effectively'
  };

  const MYP_STRANDS_Y3 = {
    Ai: 'describe scientific knowledge',
    Aii: 'apply scientific knowledge and understanding to solve problems set in familiar and unfamiliar situations',
    Aiii: 'analyse information to make scientifically supported judgments',
    Bi: 'describe a problem or question to be tested by a scientific investigation',
    Bii: 'outline a testable hypothesis and explain it using scientific reasoning',
    Ci: 'present collected and transformed data',
    Cii: 'interpret data and describe results using scientific reasoning',
    Ciii: 'discuss the validity of a hypothesis based on the outcome of the scientific investigation',
    Di: 'describe the ways in which science is applied and used to address a specific problem or issue',
    Dii: 'discuss and analyse the various implications of using science and its application in solving a specific problem or issue',
    Diii: 'apply scientific language effectively'
  };

  function levelTableText() {
    return LEVEL_CUTS.map((c, i) => {
      const hi = i + 1 < LEVEL_CUTS.length ? LEVEL_CUTS[i + 1] - 1 : 100;
      return `${c === hi ? c : c + '–' + hi}% = level ${i + 1}`;
    }).join(', ');
  }

  function strandLabel(s) { return s[0] + ' ' + s.slice(1); }

  function sectionTotalMarks(sec) {
    let m = 0;
    (sec.questions || []).forEach(q => { m += WAB.questions.qMarks(q); });
    (sec.cerItems || []).forEach(c => { m += (c.checklist && c.checklist.length) ? c.checklist.length : 3; });
    (sec.articleItems || []).forEach(a => { m += (a.checklist && a.checklist.length) ? a.checklist.length : 4; });
    return m;
  }

  function taskTotalMarks(task) {
    if (Array.isArray(task.rubric) && task.rubric.length) {
      return task.rubric.reduce((acc, r) => acc + (Number(r[1]) || 0), 0);
    }
    return 4 + (task.questions || []).reduce((acc, q) => acc + WAB.questions.qMarks(q), 0);
  }

  function collectStrands(sections, tasks) {
    const u = new Set();
    (sections || []).forEach(sec => {
      (sec.questions || []).forEach(q => (q.obj || []).forEach(s => u.add(s)));
      (sec.cerItems || []).forEach(c => (c.obj || ['Cii']).forEach(s => u.add(s)));
      (sec.articleItems || []).forEach(a => (a.obj || ['Di', 'Dii', 'Diii']).forEach(s => u.add(s)));
    });
    (tasks || []).forEach(t => {
      (t.obj || []).forEach(s => u.add(s));
      (t.questions || []).forEach(q => (q.obj || []).forEach(s => u.add(s)));
      (t.rubric || []).forEach(r => (r[2] || []).forEach(s => u.add(s)));
    });
    return Object.keys(MYP_STRANDS_Y3).filter(s => u.has(s));
  }

  function computeCriterionTotals(sections, tasks) {
    const totals = {};
    const addCrit = (objs, marks) => {
      const crits = new Set((objs || []).map(o => o[0]));
      crits.forEach(c => { totals[c] = (totals[c] || 0) + marks; });
    };
    (sections || []).forEach(sec => {
      (sec.questions || []).forEach(q => addCrit(q.obj, WAB.questions.qMarks(q)));
      (sec.cerItems || []).forEach(c => addCrit(c.obj || ['Cii'], (c.checklist && c.checklist.length) || 3));
      (sec.articleItems || []).forEach(a => addCrit(a.obj || ['Di', 'Dii', 'Diii'], (a.checklist && a.checklist.length) || 4));
    });
    (tasks || []).forEach(t => {
      if (Array.isArray(t.rubric) && t.rubric.length) {
        t.rubric.forEach(r => addCrit(r[2] || t.obj, Number(r[1]) || 0));
      } else {
        addCrit(t.obj, 4);
        (t.questions || []).forEach(q => addCrit(q.obj || t.obj, WAB.questions.qMarks(q)));
      }
    });
    return totals;
  }

  function buildTaskPrompt(cfg, selSecs, opts, selTasks) {
    selSecs = selSecs || [];
    selTasks = selTasks || [];
    opts = opts || {};
    const doParts = opts.doParts || { learn: true, challenge: true, review: true, explore: false };
    const secMin = selSecs.reduce((a, s) => a + (s.minutes || 20), 0);
    const taskMin = selTasks.reduce((a, t) => a + (t.minutes || 15), 0);
    const totalMin = secMin + taskMin + (doParts.explore ? 10 : 0);
    const strands = collectStrands(selSecs, selTasks);
    const vocab = [...new Set([
      ...selSecs.flatMap(s => s.vocab || []),
      ...selTasks.flatMap(t => t.vocab || [])
    ])];
    const whereNote = opts.where === 'At home'
      ? 'Students will complete this at home. Remind them to use the same device and browser so their progress saves.'
      : opts.where === 'Both'
      ? 'Students will start in class and finish at home. Remind them to use the same device and browser so their progress stays saved.'
      : 'Students will complete this in class on their laptops or iPads (use the same device and browser so progress saves).';

    const steps = [];
    let n = 1;
    steps.push(`${n++}. Open the attached ${cfg.appTitle} HTML file in your browser and enter your name and class.`);
    const activeParts = [
      doParts.learn ? 'Learn steps' : '',
      doParts.challenge ? 'Challenge' : '',
      doParts.review ? 'Check questions + worksheet' : ''
    ].filter(Boolean).join(', ');
    selSecs.forEach(s => {
      steps.push(`${n++}. Open "${s.title}" (approx. ${s.minutes || 20} min) and complete ${activeParts || 'the activities'}: ${s.goal || 'work through the steps and check your answers.'}`);
    });
    selTasks.forEach(t => {
      const place = t.kind === 'bistro' ? "Open Chef Pat's Secret Bistro" : 'Open the Workshop';
      steps.push(`${n++}. ${place} and complete "${t.title}" (approx. ${t.minutes || 15} min): ${t.goal || t.brief}`);
    });
    if (doParts.explore) {
      steps.push(`${n++}. Spend approx. 10 min testing your own kitchen ideas in Explore Kitchen or the Open Kitchen Investigation.`);
    }

    const submitParts = [];
    if (selSecs.length && doParts.review) {
      submitParts.push('For each finished class, press "Make my worksheet" → "Print or Save as PDF" and upload the PDF to Toddle.');
    }
    if (selTasks.some(t => t.kind !== 'bistro')) {
      submitParts.push('For each finished Build Task, press "Make my build sheet" → "Print or Save as PDF" and upload the Build Sheet PDF to Toddle.');
    }
    if (selTasks.some(t => t.kind === 'bistro')) {
      submitParts.push('For Chef Pat\'s Secret Bistro, finish the 4-round Pitch, press "Make Tasting Card PDF" → "Print or Save as PDF", and upload the Tasting Card PDF to Toddle.');
    }
    if (submitParts.length) {
      steps.push(`${n++}. Submit your work: ${submitParts.join(' ')}`);
    }

    return [
      `Create a ${cfg.gradeLabel || 'Grade 7/8'} MYP Sciences learning task for "${cfg.appTitle}" (an offline HTML file I will attach).`,
      `Class: ${opts.cls || 'MYP Sciences'}`,
      `Estimated time: approx. ${totalMin} minutes.`,
      whereNote,
      opts.note ? `Extra note for students: ${opts.note}` : '',
      '',
      'STUDENT INSTRUCTIONS:',
      ...steps,
      '',
      'LEARNING GOALS:',
      ...selSecs.map(s => `- ${s.title}: ${s.goal || 'Apply scientific understanding and evidence.'}`),
      ...selTasks.map(t => `- ${t.title}: ${t.goal || 'Build, test, and explain using evidence.'}`),
      vocab.length ? `\nKEY VOCABULARY: ${vocab.join(', ')}` : '',
      strands.length ? `\nMYP OBJECTIVES TO ATTACH: ${strands.map(strandLabel).join(', ')}` : '',
      '\nTEACHER NOTE: AI feedback instructions and the written answer key will be pasted separately into Toddle\'s AI feedback settings. Students must never see the answer key.'
    ].filter(Boolean).join('\n');
  }

  function markingInstructionsLines(isG6, scaffold) {
    const lines = [
      `All written feedback should be ${isG6 ? 'Grade 6' : 'Grade 7-8'} appropriate language, short and to-the-point, and enthusiastic.`,
      '',
      'HOW TO MARK',
      '- Student answers are printed in blue. Mark only what the student added; never mark printed frames, starters, choices or word banks.',
      '- Accept any correct scientific wording; do not take marks off for spelling unless meaning is unclear.',
      '- Check the Feedback Summary page at the end of the PDF to confirm auto-marked scores, but trust the visible answer if they disagree.',
      '- Written answers include a "Student self-check" box showing which checklist items the student ticked in blue. Judge the actual written answer against the key — and briefly note if their self-marking was accurate or overly generous.',
      '- "Steps completed in the sim" ticks are not marked, but kindly mention any skipped steps.',
      '- A blank question or empty template scores 0 with a kind note saying what is missing.'
    ];
    if (scaffold && scaffold.getLevel()) {
      lines.push('- ' + scaffold.markingNote());
    }
    lines.push('', 'FEEDBACK STYLE');
    lines.push('Feedback must always be STATED as short bullet points — do NOT write full-sentence paragraphs. Use this exact format:');
    lines.push('Your score: X/Y');
    lines.push('Highlights:');
    lines.push('- (1 to 2 short stated points)');
    lines.push('Next steps:');
    lines.push('- (1 short stated point, or 2 if suitable. If the student scored strongly on a lower challenge level, include: "Try a tougher level than [level]. You got this.")');
    return lines;
  }

  function questionKeyLine(q, i) {
    const tag = (q.obj || []).map(strandLabel).join(', ');
    const marks = WAB.questions.qMarks(q);
    let detail = q.model || q.feedback || '';
    if (q.type === 'gap' && Array.isArray(q.gaps)) {
      detail = q.gaps.map((g, gi) => `Gap ${gi + 1}: ${(g.accept || []).join(' / ')}`).join('; ');
    } else if (q.type === 'num') {
      detail = `${q.answer} ${q.answerUnit || q.unit || ''} (tol ±${q.tol != null ? q.tol : 0.1}) — ${q.model || q.feedback || ''}`;
    } else if (q.type === 'explain' && Array.isArray(q.checklist)) {
      detail = `Look for: ${q.checklist.join('; ')}. Model: ${q.model || ''}`;
    }
    return `Q${i + 1} (${WAB.questions.QLABEL[q.type] || q.type}, ${marks}m${tag ? ', ' + tag : ''}): ${detail}`;
  }

  function buildAIFeedbackText(cfg, selSecs, scaffold, selTasks) {
    selSecs = selSecs || [];
    selTasks = selTasks || [];
    const isG6 = cfg.gradeMode === 'G6';
    const strands = collectStrands(selSecs, selTasks);
    const dict = isG6 ? MYP_STRANDS_Y1 : MYP_STRANDS_Y3;
    const lines = markingInstructionsLines(isG6, scaffold);

    if (strands.length) {
      lines.push('', isG6 ? 'MYP YEAR 1 STRANDS & GRADE 6 ACHIEVEMENT BANDS (Beginning, Developing, Proficient, Mastering — report bands only, never numeric scores out of 8)' : 'MYP LEVELS (Year 3 Sciences)');
      strands.forEach(s => lines.push(`- ${strandLabel(s)}: ${dict[s]}`));
      if (isG6) {
        if (cfg.bandRubric) {
          lines.push('Band descriptors:');
          ['Beginning', 'Developing', 'Proficient', 'Mastering'].forEach(b => {
            if (cfg.bandRubric[b]) lines.push(`  • ${b}: ${cfg.bandRubric[b]}`);
          });
        } else {
          lines.push('Achievement band guide: 0–35% = Beginning, 36–60% = Developing, 61–84% = Proficient, 85–100% = Mastering.');
        }
      } else {
        lines.push('Percentage to level cut-offs: ' + levelTableText() + ' (0% = level 0).');
      }
    }

    lines.push('', 'WRITTEN ANSWER KEY');
    let grandTotal = 0;

    selSecs.forEach(sec => {
      const m = sectionTotalMarks(sec);
      grandTotal += m;
      const sStrands = collectStrands([sec], []).map(strandLabel).join(', ');
      lines.push(`\n=== ${sec.title} (${m} marks${sStrands ? ' · ' + sStrands : ''}) ===`);
      (sec.questions || []).forEach((q, i) => lines.push(questionKeyLine(q, i)));
      (sec.cerItems || []).forEach(c => {
        const cm = (c.checklist && c.checklist.length) || 3;
        lines.push(`CER (${c.title || 'Paragraph'}, ${cm}m): Model — ${c.model}. Look for: ${(c.checklist || []).join('; ')}.`);
      });
      (sec.articleItems || []).forEach(a => {
        const am = (a.checklist && a.checklist.length) || 4;
        lines.push(`Real-World Impacts (${a.title}, ${am}m): Model — ${a.model}. Look for: ${(a.checklist || []).join('; ')}.`);
      });
    });

    selTasks.forEach(task => {
      const m = taskTotalMarks(task);
      grandTotal += m;
      const tStrands = collectStrands([], [task]).map(strandLabel).join(', ');
      lines.push(`\n=== ${task.title} (${m} marks${tStrands ? ' · ' + tStrands : ''}) ===`);
      lines.push(`${task.kind === 'bistro' ? 'Sample Tasting Card' : 'Model Build'}: ${task.modelBuild || ''}`);
      lines.push(task.kind === 'bistro'
        ? 'Cooking Steps Table: Student plates vary — check that Round 2 classifications match the actual dish outcome printed in blue.'
        : 'Results Table: Example numbers only — mark for consistency with the student\'s own logged runs.');
      (task.rubric || []).forEach(r => {
        lines.push(`Rubric — ${r[0]}: ${r[1]} marks (${(r[2] || task.obj || []).map(strandLabel).join(', ')})`);
      });
      (task.questions || []).forEach((q, i) => lines.push(questionKeyLine(q, i)));
    });

    const critTotals = computeCriterionTotals(selSecs, selTasks);
    const critLine = Object.keys(critTotals).sort().map(c => `Criterion ${c}: ${critTotals[c]} marks`).join(' · ');
    lines.push('', `TOTALS: ${grandTotal} marks total` + (critLine ? ` (${critLine})` : ''));

    return lines.join('\n');
  }

  function buildMarkingSchemeText(item, cfg, isTask) {
    return buildAIFeedbackText(cfg, isTask ? [] : [item], null, isTask ? [item] : []);
  }

  function buildMarkingSchemeHTML(item, cfg, isTask) {
    const { esc } = WAB.core;
    const isG6 = cfg.gradeMode === 'G6';
    const dict = isG6 ? MYP_STRANDS_Y1 : MYP_STRANDS_Y3;
    const strands = collectStrands(isTask ? [] : [item], isTask ? [item] : []);
    const total = isTask ? taskTotalMarks(item) : sectionTotalMarks(item);
    const instrLines = markingInstructionsLines(isG6, null);

    let rowsHTML = '';
    if (isTask) {
      rowsHTML += `<tr><td><strong>Model Build</strong></td><td colspan="2">${esc(item.modelBuild || '')}</td></tr>`;
      (item.rubric || []).forEach(r => {
        rowsHTML += `<tr><td><strong>${esc(r[0])}</strong></td><td>${(r[2] || item.obj || []).map(strandLabel).join(', ')}</td><td style="text-align:center">${r[1]}</td></tr>`;
      });
      (item.questions || []).forEach((q, i) => {
        rowsHTML += `<tr><td><strong>Q${i + 1} (${esc(WAB.questions.QLABEL[q.type] || q.type)})</strong><br>${esc(q.model || q.feedback || '')}${q.checklist ? `<ul style="margin:3px 0 0;padding-left:16px">${q.checklist.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}</td><td>${(q.obj || []).map(strandLabel).join(', ')}</td><td style="text-align:center">${WAB.questions.qMarks(q)}</td></tr>`;
      });
    } else {
      (item.questions || []).forEach((q, i) => {
        let extra = '';
        if (q.type === 'gap' && Array.isArray(q.gaps)) {
          extra = '<br><em>Accepted:</em> ' + q.gaps.map((g, gi) => `Gap ${gi + 1}: ${(g.accept || []).join(' / ')}`).join(' · ');
        } else if (q.type === 'num') {
          extra = `<br><em>Accepted:</em> ${esc(q.answer)} ${esc(q.answerUnit || q.unit || '')} (±${q.tol != null ? q.tol : 0.1})`;
        } else if (q.type === 'explain' && Array.isArray(q.checklist)) {
          extra = `<ul style="margin:3px 0 0;padding-left:16px">${q.checklist.map(c => `<li>Look for: ${esc(c)}</li>`).join('')}</ul>`;
        }
        rowsHTML += `<tr><td><strong>Q${i + 1} (${esc(WAB.questions.QLABEL[q.type] || q.type)})</strong> — ${esc(q.model || q.feedback || '')}${extra}</td><td>${(q.obj || []).map(strandLabel).join(', ')}</td><td style="text-align:center">${WAB.questions.qMarks(q)}</td></tr>`;
      });
      (item.cerItems || []).forEach(c => {
        const cm = (c.checklist && c.checklist.length) || 3;
        rowsHTML += `<tr><td><strong>CER: ${esc(c.title || 'Paragraph')}</strong> — ${esc(c.model || '')}<ul style="margin:3px 0 0;padding-left:16px">${(c.checklist || []).map(x => `<li>Look for: ${esc(x)}</li>`).join('')}</ul></td><td>${(c.obj || ['Cii']).map(strandLabel).join(', ')}</td><td style="text-align:center">${cm}</td></tr>`;
      });
      (item.articleItems || []).forEach(a => {
        const am = (a.checklist && a.checklist.length) || 4;
        rowsHTML += `<tr><td><strong>Article: ${esc(a.title || 'Impacts')}</strong> — ${esc(a.model || '')}<ul style="margin:3px 0 0;padding-left:16px">${(a.checklist || []).map(x => `<li>Look for: ${esc(x)}</li>`).join('')}</ul></td><td>${(a.obj || ['Di', 'Dii', 'Diii']).map(strandLabel).join(', ')}</td><td style="text-align:center">${am}</td></tr>`;
      });
    }

    return `
      <div class="ws-header">
        <div>
          <div style="font-size:.82rem;font-weight:700;color:var(--accent);text-transform:uppercase">${esc(cfg.appTitle || 'Science Lab')} · Teacher Marking Scheme</div>
          <h1 style="margin:2px 0 0;font-size:1.38rem">${esc(item.title)} — Marking Scheme</h1>
        </div>
        <div style="text-align:right;font-size:.88rem">
          <div><strong>Total: ${total} marks</strong></div>
          <div>Strands: ${esc(strands.map(strandLabel).join(', ') || '—')}</div>
        </div>
      </div>
      <div class="ws-block" style="background:#f6f9fb;border:1px solid #cbd7dc;border-radius:8px;padding:10px 12px;font-size:.84rem;white-space:pre-line">${esc(instrLines.join('\n'))}</div>
      ${strands.length ? `<div class="ws-block" style="font-size:.85rem"><strong>MYP ${isG6 ? 'Year 1' : 'Year 3'} Strands Assessed:</strong><ul style="margin:4px 0 0;padding-left:18px">${strands.map(s => `<li><strong>${strandLabel(s)}:</strong> ${esc(dict[s])}</li>`).join('')}</ul></div>` : ''}
      <div class="ws-block">
        <table style="width:100%;border-collapse:collapse;font-size:.85rem">
          <thead><tr style="background:#eef3f5"><th style="text-align:left;padding:6px;border:1px solid #ccd">Question / Criterion & Accepted Answer</th><th style="text-align:left;padding:6px;border:1px solid #ccd;width:90px">Strands</th><th style="text-align:center;padding:6px;border:1px solid #ccd;width:58px">Marks</th></tr></thead>
          <tbody>${rowsHTML}</tbody>
          <tfoot><tr style="background:#eef3f5"><td colspan="2" style="padding:6px;border:1px solid #ccd;text-align:right"><strong>Total Marks</strong></td><td style="padding:6px;border:1px solid #ccd;text-align:center"><strong>${total}</strong></td></tr></tfoot>
        </table>
      </div>`;
  }

  function openMarkingScheme(item, cfg, isTask) {
    const { esc, slugFile } = WAB.core;
    const fileTitle = slugFile(`${item.title} - Marking scheme`);
    const overlay = document.createElement('div');
    overlay.className = 'ws-overlay';
    overlay.innerHTML = `
      <div class="ws-bar no-print">
        <div><strong>${esc(fileTitle)}</strong></div>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn primary mini" id="wsPrintBtn">🖨️ Print or Save as PDF</button>
          <button type="button" class="btn mini" id="wsCloseBtn" style="background:#fff;color:#111">Close ✕</button>
        </div>
      </div>
      <div class="ws-sheet" id="wsSheetInner">${buildMarkingSchemeHTML(item, cfg, isTask)}</div>`;
    document.body.dataset.ws = '1';
    document.body.appendChild(overlay);
    overlay.querySelector('#wsCloseBtn').addEventListener('click', () => { delete document.body.dataset.ws; overlay.remove(); });
    overlay.querySelector('#wsPrintBtn').addEventListener('click', () => {
      const oldTitle = document.title;
      document.title = fileTitle;
      const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
      window.addEventListener('afterprint', restore);
      window.print();
      setTimeout(restore, 1500);
    });
  }

  function renderTeacherPage(container, cfg) {
    const { $, esc, toast } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;

    const identity = cfg.identity;
    const sections = cfg.sections || [];
    const buildTasks = cfg.buildTasks || [];
    const scaffold = cfg.scaffold || null;
    const store = cfg.store || null;

    const saved = store ? store.get('teacher.prefs', {}) : {};
    let selectedSecs = new Set(Array.isArray(saved.secs) ? saved.secs : sections.map(s => s.id));
    let selectedTasks = new Set(Array.isArray(saved.tasks) ? saved.tasks : buildTasks.map(t => t.id));
    let doParts = Object.assign({ learn: true, challenge: true, review: true, explore: false }, saved.doParts || {});
    let cls = saved.cls || '', where = saved.where || 'In class', note = saved.note || '';

    function savePrefs() {
      if (store) {
        store.set('teacher.prefs', {
          secs: [...selectedSecs],
          tasks: [...selectedTasks],
          doParts, cls, where, note
        });
      }
    }

    function copyText(txt, boxEl) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast('Copied to clipboard!', 'good')).catch(() => {
          if (boxEl) { boxEl.focus(); boxEl.select(); }
          toast('Press Ctrl/Cmd+C to copy.');
        });
      } else {
        if (boxEl) { boxEl.focus(); boxEl.select(); }
        toast('Press Ctrl/Cmd+C to copy.');
      }
    }

    function draw() {
      const selSecs = sections.filter(s => selectedSecs.has(s.id));
      const selTasks = buildTasks.filter(t => selectedTasks.has(t.id));
      const hasAny = selSecs.length > 0 || selTasks.length > 0;
      const unlocked = identity ? identity.isTeacher() : false;
      const promptTxt = hasAny ? buildTaskPrompt(cfg, selSecs, { cls, where, note, doParts }, selTasks) : 'Tick at least one class or build task above.';
      const aiTxt = hasAny ? buildAIFeedbackText(cfg, selSecs, scaffold, selTasks) : 'Tick at least one class or build task above.';

      el.innerHTML = `
        <div class="sh-card">
          <h2>👩‍🏫 For teachers: set classwork or homework</h2>
          <p style="color:var(--muted)">Pick the classes and Workshop build tasks to assign, then paste step 4 into Toddle's AI task maker and step 5 into Toddle's AI feedback settings.</p>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h3 style="margin:0">1. Choose classes &amp; build tasks</h3>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn mini" id="tpSelAll">Select all</button>
              <button type="button" class="btn mini" id="tpSelNone">Clear</button>
            </div>
          </div>
          <div style="display:grid;gap:6px;margin:8px 0 12px">
            ${sections.map(s => `
              <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--chip);border-radius:8px;cursor:pointer">
                <input type="checkbox" data-tsec="${esc(s.id)}" ${selectedSecs.has(s.id) ? 'checked' : ''}>
                <strong>${esc(s.title)}</strong>
                <span style="color:var(--muted);font-size:.86rem">(approx. ${s.minutes || 20} min)</span>
              </label>`).join('')}
          </div>
          ${buildTasks.length ? `
            <div style="font-weight:700;font-size:.9rem;margin:6px 0;color:var(--accent-dark)">🧰 Test Kitchen Workshop — Build Tasks</div>
            <div style="display:grid;gap:6px;margin:6px 0 14px">
              ${buildTasks.map(t => `
                <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:#fff4d4;border:1px solid var(--line);border-radius:8px;cursor:pointer">
                  <input type="checkbox" data-ttask="${esc(t.id)}" ${selectedTasks.has(t.id) ? 'checked' : ''}>
                  <strong>${esc(t.title)}</strong>
                  <span style="color:var(--muted);font-size:.86rem">(approx. ${t.minutes || 15} min)</span>
                </label>`).join('')}
            </div>` : ''}

          <h3>2. What students do</h3>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 14px">
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-tpdo="learn" ${doParts.learn ? 'checked' : ''}> Learn steps</label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-tpdo="challenge" ${doParts.challenge ? 'checked' : ''}> Challenge missions</label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-tpdo="review" ${doParts.review ? 'checked' : ''}> Check questions + worksheet</label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-tpdo="explore" ${doParts.explore ? 'checked' : ''}> Explore / Workshop free play</label>
          </div>

          <h3>3. Details</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:8px 0 14px">
            <label>Class<br><input id="tpCls" type="text" value="${esc(cls)}" placeholder="e.g. 6A" style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px"></label>
            <label>Where<br>
              <select id="tpWhere" style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
                ${['In class', 'At home', 'Both'].map(w => `<option ${where === w ? 'selected' : ''}>${w}</option>`).join('')}
              </select>
            </label>
            <label>Optional note to students<br><input id="tpNote" type="text" value="${esc(note)}" placeholder="e.g. Work with a partner" style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px"></label>
          </div>

          <h3>4. Copy into Toddle's AI task maker</h3>
          <textarea readonly rows="9" id="tpPrompt" class="lit-textarea" style="font-family:var(--f-num);font-size:.82rem">${esc(promptTxt)}</textarea>
          <div style="margin:6px 0 4px"><button type="button" class="btn primary mini" id="tpCopyPrompt">📋 Copy instructions</button></div>
          <p style="font-size:.84rem;color:var(--muted);margin:4px 0 16px">Paste this prompt into Toddle's AI task maker. Then paste the step 5 text into the task's AI feedback settings.</p>

          <h3 id="tpLockAnchor">5. Paste this into Toddle's AI feedback box ${unlocked ? '<span class="sh-pill done">🔓 Unlocked</span>' : '<span class="sh-pill todo">🔒 Teacher code required</span>'}</h3>
          ${unlocked ? `
            <textarea readonly rows="10" id="tpAI" class="lit-textarea" style="font-family:var(--f-num);font-size:.82rem">${esc(aiTxt)}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 16px;flex-wrap:wrap;gap:8px">
              <button type="button" class="btn primary mini" id="tpCopyAI">📋 Copy AI feedback text</button>
              <span style="font-size:.84rem;color:var(--muted)" id="tpAIChars">${aiTxt.length.toLocaleString()} characters${aiTxt.length > 10000 ? ' — tip: set fewer sections at once if Toddle clips long text' : ''}</span>
            </div>` : `
            <p style="color:var(--muted)">Unlock teacher mode (code: <strong>${esc(cfg.teacherCode || 'CHEF')}</strong>) to view the AI feedback text, answer keys, and marking schemes.</p>
            <button type="button" class="btn soft mini" id="tpUnlockBtn">🔒 Enter teacher code</button>`}

          <h3 style="margin-top:16px">6. Printable PDFs (optional, for your own records)</h3>
          <p style="font-size:.86rem;color:var(--muted);margin:2px 0 10px">Nothing here needs attaching to Toddle — Toddle's AI uses the written text from step 5.</p>
          ${selSecs.length && !doParts.review ? `<p class="q-fb info" style="font-size:.86rem">Note: "Check questions + worksheet" is unticked above, so selected classes have no worksheet required — you can still preview copies below.</p>` : ''}
          <div style="display:grid;gap:8px;margin-top:8px">
            ${selSecs.map(s => `
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;background:#fff">
                <div><strong>${esc(s.title)}</strong> <span style="font-size:.82rem;color:var(--muted)">(Worksheet · ${sectionTotalMarks(s)} marks)</span></div>
                <div style="display:flex;flex-wrap:wrap;gap:6px">
                  <button type="button" class="btn mini" data-pr="blank" data-pt="sec" data-pid="${esc(s.id)}">📄 Blank template</button>
                  <button type="button" class="btn mini" data-pr="key" data-pt="sec" data-pid="${esc(s.id)}">${unlocked ? '🔑 Answer key' : '🔒 Answer key'}</button>
                  <button type="button" class="btn mini" data-pr="scheme" data-pt="sec" data-pid="${esc(s.id)}">${unlocked ? '📋 Marking scheme' : '🔒 Marking scheme'}</button>
                </div>
              </div>`).join('')}
            ${selTasks.map(t => `
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;background:#fffdf5">
                <div><strong>${esc(t.title)}</strong> <span style="font-size:.82rem;color:var(--muted)">(${t.kind === 'bistro' ? 'Tasting Card' : 'Build Sheet'} · ${taskTotalMarks(t)} marks)</span></div>
                <div style="display:flex;flex-wrap:wrap;gap:6px">
                  <button type="button" class="btn mini" data-pr="blank" data-pt="task" data-pid="${esc(t.id)}">📄 Blank template</button>
                  <button type="button" class="btn mini" data-pr="key" data-pt="task" data-pid="${esc(t.id)}">${unlocked ? '🔑 Answer key' : '🔒 Answer key'}</button>
                  <button type="button" class="btn mini" data-pr="scheme" data-pt="task" data-pid="${esc(t.id)}">${unlocked ? '📋 Marking scheme' : '🔒 Marking scheme'}</button>
                </div>
              </div>`).join('')}
            ${!hasAny ? `<p style="color:var(--muted);font-size:.88rem">Tick a class or build task above to open its printable copies.</p>` : ''}
          </div>
        </div>`;

      el.querySelector('#tpSelAll')?.addEventListener('click', () => {
        selectedSecs = new Set(sections.map(s => s.id));
        selectedTasks = new Set(buildTasks.map(t => t.id));
        savePrefs(); draw();
      });
      el.querySelector('#tpSelNone')?.addEventListener('click', () => {
        selectedSecs = new Set();
        selectedTasks = new Set();
        savePrefs(); draw();
      });
      el.querySelectorAll('[data-tsec]').forEach(cb => cb.addEventListener('change', () => {
        if (cb.checked) selectedSecs.add(cb.dataset.tsec); else selectedSecs.delete(cb.dataset.tsec);
        savePrefs(); draw();
      }));
      el.querySelectorAll('[data-ttask]').forEach(cb => cb.addEventListener('change', () => {
        if (cb.checked) selectedTasks.add(cb.dataset.ttask); else selectedTasks.delete(cb.dataset.ttask);
        savePrefs(); draw();
      }));
      el.querySelectorAll('[data-tpdo]').forEach(cb => cb.addEventListener('change', () => {
        doParts[cb.dataset.tpdo] = cb.checked;
        savePrefs(); draw();
      }));

      const refreshLivePrompt = () => {
        savePrefs();
        const pEl = el.querySelector('#tpPrompt');
        if (pEl) pEl.value = buildTaskPrompt(cfg, selSecs, { cls, where, note, doParts }, selTasks);
      };
      el.querySelector('#tpCls')?.addEventListener('input', e => { cls = e.target.value; refreshLivePrompt(); });
      el.querySelector('#tpWhere')?.addEventListener('change', e => { where = e.target.value; refreshLivePrompt(); });
      el.querySelector('#tpNote')?.addEventListener('input', e => { note = e.target.value; refreshLivePrompt(); });
      el.querySelector('#tpCopyPrompt')?.addEventListener('click', () => copyText(el.querySelector('#tpPrompt').value, el.querySelector('#tpPrompt')));
      el.querySelector('#tpCopyAI')?.addEventListener('click', () => copyText(el.querySelector('#tpAI').value, el.querySelector('#tpAI')));
      el.querySelector('#tpUnlockBtn')?.addEventListener('click', () => identity?.openGate());

      el.querySelectorAll('[data-pr]').forEach(btn => btn.addEventListener('click', () => {
        const mode = btn.dataset.pr;
        const ptype = btn.dataset.pt;
        const pid = btn.dataset.pid;
        if (mode !== 'blank' && !unlocked) {
          toast('Enter the teacher code first to open answer keys and marking schemes.', 'bad');
          el.querySelector('#tpLockAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          identity?.openGate();
          return;
        }
        const item = ptype === 'task' ? buildTasks.find(t => t.id === pid) : sections.find(s => s.id === pid);
        if (!item) return;
        if (mode === 'scheme') {
          openMarkingScheme(item, cfg, ptype === 'task');
        } else if (cfg.onPrintItem) {
          cfg.onPrintItem(mode, ptype, item);
        } else if (cfg.onPrintMode) {
          cfg.onPrintMode(mode, [item]);
        }
      }));
    }

    draw();
    return { refresh: draw };
  }

  WAB.teacher = {
    LEVEL_CUTS,
    MYP_STRANDS_Y1,
    MYP_STRANDS_Y3,
    sectionTotalMarks,
    taskTotalMarks,
    collectStrands,
    computeCriterionTotals,
    buildTaskPrompt,
    buildAIFeedbackText,
    buildMarkingSchemeHTML,
    buildMarkingSchemeText,
    openMarkingScheme,
    renderTeacherPage
  };
})(window);
