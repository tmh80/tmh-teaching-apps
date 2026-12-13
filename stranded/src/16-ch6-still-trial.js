/* ==========================================================================
   Chapter 6: The Still Trial — Full Fair-Test Investigation (No Word Bank Hyp)
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const IV_CONFIGS = {
    area: {
      label: 'Dish surface area (cm²)',
      xCol: 'Surface area (cm²)',
      groups: [
        { val: '30', name: '30 cm² (Narrow)', base: 14, trials: [13.6, 14.4, 14.0] },
        { val: '60', name: '60 cm² (Medium)', base: 28, trials: [27.4, 28.5, 28.1] },
        { val: '90', name: '90 cm² (Wide)',   base: 42, trials: [41.5, 42.6, 41.9] }
      ],
      cvs: 'Water temperature (45 °C), starting seawater (100 mL), time (10 min), air movement'
    },
    temp: {
      label: 'Water temperature (°C)',
      xCol: 'Water temperature (°C)',
      groups: [
        { val: '25', name: '25 °C (Cool)', base: 12, trials: [11.8, 12.3, 11.9] },
        { val: '45', name: '45 °C (Warm)', base: 27, trials: [26.6, 27.4, 27.0] },
        { val: '65', name: '65 °C (Hot)',  base: 45, trials: [44.2, 45.6, 45.2] }
      ],
      cvs: 'Dish surface area (60 cm²), starting seawater (100 mL), time (10 min), air movement'
    }
  };

  function cylinderSVG(ml) {
    const W = 130, H = 190, y0 = 170, hMax = 135;
    const fillH = Math.max(2, Math.min(hMax, (ml / 60) * hMax));
    let marks = '';
    for (let v = 0; v <= 60; v += 5) {
      const y = y0 - (v / 60) * hMax;
      const major = v % 10 === 0;
      marks += `<line x1="42" y1="${y}" x2="${v % 20 === 0 ? 64 : major ? 57 : 50}" y2="${y}" stroke="#1e2420" stroke-width="${v % 20 === 0 ? 2 : major ? 1.4 : 0.9}"/>`;
      if (v % 10 === 0) marks += `<text x="37" y="${y + 4}" text-anchor="end" font-size="${v % 20 === 0 ? 11 : 9}" font-weight="${v % 20 === 0 ? 700 : 400}" fill="#1e2420">${v}</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:130px;background:#fffaf0;border:1.5px solid var(--line);border-radius:10px" aria-label="Graduated cylinder reading">
      <text x="16" y="16" font-size="10" font-weight="700" fill="#246f8c">mL</text>
      <rect x="42" y="${y0 - hMax}" width="46" height="${hMax}" fill="#eef6fa" stroke="#526570" stroke-width="2" rx="4"/>
      <rect x="44" y="${y0 - fillH}" width="42" height="${fillH}" fill="#5cc2eb" opacity=".82"/>
      ${marks}
    </svg>`;
  }

  const CHAPTER_6 = {
    num: 6,
    id: 'ch6_still_trial',
    title: 'The Still Trial',
    sprite: 'multi_still',
    minutes: 35,
    hook: 'Design and run a full fair-test investigation on evaporation rate so your upgraded still yields enough fresh water daily.',
    skillLabel: 'Full Fair-Test Investigation',
    skillTab: 'Investigation',
    unlockName: 'Upgraded Multi-Stage Still',
    goal: 'Plan a fair test with one independent variable, write a full prediction without a word bank, record 3 trials with averages, graph the results, and evaluate a limitation.',
    vocab: ['fair test', 'independent variable', 'dependent variable', 'control variable', 'surface area', 'evaporation rate', 'prediction', 'limitation', 'improvement'],
    misconceptions: ['m_two_vars', 'm_evap_gone'],

    getExtraBlocks(store) {
      const ivKey = store.get('ch6.iv', 'area');
      const iv = IV_CONFIGS[ivKey] || IV_CONFIGS.area;
      const tbl = store.get('ch6.trials', {});
      const { esc } = WAB.core;

      const tableRows = iv.groups.map((g, gi) => {
        const r = tbl[gi] || {};
        return `<tr><td>${esc(g.val)}</td><td class="ws-blue">${esc(r.t1 || '—')}</td><td class="ws-blue">${esc(r.t2 || '—')}</td><td class="ws-blue">${esc(r.t3 || '—')}</td><td class="ws-blue">${esc(r.avg || '—')}</td></tr>`;
      }).join('');

      return [
        STR.widgets.getHypothesisBlock(
          store,
          'ch6_still_hyp',
          'Investigation Prediction (No Word Bank)',
          `If I increase the ${iv.label.toLowerCase()}, then the average volume of water evaporated in 10 minutes will increase because more water particles have energy/surface space to escape into the air.`
        ),
        {
          title: 'Investigation Data Table',
          studentHTML: `<table class="sh-data-table"><thead><tr><th>${esc(iv.xCol)}</th><th>Trial 1 (mL)</th><th>Trial 2 (mL)</th><th>Trial 3 (mL)</th><th>Average (mL)</th></tr></thead><tbody>${tableRows}</tbody></table>`,
          blankHTML: `<table class="sh-data-table"><thead><tr><th>${esc(iv.xCol)}</th><th>T1 (mL)</th><th>T2 (mL)</th><th>T3 (mL)</th><th>Average (mL)</th></tr></thead><tbody><tr><td>Group 1</td><td></td><td></td><td></td><td></td></tr><tr><td>Group 2</td><td></td><td></td><td></td><td></td></tr><tr><td>Group 3</td><td></td><td></td><td></td><td></td></tr></tbody></table>`,
          keyHTML: `<div style="color:var(--good)"><strong>Example values (${esc(iv.xCol)}):</strong> ${iv.groups.map(g => `${g.val} → ${g.base} mL`).join('; ')} (students' averages match their trials).</div>`
        },
        STR.widgets.getGraphBlock(
          store,
          'ch6.graph',
          'Evaporation Investigation Graph',
          `Scatter graph with ${iv.xCol} on x-axis and Average Water Evaporated (mL) on y-axis showing a clear positive upward trend.`
        ),
        STR.widgets.getEvalBlock(
          store,
          'ch6_still_eval',
          'Fair-Test Evaluation (Limitation & Improvement)',
          'Limitation: Changing island breezes blew unevenly over the trays during the 10 minutes. Improvement: Place cardboard windbreaks of identical height around every tray so airflow stays a steady control variable.'
        )
      ];
    },

    renderLearn(host, api) {
      const { esc, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch6.learn', {
        ranBroken: false,
        brokenAns: null,
        brokenLocked: false,
        ranFixed: false,
        keyGap: '',
        keyLocked: false
      });

      function save() { store.set('ch6.learn', st); }

      function draw() {
        const done = st.ranBroken && st.brokenLocked && st.ranFixed && st.keyLocked;
        if (done) store.set('progress.ch6.learnDone', true);
        api.refreshProgress();

        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “Our class needs much more fresh water every day! Explore <strong>Arthur's fair-test and rate notes</strong> first, then compare Test A and Test B below.”
          </div>
          <div id="c6LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(6, ['fair test', 'surface area', 'evaporation rate', 'mean', 'limitation'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Spot Unfair Tests</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Fair Test Demo</span>
          </div>

          <div class="wood-panel">
            <div class="wood-head"><span>Step 1 · Break vs Fix the Fair Test</span></div>
            <div class="wood-body">
              <div class="bench-grid">
                <div class="sh-card" style="margin:0">
                  <strong>❌ Test A (Unfair — 2 variables changed!)</strong>
                  <p style="font-size:.9rem;margin:6px 0">Tray 1: <strong>Narrow (30 cm²)</strong> + <strong>Cool (25 °C)</strong><br>Tray 2: <strong>Wide (90 cm²)</strong> + <strong>Hot (65 °C)</strong></p>
                  <button type="button" class="btn mini primary" id="c6RunBroken">▶ Run Unfair Test</button>
                  ${st.ranBroken ? `<div class="q-fb bad" style="margin-top:8px">Tray 1 evaporated <strong>9 mL</strong>; Tray 2 evaporated <strong>54 mL</strong> — but was it because Tray 2 was wider OR hotter?!</div>` : ''}
                </div>
                <div class="sh-card" style="margin:0">
                  <strong>✅ Test B (Fair — only 1 variable changed!)</strong>
                  <p style="font-size:.9rem;margin:6px 0">Tray 1: <strong>Narrow (30 cm²)</strong> + <strong>45 °C</strong><br>Tray 2: <strong>Wide (90 cm²)</strong> + <strong>45 °C</strong></p>
                  <button type="button" class="btn mini primary" id="c6RunFixed">▶ Run Fair Test</button>
                  ${st.ranFixed ? `<div class="q-fb good" style="margin-top:8px">Tray 1 evaporated <strong>14 mL</strong> (evaporation rate = 1.4 mL/min); Tray 2 evaporated <strong>42 mL</strong> (4.2 mL/min). Since both stayed at 45 °C, surface area caused the higher evaporation rate!</div>` : ''}
                </div>
              </div>
              <div class="auto-log-note">✓ Demo runs auto-save to your Journal.</div>
            </div>
          </div>

          <div class="sh-card ${st.brokenLocked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Step 2 · Quick Check on Unfair Tests</strong>
              <span class="sh-pill ${st.brokenLocked ? 'done' : 'todo'}">${st.brokenLocked ? '✓ Done' : 'To do'}</span>
            </div>
            <p>Why couldn't Tara draw a valid conclusion from Test A?</p>
            <div class="q-opts">
              ${WAB.core.shuffled([
                'Because valid solar stills can only evaporate rainwater at freezing temperatures below 0 °C.',
                'Because wide trays only work when you test 1 tray once instead of repeating 3 trials.',
                'Because changing both dish width and temperature at the same time makes it impossible to tell which variable caused the extra evaporation.',
                'Because changing two helpful variables together saves camp time and still shows which wide tray works better.'
              ].map((o, i) => ({ o, i })), 611).map(({ o, i }) => {
                const sel = st.brokenAns === i;
                let cls = sel ? 'selected' : '';
                if (st.brokenLocked) cls = sel ? (i === 2 ? 'right' : 'wrong') : (i === 2 ? 'reveal-right' : '');
                return `<button type="button" class="q-opt ${cls}" data-c6ba="${i}" ${st.brokenLocked ? 'disabled' : ''}>${esc(o)}</button>`;
              }).join('')}
            </div>
            ${!st.brokenLocked ? `<button type="button" class="btn primary mini" id="c6BaBtn">Check answer</button>` : ''}
          </div>

          <div class="sh-key-idea">
            <div><strong>Key Idea:</strong> When measuring <strong>evaporation rate</strong> (mL evaporated per minute), a fair test changes only <input type="text" id="c6KeyInp" value="${esc(st.keyGap)}" placeholder="number..." style="width:90px;padding:3px 7px;border:1.5px solid var(--accent);border-radius:6px" ${st.keyLocked ? 'disabled' : ''}> independent variable at a time, keeps all control variables steady, and repeats 3 trials to calculate a reliable average.</div>
            <div style="font-size:.84rem;color:var(--muted);margin-top:6px">Look back at <strong>🔑 Key Words to Know</strong> above to review these terms.</div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c6KeyBtn" style="margin-top:8px">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Correct! Change only <strong>one</strong> variable at a time.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ Fair-testing rules mastered! Next: run your full Still Trial investigation.</span>
              <button type="button" class="btn primary mini" id="c6ToAct">Next: Full Investigation →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch6FairRate(host.querySelector('#c6LeoLesson'), store);

        host.querySelector('#c6RunBroken')?.addEventListener('click', () => {
          st.ranBroken = true; save();
          api.recordRun('Ch 6 Unfair Test Demo', 'Narrow+Cool evaporated 9 mL; Wide+Hot evaporated 54 mL (two IVs changed — inconclusive!).', ['Unfair test']);
          draw();
        });
        host.querySelector('#c6RunFixed')?.addEventListener('click', () => {
          st.ranFixed = true; save();
          api.recordRun('Ch 6 Fair Test Demo', 'Keeping 45 °C constant showed 90 cm² tray evaporated 42 mL vs 14 mL for 30 cm².', ['Fair test']);
          draw();
        });
        host.querySelectorAll('[data-c6ba]').forEach(b => b.addEventListener('click', () => { st.brokenAns = Number(b.dataset.c6ba); save(); draw(); }));
        host.querySelector('#c6BaBtn')?.addEventListener('click', () => {
          if (st.brokenAns == null) { toast('Pick an option first.'); return; }
          st.brokenLocked = true; save(); draw();
        });
        host.querySelector('#c6KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
        host.querySelector('#c6KeyBtn')?.addEventListener('click', () => {
          if (!WAB.questions.matchSynonym(st.keyGap, ['one', '1', 'a single'])) {
            toast('Not quite — think about how many independent variables a fair test changes at a time.', 'bad'); return;
          }
          st.keyLocked = true; save(); draw();
        });
        host.querySelector('#c6ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }
      draw();
    },

    renderActivity(host, api) {
      const { esc, parseNum, near, toast } = WAB.core;
      const store = api.store;
      let ivKey = store.get('ch6.iv', 'area');
      const iv = IV_CONFIGS[ivKey] || IV_CONFIGS.area;
      const simSt = store.get('ch6.sim', { run: {}, curGroup: 0, curTrial: 0 });
      const trialTbl = store.get('ch6.trials', { 0: { t1: '', t2: '', t3: '', avg: '' }, 1: { t1: '', t2: '', t3: '', avg: '' }, 2: { t1: '', t2: '', t3: '', avg: '' }, checked: false });

      function buildGraphTable() {
        return {
          cols: [iv.xCol, 'Average evaporated (mL)'],
          rows: iv.groups.map((g, gi) => {
            const avg = parseNum(trialTbl[gi]?.avg);
            return [g.val, trialTbl.checked && !isNaN(avg) ? String(avg) : ''];
          }),
          defaultType: 'scatter'
        };
      }

      host.innerHTML = `
        <div class="wood-panel">
          <div class="wood-head"><span>1 · Choose Your Independent Variable</span></div>
          <div class="wood-body">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn mini ${ivKey === 'area' ? 'primary' : ''}" data-c6iv="area">Dish Surface Area (cm²)</button>
              <button type="button" class="btn mini ${ivKey === 'temp' ? 'primary' : ''}" data-c6iv="temp">Water Temperature (°C)</button>
            </div>
            <p style="font-size:.9rem;color:var(--muted);margin:8px 0 0"><strong>Control variables kept constant:</strong> ${esc(iv.cvs)}</p>
          </div>
        </div>

        <div id="c6HypHost"></div>

        <div class="wood-panel">
          <div class="wood-head"><span>2 · Run 3×3 Evaporation Trials & Type Your Averages</span><span id="c6TblPill" class="sh-pill ${trialTbl.checked ? 'done' : 'todo'}">${trialTbl.checked ? '✓ Checked' : 'To do'}</span></div>
          <div class="wood-body">
            <div class="bench-grid">
              <div>
                <p>Select group and trial, run the 10-minute still, then read the graduated cylinder and type your measurements + averages using the 🧮 Calculator:</p>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                  ${iv.groups.map((g, gi) => `<button type="button" class="btn mini ${simSt.curGroup === gi ? 'primary' : ''}" data-c6g="${gi}">${esc(g.name)}</button>`).join('')}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                  ${[0, 1, 2].map(ti => {
                    const k = `${ivKey}_${simSt.curGroup}_${ti}`;
                    return `<button type="button" class="btn mini ${simSt.curTrial === ti ? 'primary' : ''}" data-c6t="${ti}">Trial ${ti + 1} ${simSt.run[k] ? '✓' : ''}</button>`;
                  }).join('')}
                  <button type="button" class="btn primary mini" id="c6SimRun">▶ Run Trial</button>
                </div>
                <div class="sh-data-table-wrap">
                  <table class="sh-data-table">
                    <thead><tr><th>${esc(iv.xCol)}</th><th>T1 (mL)</th><th>T2 (mL)</th><th>T3 (mL)</th><th>Average / Mean (mL)</th></tr></thead>
                    <tbody>
                      ${iv.groups.map((g, gi) => {
                        const row = trialTbl[gi] || {};
                        return `<tr>
                          <td>${esc(g.val)}</td>
                          <td><input type="text" data-c6cell="${gi}:t1" value="${esc(row.t1 || '')}" style="width:54px;padding:3px"></td>
                          <td><input type="text" data-c6cell="${gi}:t2" value="${esc(row.t2 || '')}" style="width:54px;padding:3px"></td>
                          <td><input type="text" data-c6cell="${gi}:t3" value="${esc(row.t3 || '')}" style="width:54px;padding:3px"></td>
                          <td><input type="text" data-c6cell="${gi}:avg" value="${esc(row.avg || '')}" style="width:60px;padding:3px;font-weight:700"></td>
                        </tr>`;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
                <button type="button" class="btn primary mini" id="c6CheckTbl">Check trials & averages</button>
              </div>
              <div style="text-align:center" id="c6CylHost">
                ${(() => {
                  const k = `${ivKey}_${simSt.curGroup}_${simSt.curTrial}`;
                  const v = simSt.run[k];
                  return v != null
                    ? `<div><strong>Group: ${esc(iv.groups[simSt.curGroup].name)} · Trial ${simSt.curTrial + 1}</strong><div style="margin-top:8px">${cylinderSVG(v)}</div><div style="font-size:.86rem;color:var(--muted);margin-top:4px">Read the water level (mL)</div></div>`
                    : `<div style="padding:32px 12px;border:1.5px dashed var(--line);border-radius:10px;color:var(--muted)">Press <strong>▶ Run Trial</strong> to collect 10 minutes of water in the cylinder.</div>`;
                })()}
              </div>
            </div>
          </div>
        </div>

        <div class="wood-panel">
          <div class="wood-head"><span>3 · Graph Your Averages</span><span id="c6GrPill" class="sh-pill todo">To do</span></div>
          <div class="wood-body"><div id="c6GraphHost"></div></div>
        </div>

        <div id="c6EvalHost"></div>
        <div id="c6ActNext"></div>`;

      let graphCtrl = null;
      const checkAllDone = () => {
        const hyp = store.get('hyp.ch6_still_hyp', {});
        const hypOk = !!(hyp.ifPart && hyp.thenPart && hyp.becausePart && hyp.checked);
        const tblOk = !!trialTbl.checked;
        const gOk = graphCtrl ? graphCtrl.isDone() : false;
        const gPill = host.querySelector('#c6GrPill');
        if (gPill) {
          gPill.className = 'sh-pill ' + (gOk ? 'done' : 'todo');
          gPill.textContent = gOk ? '✓ Graph complete' : 'To do';
        }
        const ev = store.get('eval.ch6_still_eval', {});
        const evOk = !!(ev.limitation && ev.improvement && ev.checked);
        if (hypOk && tblOk && gOk && evOk) {
          store.set('progress.ch6.activityDone', true);
          api.refreshProgress();
          host.querySelector('#c6ActNext').innerHTML = `
            <div class="sh-banner good">
              <span>✓ Full fair-test investigation complete! Apply what you found to upgrade the Multi-Stage Still.</span>
              <button type="button" class="btn primary mini" id="c6ToBuild">Next: Build Multi-Stage Still →</button>
            </div>`;
          host.querySelector('#c6ToBuild').addEventListener('click', () => api.setStage('build'));
        }
      };

      STR.widgets.renderHypothesisBuilder('#c6HypHost', {
        id: 'ch6_still_hyp',
        wordBank: false,
        prompt: `Write a testable prediction for testing "${iv.label}" (no word bank in Chapter 6!):`,
        model: `If I increase the ${iv.label.toLowerCase()}, then more mL of water will evaporate in 10 minutes because water particles gain more opportunity to escape the liquid surface into the air.`
      }, { store, onUpdate: checkAllDone });

      graphCtrl = WAB.graphMaker.create(host.querySelector('#c6GraphHost'), {
        store,
        storeKey: 'ch6.graph',
        initialTable: buildGraphTable(),
        syncTable: true,
        onUpdate: checkAllDone
      });
      api.onCleanup && api.onCleanup(() => graphCtrl && graphCtrl.destroy());

      STR.widgets.renderEvaluationCard('#c6EvalHost', {
        id: 'ch6_still_eval',
        prompt: 'Identify one practical limitation from the Still Trial (something hard to control or measure outdoors) and suggest one concrete improvement.',
        words: ['control variable', 'fair test', 'accurate', 'wind', 'repeat'],
        model: 'Limitation: Island breeze gusts blew faster across some dishes than others during the 10-minute wait. Improvement: Put cardboard windshields around all three dishes so air speed stays a steady control variable.'
      }, { store, onUpdate: checkAllDone });

      host.querySelectorAll('[data-c6iv]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.c6iv !== ivKey) {
          store.set('ch6.iv', b.dataset.c6iv);
          store.set('ch6.trials', { 0: { t1: '', t2: '', t3: '', avg: '' }, 1: { t1: '', t2: '', t3: '', avg: '' }, 2: { t1: '', t2: '', t3: '', avg: '' }, checked: false });
          store.set('ch6.graph', null);
        }
        api.setStage('activity');
      }));
      host.querySelectorAll('[data-c6g]').forEach(b => b.addEventListener('click', () => {
        simSt.curGroup = Number(b.dataset.c6g); store.set('ch6.sim', simSt); api.setStage('activity');
      }));
      host.querySelectorAll('[data-c6t]').forEach(b => b.addEventListener('click', () => {
        simSt.curTrial = Number(b.dataset.c6t); store.set('ch6.sim', simSt); api.setStage('activity');
      }));
      host.querySelector('#c6SimRun')?.addEventListener('click', () => {
        const g = iv.groups[simSt.curGroup];
        const val = g.trials[simSt.curTrial];
        simSt.run[`${ivKey}_${simSt.curGroup}_${simSt.curTrial}`] = val;
        store.set('ch6.sim', simSt);
        api.recordRun(`Ch 6 Still Trial (${g.name}, T${simSt.curTrial + 1})`, `Collected ${val} mL of fresh water in 10 minutes.`, [`IV: ${g.val}`, `Trial ${simSt.curTrial + 1}: ${val} mL`]);
        api.setStage('activity');
      });
      host.querySelectorAll('[data-c6cell]').forEach(inp => inp.addEventListener('input', () => {
        const [gi, f] = inp.dataset.c6cell.split(':');
        trialTbl[gi] = trialTbl[gi] || {};
        trialTbl[gi][f] = inp.value;
        store.set('ch6.trials', trialTbl);
      }));
      host.querySelector('#c6CheckTbl')?.addEventListener('click', () => {
        for (let gi = 0; gi < 3; gi++) {
          const g = iv.groups[gi], r = trialTbl[gi] || {};
          const t1 = parseNum(r.t1), t2 = parseNum(r.t2), t3 = parseNum(r.t3), avg = parseNum(r.avg);
          if ([t1, t2, t3, avg].some(isNaN)) { toast(`Fill in all 3 trials and the average for ${g.name}.`, 'bad'); return; }
          if (!near(t1, g.trials[0], 1.2) || !near(t2, g.trials[1], 1.2) || !near(t3, g.trials[2], 1.2)) {
            toast(`Re-check your graduated cylinder reading for ${g.name} — look closely at the scale lines.`, 'bad'); return;
          }
          const expectedAvg = (t1 + t2 + t3) / 3;
          if (!near(avg, expectedAvg, 0.3)) {
            toast(`Re-check your average for ${g.name}: add your three trials together and divide by 3 using the Calculator.`, 'bad'); return;
          }
        }
        trialTbl.checked = true;
        store.set('ch6.trials', trialTbl);
        graphCtrl.updateTable(buildGraphTable());
        host.querySelector('#c6TblPill').className = 'sh-pill done';
        host.querySelector('#c6TblPill').textContent = '✓ Checked';
        toast('All trial readings and averages checked!', 'good');
        checkAllDone();
      });

      checkAllDone();
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch6.build', { pan: '', heat: '', lid: '', built: false });

      function draw() {
        const pOk = st.pan === 'wide_black';
        const hOk = st.heat === 'sheltered_sun';
        const lOk = st.lid === 'cool_double';
        const dailyYield = (pOk ? 130 : 45) + (hOk ? 90 : 30) + (lOk ? 70 : 25);
        const allOk = st.built && pOk && hOk && lOk && dailyYield >= 250;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Upgraded Multi-Stage Still (Target ≥ 250 mL/day)</span>
              <span>${STR.sprites.imgHTML('multi_still', 'Multi-Stage Still', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c6BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch6_multistill', st) : ''}</div>
              <p>Use your investigation evidence to pick parts that maximise evaporation AND condensation!</p>
              <div style="display:grid;gap:10px;margin:10px 0">
                <label class="sh-card" style="margin:0"><strong>1. Evaporation Pan Width (Surface Area):</strong>
                  <select id="c6bPan" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose pan --</option>
                    <option value="wide_black" ${st.pan === 'wide_black' ? 'selected' : ''}>Wide 90 cm² dark-lined trays</option>
                    <option value="narrow_cup" ${st.pan === 'narrow_cup' ? 'selected' : ''}>Deep narrow 25 cm² silver cup</option>
                    <option value="tiny_cap" ${st.pan === 'tiny_cap' ? 'selected' : ''}>Tiny 10 cm² plastic bottle cap</option>
                    <option value="bare_sand" ${st.pan === 'bare_sand' ? 'selected' : ''}>Unlined loose dry beach sand</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Heating & Wind Control:</strong>
                  <select id="c6bHeat" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose setup --</option>
                    <option value="sheltered_sun" ${st.heat === 'sheltered_sun' ? 'selected' : ''}>Sunny flat stone platform sheltered by low wind-walls</option>
                    <option value="shady_cave" ${st.heat === 'shady_cave' ? 'selected' : ''}>Cool shady cave floor</option>
                    <option value="windy_surf" ${st.heat === 'windy_surf' ? 'selected' : ''}>Open windy headland sprayed by cool ocean mist</option>
                    <option value="night_pit" ${st.heat === 'night_pit' ? 'selected' : ''}>Covered rock pit used only after sunset</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. Condensation Lid Design:</strong>
                  <select id="c6bLid" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose condenser --</option>
                    <option value="cool_double" ${st.lid === 'cool_double' ? 'selected' : ''}>Sloped dual clear sheets cooled with shaded wet leaves on top</option>
                    <option value="open_top" ${st.lid === 'open_top' ? 'selected' : ''}>Open pit with no lid at all</option>
                    <option value="black_cloth" ${st.lid === 'black_cloth' ? 'selected' : ''}>Heavy black canvas blanket lying flat on the sand</option>
                    <option value="cedar_plank" ${st.lid === 'cedar_plank' ? 'selected' : ''}>Opaque thick cedar plank lid</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c6BuildBtn">💧 Test Multi-Stage Still Output</button>
              ${st.built ? `
                <div class="q-fb ${dailyYield >= 250 ? 'good' : 'bad'}" style="margin-top:10px">
                  <strong>Predicted daily yield: ${dailyYield} mL/day</strong> (Target: ≥ 250 mL/day)
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Upgraded Multi-Stage Still unlocked (${dailyYield} mL/day)! Next: complete your Check.</span>
                  <button type="button" class="btn primary mini" id="c6ToCheck">Start the Check →</button>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelector('#c6bPan').addEventListener('change', e => { st.pan = e.target.value; store.set('ch6.build', st); });
        host.querySelector('#c6bHeat').addEventListener('change', e => { st.heat = e.target.value; store.set('ch6.build', st); });
        host.querySelector('#c6bLid').addEventListener('change', e => { st.lid = e.target.value; store.set('ch6.build', st); });
        host.querySelector('#c6BuildBtn').addEventListener('click', () => {
          if (!st.pan || !st.heat || !st.lid) { toast('Pick all three upgrades first.'); return; }
          st.built = true; store.set('ch6.build', st);
          const y = (st.pan === 'wide_black' ? 130 : 45) + (st.heat === 'sheltered_sun' ? 90 : 30) + (st.lid === 'cool_double' ? 70 : 25);
          if (y >= 250) {
            api.markDone('build');
            api.recordRun('Ch 6 Multi-Stage Still Built', `Achieved ${y} mL/day fresh water using wide black tray, sunny platform, and cooled condenser.`, [`${y} mL/day`]);
            toast('Multi-Stage Still unlocked!', 'good');
          } else {
            toast(`Yield ${y} mL/day is below the 250 mL/day goal — improve your parts!`, 'bad');
          }
          draw();
        });
        host.querySelector('#c6ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c6_q1',
        type: 'graph-pick',
        dir: 'text-to-data',
        obj: ['Ci', 'Aiii'],
        prompt: '<strong>Words → Graph:</strong> As dish surface area increases from 30 cm² to 90 cm² at 45 °C, average water evaporated in 10 minutes rises steadily from 14 mL to 42 mL. Which graph matches?',
        axes: { xLabel: 'Surface area (cm²)', yLabel: 'Evaporated (mL)', xTicks: ['30', '60', '90'], yTicks: ['0', '25', '50'] },
        graphs: [
          { kind: 'line', points: [[0.1, 0.28], [0.5, 0.56], [0.9, 0.84]], alt: 'Steady upward linear rise from 14 to 42 mL' },
          { kind: 'line', points: [[0.1, 0.84], [0.5, 0.56], [0.9, 0.28]], alt: 'Steady downward drop from 42 to 14 mL' },
          { kind: 'line', points: [[0.1, 0.5], [0.5, 0.5], [0.9, 0.5]], alt: 'Flat horizontal line at 25 mL' },
          { kind: 'line', points: [[0.1, 0.2], [0.5, 0.85], [0.9, 0.22]], alt: 'Peaks in the middle then drops back down' }
        ],
        answer: 0,
        model: 'The graph rising steadily from lower-left (30 cm², 14 mL) to upper-right (90 cm², 42 mL).',
        feedback: 'Wider surface area lets more water particles escape per minute, producing a steady upward trend.'
      },
      {
        id: 'c6_q2',
        type: 'reason',
        sure: true,
        dir: 'question-to-method',
        obj: ['Bi', 'Aiii'],
        prompt: '<strong>Who is right?</strong> Paola tests a wide tray in hot sunshine against a narrow tray in cool shade to save time.',
        voices: [
          { name: 'Tara', say: 'Paola changed two variables at once, so her test cannot prove which factor mattered.' },
          { name: 'Paola', say: 'Changing both at once saves time and still gives a fair conclusion about dish width.' },
          { name: 'Arthur', say: 'Her test is fair as long as she uses two different starting volumes of seawater too.' }
        ],
        answers: ['Tara is right', 'Paola is right', 'Arthur is right'],
        answerIdx: 0,
        reasons: [
          'A fair test changes only one independent variable while keeping control variables constant',
          'Starting water volumes never affect how fast a solar still can evaporate water',
          'Repeating trials three times ruins average calculations across hot and cool trays',
          'Testing a wide hot tray against a narrow cool tray saves time and still isolates the better tray'
        ],
        reasonIdx: 0,
        model: 'Tara is right because a fair test changes only one independent variable at a time while holding control variables steady.',
        feedback: 'If both width and temperature change, you cannot tell which one caused the faster evaporation.'
      },
      {
        id: 'c6_q3',
        type: 'num',
        dir: 'data-to-text',
        obj: ['Ci', 'Aii'],
        prompt: 'Use your calculator to calculate the average (mean) volume evaporated across three repeat trials: <strong>26 mL</strong>, <strong>29 mL</strong>, and <strong>26 mL</strong>.',
        answer: 27,
        tol: 0.1,
        units: ['mL', 'cm²', '°C'],
        answerUnit: 'mL',
        clue: 'Add 26 + 29 + 26, then divide by 3.',
        model: '(26 + 29 + 26) ÷ 3 = 81 ÷ 3 = 27 mL.',
        feedback: '81 ÷ 3 = 27 mL.'
      },
      {
        id: 'c6_q4',
        type: 'fix',
        dir: 'method-to-variables',
        obj: ['Bi', 'Bii'],
        prompt: '<strong>Spot the mistake:</strong> A student wrote this report for a temperature investigation. Tap the flawed line and fix it.',
        lines: [
          'Independent variable: Water temperature (25 °C, 45 °C, 65 °C).',
          'Dish 1 (25 °C) sat inside a still box; Dish 3 (65 °C) sat in front of a strong blowing fan.',
          'All three dishes started with 100 mL of water and had the same 60 cm² width.'
        ],
        wrongLine: 1,
        acceptFix: ['same', 'fan', 'wind', 'airflow', 'control', 'no fan', 'still'],
        model: 'Line 2 should keep airflow the same (all dishes in still air or equal wind) so only temperature changes.',
        feedback: 'Adding a fan only to Dish 3 turns airflow into a second changing variable instead of a control variable.'
      },
      {
        id: 'c6_q5',
        type: 'order',
        dir: 'question-to-method',
        obj: ['Bi'],
        prompt: 'Order the steps of running a fair evaporation investigation from start to finish:',
        steps: [
          'Choose one independent variable to change and list control variables to keep equal.',
          'Write an "If... then... because..." prediction using particle theory.',
          'Measure and run three repeat trials for every group while keeping controls constant.',
          'Calculate averages and drag points onto a labelled graph with units.',
          'Identify one practical limitation and suggest one improvement.'
        ],
        model: 'Choose IV/CVs → Predict → Run 3 trials → Graph averages → Evaluate.',
        feedback: 'Good investigations plan controls and predictions before collecting trials, graphing, and evaluating.'
      },
      {
        id: 'c6_q6',
        type: 'explain',
        dir: 'data-to-text',
        obj: ['Aii', 'Cii'],
        prompt: 'Use the evaporation data below to explain how dish surface area affects evaporation rate, and state one limitation and one improvement for testing stills outdoors.',
        dataTable: {
          title: 'Evaporation After 10 Minutes at 45 °C',
          cols: ['Dish surface area (cm²)', 'Average water evaporated (mL)'],
          rows: [['30', '14'], ['60', '28'], ['90', '42']]
        },
        words: ['surface area', 'evaporation rate', 'particles', 'limitation', 'improvement'],
        starters: ['As surface area increased from 30 cm² to 90 cm²…', 'This happens because particles…', 'One limitation outdoors is… which can be improved by…'],
        minWords: 16,
        model: 'As dish surface area increased from 30 cm² to 90 cm², the average water evaporated tripled from 14 mL to 42 mL, increasing evaporation rate. Wider trays expose more surface water particles to the air at once so more can escape per minute. One outdoor limitation is gusty wind changing airflow; placing equal windbreaks around each tray improves control.',
        checklist: [
          'Describes the trend using specific numbers with units (e.g. 14 mL at 30 cm² to 42 mL at 90 cm²)',
          'Explains using particle theory (more surface particles exposed to escape)',
          'States one valid limitation and one matching improvement'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_6);
})(window);
