/* ==========================================================================
   Chapter 6: Clean the River (Multi-Stage Water Filtration Engineering / SDG 6)
   Filtration Rig Bench -> CV Maintenance & Graph Maker -> Restore River -> Check
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const FILT_TABLE = {
    cols: ['Filtration Configuration', 'Turbidity (NTU)', 'Dissolved Dye (ppm)', 'Flow Rate (mL/min)'],
    rows: [
      ['Raw River Sample', '85', '45', '—'],
      ['Coarse Gravel Only', '42', '45', '180'],
      ['Gravel + Fine Sand', '1.8', '45', '85'],
      ['Gravel + Sand + Activated Carbon', '1.2', '0.4', '65'],
      ['Sand Only (clogged quickly)', '2.1', '45', '14']
    ]
  };

  const QUESTIONS = [
    {
      id: 'c6_q1',
      type: 'order',
      dir: 'question-to-method',
      obj: ['Bi', 'Bii'],
      prompt: 'Order the multi-stage water remediation tower from TOP inlet to BOTTOM clean outlet so pores do not clog.',
      steps: [
        'Top coarse gravel screen traps leaves, twigs, and large river debris.',
        'Fine washed quartz sand layer removes tiny silt grains to drop turbidity below 2 NTU.',
        'Porous activated carbon bed adsorbs dissolved emerald dye below 1 ppm.',
        'Optional sterile mineral check verifies safe drinking-water standard (SDG 6).'
      ],
      model: 'Coarse Gravel → Fine Sand → Activated Carbon → Quality Check.',
      feedback: 'Going largest pores → finest pores prevents silt from instantly choking the delicate activated carbon bed!'
    },
    {
      id: 'c6_q2',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Cii'],
      prompt: 'Which bar chart correctly shows how Dissolved Dye Concentration (ppm) behaves across stages: Raw (45 ppm), Gravel (45 ppm), Sand (45 ppm), and Carbon (0.4 ppm)?',
      axes: { xLabel: 'Stage', yLabel: 'Dye (ppm)', xTicks: ['Raw', 'Gravel', 'Sand', 'Carbon'], yTicks: ['0', '25', '50'] },
      graphs: [
        { kind: 'bar', points: [{ label: 'Raw', y: 0.9 }, { label: 'Grav', y: 0.9 }, { label: 'Sand', y: 0.9 }, { label: 'Carb', y: 0.04 }] },
        { kind: 'bar', points: [{ label: 'Raw', y: 0.9 }, { label: 'Grav', y: 0.5 }, { label: 'Sand', y: 0.15 }, { label: 'Carb', y: 0.02 }] },
        { kind: 'bar', points: [{ label: 'Raw', y: 0.05 }, { label: 'Grav', y: 0.35 }, { label: 'Sand', y: 0.65 }, { label: 'Carb', y: 0.92 }] },
        { kind: 'bar', points: [{ label: 'Raw', y: 0.9 }, { label: 'Grav', y: 0.1 }, { label: 'Sand', y: 0.9 }, { label: 'Carb', y: 0.1 }] }
      ],
      answer: 0,
      model: 'Bar height stays flat at 45 ppm through Gravel & Sand, then plunges to 0.4 ppm only after Activated Carbon.',
      feedback: 'Physical sieves (Gravel and Sand) cannot catch tiny dissolved dye ions — only Activated Carbon adsorption drops dye ppm!'
    },
    {
      id: 'c6_q3',
      type: 'reason',
      dir: 'data-to-text',
      obj: ['Aii', 'Aiii'],
      sure: true,
      dataTable: FILT_TABLE,
      prompt: 'Inspect the Filtration Table above. Why did Gravel + Fine Sand drop turbidity to 1.8 NTU yet leave Dissolved Dye at 45 ppm?',
      answers: [
        'Fine sand pores are small enough to trap mud grains, but far larger than dissolved dye molecules',
        'Sand turns orange copper flakes directly into soluble bright green dye droplets'
      ],
      answerIdx: 0,
      reasons: [
        'Insoluble silt grains are physically larger than sand gaps, whereas dissolved dye ions pass right through until adsorbed onto carbon',
        'Mud reacts chemically with sand to manufacture pure emerald pigment ions during dripping',
        'Activated carbon melts sand particles slowly when clean water runs through at slow speed',
        'Dissolved chemicals only settle by gravity after standing quietly for five minutes'
      ],
      reasonIdx: 0,
      model: 'Sand physically sieves large insoluble silt (NTU drops), while dissolved molecules require activated carbon adsorption.',
      feedback: 'Particle size explains both numbers: silt gets sieved; dissolved dye passes through until adsorbed by activated carbon!'
    },
    {
      id: 'c6_q4',
      type: 'gap',
      dir: 'question-to-method',
      obj: ['Ai', 'Di'],
      prompt: 'Complete how porous carbon purifies dissolved industrial toxins.',
      text: 'Turbidity measures suspended cloudiness in {0}. Removing dissolved dye molecules without boiling relies on porous {1} charcoal beds that bind dye onto their huge surface area by {2}.',
      gaps: [
        { accept: ['ntu'], placeholder: 'unit abbreviation' },
        { accept: ['activated carbon', 'carbon', 'activated charcoal'], placeholder: 'filter media' },
        { accept: ['adsorption', 'adsorbing'], placeholder: 'surface process' }
      ],
      model: 'NTU · activated carbon · adsorption',
      feedback: 'Turbidity uses NTU; activated carbon removes dissolved dye via surface adsorption.'
    },
    {
      id: 'c6_q5',
      type: 'num',
      dir: 'data-to-text',
      obj: ['Cii'],
      prompt: 'From Raw River water (85 NTU) to Gravel + Sand + Activated Carbon filtered water (1.2 NTU), how many total NTU of cloudiness were removed?',
      clue: 'Subtract the final filtered turbidity (1.2 NTU) from the initial 85 NTU.',
      answer: 83.8,
      tol: 0.2,
      unit: 'NTU',
      units: ['NTU', 'ppm', 'mL'],
      answerUnit: 'NTU',
      model: '85 − 1.2 = 83.8 NTU removed (over 98.5% clarity recovery).',
      feedback: '85 − 1.2 = 83.8 NTU removed by gravel + sand stages.'
    },
    {
      id: 'c6_q6',
      type: 'explain',
      dir: 'method-to-variables',
      obj: ['Bii', 'Ciii'],
      prompt: 'Explain BOTH what two control variables must stay constant across filtration runs AND the exact bench procedure used to maintain each one.',
      words: ['control variable', 'volume', 'turbidity', 'cylinder', 'stir'],
      minWords: 14,
      checklist: [
        'Names two concrete control variables (e.g. sample volume 250 mL, starting turbidity 85 NTU, column diameter)',
        'Describes HOW sample volume is kept exact (using a 250 mL graduated cylinder)',
        'Describes HOW starting stock suspension stays identical (stirring stock before pouring each trial)'
      ],
      model: 'Two essential control variables are starting sample volume (250 mL) and starting turbidity/concentration (85 NTU, 45 ppm). We maintain volume by pouring every test aliquot using the same graduated cylinder, and maintain uniform 85 NTU turbidity by thoroughly stirring the dirty river stock tank immediately before each pour.',
      feedback: 'Excellent experimental design — naming HOW a control variable is maintained earns top precision!'
    }
  ];

  RIV.chapters.push({
    id: 'ch6',
    num: 6,
    badge: '💧',
    title: 'Clean the River',
    minutes: 30,
    suspectEliminated: null,
    goal: 'Engineer a multi-stage filtration tower (<2 NTU and <1 ppm dye), justify CV controls, and restore Silver River water quality.',
    vocab: ['turbidity', 'NTU', 'ppm', 'activated carbon', 'adsorption', 'control variable'],
    misconceptions: [
      'Assuming fine sand stops dissolved dye pigments',
      'Naming CVs without explaining HOW each is controlled'
    ],
    stepsList: ['1. Science', '2. CVs & Graph', '3. Solve Plant', '4. Check'],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('ch6.sci', { gravel: true, sand: true, carbon: false, orderOk: true, ntuAns: '', ppmAns: '', checked: false });
      const save = () => store.set('ch6.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      function simulateRig() {
        let ntu = 85, ppm = 45, flow = 200;
        if (st.gravel) { ntu *= 0.49; flow -= 20; }
        if (st.sand) { ntu = st.gravel ? 1.8 : 2.1; flow = st.gravel ? 85 : 14; }
        if (st.carbon) {
          ntu = Math.max(0.8, ntu * 0.68);
          ppm = (st.gravel && st.sand) ? 0.4 : 4.2;
          flow = Math.max(12, flow - 20);
        }
        return { ntu: Math.round(ntu * 10) / 10, ppm: Math.round(ppm * 10) / 10, flow };
      }

      function renderBench() {
        const out = simulateRig();
        const safe = out.ntu <= 2 && out.ppm <= 1 && out.flow >= 40;
        host.innerHTML = `
          <div id="ch6VanceBrief"></div>
          <div id="ch6KeyWords"></div>
          <div class="part-divider">🏗️ Part 2 · Test Multi-Stage Filtration Layers (CVs Held at 250 mL, 85 NTU)</div>
          <div class="noir-panel">
            <div class="noir-head">
              <span>Target: &le; 2 NTU Turbidity · &le; 1 ppm Dye · &ge; 40 mL/min Flow</span>
              <span class="sh-pill ${safe ? 'done' : 'info'}">${safe ? '✓ Drinking Safe Standard!' : 'Testing Layers'}</span>
            </div>
            <div class="noir-body">
              <div class="lab-split">
                <div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini ${st.gravel ? 'primary' : ''}" id="c6TogGrav">${st.gravel ? '✓' : '+'} Coarse Gravel</button>
                    <button type="button" class="btn mini ${st.sand ? 'primary' : ''}" id="c6TogSand">${st.sand ? '✓' : '+'} Fine Sand</button>
                    <button type="button" class="btn mini ${st.carbon ? 'primary' : ''}" id="c6TogCarb">${st.carbon ? '✓' : '+'} Activated Carbon</button>
                  </div>
                  <div style="background:#0b1220;color:#f8fafc;padding:14px;border-radius:10px;border:2px solid #06b6d4">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
                      <span><strong>Outlet Turbidity:</strong> <span style="color:${out.ntu <= 2 ? '#86efac' : '#fde047'}">${out.ntu} NTU</span></span>
                      <span><strong>Outlet Dye:</strong> <span style="color:${out.ppm <= 1 ? '#86efac' : '#f87171'}">${out.ppm} ppm</span></span>
                      <span><strong>Flow Rate:</strong> <span style="color:${out.flow >= 40 ? '#67e8f9' : '#f87171'}">${out.flow} mL/min</span></span>
                    </div>
                    <p style="font-size:.86rem;color:#cbd5e1;margin:8px 0 0">
                      ${safe ? '✅ Gravel + Fine Sand + Activated Carbon passes ALL three clean-river thresholds!' : !st.gravel && st.sand ? '⚠️ Sand without top Gravel clogs fast (flow 14 mL/min)!' : !st.carbon ? '⚠️ Dissolved green dye (45 ppm) passes straight through Sand until Carbon is added!' : 'Tune layer choices until NTU ≤ 2, ppm ≤ 1, flow ≥ 40 mL/min.'}
                    </p>
                  </div>
                  <div class="auto-log-note">📓 Toggling filtration beds automatically logs NTU, ppm, and flow rate into your Case Journal.</div>
                </div>

                <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
                  <strong>Turn on all 3 layers (Gravel + Sand + Carbon) and record outlet values:</strong>
                  <div style="display:grid;gap:8px;margin-top:8px">
                    <label style="font-size:.9rem"><strong>Measured Turbidity (NTU):</strong>
                      <input id="c6NtuInp" type="number" step="0.1" value="${WAB.core.esc(st.ntuAns)}" placeholder="Enter NTU reading" ${st.checked ? 'disabled' : ''} style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                    </label>
                    <label style="font-size:.9rem"><strong>Measured Dissolved Dye (ppm):</strong>
                      <input id="c6PpmInp" type="number" step="0.1" value="${WAB.core.esc(st.ppmAns)}" placeholder="Enter ppm reading" ${st.checked ? 'disabled' : ''} style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                    </label>
                  </div>
                  <div id="c6ObsFb" style="margin-top:8px"></div>
                  <button type="button" class="btn primary mini" id="c6ObsCheck" style="margin-top:8px" ${st.checked ? 'disabled' : ''}>
                    ${st.checked ? '✓ Outlet Data Verified' : 'Check Outlet Readings'}
                  </button>
                </div>
              </div>
              <div id="c6NextWrap" style="margin-top:12px"></div>
            </div>
          </div>`;

        RIV.teach.ch6FiltrationCVs(host.querySelector('#ch6VanceBrief'), store);
        RIV.widgets.renderKeyWordsCard(host.querySelector('#ch6KeyWords'), [
          { term: 'Turbidity (NTU)', def: 'Cloudiness from suspended grains; lowered below 2 NTU by sand filtration.' },
          { term: 'Activated Carbon', def: 'Porous carbon whose massive surface traps dissolved organic dye by adsorption.' },
          { term: 'CV Maintenance', def: 'Practical lab action keeping volumes (250 mL) and concentrations steady.' }
        ]);

        if (st.checked) {
          store.set('progress.c_6.scienceDone', true);
          host.querySelector('#c6ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Verified: 1.2 NTU &amp; 0.4 ppm!</strong> Safe for silver trout and drinking supply!</div>`;
          host.querySelector('#c6NextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Rig calibrated! Next: check CVs &amp; plot your bar graph.</span><button type="button" class="btn primary mini" id="c6ToCase">Next: 2. CVs &amp; Graph →</button></div>`;
          host.querySelector('#c6ToCase').addEventListener('click', () => api.setStage('case'));
        }

        const tog = k => {
          st[k] = !st[k]; save();
          const cur = simulateRig();
          autoLog(`ch6:${st.gravel}:${st.sand}:${st.carbon}`, 'Ch 6 Filtration Run', `Layers [${[st.gravel&&'Gravel',st.sand&&'Sand',st.carbon&&'Carbon'].filter(Boolean).join('+') || 'None'}] → ${cur.ntu} NTU, ${cur.ppm} ppm, ${cur.flow} mL/min`, [`${cur.ntu} NTU`, `${cur.ppm} ppm`]);
          renderBench();
        };
        host.querySelector('#c6TogGrav').addEventListener('click', () => tog('gravel'));
        host.querySelector('#c6TogSand').addEventListener('click', () => tog('sand'));
        host.querySelector('#c6TogCarb').addEventListener('click', () => tog('carbon'));
        host.querySelector('#c6NtuInp')?.addEventListener('input', e => { st.ntuAns = e.target.value; save(); });
        host.querySelector('#c6PpmInp')?.addEventListener('input', e => { st.ppmAns = e.target.value; save(); });
        host.querySelector('#c6ObsCheck')?.addEventListener('click', () => {
          if (!st.gravel || !st.sand || !st.carbon) {
            host.querySelector('#c6ObsFb').innerHTML = `<div class="q-fb bad">Activate ALL THREE layers (Gravel + Fine Sand + Activated Carbon) first to read clean water values!</div>`;
            return;
          }
          if (Math.abs(Number(st.ntuAns) - 1.2) > 0.2 || Math.abs(Number(st.ppmAns) - 0.4) > 0.2) {
            host.querySelector('#c6ObsFb').innerHTML = `<div class="q-fb bad">Read the Outlet box carefully with all 3 layers enabled (1.2 NTU and 0.4 ppm)!</div>`;
            return;
          }
          st.checked = true; save();
          WAB.core.toast('Outlet measurements confirmed!', 'good');
          api.refreshProgress();
        });
      }
      renderBench();
    },

    renderCaseFile(host, api) {
      const store = api.store;
      const cvSt = store.get('ch6.cvs', { v1: '', v2: '', locked: false });
      const gmTable = {
        cols: ['Treatment Stage', 'Dissolved Dye Remaining (ppm)'],
        rows: [['Raw Water', '45'], ['Gravel Only', '45'], ['Gravel + Sand', '45'], ['Gravel + Sand + Carbon', '0.4']],
        defaultType: 'bar'
      };

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>📏 Part 1 · How Control Variables Are Maintained</span>
            <span class="sh-pill ${cvSt.locked ? 'done' : 'todo'}">${cvSt.locked ? '✓ CVs Verified' : 'Match Methods'}</span>
          </div>
          <div class="noir-body">
            <div style="display:grid;gap:8px">
              <label><strong>How is exact starting sample volume (250 mL) kept identical across trials?</strong>
                <select id="c6Cv1" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${cvSt.locked ? 'disabled' : ''}>
                  <option value="">Choose lab procedure...</option>
                  <option value="cyl" ${cvSt.v1 === 'cyl' ? 'selected' : ''}>Measure every 250 mL pour with the same graduated cylinder before pouring</option>
                  <option value="guess" ${cvSt.v1 === 'guess' ? 'selected' : ''}>Pour straight from a bucket until the bottle looks half full</option>
                </select>
              </label>
              <label><strong>How is uniform starting turbidity (85 NTU) maintained if silt settles in the stock tank?</strong>
                <select id="c6Cv2" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${cvSt.locked ? 'disabled' : ''}>
                  <option value="">Choose lab procedure...</option>
                  <option value="stir" ${cvSt.v2 === 'stir' ? 'selected' : ''}>Stir the stock tank thoroughly immediately before scooping each sample</option>
                  <option value="wait" ${cvSt.v2 === 'wait' ? 'selected' : ''}>Let the stock settle calmly for 20 min before ladling off the top</option>
                </select>
              </label>
            </div>
            <div id="c6CvFb" style="margin-top:8px"></div>
            ${!cvSt.locked ? `<button type="button" class="btn primary mini" id="c6CvBtn" style="margin-top:8px">Check CV Methods</button>` : ''}
          </div>
        </div>
        <div class="noir-panel">
          <div class="noir-head"><span>📊 Part 2 · Plot Filtration Stage Bar Chart</span></div>
          <div class="noir-body"><div id="c6GmHost"></div></div>
        </div>
        <div id="c6CaseNext" style="margin-top:12px"></div>`;

      const checkDone = () => {
        const gOk = WAB.graphMaker.evalGraph(store.get('graphMaker.ch6_gm', {})).allDone;
        const ok = !!(cvSt.locked && gOk);
        store.set('progress.c_6.caseDone', ok);
        if (ok) {
          host.querySelector('#c6CaseNext').innerHTML = `<div class="sh-banner good"><span>✓ CVs &amp; Graph Done! Head to Solve to authorize river remediation!</span><button type="button" class="btn primary mini" id="c6ToSolve">Next: 3. Solve Plant →</button></div>`;
          host.querySelector('#c6ToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      if (cvSt.locked) {
        host.querySelector('#c6CvFb').innerHTML = `<div class="q-fb good"><strong>✓ Verified!</strong> Graduated cylinders + stirring the stock tank prevent uneven volume or settling drift!</div>`;
      }
      host.querySelector('#c6Cv1')?.addEventListener('change', e => { cvSt.v1 = e.target.value; store.set('ch6.cvs', cvSt); });
      host.querySelector('#c6Cv2')?.addEventListener('change', e => { cvSt.v2 = e.target.value; store.set('ch6.cvs', cvSt); });
      host.querySelector('#c6CvBtn')?.addEventListener('click', () => {
        if (cvSt.v1 !== 'cyl' || cvSt.v2 !== 'stir') {
          host.querySelector('#c6CvFb').innerHTML = `<div class="q-fb bad">Re-check both fair-test actions: graduated cylinder for exact volume + stir stock tank so silt stays suspended equally!</div>`;
          return;
        }
        cvSt.locked = true; store.set('ch6.cvs', cvSt);
        api.refreshProgress();
      });

      const gm = WAB.graphMaker.create('#c6GmHost', {
        store,
        storeKey: 'graphMaker.ch6_gm',
        initialTable: gmTable,
        syncTable: true,
        onUpdate: checkDone
      });
      api.onCleanup(() => gm && gm.destroy());
      checkDone();
    },

    renderSolve(host, api) {
      const st = api.store.get('ch6.solve', { pick: null, solved: false });
      const save = () => api.store.set('ch6.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🏗️ Solve Stage 6 · Authorize Town Intake Remediation Tower</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Intake Water Clean' : 'Pending Sign-off'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch6_treatment_plant')}</div>
            <p>Which filtration tower design meets BOTH safety limits (&le; 2 NTU turbidity AND &le; 1 ppm dissolved dye) without clogging?</p>
            <div style="display:grid;gap:8px;margin:10px 0">
              ${[
                ['wrong1', 'Gravel screen only — removes leaves quickly at 180 mL/min and leaves turbidity at 42 NTU'],
                ['right', 'Top Coarse Gravel → Fine Quartz Sand → Activated Carbon Bed (achieves 1.2 NTU and 0.4 ppm dye at 65 mL/min)'],
                ['wrong2', 'Fine Sand only with zero Gravel pre-screen (silt clogs flow to 14 mL/min and leaves 45 ppm dye)']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-c6s="${id}" ${st.solved ? 'disabled' : ''} style="justify-content:flex-start;text-align:left">${lbl}</button>`).join('')}
            </div>
            <div id="c6SolveFb"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c6SolveBtn" style="margin-top:8px">Activate Intake Remediation Tower →</button>`
              : `<div class="sh-banner good" style="margin-top:8px"><span>✓ TREATMENT TOWER ACTIVE: Town drinking supply drops below 1 ppm! Next: Ch 6 Check.</span><button type="button" class="btn primary mini" id="c6ToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-c6s]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.c6s; save();
        host.querySelectorAll('[data-c6s]').forEach(x => x.classList.toggle('primary', x.dataset.c6s === st.pick));
      }));
      host.querySelector('#c6SolveBtn')?.addEventListener('click', () => {
        if (st.pick !== 'right') {
          host.querySelector('#c6SolveFb').innerHTML = `<div class="q-fb bad">Coarse Gravel + Fine Sand stops mud cleanly, and Activated Carbon adsorbs dissolved emerald dye!</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_6.solveDone', true);
        WAB.core.toast('Intake Remediation Tower activated!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c6ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
