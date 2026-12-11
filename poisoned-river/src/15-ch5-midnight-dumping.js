/* ==========================================================================
   Chapter 5: Midnight Dumping (Particle Theory & Diffusion Rate Investigation)
   Live Diffusion Bench -> Full G7/8 Investigation (5-Check Hyp + Graph Maker
   + Trial Drift Evaluator) -> Solve Plume Time (01:00 AM) -> Check
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const HYP_CFG = {
    id: 'c5_hyp',
    question: 'How does water temperature (°C) affect the time (s) for emerald dye to diffuse to 80% spread?',
    model: 'If water temperature increases from 8 °C to 40 °C, then the time for emerald dye to reach 80% spread will decrease, because warmer water gives particles higher kinetic energy so they collide more frequently and spread faster.'
  };

  const DRIFT_CFG = { id: 'c5_drift' };

  const QUESTIONS = [
    {
      id: 'c5_q1',
      type: 'pick',
      dir: 'data-to-text',
      obj: ['Ai', 'Cii'],
      prompt: 'Choose the exact kinetic particle relationship observed across 8 °C to 40 °C water baths.',
      text: 'As water temperature increases, particles gain {0} energy and collide {1} often, causing dye diffusion spread time to {2}.',
      picks: [
        { options: ['less', 'more kinetic'], answer: 1 },
        { options: ['more', 'less'], answer: 0 },
        { options: ['increase', 'decrease'], answer: 1 }
      ],
      model: 'more kinetic · more · decrease',
      feedback: 'Warmer particles move faster, collide harder and more often, and spread out in fewer seconds.'
    },
    {
      id: 'c5_q2',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Aii', 'Cii'],
      prompt: 'Which graph shows how Time to 80% Dye Spread changes as Water Temperature rises from 8 °C to 40 °C?',
      axes: { xLabel: 'Temperature (°C)', yLabel: 'Spread Time (s)', xTicks: ['8', '24', '40'], yTicks: ['0', '15', '30'] },
      graphs: [
        { kind: 'line', points: [[0, 0.92], [0.25, 0.68], [0.5, 0.48], [0.75, 0.34], [1, 0.24]] },
        { kind: 'line', points: [[0, 0.22], [0.25, 0.42], [0.5, 0.65], [0.75, 0.80], [1, 0.92]] },
        { kind: 'line', points: [[0, 0.55], [0.33, 0.55], [0.66, 0.55], [1, 0.55]] },
        { kind: 'bar', points: [{ label: '8°', y: 0.3 }, { label: '24°', y: 0.9 }, { label: '40°', y: 0.3 }] }
      ],
      answer: 0,
      model: 'Time falls steadily downward as temperature increases from 8 °C to 40 °C.',
      feedback: 'Higher temperature speeds diffusion, so the time required to reach 80% spread drops!'
    },
    {
      id: 'c5_q3',
      type: 'fix',
      dir: 'question-to-method',
      obj: ['Bi', 'Bii'],
      sure: true,
      prompt: 'Spot the control-variable drift error in the technician’s repeat trial log (target 24.0 °C and 0.20 mL), then write the specific improvement.',
      lines: [
        'Trial 1: Temp 24.0 °C, Drop Volume 0.20 mL → Spread time 16.8 s.',
        'Trial 2: Temp 28.0 °C (+4 °C drift), Drop Volume 0.20 mL → Spread time 13.2 s.',
        'Trial 3: Temp 24.1 °C, Drop Volume 0.20 mL → Spread time 17.0 s.'
      ],
      wrongLine: 1,
      acceptFix: ['thermostat', 'water bath', '24', 'control', 'temperature', 'drift', 'spotlight'],
      model: 'Trial 2 drifted +4.0 °C above 24.0 °C; maintain temperature with a digital thermostatic water bath instead of an unshielded lamp.',
      feedback: 'Line 2 suffered a +4.0 °C temperature drift that skewed diffusion speed — steady thermostatic water baths eliminate this error!'
    },
    {
      id: 'c5_q4',
      type: 'num',
      dir: 'data-to-text',
      obj: ['Aii', 'Cii'],
      prompt: 'At Silver River’s night current speed of 36 m/hr, a concentrated dye plume was detected 180 m downstream from Emerald Dye Works at 06:00 AM. How many hours earlier did the dumping occur?',
      clue: 'Divide plume distance (180 m) by river flow speed (36 m/hr).',
      answer: 5,
      tol: 0.1,
      unit: 'hr',
      units: ['hr', 'm', '°C'],
      answerUnit: 'hr',
      model: '180 m ÷ 36 m/hr = 5.0 hours earlier (06:00 AM − 5 hours = 01:00 AM).',
      feedback: 'Time = Distance ÷ Speed = 180 ÷ 36 = 5.0 hours before 06:00 AM → 01:00 AM!'
    },
    {
      id: 'c5_q5',
      type: 'reason',
      dir: 'method-to-variables',
      obj: ['Aiii', 'Ciii'],
      prompt: 'Which choice correctly identifies the Independent Variable (IV), Dependent Variable (DV), and a key Control Variable (CV) for the diffusion investigation?',
      answers: [
        'IV: Water temperature (°C) · DV: Time to 80% spread (s) · CV: Dye drop volume (0.20 mL)',
        'IV: Dye colour · DV: Beaker mass (g) · CV: Water temperature (°C)'
      ],
      answerIdx: 0,
      reasons: [
        'We deliberately varied temperature across trials, timed 80% spread as the outcome, and held drop volume fixed for a fair test',
        'Changing drop volume and temperature together in every trial ensures results stay constant cleanly',
        'Measuring beaker weight tells how quickly dissolved copper turns back into solid brass crystals',
        'Cooling water gives molecules extra energy to stay clustered tight on the beaker floor'
      ],
      reasonIdx: 0,
      model: 'IV = Water temperature; DV = Time to 80% spread; CV = Fixed dye volume & water volume.',
      feedback: 'Only one variable changes intentionally (Temperature = IV), one is measured (Time = DV), and all others stay held constant!'
    },
    {
      id: 'c5_q6',
      type: 'explain',
      dir: 'question-to-method',
      obj: ['Cii', 'Ciii'],
      prompt: 'Evaluate how control variable drift (+4.0 °C in Trial 2 and extra drop volume in Trial 3) lowers confidence in the dataset, and quantify how using a digital bath + micropipette improves accuracy.',
      words: ['control variable', 'drift', 'temperature', 'kinetic', 'error'],
      minWords: 14,
      checklist: [
        'Names specific drift errors (+4.0 °C temp spike or excess 0.35 mL drop volume)',
        'Explains why extra heat or excess dye falsely lowers spread time',
        'Proposes digital water bath or micropipette and quantifies error reduction (e.g. shrinks ±3.8 s spread to ±0.2 s)'
      ],
      model: 'Trial 2 drifted +4.0 °C warmer, increasing kinetic energy and falsely cutting spread time by 3.6 s, while Trial 3’s extra 0.15 mL drop cut time by ~2.5 s. Using a ±0.2 °C digital water bath and fixed 0.20 mL micropipette removes control variable drift and shrinks timing scatter from ±3.8 s to within ±0.2 s.',
      feedback: 'Strong evaluation naming exact drift mechanisms AND quantifying the apparatus improvement!'
    }
  ];

  RIV.chapters.push({
    id: 'ch5',
    num: 5,
    badge: '⏱️',
    title: 'Midnight Dumping',
    minutes: 30,
    suspectEliminated: null,
    goal: 'Investigate temperature vs. diffusion rate, plot a Line of Best Fit, audit trial drift, and pinpoint 01:00 AM dumping.',
    vocab: ['diffusion', 'independent variable', 'dependent variable', 'control variable', 'drift', 'line of best fit'],
    misconceptions: [
      'Confusing IV and DV on diffusion graphs',
      'Ignoring control variable drift in repeat trials'
    ],
    stepsList: ['1. Science', '2. Full Investigation', '3. Solve Timeline', '4. Check'],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('ch5.sci', { temp: 24, times: { 8: '', 16: '', 24: '', 32: '', 40: '' }, checked: false });
      const save = () => store.set('ch5.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      host.innerHTML = `
        <div id="ch5VanceBrief"></div>
        <div id="ch5KeyWords"></div>
        <div class="part-divider">⏱️ Part 2 · Live Dye Diffusion Stopwatch Bench</div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>Time How Fast Emerald Dye Reaches 80% Spread Across 5 Temperatures</span>
            <span class="sh-pill ${st.checked ? 'done' : 'info'}">Live Kinetic Diffusion Sim</span>
          </div>
          <div class="noir-body">
            <div class="lab-split">
              <div>
                <canvas id="c5Cv" width="460" height="270" class="lab-canvas"></canvas>
                <div style="margin-top:8px">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                    ${[8, 16, 24, 32, 40].map(t => `<button type="button" class="btn mini ${st.temp === t ? 'primary' : ''}" data-c5t="${t}">${t} °C Bath</button>`).join('')}
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                    <button type="button" class="btn good mini" id="c5FastBtn">⚡ Step Diffusion Trial</button>
                    <button type="button" class="btn mini" id="c5ResetBtn">↺ Fresh Drop</button>
                    <span id="c5Telemetry" style="font-weight:700;font-family:var(--f-num);font-size:.9rem">Spread: 0% · Time: 0.0 s</span>
                  </div>
                </div>
                <div class="auto-log-note">📓 Running each bath temp automatically logs spread time &amp; rate to your Case Journal.</div>
              </div>

              <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
                <strong>Type Your Observed Time to 80% Spread (s):</strong>
                <div class="sh-data-table-wrap" style="margin-top:6px">
                  <table class="sh-data-table">
                    <thead><tr><th>Water Bath (°C)</th><th>Observed Time (s)</th></tr></thead>
                    <tbody>
                      ${[
                        [8, '25–33'],
                        [16, '19–25'],
                        [24, '14–19'],
                        [32, '10–15'],
                        [40, '7–12']
                      ].map(([t]) => `
                        <tr>
                          <td><strong>${t} °C</strong></td>
                          <td><input type="number" step="0.1" data-c5row="${t}" value="${WAB.core.esc(st.times[t] || '')}" placeholder="Enter s" ${st.checked ? 'disabled' : ''} style="width:92px;padding:4px 7px;border-radius:6px;border:1.5px solid var(--line)"></td>
                        </tr>`).join('')}
                    </tbody>
                  </table>
                </div>
                <div id="c5ObsFb" style="margin-top:8px"></div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
                  <button type="button" class="btn primary mini" id="c5ObsCheck" ${st.checked ? 'disabled' : ''}>${st.checked ? '✓ Data Table Checked' : 'Check Diffusion Table'}</button>
                  <button type="button" class="btn mini soft" id="c5LoadStdBtn" ${st.checked ? 'disabled' : ''}>Use Reference Run Set (8–40 °C)</button>
                </div>
              </div>
            </div>
            <div id="c5NextWrap" style="margin-top:12px"></div>
          </div>
        </div>`;

      RIV.teach.ch5DiffusionKinetic(host.querySelector('#ch5VanceBrief'), store);
      RIV.widgets.renderKeyWordsCard(host.querySelector('#ch5KeyWords'), [
        { term: 'Diffusion', def: 'Random particle collisions spreading solute from high to low concentration.' },
        { term: 'Control Variable Drift', def: 'An unintended shift in a fixed variable (like +4 °C heating) distorting trial data.' },
        { term: 'Line of Best Fit', def: 'A trend line capturing the pattern across scattered experimental points.' }
      ]);

      const pv = WAB.particles.create(host.querySelector('#c5Cv'), {
        substance: 'dye_diffusion',
        temp: st.temp,
        theme: 'forensic-cyan'
      });
      api.onCleanup(() => { clearInterval(telTimer); pv && pv.destroy(); });

      const updateTel = () => {
        const s = pv.getState();
        const el = host.querySelector('#c5Telemetry');
        if (el) el.textContent = `Spread: ${s.spreadPct}% · Time: ${s.elapsedSec.toFixed(1)} s`;
        if (s.spreadPct >= 80 && !s.paused) {
          pv.setPaused(true);
          autoLog(`ch5:${st.temp}:80`, `Ch 5 Diffusion (${st.temp} °C)`, `Reached 80% dye spread in ${s.elapsedSec.toFixed(1)} s.`, [`${st.temp} °C`, `${s.elapsedSec.toFixed(1)} s`]);
        }
      };
      const telTimer = setInterval(updateTel, 150);

      if (st.checked) {
        store.set('progress.c_5.scienceDone', true);
        host.querySelector('#c5ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Diffusion Dataset Confirmed!</strong> Notice time cuts steeply in half between 8 °C (~28 s) and 32 °C (~12 s) due to faster particle kinetic energy!</div>`;
        host.querySelector('#c5NextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Bench trials complete! Head to the Full Investigation to graph & evaluate.</span><button type="button" class="btn primary mini" id="c5ToCase">Next: 2. Full Investigation →</button></div>`;
        host.querySelector('#c5ToCase').addEventListener('click', () => api.setStage('case'));
      }

      host.querySelectorAll('[data-c5t]').forEach(b => b.addEventListener('click', () => {
        st.temp = Number(b.dataset.c5t);
        save();
        pv.setSubstance('dye_diffusion', st.temp);
        pv.setPaused(false);
        host.querySelectorAll('[data-c5t]').forEach(x => x.classList.toggle('primary', Number(x.dataset.c5t) === st.temp));
        updateTel();
      }));
      host.querySelector('#c5FastBtn').addEventListener('click', () => {
        for (let i = 0; i < 45; i++) {
          if (pv.getState().spreadPct >= 80) break;
          pv.step(0.18);
        }
        updateTel();
      });
      host.querySelector('#c5ResetBtn').addEventListener('click', () => {
        pv.setSubstance('dye_diffusion', st.temp);
        pv.setPaused(false);
        updateTel();
      });
      host.querySelectorAll('[data-c5row]').forEach(inp => inp.addEventListener('input', () => {
        st.times[inp.dataset.c5row] = inp.value; save();
      }));
      host.querySelector('#c5LoadStdBtn')?.addEventListener('click', () => {
        // Only fills after student requests standard benchmark dataset to practise plotting if moving fast
        st.times = { 8: '29.4', 16: '21.8', 24: '16.9', 32: '12.6', 40: '9.4' };
        save();
        host.querySelectorAll('[data-c5row]').forEach(inp => { inp.value = st.times[inp.dataset.c5row]; });
        autoLog('ch5:benchset', 'Ch 5 Benchmark Diffusion Dataset', 'Recorded 8–40 °C diffusion timings (29.4 s down to 9.4 s).', ['5 baths']);
      });
      host.querySelector('#c5ObsCheck')?.addEventListener('click', () => {
        const vals = [8, 16, 24, 32, 40].map(t => Number(st.times[t]));
        if (vals.some(v => isNaN(v) || v <= 0)) {
          host.querySelector('#c5ObsFb').innerHTML = `<div class="q-fb bad">Fill in all 5 spread times from your trials (use Step Diffusion Trial or Fresh Drop at each temp!).</div>`;
          return;
        }
        if (!(vals[0] > vals[2] && vals[2] > vals[4])) {
          host.querySelector('#c5ObsFb').innerHTML = `<div class="q-fb bad">Check the trend: warmer water (40 °C) must take FEWER seconds than icy water (8 °C)!</div>`;
          return;
        }
        st.checked = true; save();
        WAB.core.toast('Diffusion table checked & saved!', 'good');
        api.refreshProgress();
      });
    },

    renderCaseFile(host, api) {
      const store = api.store;
      const gPick = store.get('ch5.gtype', { kind: null, reason: '', locked: false });
      const sciTimes = store.get('ch5.sci.times', {});
      const tableRows = [8, 16, 24, 32, 40].map(t => [String(t), String(Number(sciTimes[t]) > 0 ? sciTimes[t] : ({ 8: 29.4, 16: 21.8, 24: 16.9, 32: 12.6, 40: 9.4 }[t]))]);
      const initTable = { cols: ['Water Temperature (°C)', 'Time to 80% Spread (s)'], rows: tableRows, defaultType: 'scatter' };

      host.innerHTML = `
        <div id="c5HypHost"></div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>📊 Step 2 · Justify Graph Type &amp; Plot Scatter Graph + Line of Best Fit</span>
            <span class="sh-pill ${gPick.locked ? 'done' : 'todo'}">${gPick.locked ? '✓ Graph Verified' : 'Select Type & Plot'}</span>
          </div>
          <div class="noir-body">
            <div style="margin-bottom:12px;padding:10px 12px;background:var(--chip);border-radius:10px;border:1.5px solid var(--line)">
              <strong>First: Choose and justify the right graph type for Temperature vs. Diffusion Time:</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0">
                <button type="button" class="btn mini ${gPick.kind === 'scatter' ? 'primary' : ''}" data-c5gt="scatter" ${gPick.locked ? 'disabled' : ''}>Scatter Plot with Line of Best Fit</button>
                <button type="button" class="btn mini ${gPick.kind === 'bar' ? 'primary' : ''}" data-c5gt="bar" ${gPick.locked ? 'disabled' : ''}>Bar Chart of Categories</button>
              </div>
              <input id="c5GtWhy" type="text" value="${WAB.core.esc(gPick.reason)}" placeholder="Why does this graph type suit continuous numeric measurements?" ${gPick.locked ? 'disabled' : ''} style="width:100%;padding:6px 9px;border-radius:7px;border:1.5px solid var(--line);margin-bottom:6px">
              <div id="c5GtFb"></div>
              ${!gPick.locked ? `<button type="button" class="btn primary mini" id="c5GtCheck">Check Graph Choice</button>` : `<span class="sh-pill done">✓ Scatter plot matches two continuous numeric variables!</span>`}
            </div>
            <div id="c5GmHost"></div>
          </div>
        </div>
        <div id="c5DriftHost"></div>
        <div id="c5CaseNext" style="margin-top:12px"></div>`;

      const checkDone = () => {
        const hyp = store.get('hyp.c5_hyp', {});
        const drift = store.get('drift.c5_drift', {});
        const gmState = WAB.graphMaker.evalGraph(store.get('graphMaker.ch5_gm', {}));
        const ok = !!(hyp.locked && (hyp.ticks || []).length >= 4 && gPick.locked && gmState.allDone && drift.locked);
        store.set('progress.c_5.caseDone', ok);
        if (ok) {
          host.querySelector('#c5CaseNext').innerHTML = `<div class="sh-banner good"><span>✓ Full Investigation Complete (Hypothesis + Best-Fit Graph + Drift Evaluation)!</span><button type="button" class="btn primary mini" id="c5ToSolve">Next: 3. Solve Timeline →</button></div>`;
          host.querySelector('#c5ToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      RIV.widgets.renderHypothesisChecklist('#c5HypHost', { ...HYP_CFG, store, onDone: checkDone });
      RIV.widgets.renderTrialDriftEvaluator('#c5DriftHost', { ...DRIFT_CFG, store, onDone: checkDone });

      const gm = WAB.graphMaker.create('#c5GmHost', {
        store,
        storeKey: 'graphMaker.ch5_gm',
        initialTable: initTable,
        syncTable: true,
        onUpdate: checkDone
      });
      api.onCleanup(() => gm && gm.destroy());

      host.querySelectorAll('[data-c5gt]').forEach(b => b.addEventListener('click', () => {
        gPick.kind = b.dataset.c5gt; store.set('ch5.gtype', gPick);
        host.querySelectorAll('[data-c5gt]').forEach(x => x.classList.toggle('primary', x.dataset.c5gt === gPick.kind));
      }));
      host.querySelector('#c5GtWhy')?.addEventListener('input', e => { gPick.reason = e.target.value; store.set('ch5.gtype', gPick); });
      host.querySelector('#c5GtCheck')?.addEventListener('click', () => {
        if (gPick.kind !== 'scatter' || (gPick.reason || '').trim().split(/\s+/).length < 5) {
          host.querySelector('#c5GtFb').innerHTML = `<div class="q-fb bad">Both Temperature (°C) and Time (s) are continuous measurements — pick Scatter Plot and explain why in 5+ words!</div>`;
          return;
        }
        gPick.locked = true; store.set('ch5.gtype', gPick);
        api.refreshProgress();
      });
      checkDone();
    },

    renderSolve(host, api) {
      const st = api.store.get('ch5.solve', { hr: '', timePick: null, solved: false });
      const save = () => api.store.set('ch5.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🕒 Solve Stage 5 · Establish Exact Midnight Dumping Time</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ 01:00 AM Confirmed' : 'Pending Calculation'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch5_plume_clock')}</div>
            <p>Town Intake sensors spotted the emerald plume <strong>180 m downstream</strong> from Dye Works at <strong>06:00 AM</strong>. At Silver River’s steady winter current (<strong>36 m/hr</strong> at 14 °C):</p>
            <div style="display:grid;gap:10px;max-width:460px;margin:10px 0">
              <label><strong>1. How many hours did the plume travel (180 m ÷ 36 m/hr)?</strong>
                <input id="c5SolHr" type="number" step="0.5" value="${WAB.core.esc(st.hr)}" placeholder="Hours" ${st.solved ? 'disabled' : ''} style="width:100%;margin-top:4px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
              </label>
              <div>
                <strong>2. Subtracting that travel time from 06:00 AM, when did Emerald Dye Works open the midnight valve?</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
                  ${['10:00 PM', '01:00 AM', '04:00 AM', '05:30 AM'].map(t => `
                    <button type="button" class="btn mini ${st.timePick === t ? 'primary' : ''}" data-c5tm="${t}" ${st.solved ? 'disabled' : ''}>${t}</button>`).join('')}
                </div>
              </div>
            </div>
            <div id="c5SolveFb"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c5SolveBtn" style="margin-top:8px">Log 01:00 AM Dump Time →</button>`
              : `<div class="sh-banner good" style="margin-top:8px"><span>✓ TIMELINE LOGGED: 01:00 AM valve dump matches Viktor Krol's night shift! Next: Ch 6 River Clean-Up.</span><button type="button" class="btn primary mini" id="c5ToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelector('#c5SolHr')?.addEventListener('input', e => { st.hr = e.target.value; save(); });
      host.querySelectorAll('[data-c5tm]').forEach(b => b.addEventListener('click', () => {
        st.timePick = b.dataset.c5tm; save();
        host.querySelectorAll('[data-c5tm]').forEach(x => x.classList.toggle('primary', x.dataset.c5tm === st.timePick));
      }));
      host.querySelector('#c5SolveBtn')?.addEventListener('click', () => {
        if (Math.abs(Number(st.hr) - 5) > 0.2 || st.timePick !== '01:00 AM') {
          host.querySelector('#c5SolveFb').innerHTML = `<div class="q-fb bad">Divide 180 m ÷ 36 m/hr = 5 hours, then subtract 5 hours back from 06:00 AM!</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_5.solveDone', true);
        WAB.core.toast('Exact 01:00 AM dump timestamp verified!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c5ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
