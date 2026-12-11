/* ==========================================================================
   Chapter 4: The Forensic Bench (Separation Techniques & Rf Chromatography)
   Manual Ruler Rf Measurement -> Missing Step & Light CER -> Eliminate Recycler
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const CER_ITEM = {
    id: 'c4_cer',
    title: 'Match Chromatogram Fingerprint & Clear Metal Recycler (Light Support)',
    writePrompt: 'Use separation steps and calculated Rf values (d_spot ÷ d_solvent) to prove which factory dye matches the Silver River toxin.',
    words: ['chromatography', 'Rf', 'filtration', 'distillation', 'Acid Emerald', 'soluble'],
    model: 'First filtering insoluble copper flakes leaves the green filtrate ready for chromatography. Because both the Silver River dye and Dye Works Acid Emerald travelled 5.2 cm up an 8.0 cm solvent front (Rf = 0.65), whereas Metal Recycler Coolant reached Rf = 0.85, Metal Recycler is cleared and Dye Works matches.',
    checklist: [
      'States the correct physical separation order (filtration then chromatography)',
      'Gives the exact Rf ratio = 0.65 (5.2 cm ÷ 8.0 cm)',
      'Eliminates Metal Recycler (Rf = 0.85) and links river dye to Emerald Dye Works'
    ],
    obj: ['Aii', 'Aiii', 'Cii']
  };

  const RF_TABLE = {
    cols: ['Chromatography Lane', 'Spot Distance (cm)', 'Solvent Front (cm)', 'Rf Value'],
    rows: [
      ['Silver River Toxin', '5.2', '8.0', '0.65'],
      ['Farm Nitrate Dye (control)', '2.4', '8.0', '0.30'],
      ['Metal Recycler Coolant', '6.8', '8.0', '0.85'],
      ['Dye Works Acid Emerald', '5.2', '8.0', '0.65']
    ]
  };

  const QUESTIONS = [
    {
      id: 'c4_q1',
      type: 'order',
      dir: 'question-to-method',
      obj: ['Ai', 'Aii'],
      prompt: 'Put these separation steps in order to isolate copper specks, pure distilled water, and clean dye spots from a Silver River sample.',
      steps: [
        'Use filtration to trap insoluble copper flakes as residue on filter paper.',
        'Collect the clear green filtrate solution in a clean beaker.',
        'Heat part of the filtrate using distillation to condense pure distilled water.',
        'Spot remaining concentrated filtrate onto a pencil baseline for chromatography.',
        'Divide spot height by solvent front height to calculate the dye’s Rf value.'
      ],
      model: 'Filter residue → collect green filtrate → distill pure water → spot pencil line → compute Rf.',
      feedback: 'Always remove insoluble solids first (filtration) before recovering pure water (distillation) or measuring soluble pigment Rf!'
    },
    {
      id: 'c4_q2',
      type: 'num',
      dir: 'method-to-variables',
      obj: ['Aii'],
      prompt: 'On a repeat chromatogram, a solvent front moved 7.0 cm above the baseline while an unknown emerald spot stopped at 4.2 cm. Calculate its Rf value.',
      clue: 'Use Rf = d_spot ÷ d_solvent (use your top-right Calculator if needed).',
      answer: 0.60,
      tol: 0.02,
      model: 'Rf = 4.2 ÷ 7.0 = 0.60 (no units, since cm ÷ cm cancels out).',
      feedback: 'Rf is always spot distance divided by solvent front distance: 4.2 ÷ 7.0 = 0.60.'
    },
    {
      id: 'c4_q3',
      type: 'fix',
      dir: 'question-to-method',
      obj: ['Ai', 'Aii'],
      prompt: 'Spot the mistake in rookie analyst Sam’s chromatography set-up notes, then fix it.',
      lines: [
        'Line 1: Draw the starting line near the bottom of filter paper using grey graphite pencil.',
        'Line 2: Trace the baseline with thick black soluble marker ink so it shows clearly.',
        'Line 3: Keep the solvent level below the baseline so spots do not wash directly into the beaker.'
      ],
      wrongLine: 1,
      acceptFix: ['pencil', 'graphite', 'insoluble', 'not ink', 'remove marker'],
      model: 'Use insoluble graphite pencil only — soluble marker ink dissolves in the solvent and ruins the chromatogram.',
      feedback: 'Line 2 breaks chromatography: marker ink dissolves and travels upward with the dyes, mixing up every Rf band!'
    },
    {
      id: 'c4_q4',
      type: 'mcq',
      dir: 'evidence-to-claim',
      obj: ['Aiii'],
      sure: true,
      dataTable: RF_TABLE,
      prompt: 'Based on the Rf Data Table, what does chromatography prove about Metal Recycler Coolant vs Emerald Dye Works?',
      options: [
        'Coolant and river dye travelled identical Rf values, proving Metal Recycler is the polluter',
        'Coolant reached Rf 0.85 while River Toxin matched Dye Works Acid Emerald at Rf 0.65, eliminating Recycler',
        'Chromatography only works on magnetic steel rods and never separates soluble liquid dyes',
        'Solvent front always stops at 8.0 cm only when toxic pollutants are filtered using magnets'
      ],
      answer: 1,
      model: 'Metal Recycler Coolant (Rf 0.85) differs cleanly from Silver River & Acid Emerald (Rf 0.65), clearing Metal Recycler.',
      feedback: 'Matching Rf values in identical solvent prove same pigment: 0.65 matches Dye Works Acid Emerald, clearing Recycler (0.85)!'
    },
    {
      id: 'c4_q5',
      type: 'pick',
      dir: 'method-to-variables',
      obj: ['Ai'],
      prompt: 'Choose the right term for each physical separation output.',
      text: 'During filtration, insoluble copper specks remain trapped as {0}, while pure liquid collected from condensation during distillation is the {1}. Separating soluble pigments by differential speed along wet paper is {2}.',
      picks: [
        { options: ['filtrate', 'residue'], answer: 1 },
        { options: ['distillate', 'solvent front'], answer: 0 },
        { options: ['magnetism', 'chromatography'], answer: 1 }
      ],
      model: 'residue · distillate · chromatography',
      feedback: 'Trapped solid = residue; condensed pure liquid = distillate; separated pigments = chromatography.'
    },
    {
      id: 'c4_q6',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Aii', 'Aiii', 'Cii'],
      prompt: 'Explain why matching Rf = 0.65 works reliably even if one strip ran 10 cm and another strip ran 8 cm.',
      words: ['Rf', 'ratio', 'solvent front', 'distance', 'speed'],
      minWords: 12,
      checklist: [
        'States Rf is the ratio spot distance ÷ solvent front distance',
        'Explains both distances grow proportionally on longer paper strips',
        'Concludes the same pigment keeps the same constant Rf between 0 and 1'
      ],
      model: 'Rf is the dimensionless ratio of spot distance divided by solvent front distance. Even if solvent climbs further on a longer strip, each dye advances in the same proportion, keeping its Rf speed fingerprint constant at 0.65.',
      feedback: 'Exact scientific reasoning: proportions cancel strip length differences!'
    }
  ];

  RIV.chapters.push({
    id: 'ch4',
    num: 4,
    badge: '🧪',
    title: 'The Forensic Bench',
    minutes: 30,
    suspectEliminated: 'The Metal Recycler',
    goal: 'Order separation methods, measure chromatography Rf ratios manually, and eliminate Metal Recycler.',
    vocab: ['filtration', 'filtrate', 'residue', 'distillation', 'distillate', 'chromatography', 'retention factor', 'Rf'],
    misconceptions: [
      'Using pen/marker instead of pencil for the chromatogram baseline',
      'Dividing solvent distance by spot distance (yielding Rf > 1)',
      'Confusing filtrate and distillate'
    ],
    stepsList: ['1. Science', '2. Order & CER', '3. Solve Board', '4. Check'],
    cerItems: [CER_ITEM],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('ch4.sci', { runPct: 100, rulerCm: 5.2, dRiv: '', dSol: '', rfRiv: '', checked: false });
      const save = () => store.set('ch4.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      host.innerHTML = `
        <div id="ch4VanceBrief"></div>
        <div id="ch4KeyWords"></div>
        <div class="part-divider">📏 Part 2 · Paper Chromatography Strip &amp; Interactive cm Ruler</div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>Measure River Dye vs Suspect Ink Strips Yourself</span>
            <span class="sh-pill ${st.checked ? 'done' : 'info'}">Manual Rf Measurement</span>
          </div>
          <div class="noir-body">
            <div class="lab-split">
              <div>
                <canvas id="c4StripCv" width="460" height="270" class="lab-canvas"></canvas>
                <div style="display:grid;gap:8px;margin-top:8px">
                  <label><strong>1. Solvent Climb Progress:</strong> <span id="c4ClimbLbl">${st.runPct}%</span>
                    <input type="range" id="c4ClimbRng" min="0" max="100" step="10" value="${st.runPct}" style="width:100%">
                  </label>
                  <label><strong>2. Slide Forensic cm Ruler (from pencil baseline 0.0 cm):</strong> <span id="c4RulLbl">${Number(st.rulerCm).toFixed(1)} cm</span>
                    <input type="range" id="c4RulRng" min="0" max="9" step="0.1" value="${st.rulerCm}" style="width:100%">
                  </label>
                </div>
                <div class="auto-log-note">📓 Running the strip and sliding your ruler logs measurement evidence automatically in the Case Journal.</div>
              </div>

              <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
                <strong>Type Your Measured Ruler Values (NEVER auto-filled!):</strong>
                <div style="display:grid;gap:8px;margin-top:8px">
                  <label style="font-size:.9rem"><strong>River Dye Spot Height d_spot (cm):</strong>
                    <input id="c4InpSpot" type="number" step="0.1" value="${WAB.core.esc(st.dRiv)}" placeholder="Measure with ruler" ${st.checked ? 'disabled' : ''} style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                  </label>
                  <label style="font-size:.9rem"><strong>Solvent Front Height d_solvent (cm):</strong>
                    <input id="c4InpSol" type="number" step="0.1" value="${WAB.core.esc(st.dSol)}" placeholder="Top water edge cm" ${st.checked ? 'disabled' : ''} style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                  </label>
                  <label style="font-size:.9rem"><strong>Calculated River Rf (d_spot ÷ d_solvent):</strong>
                    <input id="c4InpRf" type="number" step="0.01" value="${WAB.core.esc(st.rfRiv)}" placeholder="Enter 2 decimal value" ${st.checked ? 'disabled' : ''} style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                  </label>
                </div>
                <div id="c4ObsFb" style="margin-top:8px"></div>
                <button type="button" class="btn primary mini" id="c4ObsBtn" style="margin-top:8px" ${st.checked ? 'disabled' : ''}>
                  ${st.checked ? '✓ Measurements Checked' : 'Check Measurements'}
                </button>
              </div>
            </div>
            <div id="c4NextWrap" style="margin-top:12px"></div>
          </div>
        </div>`;

      RIV.teach.ch4SeparationRfGuide(host.querySelector('#ch4VanceBrief'), store);
      RIV.widgets.renderKeyWordsCard(host.querySelector('#ch4KeyWords'), [
        { term: 'Filtration', def: 'Traps insoluble residue solids on paper while clear filtrate passes through.' },
        { term: 'Distillation', def: 'Boils solution and cools pure vapour into liquid distillate.' },
        { term: 'Chromatography & Rf', def: 'Separates dissolved dyes; Rf = spot distance ÷ solvent front distance.' }
      ]);

      function drawChrom(pct, rul) {
        const cv = host.querySelector('#c4StripCv');
        if (!cv) return;
        const ctx = cv.getContext('2d');
        const frac = pct / 100;
        const baseY = 232, pxPerCm = 22.5;
        ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, 460, 270);
        // Filter paper sheet
        ctx.fillStyle = '#faf7ef'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.fillRect(62, 22, 316, 232); ctx.strokeRect(62, 22, 316, 232);
        // Pencil baseline
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(64, baseY); ctx.lineTo(376, baseY); ctx.stroke();
        // Solvent front
        const frontCm = 8.0 * frac;
        const frontY = baseY - frontCm * pxPerCm;
        ctx.strokeStyle = '#0891b2'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(64, frontY); ctx.lineTo(376, frontY); ctx.stroke();
        ctx.setLineDash([]);
        // 4 dye lanes
        const lanes = [
          { x: 102, cm: 5.2, col: '#22c55e', lbl: 'River' },
          { x: 180, cm: 2.4, col: '#f59e0b', lbl: 'Farm' },
          { x: 258, cm: 6.8, col: '#06b6d4', lbl: 'Recycler' },
          { x: 336, cm: 5.2, col: '#16a34a', lbl: 'Dye Works' }
        ];
        lanes.forEach(ln => {
          const sy = baseY - (ln.cm * frac) * pxPerCm;
          ctx.fillStyle = ln.col;
          ctx.beginPath(); ctx.arc(ln.x, sy, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px system-ui,sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(ln.lbl, ln.x, 248);
        });
        // Sliding Ruler on right side
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(386, 24, 62, 226);
        for (let cm = 0; cm <= 9; cm++) {
          const y = baseY - cm * pxPerCm;
          ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(386, y); ctx.lineTo(400, y); ctx.stroke();
          ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 9.5px monospace'; ctx.textAlign = 'left';
          ctx.fillText(`${cm}`, 405, y + 3);
        }
        // Interactive sliding cursor line
        const ry = baseY - rul * pxPerCm;
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(62, ry); ctx.lineTo(448, ry); ctx.stroke();
        const badgeY = Math.max(24, ry - 18);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(280, badgeY, 92, 16);
        ctx.fillStyle = '#fecaca'; ctx.font = 'bold 9.5px monospace'; ctx.textAlign = 'center';
        ctx.fillText(`Ruler: ${rul.toFixed(1)} cm`, 326, badgeY + 11.5);
      }
      drawChrom(st.runPct, Number(st.rulerCm));

      if (st.checked) {
        store.set('progress.c_4.scienceDone', true);
        host.querySelector('#c4ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Verified: Rf = 0.65!</strong> 5.2 cm ÷ 8.0 cm matches Acid Emerald Dye Works, whereas Metal Recycler Coolant measured 6.8 ÷ 8.0 = 0.85!</div>`;
        host.querySelector('#c4NextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Chromatography measurements complete! Next: order separation & draft CER.</span><button type="button" class="btn primary mini" id="c4ToCase">Next: 2. Order &amp; CER →</button></div>`;
        host.querySelector('#c4ToCase').addEventListener('click', () => api.setStage('case'));
      }

      host.querySelector('#c4ClimbRng').addEventListener('input', e => {
        st.runPct = Number(e.target.value);
        host.querySelector('#c4ClimbLbl').textContent = `${st.runPct}%`;
        drawChrom(st.runPct, Number(st.rulerCm));
        save();
        if (st.runPct === 100) autoLog('ch4:fullrun', 'Ch 4 Chromatogram Complete', 'Developed all 4 lanes to full 8.0 cm solvent front.', ['8.0 cm front']);
      });
      host.querySelector('#c4RulRng').addEventListener('input', e => {
        st.rulerCm = Number(e.target.value);
        host.querySelector('#c4RulLbl').textContent = `${st.rulerCm.toFixed(1)} cm`;
        drawChrom(st.runPct, st.rulerCm);
        save();
      });
      host.querySelector('#c4InpSpot')?.addEventListener('input', e => { st.dRiv = e.target.value; save(); });
      host.querySelector('#c4InpSol')?.addEventListener('input', e => { st.dSol = e.target.value; save(); });
      host.querySelector('#c4InpRf')?.addEventListener('input', e => { st.rfRiv = e.target.value; save(); });
      host.querySelector('#c4ObsBtn')?.addEventListener('click', () => {
        if (st.runPct < 100) {
          host.querySelector('#c4ObsFb').innerHTML = `<div class="q-fb bad">Slide Solvent Climb Progress to 100% first!</div>`;
          return;
        }
        const s = Number(st.dRiv), f = Number(st.dSol), rf = Number(st.rfRiv);
        if (Math.abs(s - 5.2) > 0.25 || Math.abs(f - 8.0) > 0.25 || Math.abs(rf - 0.65) > 0.03) {
          host.querySelector('#c4ObsFb').innerHTML = `<div class="q-fb bad">Use the red cm ruler line to read the River spot (5.2 cm) and top Solvent Front (8.0 cm), then divide 5.2 ÷ 8.0!</div>`;
          WAB.core.toast('Check your ruler measurement and Rf division.', 'bad');
          return;
        }
        st.checked = true; save();
        WAB.core.toast('Rf measurements confirmed & saved!', 'good');
        api.refreshProgress();
      });
    },

    renderCaseFile(host, api) {
      const store = api.store;
      const st = store.get('ch4.missing', { pick: null, locked: false });
      const sc = WAB.scaffolding.createScaffoldController({ store, scopeKey: 'lv_ch4_cer', gradeMode: 'G78' });

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🔧 Method Audit · Spot the Missing Separation Step</span>
            <span class="sh-pill ${st.locked ? 'done' : 'todo'}">${st.locked ? '✓ Step Spotted' : 'Inspect Pipeline'}</span>
          </div>
          <div class="noir-body">
            <p>Jordan tried to drop raw muddy Copper+River Water directly onto delicate chromatography paper and clogged every pore with copper dust. Which missing step must go FIRST before chromatography?</p>
            <div style="display:grid;gap:6px;margin:8px 0">
              ${[
                ['filter', 'Filtration — trap insoluble copper specks as residue so clean filtrate runs up the paper'],
                ['magnet', 'Pass a steel magnet over dry paper — copper is magnetic'],
                ['boil_all', 'Boil away all water first until dry soot forms']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-c4m="${id}" ${st.locked ? 'disabled' : ''} style="justify-content:flex-start;text-align:left">${lbl}</button>`).join('')}
            </div>
            <div id="c4MisFb"></div>
            ${!st.locked ? `<button type="button" class="btn primary mini" id="c4MisBtn">Check Missing Step</button>` : ''}
          </div>
        </div>
        <div id="c4CerHost"></div>
        <div id="c4CaseNext" style="margin-top:12px"></div>`;

      const checkDone = () => {
        const curCer = store.get('literacy.cer.c4_cer', {});
        const done = !!(st.locked && curCer.writeLocked);
        store.set('progress.c_4.caseDone', done);
        if (done) {
          host.querySelector('#c4CaseNext').innerHTML = `<div class="sh-banner good"><span>✓ Method &amp; CER Done! Now eliminate Metal Recycler.</span><button type="button" class="btn primary mini" id="c4ToSolve">Next: 3. Solve Board →</button></div>`;
          host.querySelector('#c4ToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      if (st.locked) {
        host.querySelector('#c4MisFb').innerHTML = `<div class="q-fb good"><strong>✓ Correct: Filtration!</strong> Filtering removes solid copper flakes cleanly before chromatography (and note copper is non-magnetic!).</div>`;
      }
      host.querySelectorAll('[data-c4m]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.c4m; store.set('ch4.missing', st);
        host.querySelectorAll('[data-c4m]').forEach(x => x.classList.toggle('primary', x.dataset.c4m === st.pick));
      }));
      host.querySelector('#c4MisBtn')?.addEventListener('click', () => {
        if (st.pick !== 'filter') {
          host.querySelector('#c4MisFb').innerHTML = `<div class="q-fb bad">Copper metal is non-magnetic! Think which simple paper funnel removes insoluble solids first.</div>`;
          return;
        }
        st.locked = true; store.set('ch4.missing', st);
        api.refreshProgress();
      });

      WAB.literacy.renderCERBuilder('#c4CerHost', {
        ...CER_ITEM,
        evidenceTable: RF_TABLE,
        sentences: [
          { text: 'Metal Recycler is cleared because its coolant spot gave Rf = 0.85, whereas the Silver River green dye matched Dye Works Acid Emerald at Rf = 0.65.', role: 'claim', why: 'States elimination claim backed by two Rf figures.' },
          { text: 'Measured distances from pencil baseline gave 5.2 cm ÷ 8.0 cm (Rf = 0.65) for both River Toxin and Dye Works Acid Emerald, compared to 6.8 cm ÷ 8.0 cm (Rf = 0.85) for Coolant.', role: 'evidence', why: 'Provides both exact cm readings and calculated Rf comparisons.' },
          { text: 'Because different pigments have unique attractions to water vs paper fibers, only chemically identical dye molecules travel at the same Rf ratio.', role: 'reasoning', why: 'Explains why matching Rf identifies the exact pigment.' }
        ],
        critique: {
          prompt: 'Which CER paragraph explains the chromatography match better?',
          paragraphs: [
            'I picked Dye Works because they both looked green on the screen.',
            'Filtering copper leaves filtrate with Rf = 0.65 (5.2 ÷ 8.0 cm), matching Dye Works Acid Emerald and ruling out Metal Recycler Coolant at Rf = 0.85.'
          ],
          strongIdx: 1,
          why: 'Quantitative Rf = 0.65 vs 0.85 proves pigment identity even when two dyes both look greenish.'
        },
        starters: ['Claim & Evidence:', 'Reasoning:']
      }, { store, scaffold: sc, onUpdate: checkDone });
      checkDone();
    },

    renderSolve(host, api) {
      const st = api.store.get('ch4.solve', { pick: null, solved: false });
      const save = () => api.store.set('ch4.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🗂️ Solve Stage 4 · Narrow Down to The Dye Works!</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Recycler Eliminated' : 'Pending Verdict'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch4_forensic_chain')}</div>
            <p>With Nadia Okafor's <strong>Metal Recycler</strong> coolant measuring <strong>Rf = 0.85</strong> instead of <strong>0.65</strong>, select the valid verdict update:</p>
            <div style="display:grid;gap:8px;margin:10px 0">
              ${[
                ['wrong1', 'Convict Metal Recycler immediately because copper was found next to their pipe'],
                ['right', 'Stamp Metal Recycler CLEARED (coolant Rf 0.85 ≠ 0.65) — leaving Emerald Dye Works (Rf 0.65) as the prime suspect!'],
                ['wrong2', 'Stop chromatography because water evaporates faster than dissolved pigments']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-c4s="${id}" ${st.solved ? 'disabled' : ''} style="justify-content:flex-start;text-align:left">${lbl}</button>`).join('')}
            </div>
            <div id="c4SolveFb"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c4SolveBtn" style="margin-top:8px">Stamp Metal Recycler CLEARED →</button>`
              : `<div class="sh-banner good" style="margin-top:8px"><span>✓ 4 Suspects CLEARED! Next: prove exact midnight dumping time in Ch 5!</span><button type="button" class="btn primary mini" id="c4ToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-c4s]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.c4s; save();
        host.querySelectorAll('[data-c4s]').forEach(x => x.classList.toggle('primary', x.dataset.c4s === st.pick));
      }));
      host.querySelector('#c4SolveBtn')?.addEventListener('click', () => {
        if (st.pick !== 'right') {
          host.querySelector('#c4SolveFb').innerHTML = `<div class="q-fb bad">Compare Coolant Rf 0.85 vs River Toxin &amp; Dye Works Rf 0.65!</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_4.solveDone', true);
        WAB.core.toast('Metal Recycler stamped CLEARED! Prime suspect narrowed to The Dye Works!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c4ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
