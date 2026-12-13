/* ==========================================================================
   Chapter 5: Island Bread — Gas Production, Variables & Light-Support CER
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CH5_CER = {
    id: 'ch5_bread_cer',
    title: 'Island Bread Gas Reaction CER',
    obj: ['Cii', 'Aii'],
    fadeLevel: 2,
    markTitle: '1. Take apart a sample CER paragraph',
    markInstruction: 'Tag each sentence as Claim, Evidence, Reasoning, or Leave white.',
    sentences: [
      { text: 'Mixing baking soda with lime juice causes a gas-producing chemical reaction that makes dough rise.', role: 'claim', why: 'Answers the question directly.' },
      { text: 'Dough with 0 spoons of baking soda rose to 2.4 cm, whereas dough with 2 spoons rose to 6.8 cm.', role: 'evidence', why: 'Compares two specific measurements with cm units.' },
      { text: 'Lime trees grow near the north cliff.', role: 'none', why: 'Does not support the scientific claim.' },
      { text: 'Baking soda reacted with acid in lime juice to form carbon dioxide gas bubbles, which pushed the sticky dough upward.', role: 'reasoning', why: 'Uses the chemical reaction and CO₂ gas production to explain why.' }
    ],
    critique: {
      prompt: 'Which paragraph is stronger?',
      paragraphs: [
        'Baking soda works good because the bread got big and fluffy when we put it in the oven.',
        'Adding baking soda increases loaf height. With 0 spoons the loaf reached 2.4 cm, while 2 spoons produced a 6.8 cm loaf. Baking soda and lime acid react to produce carbon dioxide gas bubbles trapped inside the baked dough.'
      ],
      strongIdx: 1,
      why: 'Paragraph B states a clear claim, compares measured cm heights, and names carbon dioxide gas as the mechanism.'
    },
    writePrompt: 'Question: Does increasing the amount of baking soda increase the height of island bread? Write a CER paragraph using the table on the right.',
    evidenceHTML: `<table class="sh-data-table"><thead><tr><th>Baking soda (spoons)</th><th>Loaf height (cm)</th></tr></thead><tbody><tr><td>0</td><td>2.4</td></tr><tr><td>1</td><td>4.6</td></tr><tr><td>2</td><td>6.8</td></tr><tr><td>3</td><td>7.4</td></tr></tbody></table>`,
    words: ['baking soda', 'carbon dioxide', 'gas', 'chemical reaction', 'increases'],
    starters: ['Increasing the amount of baking soda…', 'For example, with 0 spoons the height was… whereas with 2 spoons…'],
    reminder: 'You get light starters here — make sure you include Claim, two cm measurements, and carbon dioxide gas reasoning.',
    model: 'Increasing the amount of baking soda increases island bread height. With 0 spoons of baking soda the dough stayed flat at 2.4 cm, whereas with 2 spoons it rose to 6.8 cm (and 7.4 cm with 3 spoons). Baking soda reacts chemically with lime juice acid to produce carbon dioxide gas bubbles that expand and lift the dough.',
    checklist: [
      'States a clear Claim linking baking soda amount to loaf height',
      'Quotes at least two measurements with cm units from the table',
      'Explains that carbon dioxide gas from a chemical reaction lifts the dough'
    ]
  };

  const DOUGH_HEIGHTS = { 0: 2.4, 1: 4.6, 2: 6.8, 3: 7.4 };

  function zoomedRulerSVG(heightCm) {
    const W = 230, H = 220, y0 = 195, pxPerCm = 18;
    const loafH = heightCm * pxPerCm;
    const loafY = y0 - loafH;
    let ticks = '';
    for (let cm = 0; cm <= 10; cm += 1) {
      const y = y0 - cm * pxPerCm;
      const major = cm % 2 === 0;
      ticks += `<line x1="36" y1="${y}" x2="${major ? 56 : 46}" y2="${y}" stroke="#1e2420" stroke-width="${major ? 2 : 1}"/>`;
      if (major) ticks += `<text x="30" y="${y + 4}" text-anchor="end" font-size="12" font-weight="700" fill="#1e2420">${cm}</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:230px;background:#fffaf0;border:1.5px solid var(--line);border-radius:10px" aria-label="Zoomed ruler measuring loaf height">
      <rect x="36" y="10" width="22" height="195" fill="#f3e3b8" stroke="#6b4423" stroke-width="1.5"/>
      <text x="14" y="16" font-size="10" font-weight="700" fill="#6b4423">cm</text>
      ${ticks}
      <path d="M 78 ${y0} L 78 ${loafY + 14} Q 135 ${loafY - 12} 192 ${loafY + 14} L 192 ${y0} Z" fill="#e5b869" stroke="#8b5a2b" stroke-width="2.5"/>
      ${heightCm > 3 ? `<circle cx="115" cy="${loafY + 26}" r="4" fill="#fffaf0" opacity=".7"/><circle cx="148" cy="${loafY + 34}" r="3" fill="#fffaf0" opacity=".7"/>` : ''}
      <line x1="48" y1="${loafY}" x2="198" y2="${loafY}" stroke="#b43d29" stroke-width="1.8" stroke-dasharray="4 3"/>
    </svg>`;
  }

  const CHAPTER_5 = {
    num: 5,
    id: 'ch5_island_bread',
    title: 'Island Bread',
    sprite: 'clay_oven',
    minutes: 30,
    hook: 'Mix washed-up baking soda with island lime juice to create carbon dioxide bubbles that lift bread inside a clay oven.',
    skillLabel: 'Variables + CER (Light support)',
    skillTab: 'Variables & CER',
    unlockName: 'Clay Oven',
    goal: 'Identify gas production as evidence of an irreversible chemical reaction, tag IV/DV/CVs, and write a light-scaffold CER.',
    vocab: ['carbon dioxide', 'chemical reaction', 'reactant', 'product', 'irreversible', 'independent variable', 'dependent variable', 'control variable'],
    misconceptions: ['m_bubbles_boil', 'm_two_vars'],
    cerItems: [CH5_CER],

    renderLearn(host, api) {
      const { esc, parseNum, near, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch5.learn', {
        predict: null,
        predictLocked: false,
        mixed: { 0: false, 1: false, 2: false, 3: false },
        readings: { 0: '', 1: '', 2: '', 3: '' },
        tableChecked: false,
        keyGap: '',
        keyLocked: false
      });
      let spoons = 2;
      let tblErr = '';
      let engine = null;

      function save() { store.set('ch5.learn', st); }

      function draw() {
        const allMixed = [0, 1, 2, 3].every(k => st.mixed[k]);
        const done = st.predictLocked && allMixed && st.tableChecked && st.keyLocked;
        if (done) store.set('progress.ch5.learnDone', true);
        api.refreshProgress();

        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “Paola found baking soda from the ferry pantry! Before baking, let <strong>Arthur</strong> explain why lime juice fizzes at room temperature and how fair-test variables work—then measure all 4 dough batches!”
          </div>
          <div id="c5LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(5, ['chemical reaction', 'carbon dioxide', 'independent variable', 'dependent variable', 'control variable'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Predict, Bake & Measure</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Batches ${[0, 1, 2, 3].filter(k => st.mixed[k]).length} of 4</span>
          </div>

          <div class="sh-card ${st.predictLocked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Step 1 · Predict before mixing</strong>
              <span class="sh-pill ${st.predictLocked ? 'done' : 'todo'}">${st.predictLocked ? '✓ Locked in' : 'To do'}</span>
            </div>
            <p>Why do bubbles appear inside cold dough (24 °C) when baking soda meets sour lime juice?</p>
            <div class="q-opts">
              ${[
                'Solid baking soda melts into liquid water droplets at 24 °C.',
                'Baking soda and lime acid react chemically to produce a new gas (carbon dioxide).',
                'The cool 24 °C lime juice is secretly reaching its 100 °C boiling point.',
                'Dry air pockets trapped inside the flour simply float out whenever liquids wet the bowl.'
              ].map((o, i) => `<button type="button" class="q-opt ${st.predict === i ? 'selected' : ''}" data-c5p="${i}" ${st.predictLocked ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
            </div>
            ${!st.predictLocked ? `<button type="button" class="btn primary mini" id="c5PredBtn">Lock in prediction</button>` : `<p style="font-size:.88rem;color:var(--good);margin:6px 0 0">Prediction saved! Mix all four amounts (0, 1, 2, 3 spoons) and read the ruler yourself.</p>`}
          </div>

          <div class="wood-panel">
            <div class="wood-head">
              <span>Step 2 · Dough & Gas Bench (120 g flour · 30 mL lime juice · 180 °C oven)</span>
              <span>Mixed: ${[0, 1, 2, 3].filter(k => st.mixed[k]).length} of 4</span>
            </div>
            <div class="wood-body">
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
                ${[0, 1, 2, 3].map(n => `<button type="button" class="btn mini ${spoons === n ? 'primary' : ''}" data-c5sp="${n}">${n} spoon${n === 1 ? '' : 's'} baking soda ${st.mixed[n] ? '✓' : ''}</button>`).join('')}
                <button type="button" class="btn primary mini" id="c5MixBtn">🥣 Mix & Bake Loaf</button>
              </div>
              <div class="bench-grid">
                <div>
                  <canvas id="c5Canvas" class="bench-canvas" width="440" height="270"></canvas>
                </div>
                <div style="text-align:center">
                  <div style="font-weight:700;margin-bottom:6px">Zoomed Ruler (read the red dashed top line!)</div>
                  <div id="c5RulerHost">${st.mixed[spoons] ? zoomedRulerSVG(DOUGH_HEIGHTS[spoons]) : '<p style="color:var(--muted);padding:36px 12px;border:1.5px dashed var(--line);border-radius:10px">Press <strong>Mix & Bake Loaf</strong> to measure this batch on the ruler.</p>'}</div>
                </div>
              </div>
              <div class="auto-log-note">✓ Each baked batch auto-saves to your Journal.</div>
            </div>
          </div>

          <div class="sh-card ${st.tableChecked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong>Step 3 · Type your ruler readings into the results table</strong>
              <span class="sh-pill ${st.tableChecked ? 'done' : 'todo'}">${st.tableChecked ? '✓ Checked' : 'Read each ruler'}</span>
            </div>
            <p style="font-size:.9rem;color:var(--muted)">Never guess — mix each batch above, read the red line against the cm scale, and type the height to 1 decimal place.</p>
            <div class="sh-data-table-wrap">
              <table class="sh-data-table">
                <thead><tr><th>Baking soda (spoons)</th><th>Measured loaf height (cm)</th></tr></thead>
                <tbody>
                  ${[0, 1, 2, 3].map(n => `
                    <tr>
                      <td>${n}</td>
                      <td><input type="text" data-c5r="${n}" value="${esc(st.readings[n])}" placeholder="${st.mixed[n] ? 'read ruler...' : 'mix batch ' + n + ' first'}" ${st.mixed[n] ? '' : 'disabled'} style="width:120px;padding:4px 7px;border:1.5px solid var(--line);border-radius:6px"></td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
            <button type="button" class="btn primary mini" id="c5TblCheck" ${st.tableChecked ? 'disabled' : ''}>${st.tableChecked ? '✓ Measurements Checked & Saved' : 'Check my measurements'}</button>
            ${tblErr ? `<div class="q-fb bad" style="margin-top:8px">${esc(tblErr)}</div>` : ''}
            ${st.tableChecked ? `<div class="q-fb good" style="margin-top:8px">✓ Measurements verified! More baking soda released more carbon dioxide gas, lifting the bread higher.</div>` : ''}
          </div>

          <div class="sh-key-idea">
            <div><strong>Key Idea:</strong> When baking soda reacts with acid in lime juice, particles rearrange to produce <input type="text" id="c5KeyInp" value="${esc(st.keyGap)}" placeholder="type gas name..." style="width:155px;padding:3px 7px;border:1.5px solid var(--accent);border-radius:6px" ${st.keyLocked ? 'disabled' : ''}> gas bubbles, making an irreversible chemical change that lifts the bread.</div>
            <div style="font-size:.84rem;color:var(--muted);margin-top:6px">Look back at <strong>🔑 Key Words to Know</strong> above if you need the exact words or spelling.</div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c5KeyBtn" style="margin-top:8px">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Correct! <strong>Carbon dioxide (CO₂)</strong> gas makes the bread rise.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ Chapter 5 Learn complete! Next: tag the fair-test variables and write your CER.</span>
              <button type="button" class="btn primary mini" id="c5ToAct">Next: Variables & CER →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch5FizzVars(host.querySelector('#c5LeoLesson'), store);

        if (engine) engine.destroy();
        engine = WAB.particles.create(host.querySelector('#c5Canvas'), {
          substance: 'baking_soda_acid',
          temp: 24,
          theme: 'bench'
        });
        api.onCleanup && api.onCleanup(() => engine && engine.destroy());
        if (st.mixed[spoons] && spoons > 0) {
          engine.triggerReaction();
          for (let i = 0; i < 20; i++) engine.step(0.04);
        }

        host.querySelectorAll('[data-c5p]').forEach(b => b.addEventListener('click', () => { st.predict = Number(b.dataset.c5p); save(); draw(); }));
        host.querySelector('#c5PredBtn')?.addEventListener('click', () => {
          if (st.predict == null) { toast('Pick a prediction first.'); return; }
          st.predictLocked = true; save(); draw();
        });
        host.querySelectorAll('[data-c5sp]').forEach(b => b.addEventListener('click', () => { spoons = Number(b.dataset.c5sp); draw(); }));
        host.querySelector('#c5MixBtn')?.addEventListener('click', () => {
          st.mixed[spoons] = true; save();
          if (spoons > 0) engine.triggerReaction();
          api.recordRun(`Ch 5 Dough Batch (${spoons} spoons)`, `Measured loaf height ${DOUGH_HEIGHTS[spoons]} cm using ${spoons} spoons of baking soda.`, [`Baking soda: ${spoons} sp`, `Height: ${DOUGH_HEIGHTS[spoons]} cm`]);
          draw();
        });
        host.querySelectorAll('[data-c5r]').forEach(inp => inp.addEventListener('input', () => {
          tblErr = '';
          st.tableChecked = false;
          st.readings[Number(inp.dataset.c5r)] = inp.value; save();
        }));
        host.querySelector('#c5TblCheck')?.addEventListener('click', () => {
          if (!allMixed) {
            tblErr = 'Mix all 4 batches (0, 1, 2, 3 spoons) first.';
            toast(tblErr, 'bad'); draw(); return;
          }
          for (const n of [0, 1, 2, 3]) {
            const v = parseNum(st.readings[n]);
            if (isNaN(v) || !near(v, DOUGH_HEIGHTS[n], 0.25)) {
              tblErr = `Look closely at the red line for ${n} spoon(s) on the cm ruler and type that number.`;
              toast(tblErr, 'bad');
              draw();
              return;
            }
          }
          tblErr = '';
          st.tableChecked = true; save();
          toast('Measurements checked and saved!', 'good');
          draw();
        });
        host.querySelector('#c5KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
        host.querySelector('#c5KeyBtn')?.addEventListener('click', () => {
          if (!WAB.questions.matchSynonym(st.keyGap, ['carbon dioxide', 'co2'])) {
            toast('Not quite — check Arthur\'s guide or Key Words for the name of the gas released!', 'bad'); return;
          }
          st.keyLocked = true; save(); draw();
        });
        host.querySelector('#c5ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }
      draw();
    },

    renderActivity(host, api) {
      const store = api.store;
      host.innerHTML = `<div id="c5VarsHost"></div><div id="c5CerHost"></div><div id="c5ActNext"></div>`;

      const checkDone = () => {
        const vSt = store.get('vars.ch5_bread_vars', {});
        const cerSt = store.get(`literacy.cer.${CH5_CER.id}`, {});
        if (vSt.locked && cerSt.markLocked && cerSt.critLocked && cerSt.writeLocked) {
          store.set('progress.ch5.activityDone', true);
          api.refreshProgress();
          host.querySelector('#c5ActNext').innerHTML = `
            <div class="sh-banner good">
              <span>✓ Variables and CER complete! Now fire your Clay Oven.</span>
              <button type="button" class="btn primary mini" id="c5ToBuild">Next: Build Clay Oven →</button>
            </div>`;
          host.querySelector('#c5ToBuild').addEventListener('click', () => api.setStage('build'));
        }
      };

      STR.widgets.renderVariableTagger('#c5VarsHost', {
        id: 'ch5_bread_vars',
        title: 'Tag the Island Bread Variables',
        prompt: 'Tag each factor in Tara\'s baking soda experiment as Independent Variable (IV), Dependent Variable (DV), or Control Variable (CV):',
        items: [
          { label: 'Amount of baking soda (0, 1, 2, or 3 spoons)', role: 0 },
          { label: 'Height of the baked bread loaf (cm)', role: 1 },
          { label: 'Mass of flour used (120 g every batch)', role: 2 },
          { label: 'Volume of lime juice (30 mL every batch)', role: 2 },
          { label: 'Oven baking temperature (180 °C every batch)', role: 2 }
        ],
        feedback: 'Only baking soda changed (IV), loaf height was measured (DV), and flour, lime juice, and oven temperature stayed identical (CVs).'
      }, { store, onUpdate: checkDone });

      WAB.literacy.renderCERBuilder('#c5CerHost', CH5_CER, { store, onUpdate: checkDone });
      checkDone();
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch5.build', { wall: '', vent: '', fire: '', built: false });

      function draw() {
        const wOk = st.wall === 'clay_sand';
        const vOk = st.vent === 'chimney';
        const fOk = st.fire === 'fire_hard';
        const allOk = st.built && wOk && vOk && fOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Clay Bread Oven</span>
              <span>${STR.sprites.imgHTML('clay_oven', 'Clay Oven', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c5BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch5_oven', st) : ''}</div>
              <div style="display:grid;gap:10px;margin:10px 0">
                <label class="sh-card" style="margin:0"><strong>1. Dome Material:</strong>
                  <select id="c5bWall" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose wall material --</option>
                    <option value="clay_sand" ${st.wall === 'clay_sand' ? 'selected' : ''}>Wet riverbank clay mixed evenly with fine sand</option>
                    <option value="dry_sand" ${st.wall === 'dry_sand' ? 'selected' : ''}>Pure loose dry beach sand</option>
                    <option value="palm_twigs" ${st.wall === 'palm_twigs' ? 'selected' : ''}>Woven green palm leaves over thin twigs</option>
                    <option value="salt_blocks" ${st.wall === 'salt_blocks' ? 'selected' : ''}>Loose dry sea salt crystals packed in a pile</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Airflow Design:</strong>
                  <select id="c5bVent" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose airflow --</option>
                    <option value="chimney" ${st.vent === 'chimney' ? 'selected' : ''}>Top chimney vent hole plus small front door opening</option>
                    <option value="sealed" ${st.vent === 'sealed' ? 'selected' : ''}>Completely closed airtight clay dome</option>
                    <option value="flat_pit" ${st.vent === 'flat_pit' ? 'selected' : ''}>Open shallow dish with no dome roof</option>
                    <option value="tide_line" ${st.vent === 'tide_line' ? 'selected' : ''}>Floor dug below the wet high-tide line</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. Hardening (Firing) the Clay Dome:</strong>
                  <select id="c5bFire" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose hardening step --</option>
                    <option value="fire_hard" ${st.fire === 'fire_hard' ? 'selected' : ''}>Fire the dome hot first so clay hardens into waterproof brick, then bake dough</option>
                    <option value="stay_mud" ${st.fire === 'stay_mud' ? 'selected' : ''}>Bake bread straight inside wet unfired mud walls</option>
                    <option value="soak_water" ${st.fire === 'soak_water' ? 'selected' : ''}>Splash ocean water repeatedly over warm clay before baking</option>
                    <option value="wax_coat" ${st.fire === 'wax_coat' ? 'selected' : ''}>Coat the inside walls heavily with candle wax</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c5BuildBtn">🥖 Fire Clay Oven & Bake Loaf</button>
              ${st.built ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${wOk ? 'done' : 'bad'}">${wOk ? '✓' : '✗'} Clay + sand dome</span>
                  <span class="sh-pill ${vOk ? 'done' : 'bad'}">${vOk ? '✓' : '✗'} Oxygen chimney vent</span>
                  <span class="sh-pill ${fOk ? 'done' : 'bad'}">${fOk ? '✓' : '✗'} Irreversibly fired brick</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Clay Oven unlocked on your Island Map! Complete your Check to save the worksheet.</span>
                  <button type="button" class="btn primary mini" id="c5ToCheck">Start the Check →</button>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelector('#c5bWall').addEventListener('change', e => { st.wall = e.target.value; store.set('ch5.build', st); });
        host.querySelector('#c5bVent').addEventListener('change', e => { st.vent = e.target.value; store.set('ch5.build', st); });
        host.querySelector('#c5bFire').addEventListener('change', e => { st.fire = e.target.value; store.set('ch5.build', st); });
        host.querySelector('#c5BuildBtn').addEventListener('click', () => {
          if (!st.wall || !st.vent || !st.fire) { toast('Choose all three oven parts first.'); return; }
          st.built = true; store.set('ch5.build', st);
          if (st.wall === 'clay_sand' && st.vent === 'chimney' && st.fire === 'fire_hard') {
            api.markDone('build');
            api.recordRun('Ch 5 Clay Oven Fired', 'Fired wet clay dome into permanent ceramic brick and baked rising CO₂ bread.', ['Clay Oven unlocked']);
            toast('Clay Oven built!', 'good');
          } else {
            toast('One part failed — check the badges!', 'bad');
          }
          draw();
        });
        host.querySelector('#c5ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c5_q1',
        type: 'pick',
        dir: 'evidence-to-claim',
        obj: ['Aii'],
        prompt: 'Choose the best scientific terms to explain what happened inside Tara\'s bread bowl:',
        text: 'Fizzing bubbles at room temperature prove a {0} happened between baking soda and lime acid. The gas inside the bubbles is {1}, and baking the risen bread creates an {2} change.',
        picks: [
          [['physical change', 'chemical reaction', 'melting change'], 1],
          [['oxygen', 'carbon dioxide', 'liquid water'], 1],
          [['reversible', 'irreversible', 'evaporating'], 1]
        ],
        model: 'chemical reaction; carbon dioxide; irreversible.',
        feedback: 'Baking soda + acid produces carbon dioxide gas in an irreversible chemical reaction.'
      },
      {
        id: 'c5_q2',
        type: 'reason',
        sure: true,
        dir: 'claim-to-evidence',
        obj: ['Aii', 'Aiii'],
        prompt: '<strong>Who is right?</strong> At 24 °C (cool room temperature), Tara pours lime juice onto baking soda and lots of bubbles rush upward.',
        voices: [
          { name: 'Tara', say: 'Any time you see bubbles in a cup, the liquid must be boiling at 100 °C.' },
          { name: 'Paola', say: 'Those bubbles are carbon dioxide gas formed by a chemical reaction, not boiling.' },
          { name: 'Arthur', say: 'Solid baking soda simply melted into clear liquid droplets.' }
        ],
        answers: ['Tara is right', 'Paola is right', 'Arthur is right'],
        answerIdx: 1,
        reasons: [
          'Cold lime juice always freezes solid powder into sweet white sugar crystals',
          'Two substances reacted at 24 °C to create a brand-new gas product',
          'Bubbles can only ever appear once liquid reaches its 100 °C boiling point',
          'Adding wet lime juice simply pushes trapped air pockets out from inside dry baking soda'
        ],
        reasonIdx: 1,
        model: 'Paola is right because two reactants combined at 24 °C to form carbon dioxide gas bubbles — not boiling.',
        feedback: 'Boiling requires reaching a liquid\'s boiling point (100 °C for water), whereas acid + baking soda produces CO₂ gas chemically at cool temperatures.'
      },
      {
        id: 'c5_q3',
        type: 'mcq',
        dir: 'method-to-variables',
        obj: ['Bi'],
        prompt: 'Look at the island baker\'s data table below. Which pair correctly names the Independent Variable (IV) and Dependent Variable (DV)?',
        dataTable: {
          title: 'Island Bread Rising Test (all loaves used 120 g flour and 30 mL lime juice)',
          cols: ['Baking soda (spoons)', 'Oven temp (°C)', 'Loaf height (cm)'],
          rows: [['0', '180', '2.4'], ['1', '180', '4.6'], ['2', '180', '6.8'], ['3', '180', '7.4']]
        },
        options: [
          'IV: Baking soda (spoons) · DV: Loaf height (cm)',
          'IV: Loaf height (cm) · DV: Oven temperature (°C)',
          'IV: Flour mass (120 g) · DV: Lime juice volume (30 mL)',
          'IV: Oven temperature (180 °C) · DV: Baking soda (spoons)'
        ],
        answer: 0,
        model: 'IV: Baking soda (spoons) · DV: Loaf height (cm).',
        feedback: 'Baking soda was deliberately changed across batches (IV) and loaf height was measured (DV); flour, lime juice, and oven temperature stayed constant.'
      },
      {
        id: 'c5_q4',
        type: 'fix',
        dir: 'question-to-method',
        obj: ['Bi', 'Bii'],
        prompt: '<strong>Spot the mistake:</strong> A student wrote a method to test whether more baking soda makes bread rise taller. Tap the unfair step and fix it.',
        lines: [
          'Measure 120 g of flour into three bowls and preheat the clay oven to 180 °C.',
          'Bowl 1 gets 1 spoon baking soda + 15 mL lime juice; Bowl 2 gets 2 spoons + 60 mL lime juice.',
          'Bake all loaves for 20 minutes and measure their height in cm.'
        ],
        wrongLine: 1,
        acceptFix: ['same', '30', 'equal', 'control', 'keep'],
        model: 'Line 2 should keep the lime juice volume the same (e.g. 30 mL) in every bowl so it is a fair control variable.',
        feedback: 'Changing both baking soda AND lime juice at the same time ruins the fair test — only one IV should change.'
      },
      {
        id: 'c5_q5',
        type: 'num',
        dir: 'evidence-to-claim',
        obj: ['Ci', 'Aii'],
        prompt: 'Use your calculator (bottom-right) to find the average loaf height across three trials with 2 spoons of baking soda: <strong>6.6 cm</strong>, <strong>6.9 cm</strong>, and <strong>6.9 cm</strong>.',
        answer: 6.8,
        tol: 0.05,
        units: ['cm', 'g', 'mL'],
        answerUnit: 'cm',
        clue: 'Add 6.6 + 6.9 + 6.9, then divide the total by 3.',
        model: '(6.6 + 6.9 + 6.9) ÷ 3 = 20.4 ÷ 3 = 6.8 cm.',
        feedback: 'Adding the three heights gives 20.4 cm, and dividing by 3 gives an average of 6.8 cm.'
      },
      {
        id: 'c5_q6',
        type: 'explain',
        dir: 'question-to-method',
        obj: ['Ai', 'Bi', 'Aiii'],
        prompt: 'Explain why bread rises when baking soda and lime juice are mixed, and state two control variables you must keep the same when testing different amounts of baking soda.',
        words: ['carbon dioxide', 'gas', 'chemical reaction', 'irreversible', 'control variable'],
        starters: ['Bread rises because…', 'To keep the test fair, two control variables I must keep the same are…'],
        minWords: 14,
        model: 'Bread rises because baking soda and lime juice acid undergo an irreversible chemical reaction that produces carbon dioxide gas bubbles, pushing the dough upward. To keep the test fair, control variables such as lime juice volume (30 mL), flour mass (120 g), and oven temperature (180 °C) must stay the same.',
        checklist: [
          'Names carbon dioxide gas produced by a chemical reaction making dough rise',
          'Identifies the change as irreversible',
          'Names two valid control variables (e.g. lime juice volume, flour mass, oven temperature)'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_5);
})(window);
