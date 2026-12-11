/* ==========================================================================
   Chapter 2: Muddy Waters (Solutions, Suspensions, Colloids & Alloys)
   Tyndall Laser & Settling Bench -> Scaffolded CER -> Eliminate Construction
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const CER_ITEM = {
    id: 'c2_cer',
    title: 'Prove Pollutant Mixture Class (Rule Out Construction Runoff)',
    writePrompt: 'Using settling time and Tyndall laser results, prove whether the emerald river pollutant is a true solution or muddy suspension.',
    words: ['solution', 'suspension', 'settling', 'Tyndall effect', 'soluble', 'particles'],
    model: 'The emerald river pollutant is a true dissolved solution, not muddy construction runoff. After 30 minutes it showed 0% settling and allowed the laser beam to pass unseen with zero Tyndall cone, whereas silt suspension settled out on standing and blocked/scattered light.',
    checklist: [
      'Makes a clear claim naming true solution vs construction silt suspension',
      'Cites specific settling observation (stays mixed after 30 min vs settled grains)',
      'Explains Tyndall laser result using particle size'
    ],
    obj: ['Aiii', 'Cii']
  };

  const BENCH_DATA_TABLE = {
    cols: ['Test Vial', 'Settling after 30 min', 'Tyndall Laser Path'],
    rows: [
      ['Silver River Green Sample', 'None (stays uniform)', 'Unseen (no scatter cone)'],
      ['Construction Silt Runoff', 'Heavy brown bottom layer', 'Strong scatter before settling'],
      ['Milk-Water Colloid', 'None (stays cloudy)', 'Bright glowing laser cone']
    ]
  };

  const QUESTIONS = [
    {
      id: 'c2_q1',
      type: 'sort',
      dir: 'scenario-to-model',
      obj: ['Ai'],
      prompt: 'Classify each mixture from the Tyndall & Settling Lab.',
      groups: ['Solution', 'Suspension', 'Colloid', 'Alloy'],
      items: [
        { text: 'Green river dye completely dissolved; passes laser unseen', group: 0 },
        { text: 'Construction silt runoff that settles to a mud layer in 20 minutes', group: 1 },
        { text: 'Milk droplets that stay floating forever and light up a laser cone', group: 2 },
        { text: 'Brass pump valve melted from copper and zinc metals', group: 3 }
      ],
      model: 'Solution (river dye), Suspension (muddy silt), Colloid (milk droplets), Alloy (brass copper+zinc).',
      feedback: 'particle size decides: tiny <1 nm particles dissolve (solution), large >1000 nm settle (suspension), medium 1–1000 nm float and scatter light (colloid).'
    },
    {
      id: 'c2_q2',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Aiii', 'Cii'],
      prompt: 'Suspended silt concentration is measured near the surface every 5 minutes (0 → 30 min) without stirring. Which graph matches a Construction Silt Suspension settling to the bottom?',
      axes: { xLabel: 'Time Standing (min)', yLabel: 'Top Silt (%)', xTicks: ['0', '15', '30'], yTicks: ['0', '50', '100'] },
      graphs: [
        { kind: 'line', points: [[0, 0.9], [0.25, 0.55], [0.5, 0.22], [0.75, 0.1], [1, 0.08]] },
        { kind: 'line', points: [[0, 0.85], [0.25, 0.85], [0.5, 0.85], [0.75, 0.85], [1, 0.85]] },
        { kind: 'line', points: [[0, 0.1], [0.33, 0.35], [0.66, 0.65], [1, 0.9]] },
        { kind: 'bar', points: [{ label: '0m', y: 0.4 }, { label: '15m', y: 0.85 }, { label: '30m', y: 0.45 }] }
      ],
      answer: 0,
      model: 'Graph falling rapidly toward zero as heavy silt grains sink to the bottom.',
      feedback: 'In a suspension, suspended surface concentration drops rapidly over time as gravity pulls large insoluble grains down into sediment.'
    },
    {
      id: 'c2_q3',
      type: 'reason',
      dir: 'data-to-text',
      obj: ['Aii', 'Aiii'],
      sure: true,
      dataTable: BENCH_DATA_TABLE,
      prompt: 'Inspect the lab data table above. Why is the Silver River Green Sample classified as a solution instead of a colloid or suspension?',
      answers: [
        'It shows zero settling and produces no visible Tyndall laser path',
        'Its bright Tyndall laser path glows intensely across the jar forever'
      ],
      answerIdx: 0,
      reasons: [
        'Dissolved solute ions are far too small to block gravity or scatter a laser beam',
        'Heavy mud grains reflect bright yellow laser cones while sinking slowly downward',
        'Brass metal alloys melt at room temperature to form green glowing beams',
        'All liquids that hold green colour automatically count as cloudy colloids'
      ],
      reasonIdx: 0,
      model: 'Tiny dissolved solute particles are too small to settle or scatter laser light (zero Tyndall effect).',
      feedback: 'Solutions pass the Tyndall laser test cleanly without scattering and never settle — whereas colloids scatter a glowing beam.'
    },
    {
      id: 'c2_q4',
      type: 'gap',
      dir: 'model-to-scenario',
      obj: ['Ai'],
      prompt: 'Fill in the key separation & light rule Dr. Vance used to test Sample Vial #2.',
      text: 'Shining a laser reveals a visible glowing cone inside a colloid — known as the {0} effect. Because excavation mud grains are large and insoluble, gravity pulls them to the beaker bottom, proving mud runoff is a {1}.',
      gaps: [
        { accept: ['tyndall'], placeholder: 'optical effect name' },
        { accept: ['suspension'], placeholder: 'mixture class' }
      ],
      model: 'Tyndall · suspension',
      feedback: 'Tyndall scattering detects medium colloid droplets; settling sediment identifies a coarse suspension.'
    },
    {
      id: 'c2_q5',
      type: 'fix',
      dir: 'evidence-to-claim',
      obj: ['Aii', 'Aiii'],
      prompt: 'Spot the error in trainee Jordan’s notebook line about filtering river samples, then correct it.',
      lines: [
        'Line 1: Coarse mud in the construction sample sits on top of filter paper as residue.',
        'Line 2: Dissolved green dye molecules in a solution are also trapped on top of paper filters.',
        'Line 3: Clear water filtrate drips safely into the conical flask below.'
      ],
      wrongLine: 1,
      acceptFix: ['pass', 'through', 'tiny', 'dissolve', 'filtrate'],
      model: 'Dissolved green dye particles are tiny enough to pass straight through paper filter pores with the filtrate.',
      feedback: 'Line 2 is wrong: dissolved solute molecules in a solution pass straight through ordinary filter paper — only larger undissolved solids stay trapped!'
    },
    {
      id: 'c2_q6',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Ai', 'Aiii'],
      prompt: 'Write a concise argument clearing Marcus Cole (Construction Site) of causing the glowing emerald plume.',
      words: ['solution', 'suspension', 'Tyndall', 'settle', 'silt'],
      minWords: 12,
      checklist: [
        'States that Construction runoff is a muddy suspension whose grains settle out',
        'States that the emerald pollutant is a true solution with zero settling',
        'Cites the negative Tyndall beam test as proof clearing Construction Site'
      ],
      model: 'Construction Site runoff is a heterogeneous silt suspension whose large grains settle to the bottom within minutes. The green Silver River sample showed no settling after 30 minutes and produced no Tyndall laser path, proving it is a dissolved solution from another source.',
      feedback: 'Great work pairing settling data + Tyndall optics to scientifically clear Construction Site!'
    }
  ];

  RIV.chapters.push({
    id: 'ch2',
    num: 2,
    badge: '🔦',
    title: 'Muddy Waters',
    minutes: 25,
    suspectEliminated: 'Construction Site',
    goal: 'Compare solutions, suspensions, colloids, and alloys using settling & Tyndall tests to clear Construction Site.',
    vocab: ['solution', 'suspension', 'colloid', 'alloy', 'Tyndall effect', 'solute', 'solvent'],
    misconceptions: [
      'Believing coloured water is always a suspension or colloid',
      'Assuming ordinary filter paper traps dissolved molecules'
    ],
    stepsList: ['1. Science', '2. Case CER', '3. Solve Board', '4. Check'],
    cerItems: [CER_ITEM],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('ch2.sci', { sub: 'river_mixture', beam: true, settle: 0, obs: {}, obsChecked: false, tested: [] });
      const save = () => store.set('ch2.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      host.innerHTML = `
        <div id="ch2VanceBrief"></div>
        <div id="ch2KeyWords"></div>
        <div class="part-divider">🔦 Part 2 · Optical Laser (Tyndall) &amp; 30-Min Settling Bench</div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>Compare Sample Behaviour (Laser &amp; Gravity Clock)</span>
            <span class="sh-pill ${st.obsChecked ? 'done' : 'info'}">${st.tested.length} of 3 vials tested</span>
          </div>
          <div class="noir-body">
            <div class="lab-split">
              <div>
                <canvas id="c2Canvas" class="lab-canvas" width="460" height="285"></canvas>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
                  ${[
                    ['river_mixture', 'Silver River Green Sample'],
                    ['suspension_mud', 'Construction Mud Runoff'],
                    ['colloid_tyndall', 'Milk-Water Colloid']
                  ].map(([id, lbl]) => `<button type="button" class="btn mini ${st.sub === id ? 'primary' : ''}" data-c2sub="${id}">${lbl}</button>`).join('')}
                  <button type="button" class="btn mini ${st.beam ? 'good' : ''}" id="c2BeamBtn">🔦 Laser: ${st.beam ? 'ON' : 'OFF'}</button>
                </div>
                <div style="margin-top:10px">
                  <label><strong>Standing Time Clock:</strong> <span id="c2SettleVal">${st.settle}</span> min</label>
                  <input type="range" id="c2SettleRng" min="0" max="30" step="5" value="${st.settle}" style="width:100%">
                </div>
                <div class="auto-log-note">📓 Changing vials or running the standing clock automatically records observations to your Journal.</div>
              </div>

              <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
                <strong>Verify Your Optical &amp; Settling Data Table:</strong>
                <div style="display:grid;gap:8px;margin-top:8px">
                  <label style="font-size:.9rem"><strong>1. Which sample settles into bottom sediment by 20–30 min?</strong>
                    <select data-c2obs="settle" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.obsChecked ? 'disabled' : ''}>
                      <option value="">Pick vial...</option>
                      <option value="river" ${st.obs.settle === 'river' ? 'selected' : ''}>Silver River Green Sample (Solution)</option>
                      <option value="mud" ${st.obs.settle === 'mud' ? 'selected' : ''}>Construction Mud Runoff (Suspension)</option>
                      <option value="colloid" ${st.obs.settle === 'colloid' ? 'selected' : ''}>Milk-Water Colloid</option>
                    </select>
                  </label>
                  <label style="font-size:.9rem"><strong>2. Which sample stays suspended AND lights up a Tyndall laser path?</strong>
                    <select data-c2obs="tyndall" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.obsChecked ? 'disabled' : ''}>
                      <option value="">Pick vial...</option>
                      <option value="river" ${st.obs.tyndall === 'river' ? 'selected' : ''}>Silver River Green Sample</option>
                      <option value="mud" ${st.obs.tyndall === 'mud' ? 'selected' : ''}>Construction Mud (settled)</option>
                      <option value="colloid" ${st.obs.tyndall === 'colloid' ? 'selected' : ''}>Milk-Water Colloid</option>
                    </select>
                  </label>
                  <label style="font-size:.9rem"><strong>3. Why did the Green Sample produce ZERO Tyndall beam scatter?</strong>
                    <select data-c2obs="why" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.obsChecked ? 'disabled' : ''}>
                      <option value="">Pick explanation...</option>
                      <option value="sol" ${st.obs.why === 'sol' ? 'selected' : ''}>Dissolved particles are too tiny (&lt;1 nm) to scatter light — it is a true solution</option>
                      <option value="alloy" ${st.obs.why === 'alloy' ? 'selected' : ''}>The water solidified into a solid alloy block</option>
                    </select>
                  </label>
                </div>
                <div id="c2ObsFb" style="margin-top:8px"></div>
                <button type="button" class="btn primary mini" id="c2ObsCheck" style="margin-top:8px" ${st.obsChecked ? 'disabled' : ''}>
                  ${st.obsChecked ? '✓ Notes Checked & Saved' : 'Check Notes'}
                </button>
              </div>
            </div>
            <div id="c2NextWrap" style="margin-top:12px"></div>
          </div>
        </div>`;

      RIV.teach.ch2MixtureTypes(host.querySelector('#ch2VanceBrief'), store);
      RIV.widgets.renderKeyWordsCard(host.querySelector('#ch2KeyWords'), [
        { term: 'Solution', def: 'Uniform dissolved mixture; zero settling and passes a laser beam invisibly.' },
        { term: 'Suspension', def: 'Cloudy mixture of large insoluble grains that settle to the bottom on standing.' },
        { term: 'Colloid & Tyndall Effect', def: 'Medium droplets stay suspended and scatter a bright glowing laser path.' },
        { term: 'Alloy', def: 'Uniform solid metal mixture made of two or more metals (such as brass).' }
      ]);

      const pv = WAB.particles.create(host.querySelector('#c2Canvas'), {
        substance: st.sub,
        beamOn: st.beam,
        settleMin: st.settle,
        theme: 'forensic-cyan'
      });
      api.onCleanup(() => pv && pv.destroy());

      if (st.obsChecked) {
        host.querySelector('#c2ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Confirmed!</strong> Mud runoff settles rapidly while Colloids scatter the Tyndall cone — leaving Green Dye clearly identified as a true Solution!</div>`;
        store.set('progress.c_2.scienceDone', true);
        host.querySelector('#c2NextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Bench testing complete! Next: build your CER proof.</span><button type="button" class="btn primary mini" id="c2ToCase">Next: 2. Case CER →</button></div>`;
        host.querySelector('#c2ToCase').addEventListener('click', () => api.setStage('case'));
      }

      const logCurrent = () => {
        const cur = pv.getState();
        autoLog(`ch2:${st.sub}:${st.beam}:${st.settle}`, `Ch 2 Optical Bench: ${WAB.particles.SUBSTANCES[st.sub].name}`, `${cur.description.phase} · Laser ${st.beam ? 'ON' : 'OFF'} · Settled ${st.settle} min`, [cur.description.change]);
      };

      host.querySelectorAll('[data-c2sub]').forEach(b => b.addEventListener('click', () => {
        st.sub = b.dataset.c2sub;
        if (!st.tested.includes(st.sub)) st.tested.push(st.sub);
        pv.setSubstance(st.sub);
        pv.setBeam(st.beam);
        pv.setSettleMin(st.settle);
        save(); logCurrent();
        host.querySelectorAll('[data-c2sub]').forEach(x => x.classList.toggle('primary', x.dataset.c2sub === st.sub));
      }));
      host.querySelector('#c2BeamBtn').addEventListener('click', e => {
        st.beam = !st.beam;
        pv.setBeam(st.beam);
        save(); logCurrent();
        e.target.textContent = `🔦 Laser: ${st.beam ? 'ON' : 'OFF'}`;
        e.target.classList.toggle('good', st.beam);
      });
      host.querySelector('#c2SettleRng').addEventListener('input', e => {
        st.settle = Number(e.target.value);
        host.querySelector('#c2SettleVal').textContent = st.settle;
        pv.setSettleMin(st.settle);
        save(); logCurrent();
      });
      host.querySelectorAll('[data-c2obs]').forEach(sel => sel.addEventListener('change', () => {
        st.obs[sel.dataset.c2obs] = sel.value; save();
      }));
      host.querySelector('#c2ObsCheck').addEventListener('click', () => {
        if (st.obs.settle !== 'mud' || st.obs.tyndall !== 'colloid' || st.obs.why !== 'sol') {
          host.querySelector('#c2ObsFb').innerHTML = `<div class="q-fb bad">Set the Standing Time slider to 30 min on Mud Runoff and toggle the Laser on Colloid vs River Sample to verify each answer!</div>`;
          WAB.core.toast('Recheck one observation row.', 'bad');
          return;
        }
        st.obsChecked = true; save();
        WAB.core.toast('Ch 2 optical notes confirmed & saved!', 'good');
        api.refreshProgress();
      });
    },

    renderCaseFile(host, api) {
      host.innerHTML = `<div id="c2CerHost"></div><div id="c2CaseNext" style="margin-top:12px"></div>`;
      const sc = WAB.scaffolding.createScaffoldController({ store: api.store, scopeKey: 'lv_ch2_cer', gradeMode: 'G78' });
      const checkDone = () => {
        const cur = api.store.get('literacy.cer.c2_cer', {});
        const ok = !!cur.writeLocked;
        api.store.set('progress.c_2.caseDone', ok);
        if (ok) {
          host.querySelector('#c2CaseNext').innerHTML = `<div class="sh-banner good"><span>✓ CER Draft Saved! Move to Solve Board to clear Construction Site.</span><button type="button" class="btn primary mini" id="c2ToSolve">Next: 3. Solve Board →</button></div>`;
          host.querySelector('#c2ToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      WAB.literacy.renderCERBuilder('#c2CerHost', {
        ...CER_ITEM,
        evidenceTable: BENCH_DATA_TABLE,
        sentences: [
          { text: 'The emerald river pollutant stays dissolved evenly with zero bottom sediment after 30 minutes and lets the laser pass invisibly, proving it is a true solution rather than construction silt.', role: 'claim', why: 'Clear overall claim + summary of mixture identity.' },
          { text: 'In our bench trials, Construction Mud Runoff settled into a thick brown silt layer after 20 minutes and scattered the light beam while muddy, whereas the Green Sample showed 0% settling and no Tyndall cone.', role: 'evidence', why: 'Concrete side-by-side bench evidence.' },
          { text: 'Tiny dissolved dye solute particles are far smaller than suspended silt grains, so gravity cannot pull them down and they cannot scatter light waves.', role: 'reasoning', why: 'Particle mechanism connecting evidence to claim.' },
          { text: 'Marcus Cole owns an excavator painted bright yellow.', role: 'none', why: 'Irrelevant fact — does not test chemistry properties.' }
        ],
        critique: {
          prompt: 'Which CER paragraph gives stronger scientific proof?',
          paragraphs: [
            'I think Construction did not do it because green looks totally different from brown dirt.',
            'The green sample stayed mixed after 30 minutes and showed no Tyndall beam, unlike settling silt, proving it is a dissolved solution whose tiny particles stay suspended indefinitely.'
          ],
          strongIdx: 1,
          why: 'Strong uses exact bench tests (30-min settling + Tyndall test) and particle-size reasoning rather than guesswork on colour.'
        },
        starters: [
          'Claim: The emerald river pollutant is a...',
          'Evidence: After 30 minutes of standing and a laser beam test...',
          'Reasoning: Dissolved solute particles are...'
        ]
      }, { store: api.store, scaffold: sc, onUpdate: checkDone });
      checkDone();
    },

    renderSolve(host, api) {
      const st = api.store.get('ch2.solve', { pick: null, solved: false });
      const save = () => api.store.set('ch2.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🗂️ Solve Stage 2 · Rule Out Construction Site</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Construction Cleared' : 'Pending Verdict'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch2_tyndall')}</div>
            <p>Which statement formally clears Marcus Cole's <strong>Construction Site</strong> using the blueprint & bench evidence?</p>
            <div style="display:grid;gap:8px;margin:10px 0">
              ${[
                ['wrong1', 'Excavation clay melts permanently into an alloy whenever it touches river water'],
                ['right', 'Construction silt is a heterogeneous suspension that settles out, whereas the toxin is a dissolved true solution with zero settling and zero Tyndall beam'],
                ['wrong2', 'Colloids always settle faster than heavy rocks so construction silt stays invisible'],
                ['wrong3', 'Laser beams only light up dissolved compounds like green dye, so dirt cannot cause silt']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-c2s="${id}" ${st.solved ? 'disabled' : ''} style="justify-content:flex-start;text-align:left">${lbl}</button>`).join('')}
            </div>
            <div id="c2SolveFb"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c2SolveBtn" style="margin-top:8px">Stamp Construction Site CLEARED →</button>`
              : `<div class="sh-banner good" style="margin-top:8px"><span>✓ STAMP APPLIED: Construction Site is CLEARED!</span><button type="button" class="btn primary mini" id="c2ToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-c2s]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.c2s; save();
        host.querySelectorAll('[data-c2s]').forEach(x => x.classList.toggle('primary', x.dataset.c2s === st.pick));
      }));
      host.querySelector('#c2SolveBtn')?.addEventListener('click', () => {
        if (st.pick !== 'right') {
          host.querySelector('#c2SolveFb').innerHTML = `<div class="q-fb bad">Compare settling vs no settling in the blueprint above — Construction runoff is an insoluble suspension!</div>`;
          WAB.core.toast('Check the settling vs solution difference!', 'bad');
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_2.solveDone', true);
        WAB.core.toast('Construction Site stamped CLEARED!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c2ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
