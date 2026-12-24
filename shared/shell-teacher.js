/* ==========================================================================
   WAB Science Shared Shell — Teacher Page & Toddle AI Marking Generator
   Generates:
     1. Live Toddle AI Task-Maker Prompt (no answers, no due date, MYP strands)
     2. Teacher-code locked Toddle AI Feedback Instructions + Written Answer Key
        (supports MYP Year 1 G6 bands & Year 3 G7/8 1–8 + Challenge Level caps)
     3. Printable Blank Template & Answer Key buttons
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

  function collectStrands(sections) {
    const u = new Set();
    sections.forEach(sec => {
      (sec.questions || []).forEach(q => (q.obj || []).forEach(s => u.add(s)));
      (sec.cerItems || []).forEach(c => (c.obj || ['Cii']).forEach(s => u.add(s)));
      (sec.articleItems || []).forEach(a => (a.obj || ['Di', 'Dii', 'Diii']).forEach(s => u.add(s)));
    });
    return Object.keys(MYP_STRANDS_Y3).filter(s => u.has(s));
  }

  function buildTaskPrompt(cfg, selSecs, opts) {
    const totalMin = selSecs.reduce((a, s) => a + (s.minutes || 20), 0);
    const strands = collectStrands(selSecs);
    const vocab = [...new Set(selSecs.flatMap(s => s.vocab || []))];
    const whereNote = opts.where === 'At home'
      ? 'Students will complete this at home. Remind them to use the same device and browser so their progress saves.'
      : opts.where === 'Both'
      ? 'Students will start in class and finish at home. Remind them to use the same device and browser (or use Save progress) so their work stays saved.'
      : 'Students will complete this in class on their laptops or iPads.';

    return [
      `Create a ${cfg.gradeLabel || 'Grade 7/8'} MYP Sciences learning task for "${cfg.appTitle}" (an offline HTML file I will attach).`,
      `Class: ${opts.cls || 'MYP Sciences'}`,
      `Estimated time: approx. ${totalMin} minutes.`,
      whereNote,
      opts.note ? `Extra note for students: ${opts.note}` : '',
      '',
      'STUDENT INSTRUCTIONS:',
      `1. Open the attached ${cfg.appTitle} HTML file in your browser and enter your name and class.`,
      ...selSecs.map((s, i) => `${i + 2}. Complete "${s.title}" (approx. ${s.minutes || 20} min): ${s.goal || 'work through the activities and check your answers.'}`),
      `${selSecs.length + 2}. Press "Make my worksheet" → "Print or Save as PDF" and upload your PDF to Toddle.`,
      '',
      'LEARNING GOALS:',
      ...selSecs.map(s => `- ${s.title}: ${s.goal || 'Apply scientific understanding and evidence.'}`),
      vocab.length ? `\nKEY VOCABULARY: ${vocab.join(', ')}` : '',
      strands.length ? `\nMYP OBJECTIVES TO ATTACH: ${strands.map(strandLabel).join(', ')}` : '',
      '\nTEACHER NOTE: AI feedback instructions and the written answer key will be pasted separately into Toddle\'s AI feedback settings. Students must never see the answer key.'
    ].filter(Boolean).join('\n');
  }

  function buildAIFeedbackText(cfg, selSecs, scaffold) {
    const isG6 = cfg.gradeMode === 'G6';
    const strands = collectStrands(selSecs);
    const dict = isG6 ? MYP_STRANDS_Y1 : MYP_STRANDS_Y3;

    const lines = [
      `All written feedback should be ${isG6 ? 'Grade 6' : 'Grade 7-8'} appropriate language, short and to-the-point, and enthusiastic.`,
      '',
      'HOW TO MARK',
      '- Student answers are printed in blue. Mark only what the student added; never mark printed frames, starters, choices or word banks.',
      '- Accept any correct scientific wording; do not take marks off for spelling unless meaning is unclear.',
      '- Check the Feedback Summary page at the end of the PDF to confirm auto-marked scores, but trust the visible answer if they disagree.',
      '- Written answers include a "Student self-check" box showing which checklist items the student ticked in blue. Judge the actual written answer against the key — and briefly note if their self-marking was accurate or overly generous.',
      '- "Steps completed in the sim" ticks are not marked, but kindly mention any skipped steps.',
      '- A blank question scores 0 with a kind note saying what is missing.'
    ];

    if (scaffold && scaffold.getLevel()) {
      lines.push('- ' + scaffold.markingNote());
    }

    lines.push('', 'FEEDBACK STYLE');
    lines.push('Feedback must always be STATED as short bullet points — do NOT write full-sentence paragraphs. Use this exact format:');
    lines.push('Your score: X/Y');
    lines.push('Highlights:');
    lines.push('- (1 to 2 short stated points — e.g. "Calculating an atom\'s weight and charge")');
    lines.push('Next steps:');
    lines.push('- (1 short stated point, or 2 if suitable — e.g. "Static discharge needs a conductor, not an insulator". If the student scored strongly on a lower challenge level, include: "Try a tougher level than [level]. You got this.")');

    if (strands.length) {
      lines.push('', isG6 ? 'GRADE 6 ACHIEVEMENT BANDS (Beginning, Developing, Proficient, Mastering — report bands only, never numeric scores out of eight)' : 'MYP LEVELS (Year 3 Sciences)');
      strands.forEach(s => lines.push(`- ${strandLabel(s)}: ${dict[s]}`));
      if (isG6 && cfg.bandRubric) {
        lines.push('Band descriptors:');
        ['Beginning', 'Developing', 'Proficient', 'Mastering'].forEach(b => {
          if (cfg.bandRubric[b]) lines.push(`  • ${b}: ${cfg.bandRubric[b]}`);
        });
      } else if (!isG6) {
        lines.push('Percentage to level cut-offs: ' + levelTableText() + ' (0% = level 0).');
      }
    }

    lines.push('', 'WRITTEN ANSWER KEY');
    selSecs.forEach(sec => {
      lines.push(`\n=== ${sec.title} ===`);
      (sec.questions || []).forEach((q, i) => {
        const tag = (q.obj || []).map(strandLabel).join(', ');
        lines.push(`Q${i + 1} (${WAB.questions.QLABEL[q.type] || q.type}, ${WAB.questions.qMarks(q)}m${tag ? ', ' + tag : ''}): ${q.model || q.feedback || ''}`);
      });
      (sec.cerItems || []).forEach(c => {
        lines.push(`CER (${c.title || 'Paragraph'}): Model — ${c.model}. Look for: ${(c.checklist || []).join('; ')}.`);
      });
      (sec.articleItems || []).forEach(a => {
        lines.push(`Real-World Impacts (${a.title}): Model — ${a.model}. Look for: ${(a.checklist || []).join('; ')}.`);
      });
    });

    return lines.join('\n');
  }

  function renderTeacherPage(container, cfg) {
    const { $, esc, toast } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;

    const identity = cfg.identity;
    const sections = cfg.sections || [];
    const scaffold = cfg.scaffold || null;
    let selected = new Set(sections.map(s => s.id));
    let cls = '', where = 'In class', note = '';

    function copyText(txt) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast('Copied to clipboard!', 'good')).catch(() => toast('Select the text and press Ctrl/Cmd+C.'));
      } else toast('Select the text and press Ctrl/Cmd+C.');
    }

    function draw() {
      const selSecs = sections.filter(s => selected.has(s.id));
      const unlocked = identity ? identity.isTeacher() : false;
      const promptTxt = selSecs.length ? buildTaskPrompt(cfg, selSecs, { cls, where, note }) : 'Tick at least one section above.';
      const aiTxt = selSecs.length ? buildAIFeedbackText(cfg, selSecs, scaffold) : 'Tick at least one section above.';

      el.innerHTML = `
        <div class="sh-card">
          <h2>👩‍🏫 For teachers: set classwork or homework</h2>
          <p style="color:var(--muted)">Pick the sections you want to assign, then copy the prompt into Toddle's AI task maker and the locked feedback text into Toddle's AI feedback box.</p>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h3 style="margin:0">1. Choose sections</h3>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn mini" id="tpSelAll">Select all</button>
              <button type="button" class="btn mini" id="tpSelNone">Clear</button>
            </div>
          </div>
          <div style="display:grid;gap:6px;margin:8px 0 14px">
            ${sections.map(s => `
              <label style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--chip);border-radius:8px;cursor:pointer">
                <input type="checkbox" data-tsec="${esc(s.id)}" ${selected.has(s.id) ? 'checked' : ''}>
                <strong>${esc(s.title)}</strong>
                <span style="color:var(--muted);font-size:.86rem">(approx. ${s.minutes || 20} min)</span>
              </label>`).join('')}
          </div>

          <h3>2. Details</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:8px 0 14px">
            <label>Class<br><input id="tpCls" type="text" value="${esc(cls)}" placeholder="e.g. 6A" style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px"></label>
            <label>Where<br>
              <select id="tpWhere" style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
                ${['In class', 'At home', 'Both'].map(w => `<option ${where === w ? 'selected' : ''}>${w}</option>`).join('')}
              </select>
            </label>
            <label>Optional note to students<br><input id="tpNote" type="text" value="${esc(note)}" placeholder="e.g. Finish before Friday" style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px"></label>
          </div>

          ${cfg.bandRubric ? `
            <h3>Grade 6 Achievement Bands</h3>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin:8px 0 14px">
              ${['Beginning', 'Developing', 'Proficient', 'Mastering'].map(b => cfg.bandRubric[b] ? `
                <div style="padding:10px;border:1.5px solid var(--line);border-radius:8px;background:var(--chip)">
                  <strong>${esc(b)}</strong>
                  <p style="margin:4px 0 0;font-size:.86rem;color:var(--muted)">${esc(cfg.bandRubric[b])}</p>
                </div>` : '').join('')}
            </div>` : ''}

          <h3>3. Copy into Toddle's AI task maker</h3>
          <textarea readonly rows="8" id="tpPrompt" class="lit-textarea" style="font-family:var(--f-num);font-size:.82rem">${esc(promptTxt)}</textarea>
          <div style="margin:8px 0 16px"><button type="button" class="btn primary mini" id="tpCopyPrompt">📋 Copy task prompt</button></div>

          <h3>4. Paste into Toddle's AI feedback box ${unlocked ? '<span class="sh-pill done">🔓 Unlocked</span>' : '<span class="sh-pill todo">🔒 Teacher code required</span>'}</h3>
          ${unlocked ? `
            <textarea readonly rows="9" id="tpAI" class="lit-textarea" style="font-family:var(--f-num);font-size:.82rem">${esc(aiTxt)}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 16px;flex-wrap:wrap;gap:8px">
              <button type="button" class="btn primary mini" id="tpCopyAI">📋 Copy AI feedback text</button>
              <span style="font-size:.84rem;color:var(--muted)">${aiTxt.length.toLocaleString()} characters</span>
            </div>` : `
            <p style="color:var(--muted)">Unlock teacher mode (code: first word of the app title in capitals) to view the AI feedback text and answer keys.</p>
            <button type="button" class="btn soft mini" id="tpUnlockBtn">🔒 Enter teacher code</button>`}

          <h3 style="margin-top:16px">5. Printable copies (for paper or records)</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
            <button type="button" class="btn mini" id="tpBlank">📄 Blank template</button>
            <button type="button" class="btn mini" id="tpKey" ${unlocked ? '' : 'disabled'}>${unlocked ? '🔑 Answer key' : '🔒 Answer key'}</button>
          </div>
        </div>`;

      el.querySelector('#tpSelAll')?.addEventListener('click', () => { selected = new Set(sections.map(s => s.id)); draw(); });
      el.querySelector('#tpSelNone')?.addEventListener('click', () => { selected = new Set(); draw(); });
      el.querySelectorAll('[data-tsec]').forEach(cb => cb.addEventListener('change', () => {
        if (cb.checked) selected.add(cb.dataset.tsec); else selected.delete(cb.dataset.tsec);
        draw();
      }));
      el.querySelector('#tpCls')?.addEventListener('input', e => { cls = e.target.value; el.querySelector('#tpPrompt').value = buildTaskPrompt(cfg, selSecs, { cls, where, note }); });
      el.querySelector('#tpWhere')?.addEventListener('change', e => { where = e.target.value; el.querySelector('#tpPrompt').value = buildTaskPrompt(cfg, selSecs, { cls, where, note }); });
      el.querySelector('#tpNote')?.addEventListener('input', e => { note = e.target.value; el.querySelector('#tpPrompt').value = buildTaskPrompt(cfg, selSecs, { cls, where, note }); });
      el.querySelector('#tpCopyPrompt')?.addEventListener('click', () => copyText(el.querySelector('#tpPrompt').value));
      el.querySelector('#tpCopyAI')?.addEventListener('click', () => copyText(el.querySelector('#tpAI').value));
      el.querySelector('#tpUnlockBtn')?.addEventListener('click', () => identity?.openGate());
      el.querySelector('#tpBlank')?.addEventListener('click', () => cfg.onPrintMode && cfg.onPrintMode('blank', selSecs));
      el.querySelector('#tpKey')?.addEventListener('click', () => cfg.onPrintMode && cfg.onPrintMode('key', selSecs));
    }

    draw();
    return { refresh: draw };
  }

  WAB.teacher = { LEVEL_CUTS, MYP_STRANDS_Y1, MYP_STRANDS_Y3, buildTaskPrompt, buildAIFeedbackText, renderTeacherPage };
})(window);
