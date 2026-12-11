/* ==========================================================================
   Chapter 3: Warm Outflow (Solubility Curves, Saturation & Crystallization)
   Cooling Trap Bench -> Solubility Curve Reader -> Eliminate Laundry -> Check
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const SOL_TABLE = {
    cols: ['Temperature (°C)', 'Laundry Salt (g / 100 g H₂O)', 'Green Dye (g / 100 g H₂O)'],
    rows: [
      ['10', '14', '28'],
      ['15', '18', '29'],
      ['30', '30', '33'],
      ['50', '48', '38'],
      ['70', '74', '44']
    ]
  };

  const QUESTIONS = [
    {
      id: 'c3_q1',
      type: 'pick',
      dir: 'data-to-text',
      obj: ['Ai', 'Cii'],
      dataTable: SOL_TABLE,
      prompt: 'Read the Solubility Data Table above for warm factory discharge cooling down.',
      text: 'At 50 °C, 100 g of water holds up to {0} g of Laundry Salt. When cooled to 15 °C, its maximum solubility {1} to {2} g, forcing extra crystals to precipitate.',
      picks: [
        { options: ['18', '30', '48'], answer: 2 },
        { options: ['drops', 'doubles', 'stays steady'], answer: 0 },
        { options: ['18', '48', '74'], answer: 0 }
      ],
      model: '48 · drops · 18',
      feedback: 'Warm water holds far more Laundry Salt (48 g at 50 °C) than cold river water (18 g at 15 °C).'
    },
    {
      id: 'c3_q2',
      type: 'num',
      dir: 'scenario-to-model',
      obj: ['Aii'],
      dataTable: SOL_TABLE,
      prompt: 'Laundry Tank Sample A holds 48 g of Laundry Salt dissolved in 100 g of 50 °C water. How many grams of solid salt crystals precipitate when cooled to Silver River temperature (15 °C)?',
      clue: 'Subtract the 15 °C solubility limit (18 g) from the 48 g already dissolved in the 50 °C water.',
      answer: 30,
      tol: 0.5,
      unit: 'g',
      units: ['g', '°C', 'mL'],
      answerUnit: 'g',
      model: '48 g − 18 g = 30 g of salt crystals precipitate out.',
      feedback: 'At 15 °C water can hold at most 18 g, so 48 − 18 = 30 g must crystallize into solid sediment!'
    },
    {
      id: 'c3_q3',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Aii', 'Cii'],
      prompt: 'Crystal Laundry Salt solubility rises STEEPLY with temperature (14 g → 74 g), whereas solid Calcium Sulfate slightly DECREASES in hot water. Which graph matches Crystal Laundry Salt?',
      axes: { xLabel: 'Temperature (°C)', yLabel: 'Solubility (g/100g)', xTicks: ['10', '40', '70'], yTicks: ['0', '40', '80'] },
      graphs: [
        { kind: 'line', points: [[0, 0.18], [0.33, 0.35], [0.66, 0.62], [1, 0.92]] },
        { kind: 'line', points: [[0, 0.88], [0.33, 0.68], [0.66, 0.44], [1, 0.22]] },
        { kind: 'line', points: [[0, 0.5], [0.33, 0.5], [0.66, 0.5], [1, 0.5]] },
        { kind: 'line', points: [[0, 0.15], [0.33, 0.85], [0.66, 0.85], [1, 0.15]] }
      ],
      answer: 0,
      model: 'Steeply rising upward curve as temperature increases from 10 °C to 70 °C.',
      feedback: 'Heating increases kinetic collisions and opens room for more dissolved Laundry Salt particles, curving sharply upward.'
    },
    {
      id: 'c3_q4',
      type: 'reason',
      dir: 'model-to-scenario',
      obj: ['Aiii'],
      sure: true,
      prompt: 'Commercial Laundry discharges warm 50 °C wastewater holding 42 g/100g salt, while river samples at 14 °C stayed clear emerald liquid with zero white crystals. Does this rule out Laundry Salt?',
      answers: [
        'No: cooling a warm saturated salt solution forces water to evaporate instantaneously',
        'Yes: Laundry Salt exceeds saturation at 14 °C and crystallizes out, unlike emerald dye'
      ],
      answerIdx: 1,
      reasons: [
        'Crystals formed below solubility curves only appear when solutions remain saturated in hot sun',
        'At 14 °C Laundry Salt drops to ~17 g limit, forcing 25 g of visible crystals — yet Silver River had none',
        'Green dye boils out of river water immediately whenever chilled to cold temperatures',
        'Salts become infinitely more soluble when cooled inside icy water reservoirs'
      ],
      reasonIdx: 1,
      model: 'Yes: cold water (~14 °C) forces ~25 g of white detergent salt crystals to precipitate, whereas the green dye stays dissolved cleanly.',
      feedback: 'Green River Dye stays unsaturated at 14 °C (28+ g limit), whereas warm Laundry Salt precipitates visible white crystals!'
    },
    {
      id: 'c3_q5',
      type: 'gap',
      dir: 'evidence-to-claim',
      obj: ['Ai'],
      prompt: 'Complete the particle-curve principle learned in Chapter 3.',
      text: 'A solution holding the exact maximum solute at a given temperature is {0}. Cooling that solution lowers its solubility, causing solid particles to reform in a process called {1}.',
      gaps: [
        { accept: ['saturated'], placeholder: 'state of capacity' },
        { accept: ['crystallization', 'crystallisation', 'precipitation'], placeholder: 'crystal separation term' }
      ],
      model: 'saturated · crystallization',
      feedback: 'Points ON the solubility line are saturated; cooling past the line produces crystallization.'
    },
    {
      id: 'c3_q6',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Aii', 'Aiii'],
      prompt: 'Explain to Dr. Vance why Vera Lin (Commercial Laundry) is cleared based on solubility curve cooling behaviour.',
      words: ['solubility', 'saturated', 'temperature', 'crystallization', 'dissolved'],
      minWords: 12,
      checklist: [
        'Explains that Laundry Salt solubility drops sharply when cooled from 50 °C to 15 °C',
        'Notes excess salt forces visible crystallization in cold river water',
        'Contrasts with Emerald Dye staying dissolved in cold river water without crystals'
      ],
      model: 'Commercial Laundry wastewater at 50 °C becomes oversaturated when cooled in the 14–15 °C Silver River, forcing crystallization of white detergent salt. In contrast, the green river dye stays dissolved in cold water without precipitating, eliminating Laundry.',
      feedback: 'Well reasoned — connecting steep temperature-solubility drop to missing crystals cleanly eliminates Laundry.'
    }
  ];

  RIV.chapters.push({
    id: 'ch3',
    num: 3,
    badge: '📉',
    title: 'Warm Outflow',
    minutes: 25,
    suspectEliminated: 'Commercial Laundry',
    goal: 'Interpret solubility curves and cooling crystallization to rule out Commercial Laundry.',
    vocab: ['solubility', 'saturated', 'unsaturated', 'solubility curve', 'crystallization', 'precipitate'],
    misconceptions: [
      'Thinking dissolved solids vanish permanently so cooling cannot recover crystals',
      'Assuming all solutes share identical solubility curves'
    ],
    stepsList: ['1. Science', '2. Curve Reader', '3. Solve Board', '4. Check'],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('ch3.sci', { sample: 'laundry', temp: 50, obsCrystals: '', obsChecked: false });
      const save = () => store.set('ch3.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      function calcState(sample, T) {
        if (sample === 'laundry') {
          const lim = Math.round(8 + 0.52 * T + 0.0056 * T * T);
          const dissolvedTotal = 48;
          const cryst = Math.max(0, dissolvedTotal - lim);
          return { lim, cryst, phase: cryst > 0 ? `${cryst} g Solid Crystals Precipitating!` : 'Clear Unsaturated / Saturated (48 g in solution)' };
        }
        const lim = Math.round(25 + 0.27 * T);
        const dissolvedTotal = 18;
        const cryst = Math.max(0, dissolvedTotal - lim);
        return { lim, cryst, phase: 'Stays 100% Dissolved Green Solution (0 g crystals!)' };
      }

      function renderBench() {
        const cur = calcState(st.sample, st.temp);
        host.innerHTML = `
          <div id="ch3VanceBrief"></div>
          <div id="ch3KeyWords"></div>
          <div class="part-divider">🌡️ Part 2 · Cooling Outflow Tank Simulation</div>
          <div class="noir-panel">
            <div class="noir-head">
              <span>Test How Cooling Warm Discharge (50 °C → 10 °C) Behaves</span>
              <span class="sh-pill ${st.obsChecked ? 'done' : 'info'}">Live Crystallization Sim</span>
            </div>
            <div class="noir-body">
              <div class="lab-split">
                <div>
                  <canvas id="c3Canvas" width="460" height="240" class="lab-canvas"></canvas>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
                    <button type="button" class="btn mini ${st.sample === 'laundry' ? 'primary' : ''}" data-c3s="laundry">Laundry Discharge (48 g / 100g)</button>
                    <button type="button" class="btn mini ${st.sample === 'dye' ? 'primary' : ''}" data-c3s="dye">Green River Dye (18 g / 100g)</button>
                  </div>
                  <div style="margin-top:10px">
                    <label><strong>Tank Water Temperature:</strong> <span id="c3TVal">${st.temp} °C</span></label>
                    <input type="range" id="c3TRng" min="10" max="60" step="5" value="${st.temp}" style="width:100%">
                  </div>
                  <div class="auto-log-note">📓 Cooling below 50 °C automatically logs solubility limits and crystal precipitate mass to your Journal.</div>
                </div>

                <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
                  <div id="c3Readout" style="margin-bottom:10px">
                    <strong>Solubility limit at ${st.temp} °C:</strong> ${cur.lim} g / 100 g H₂O<br>
                    <strong>Crystals precipitated:</strong> <span style="color:${cur.cryst ? 'var(--amber)' : 'var(--good)'};font-weight:800">${cur.cryst} g</span><br>
                    <span style="font-size:.86rem;color:var(--muted)">${cur.phase}</span>
                  </div>
                  <label><strong>Cool Laundry Discharge to 15 °C: how many grams of crystals form? (48 − 18)</strong>
                    <input id="c3ObsInp" type="number" step="1" value="${WAB.core.esc(st.obsCrystals)}" placeholder="Type mass in grams" ${st.obsChecked ? 'disabled' : ''} style="width:100%;margin-top:4px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                  </label>
                  <div id="c3ObsFb" style="margin-top:8px"></div>
                  <button type="button" class="btn primary mini" id="c3ObsCheck" style="margin-top:8px" ${st.obsChecked ? 'disabled' : ''}>
                    ${st.obsChecked ? '✓ Notes Checked & Saved' : 'Check Cooling Measurement'}
                  </button>
                </div>
              </div>
              <div id="c3NextWrap" style="margin-top:12px"></div>
            </div>
          </div>`;

        RIV.teach.ch3SolubilityGuide(host.querySelector('#ch3VanceBrief'), store);
        RIV.widgets.renderKeyWordsCard(host.querySelector('#ch3KeyWords'), [
          { term: 'Solubility', def: 'Maximum grams of solute that can dissolve in 100 g water at a given temperature.' },
          { term: 'Saturated', def: 'Holding the maximum solute possible at that temperature (right on the curve).' },
          { term: 'Crystallization', def: 'Solid crystals forming when a warm solution cools below its solubility limit.' }
        ]);

        const drawTank = (smp, T) => {
          const cv = host.querySelector('#c3Canvas');
          if (!cv) return;
          const ctx = cv.getContext('2d');
          const info = calcState(smp, T);
          ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, 460, 240);
          ctx.fillStyle = smp === 'dye' ? '#0f2e22' : '#13243a';
          ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(45, 38, 370, 176, 12); ctx.fill(); ctx.stroke();
          // liquid tint
          ctx.fillStyle = smp === 'dye' ? 'rgba(34,197,94,0.28)' : 'rgba(56,189,248,0.18)';
          ctx.fillRect(48, 86, 364, 125);
          // dissolved particles vs crystal layer
          const nCryst = Math.min(36, info.cryst);
          for (let i = 0; i < nCryst; i++) {
            ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2;
            const cx = 68 + (i % 12) * 28, cy = 198 - Math.floor(i / 12) * 14;
            ctx.fillRect(cx - 5, cy - 5, 10, 10); ctx.strokeRect(cx - 5, cy - 5, 10, 10);
          }
          ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 13px system-ui,sans-serif'; ctx.textAlign = 'left';
          ctx.fillText(`${smp === 'laundry' ? 'Laundry Salt' : 'Green Dye'} · ${T} °C`, 16, 24);
          ctx.fillStyle = info.cryst ? '#fde047' : '#86efac'; ctx.textAlign = 'right';
          ctx.fillText(`Limit: ${info.lim} g · Crystals: ${info.cryst} g`, 444, 24);
        };
        drawTank(st.sample, st.temp);

        if (st.obsChecked) {
          host.querySelector('#c3ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Correct: 30 g!</strong> Only 18 g stays dissolved at 15 °C, leaving 30 g crystallized at the bottom!</div>`;
          store.set('progress.c_3.scienceDone', true);
          host.querySelector('#c3NextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Cooling lab complete! Next: read the full Solubility Curves.</span><button type="button" class="btn primary mini" id="c3ToCase">Next: 2. Curve Reader →</button></div>`;
          host.querySelector('#c3ToCase').addEventListener('click', () => api.setStage('case'));
        }

        host.querySelectorAll('[data-c3s]').forEach(b => b.addEventListener('click', () => {
          st.sample = b.dataset.c3s; save();
          const curSt = calcState(st.sample, st.temp);
          autoLog(`ch3:${st.sample}:${st.temp}`, `Ch 3 Cooling: ${st.sample === 'laundry' ? 'Laundry Salt' : 'Green Dye'}`, `At ${st.temp} °C → ${curSt.cryst} g precipitated (limit ${curSt.lim} g/100g)`, [`${st.temp} °C`]);
          renderBench();
        }));
        host.querySelector('#c3TRng').addEventListener('input', e => {
          st.temp = Number(e.target.value); save();
          host.querySelector('#c3TVal').textContent = `${st.temp} °C`;
          const cNow = calcState(st.sample, st.temp);
          host.querySelector('#c3Readout').innerHTML = `<strong>Solubility limit at ${st.temp} °C:</strong> ${cNow.lim} g / 100 g H₂O<br><strong>Crystals precipitated:</strong> <span style="color:${cNow.cryst ? 'var(--amber)' : 'var(--good)'};font-weight:800">${cNow.cryst} g</span><br><span style="font-size:.86rem;color:var(--muted)">${cNow.phase}</span>`;
          drawTank(st.sample, st.temp);
          autoLog(`ch3:${st.sample}:${st.temp}`, `Ch 3 Cooling: ${st.sample === 'laundry' ? 'Laundry Salt' : 'Green Dye'}`, `At ${st.temp} °C → ${cNow.cryst} g precipitated`, [`${st.temp} °C`]);
        });
        host.querySelector('#c3ObsInp')?.addEventListener('input', e => { st.obsCrystals = e.target.value; save(); });
        host.querySelector('#c3ObsCheck')?.addEventListener('click', () => {
          if (Math.abs(Number(st.obsCrystals) - 30) > 1) {
            host.querySelector('#c3ObsFb').innerHTML = `<div class="q-fb bad">Drag the temperature slider down to 15 °C on Laundry Discharge and subtract the 18 g limit from 48 g!</div>`;
            WAB.core.toast('Set temp to 15 °C on Laundry Discharge to check crystal mass.', 'bad');
            return;
          }
          st.obsChecked = true; save();
          WAB.core.toast('Crystallization mass confirmed & saved!', 'good');
          api.refreshProgress();
        });
      }
      renderBench();
    },

    renderCaseFile(host, api) {
      const st = api.store.get('ch3.case', { q1: null, q2: '', locked: false });
      const save = () => api.store.set('ch3.case', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>📈 Case File · Reading Solubility Curves from Warm Discharge</span>
            <span class="sh-pill ${st.locked ? 'done' : 'todo'}">${st.locked ? '✓ Curve Analysed' : 'Analyse Data'}</span>
          </div>
          <div class="noir-body">
            <div class="lab-split">
              <div class="bp-box" style="margin:0">
                <div class="bp-cap">Solubility Curves (grams per 100 g Water)</div>
                <svg viewBox="0 0 360 220" role="img" aria-label="Solubility curves for Laundry Salt and Green Dye">
                  <rect width="360" height="220" fill="#fff"/>
                  <line x1="48" y1="180" x2="335" y2="180" stroke="#0f172a" stroke-width="2"/>
                  <line x1="48" y1="180" x2="48" y2="20" stroke="#0f172a" stroke-width="2"/>
                  <!-- Grid & labels -->
                  <text x="190" y="208" text-anchor="middle" font-size="11" font-weight="bold">Temperature (°C)</text>
                  <text x="14" y="102" font-size="10.5" font-weight="bold" transform="rotate(-90 14,102)" text-anchor="middle">Solubility (g/100g)</text>
                  <text x="80" y="194" font-size="9">15 °C</text><text x="195" y="194" font-size="9">50 °C</text><text x="295" y="194" font-size="9">70 °C</text>
                  <!-- Curves -->
                  <path d="M58 152 Q165 130 315 32" fill="none" stroke="#d97706" stroke-width="3.5"/>
                  <text x="255" y="42" font-size="10" font-weight="bold" fill="#b45309">Laundry Salt</text>
                  <path d="M58 124 L315 88" fill="none" stroke="#16a34a" stroke-width="3.5"/>
                  <text x="255" y="106" font-size="10" font-weight="bold" fill="#15803d">Green Dye</text>
                </svg>
              </div>
              <div>
                ${WAB.questions.renderDataTableHTML(SOL_TABLE)}
                <div style="margin-top:10px;display:grid;gap:8px">
                  <label><strong>1. Which solute stays UNSATURATED (zero crystals) if 25 g is cooled all the way to 10 °C?</strong>
                    <select id="c3CaseQ1" style="width:100%;margin-top:4px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.locked ? 'disabled' : ''}>
                      <option value="">Choose solute...</option>
                      <option value="salt" ${st.q1 === 'salt' ? 'selected' : ''}>Laundry Salt (limit 14 g at 10 °C)</option>
                      <option value="dye" ${st.q1 === 'dye' ? 'selected' : ''}>Green Dye (limit 28 g at 10 °C)</option>
                    </select>
                  </label>
                  <label><strong>2. At 70 °C, how much more Laundry Salt (74 g) dissolves than Green Dye (44 g)?</strong>
                    <input id="c3CaseQ2" type="number" step="1" value="${WAB.core.esc(st.q2)}" placeholder="Difference in grams" ${st.locked ? 'disabled' : ''} style="width:100%;margin-top:4px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)">
                  </label>
                </div>
                <div id="c3CaseFb" style="margin-top:8px"></div>
                <button type="button" class="btn primary mini" id="c3CaseBtn" style="margin-top:8px" ${st.locked ? 'disabled' : ''}>${st.locked ? '✓ Curve Checked' : 'Check Curve Reading'}</button>
              </div>
            </div>
            <div id="c3CaseNext" style="margin-top:12px"></div>
          </div>
        </div>`;

      if (st.locked) {
        api.store.set('progress.c_3.caseDone', true);
        host.querySelector('#c3CaseFb').innerHTML = `<div class="q-fb good"><strong>✓ Confirmed!</strong> At 10 °C Green Dye still holds up to 28 g without forming crystals!</div>`;
        host.querySelector('#c3CaseNext').innerHTML = `<div class="sh-banner good"><span>✓ Curve analysis done! Next: eliminate Commercial Laundry.</span><button type="button" class="btn primary mini" id="c3ToSolve">Next: 3. Solve Board →</button></div>`;
        host.querySelector('#c3ToSolve').addEventListener('click', () => api.setStage('solve'));
      }

      host.querySelector('#c3CaseQ1')?.addEventListener('change', e => { st.q1 = e.target.value; save(); });
      host.querySelector('#c3CaseQ2')?.addEventListener('input', e => { st.q2 = e.target.value; save(); });
      host.querySelector('#c3CaseBtn')?.addEventListener('click', () => {
        if (st.q1 !== 'dye' || Math.abs(Number(st.q2) - 30) > 1) {
          host.querySelector('#c3CaseFb').innerHTML = `<div class="q-fb bad">Compare the 10 °C row (25 g &lt; 28 g!) and calculate 74 − 44 for 70 °C!</div>`;
          return;
        }
        st.locked = true; save();
        WAB.core.toast('Curve reading confirmed!', 'good');
        api.refreshProgress();
      });
    },

    renderSolve(host, api) {
      const st = api.store.get('ch3.solve', { pick: null, solved: false });
      const save = () => api.store.set('ch3.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🗂️ Solve Stage 3 · Eliminate Commercial Laundry</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Laundry Cleared' : 'Pending Verdict'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch3_outflow')}</div>
            <p>Which finding rules out Vera Lin's <strong>Commercial Laundry</strong> as the midnight emerald toxin source?</p>
            <div style="display:grid;gap:8px;margin:10px 0">
              ${[
                ['wrong1', 'Warm Laundry Salt evaporates instantly at 50 °C leaving dry air behind'],
                ['right', 'Hot Laundry Salt exceeds its 14 °C river solubility limit and crystallizes white salt grains, whereas the river green sample stayed dissolved with zero salt crystals'],
                ['wrong2', 'Green dye turns solid crystal blue whenever dissolved in warm factory pipes'],
                ['wrong3', 'Commercial laundries only discharge magnetic steel flakes into open storm drains']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-c3s="${id}" ${st.solved ? 'disabled' : ''} style="justify-content:flex-start;text-align:left">${lbl}</button>`).join('')}
            </div>
            <div id="c3SolveFb"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c3SolveBtn" style="margin-top:8px">Stamp Commercial Laundry CLEARED →</button>`
              : `<div class="sh-banner good" style="margin-top:8px"><span>✓ STAMP APPLIED: Commercial Laundry is CLEARED!</span><button type="button" class="btn primary mini" id="c3ToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-c3s]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.c3s; save();
        host.querySelectorAll('[data-c3s]').forEach(x => x.classList.toggle('primary', x.dataset.c3s === st.pick));
      }));
      host.querySelector('#c3SolveBtn')?.addEventListener('click', () => {
        if (st.pick !== 'right') {
          host.querySelector('#c3SolveFb').innerHTML = `<div class="q-fb bad">Look at the Cooling Blueprint above — Laundry Salt crystallizes white precipitate at 15 °C whereas Emerald Dye stays dissolved!</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_3.solveDone', true);
        WAB.core.toast('Commercial Laundry stamped CLEARED!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c3ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
