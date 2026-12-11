/* ==========================================================================
   Case File: The Poisoned River — Forensic Open Lab & 3 Build Tasks
   Open interactive Separation Pipeline & Filtration Engineering Builders:
     - bt_separate : Isolate Industrial Sludge (Budget <= $180)
     - bt_filter   : Village River Remediation Tower (NTU <= 2, ppm <= 1, Flow >= 45)
     - bt_forensic : Closed-Loop Zero-Discharge Plant (Reuse >= 90%, <= 14 kWh)
   Includes live chemistry solvers, SVG schematics (zero xmlns), scorecards,
   paired MYP Year 3 questions, Build Sheets (Student/Blank/Key), and
   verifyAllTasks() automated feasibility verifier.
   Exposes window.RIV.openLab
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};

  const PARTS = {
    magnet: { id: 'magnet', name: 'Electromagnet', role: 'Pulls magnetic iron filings cleanly', cost: 35, energy: 2, color: '#f59e0b' },
    gravel: { id: 'gravel', name: 'Coarse Gravel Bed', role: 'Pre-screens twigs, silt clumps & large Cu bits', cost: 25, energy: 0, color: '#94a3b8' },
    sand:   { id: 'sand',   name: 'Fine Quartz Sand',  role: 'Traps fine mud grains to drop turbidity <= 2 NTU', cost: 40, energy: 0, color: '#fde68a' },
    filter: { id: 'filter', name: 'Filter Paper Funnel', role: 'Separates insoluble Cu residue cleanly', cost: 30, energy: 0, color: '#38bdf8' },
    carbon: { id: 'carbon', name: 'Activated Carbon',  role: 'Adsorbs dissolved Acid Emerald dye < 1 ppm', cost: 75, energy: 1, color: '#1e293b' },
    distill:{ id: 'distill',name: 'Distillation Condenser', role: 'Boils & condenses 96% pure distilled H₂O', cost: 90, energy: 6, color: '#06b6d4' },
    ro:     { id: 'ro',     name: 'RO Reuse Loop',     role: 'Returns 92% clean rinse water back to factory vats', cost: 110, energy: 5, color: '#22c55e' },
    sensor: { id: 'sensor', name: 'Auto Sensor Valve', role: 'Locks outfall if dye rises above 1 ppm', cost: 45, energy: 1, color: '#a855f7' }
  };

  const TASKS = [
    {
      id: 'bt_separate',
      title: 'Open Build Task: Isolate Industrial Sludge',
      minutes: 20,
      goal: 'Design an ordered physical separation chain (max $180) isolating magnetic iron, copper residue, and pure distilled water.',
      brief: 'Mix tank contains water + iron filings + copper flakes + dissolved Acid Emerald. Add & order the exact units so magnetic iron is pulled out first, copper is filtered cleanly without clogging, and pure water is condensed at total cost <= $180.',
      palette: ['magnet', 'filter', 'carbon', 'distill', 'gravel'],
      defaultMods: ['magnet', 'filter'],
      rubric: [['Ai — Separation design', 2], ['Aii — Cost & sequencing logic', 2]],
      modelBuild: 'Order: [Electromagnet → Filter Paper Funnel → Distillation Condenser] (Cost $155, recovers Fe, Cu residue, and pure H₂O distillate).',
      exampleResults: 'Iron removed: Yes · Copper trapped: Yes · Pure distillate collected: Yes · Cost: $155 (under $180 limit).',
      vocab: ['magnetism', 'filtration', 'distillation', 'residue', 'distillate'],
      questions: [
        {
          id: 'bt1_q1',
          type: 'pick',
          dir: 'question-to-method',
          obj: ['Ai'],
          prompt: 'Why must Filtration run BEFORE Distillation or Chromatography on sludge mixtures?',
          text: 'Filtration traps {0} copper specks as residue so the {1} boils or climbs paper without clogging pores.',
          picks: [
            { options: ['insoluble', 'dissolved gaseous'], answer: 0 },
            { options: ['residue', 'clear filtrate'], answer: 1 }
          ],
          model: 'insoluble · clear filtrate',
          feedback: 'Removing insoluble solids first leaves clean filtrate for further separation.'
        },
        {
          id: 'bt1_q2',
          type: 'explain',
          dir: 'method-to-variables',
          obj: ['Aii'],
          prompt: 'Explain which metal Electromagnet pulls out AND why Copper stays behind for filtration.',
          words: ['magnet', 'iron', 'copper', 'mixture', 'residue'],
          minWords: 10,
          checklist: [
            'Identifies iron as magnetic and pulled by the magnet',
            'States copper is non-magnetic and separated on filter paper as residue'
          ],
          model: 'The electromagnet pulls out magnetic iron filings, whereas copper is non-magnetic and remains unbonded in the mixture until trapped as residue on filter paper.',
          feedback: 'Magnetic vs non-magnetic property differences enable selective physical extraction!'
        }
      ],
      solve(mods) {
        const cost = mods.reduce((a, id) => a + (PARTS[id]?.cost || 0), 0);
        const energy = mods.reduce((a, id) => a + (PARTS[id]?.energy || 0), 0);
        const iMag = mods.indexOf('magnet');
        const iFil = mods.indexOf('filter');
        const iDist = mods.indexOf('distill');
        const ironOk = iMag >= 0;
        const cuOk = iFil >= 0 && (iDist < 0 || iFil < iDist);
        const waterOk = iDist >= 0 && iFil >= 0 && iFil < iDist;
        const budgetOk = cost <= 180;
        return {
          cost, energy,
          metrics: { ironOk, cuOk, waterOk, budgetOk },
          checks: [
            { label: 'Magnetic Iron Extracted', pass: ironOk },
            { label: 'Copper Filtered Before Distilling', pass: cuOk },
            { label: 'Pure Distillate Water Collected', pass: waterOk },
            { label: `Total Cost <= $180 (now $${cost})`, pass: budgetOk }
          ]
        };
      }
    },
    {
      id: 'bt_filter',
      title: 'Open Build Task: Village Drinking Remediation Tower',
      minutes: 25,
      goal: 'Build a multi-stage filtration tower (max $240) dropping 85 NTU & 45 ppm down to <= 2 NTU & <= 1 ppm at >= 45 mL/min flow.',
      brief: 'Silver River intake reads 85 NTU turbidity and 45 ppm emerald dye. Stack Coarse Gravel, Fine Quartz Sand, and Activated Carbon in top-to-bottom pore order so silt never chokes flow rate!',
      palette: ['gravel', 'sand', 'carbon', 'filter', 'distill'],
      defaultMods: ['gravel', 'sand'],
      rubric: [['Bi — Experimental variables & criteria', 2], ['Di — Clean water application (SDG 6)', 2]],
      modelBuild: 'Order: [Coarse Gravel → Fine Quartz Sand → Activated Carbon] (1.2 NTU, 0.4 ppm dye, 65 mL/min flow, Cost $140).',
      exampleResults: 'Outlet Turbidity: 1.2 NTU · Outlet Dye: 0.4 ppm · Flow Rate: 65 mL/min · Cost: $140.',
      vocab: ['turbidity', 'NTU', 'activated carbon', 'adsorption', 'SDG 6'],
      questions: [
        {
          id: 'bt2_q1',
          type: 'graph-pick',
          dir: 'text-to-data',
          obj: ['Cii'],
          prompt: 'Which bar graph shows Turbidity (NTU) dropping steadily across Coarse Gravel (42 NTU) → Fine Sand (1.8 NTU) → Carbon (1.2 NTU)?',
          axes: { xLabel: 'Stage', yLabel: 'Turbidity (NTU)', xTicks: ['Raw', 'Gravel', 'Sand', 'Carbon'], yTicks: ['0', '45', '90'] },
          graphs: [
            { kind: 'bar', points: [{ label: 'Raw', y: 0.94 }, { label: 'Grav', y: 0.47 }, { label: 'Sand', y: 0.04 }, { label: 'Carb', y: 0.02 }] },
            { kind: 'bar', points: [{ label: 'Raw', y: 0.05 }, { label: 'Grav', y: 0.45 }, { label: 'Sand', y: 0.72 }, { label: 'Carb', y: 0.95 }] },
            { kind: 'bar', points: [{ label: 'Raw', y: 0.9 }, { label: 'Grav', y: 0.9 }, { label: 'Sand', y: 0.9 }, { label: 'Carb', y: 0.02 }] },
            { kind: 'line', points: [[0, 0.2], [0.5, 0.85], [1, 0.3]] }
          ],
          answer: 0,
          model: 'Turbidity drops sharply through Gravel and Sand down below 2 NTU.',
          feedback: 'Gravel removes large debris and Sand removes fine silt, halving and clearing turbidity cleanly!'
        },
        {
          id: 'bt2_q2',
          type: 'reason',
          dir: 'data-to-text',
          obj: ['Aii', 'Di'],
          prompt: 'Why did placing Fine Sand ABOVE Coarse Gravel drop flow rate to 14 mL/min?',
          answers: [
            'Large twigs and clumps sit on top of fine sand pores first and plug the openings',
            'Coarse gravel boils water backward upward through the top inlet nozzle'
          ],
          answerIdx: 0,
          reasons: [
            'Large insoluble debris clogs tiny upper pores unless coarse gravel intercepts big clumps first',
            'Fine quartz grains dissolve into thick syrup when placed near top pipes',
            'Carbon beads float out the top funnel whenever water touches clean quartz sand',
            'Gravel makes dye molecules twice as large so they bounce upward quickly'
          ],
          reasonIdx: 0,
          model: 'Gravel pre-screening protects fine sand pores from rapid surface clogging.',
          feedback: 'Always sequence filter layers from largest pores (Coarse Gravel) down to finest pores (Sand → Carbon).'
        }
      ],
      solve(mods) {
        const cost = mods.reduce((a, id) => a + (PARTS[id]?.cost || 0), 0);
        const energy = mods.reduce((a, id) => a + (PARTS[id]?.energy || 0), 0);
        const hasG = mods.includes('gravel'), hasS = mods.includes('sand'), hasC = mods.includes('carbon'), hasD = mods.includes('distill');
        const gIdx = mods.indexOf('gravel'), sIdx = mods.indexOf('sand'), cIdx = mods.indexOf('carbon');
        const orderOk = hasG && hasS && gIdx < sIdx && (!hasC || sIdx < cIdx);
        const ntu = (hasS && hasG) ? 1.2 : hasS ? 2.1 : hasG ? 42 : 85;
        const ppm = hasC ? 0.4 : hasD ? 0.5 : 45;
        const flow = !hasS ? (hasG ? 160 : 200) : !hasG ? 14 : gIdx > sIdx ? 18 : hasC ? 65 : 85;
        return {
          cost, energy,
          metrics: { ntu, ppm, flow },
          checks: [
            { label: `Turbidity <= 2.0 NTU (now ${ntu})`, pass: ntu <= 2.0 },
            { label: `Dissolved Dye <= 1.0 ppm (now ${ppm})`, pass: ppm <= 1.0 },
            { label: `Flow >= 45 mL/min without clogging (now ${flow})`, pass: flow >= 45 && orderOk },
            { label: `Budget <= $240 (now $${cost})`, pass: cost <= 240 }
          ]
        };
      }
    },
    {
      id: 'bt_forensic',
      title: 'Open Build Task: Closed-Loop Zero-Discharge Dye Plant',
      minutes: 20,
      goal: 'Design an industrial closed-loop factory line achieving >= 90% rinse water reuse, < 1 ppm safety lock, using <= 14 kWh/batch.',
      brief: 'Redesign Emerald Dye Works to eliminate future midnight spills cleanly: include an Activated Carbon bed, an RO Reuse Loop, and an Auto Sensor Valve while staying at or below 14 kWh per batch.',
      palette: ['gravel', 'sand', 'carbon', 'ro', 'sensor', 'distill'],
      defaultMods: ['carbon'],
      rubric: [['Di — Real-world closed-loop solution', 2], ['Dii — Energy & economic trade-off analysis', 2]],
      modelBuild: 'Order: [Activated Carbon → RO Reuse Loop → Auto Sensor Valve] (92% rinse reuse, 0.3 ppm dye, 7 kWh/batch).',
      exampleResults: 'Reuse Rate: 92% · Outfall Safety: < 1 ppm Locked · Batch Energy: 7 kWh (under 14 kWh limit).',
      vocab: ['adsorption', 'closed-loop', 'desalination', 'SDG 6', 'trade-off'],
      questions: [
        {
          id: 'bt3_q1',
          type: 'fix',
          dir: 'claim-to-evidence',
          obj: ['Dii'],
          prompt: 'Spot the energy-cost flaw in a plant plan stacking 3 Distillation Condensers + RO together and state the cleaner fix.',
          lines: [
            'Line 1: Activated carbon removes most organic Acid Emerald colorant cleanly at 1 kWh.',
            'Line 2: Running three Distillation Condensers ahead of carbon (18+ kWh) keeps energy ultra-low and cheap.',
            'Line 3: An Auto Sensor Valve stops discharges if dye ever rises above 1 ppm.'
          ],
          wrongLine: 1,
          acceptFix: ['high', 'energy', 'remove', 'carbon', 'ro', 'cost', 'heat'],
          model: 'Line 2 wastes huge heat energy (~18 kWh); replace multiple boilers with Activated Carbon + RO Reuse Loop (~7 kWh).',
          feedback: 'Repeatedly boiling water uses high electrical/fuel energy compared to adsorption + RO recycling.'
        },
        {
          id: 'bt3_q2',
          type: 'explain',
          dir: 'evidence-to-claim',
          obj: ['Di', 'Dii'],
          prompt: 'Weigh one environmental benefit and one economic trade-off of installing this closed-loop dye retrofit.',
          words: ['adsorption', 'closed-loop', 'SDG 6', 'jobs', 'energy'],
          minWords: 12,
          checklist: [
            'Explains how carbon adsorption + RO loop stops toxic river spills (SDG 6)',
            'Weighs community jobs kept vs upfront equipment / energy trade-offs'
          ],
          model: 'Closed-loop carbon adsorption and RO recycling eliminate river dye spills (advancing SDG 6 clean water) and preserve all 85 factory jobs, trading off modest capital and pump energy (~7 kWh) paid back by water reuse.',
          feedback: 'Balanced real-world chemistry recommendation linking engineering specs cleanly to community impacts!'
        }
      ],
      solve(mods) {
        const cost = mods.reduce((a, id) => a + (PARTS[id]?.cost || 0), 0);
        const energy = mods.reduce((a, id) => a + (PARTS[id]?.energy || 0), 0);
        const hasC = mods.includes('carbon'), hasRO = mods.includes('ro'), hasSen = mods.includes('sensor');
        const reuse = hasRO ? 92 : hasC ? 40 : 0;
        return {
          cost, energy,
          metrics: { reuse, hasC, hasSen },
          checks: [
            { label: 'Activated Carbon Adsorbs Dye (< 1 ppm)', pass: hasC },
            { label: `Water Reuse >= 90% (now ${reuse}%)`, pass: reuse >= 90 },
            { label: 'Continuous Auto Sensor Valve Active', pass: hasSen },
            { label: `Energy <= 14 kWh/batch (now ${energy} kWh)`, pass: energy <= 14 }
          ]
        };
      }
    }
  ];

  function buildSchematicSVG(mods) {
    const W = 460, H = 132;
    const boxes = mods.map((id, idx) => {
      const p = PARTS[id];
      const w = Math.min(116, Math.floor(424 / Math.max(1, mods.length)) - 8);
      const x = 16 + idx * (w + 10);
      const words = (p?.name || id).split(' ');
      const line1 = words[0] || '';
      const line2 = words.slice(1, 3).join(' ');
      const fg = (id === 'sand' || id === 'gravel') ? '#0f172a' : '#fff';
      const sub = (id === 'sand' || id === 'gravel') ? '#334155' : '#e2e8f0';
      return `
        <rect x="${x}" y="32" width="${w}" height="74" rx="7" fill="${p ? p.color : '#334155'}" stroke="#0f172a" stroke-width="2"/>
        <text x="${x + w / 2}" y="54" text-anchor="middle" font-size="9.5" font-weight="bold" fill="${fg}">${WAB.core.esc(line1)}</text>
        ${line2 ? `<text x="${x + w / 2}" y="68" text-anchor="middle" font-size="9" font-weight="bold" fill="${fg}">${WAB.core.esc(line2)}</text>` : ''}
        <text x="${x + w / 2}" y="88" text-anchor="middle" font-size="8.5" fill="${sub}">$${p?.cost || 0}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Open lab treatment chain diagram">
      <rect width="${W}" height="${H}" rx="8" fill="#0b1220"/>
      <text x="16" y="20" font-size="11" font-weight="bold" fill="#67e8f9">INLET (Mixed / Contaminated)  ──────────────▶  OUTLET</text>
      ${mods.length ? boxes : `<text x="230" y="72" text-anchor="middle" font-size="11.5" fill="#94a3b8">Add units below to assemble your process chain</text>`}
    </svg>`;
  }

  function render(container, api) {
    const store = api.store;
    let activeTaskId = store.get('openlab.activeTask', TASKS[0].id);

    function draw() {
      const task = TASKS.find(t => t.id === activeTaskId) || TASKS[0];
      const mods = store.get(`openlab.mods.${task.id}`, task.defaultMods.slice());
      const res = task.solve(mods);
      const allPass = res.checks.every(c => c.pass);
      const svgHTML = buildSchematicSVG(mods);
      store.set(`openlab.svg.${task.id}`, svgHTML);

      container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <button type="button" class="btn mini" id="olBackBtn">← Case HQ</button>
          <strong>⚗️ Forensic Open Lab — Separation &amp; Remediation Workbench</strong>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          ${TASKS.map(t => `<button type="button" class="btn mini ${t.id === task.id ? 'primary' : ''}" data-oltask="${t.id}">${WAB.core.esc(t.title.replace('Open Build Task: ', ''))}</button>`).join('')}
        </div>

        <div class="noir-panel">
          <div class="noir-head">
            <span>🛠️ ${WAB.core.esc(task.title)}</span>
            <span class="sh-pill ${allPass ? 'done' : 'info'}">${allPass ? '✓ All Specs Passed!' : 'Building...'}</span>
          </div>
          <div class="noir-body">
            <p>${WAB.core.esc(task.brief)}</p>
            <div class="river-svg-shot" id="olSvgBox">${svgHTML}</div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">
              <strong>Add Stage:</strong>
              ${task.palette.map(pid => `<button type="button" class="btn mini soft" data-oladd="${pid}">+ ${WAB.core.esc(PARTS[pid].name)} ($${PARTS[pid].cost})</button>`).join('')}
              <button type="button" class="btn mini" id="olUndoBtn">↩ Remove Last</button>
              <button type="button" class="btn mini" id="olClearBtn">Clear</button>
            </div>

            ${mods.length ? `
              <div style="display:grid;gap:6px;margin:8px 0">
                ${mods.map((pid, idx) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--chip)">
                    <span><strong>Step ${idx + 1}:</strong> ${WAB.core.esc(PARTS[pid].name)} — <span style="font-size:.86rem;color:var(--muted)">${WAB.core.esc(PARTS[pid].role)}</span></span>
                    <div style="display:flex;gap:4px">
                      <button type="button" class="btn mini" data-olup="${idx}" ${idx === 0 ? 'disabled' : ''}>▲</button>
                      <button type="button" class="btn mini" data-oldn="${idx}" ${idx === mods.length - 1 ? 'disabled' : ''}>▼</button>
                      <button type="button" class="btn mini danger" data-oldel="${idx}">✕</button>
                    </div>
                  </div>`).join('')}
              </div>` : ''}

            <div class="build-checks">
              ${res.checks.map(c => `<span class="build-chip ${c.pass ? 'pass' : ''}">${c.pass ? '✓' : '○'} ${WAB.core.esc(c.label)}</span>`).join('')}
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
              <span style="font-size:.88rem"><strong>Scorecard:</strong> Cost <strong>$${res.cost}</strong> ✅ · Energy <strong>${res.energy} kWh</strong> ⚠️</span>
              <div style="display:flex;gap:8px">
                <button type="button" class="btn primary mini" id="olSheetStu">📄 Make my build sheet</button>
                <button type="button" class="btn mini" id="olSheetBlank">Blank sheet</button>
              </div>
            </div>
          </div>
        </div>

        <div id="olQsHost"></div>`;

      const qHost = container.querySelector('#olQsHost');
      task.questions.forEach(q => {
        qHost.appendChild(WAB.questions.renderQuestionCard(q, { store, storePrefix: 'q', seed: 101 }));
      });

      const updateMods = next => { store.set(`openlab.mods.${task.id}`, next); draw(); };
      container.querySelector('#olBackBtn').addEventListener('click', () => api.onBack && api.onBack());
      container.querySelectorAll('[data-oltask]').forEach(b => b.addEventListener('click', () => {
        activeTaskId = b.dataset.oltask;
        store.set('openlab.activeTask', activeTaskId);
        draw();
      }));
      container.querySelectorAll('[data-oladd]').forEach(b => b.addEventListener('click', () => {
        if (mods.length >= 6) { WAB.core.toast('Max 6 modules per process chain.'); return; }
        updateMods([...mods, b.dataset.oladd]);
      }));
      container.querySelector('#olUndoBtn').addEventListener('click', () => { if (mods.length) updateMods(mods.slice(0, -1)); });
      container.querySelector('#olClearBtn').addEventListener('click', () => updateMods([]));
      container.querySelectorAll('[data-olup]').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.olup), a = mods.slice();
        [a[i - 1], a[i]] = [a[i], a[i - 1]]; updateMods(a);
      }));
      container.querySelectorAll('[data-oldn]').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.oldn), a = mods.slice();
        [a[i + 1], a[i]] = [a[i], a[i + 1]]; updateMods(a);
      }));
      container.querySelectorAll('[data-oldel]').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.oldel);
        updateMods(mods.filter((_, idx) => idx !== i));
      }));

      const openSheet = mode => {
        const sec = getBuildSections().find(s => s.id === task.id);
        if (!sec) return;
        WAB.worksheet.openWorksheet({
          mode,
          gradeMode: 'G78',
          user: api.identity.getUser(),
          appTitle: 'Case File: Forensic Open Lab',
          sectionTitle: task.title,
          steps: res.checks.map(c => ({ label: c.label, done: c.pass })),
          questions: sec.questions,
          extraBlocks: sec.extraBlocks,
          store,
          qPrefix: 'q'
        });
      };
      container.querySelector('#olSheetStu').addEventListener('click', () => openSheet('student'));
      container.querySelector('#olSheetBlank').addEventListener('click', () => openSheet('blank'));
    }

    draw();
  }

  function getBuildSections() {
    return TASKS.map(task => ({
      id: task.id,
      num: null,
      title: task.title,
      minutes: task.minutes,
      goal: task.goal,
      vocab: task.vocab,
      steps: ['Design process chain', 'Pass all 4 live checks', 'Answer Open Lab checks'],
      questions: task.questions,
      extraBlocks: [
        {
          title: 'Build Schematic & Live Results',
          studentHTML: `<div class="river-svg-shot">${buildSchematicSVG(task.defaultMods)}</div><p>Compare against live checks passed in the sim.</p>`,
          blankHTML: `<div style="height:125px;border:2px dashed #64748b;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#475569">Paste screenshot or sketch your separation / filtration chain here</div>`,
          keyHTML: `<p><strong>Model Build:</strong> ${task.modelBuild}</p><p><strong>Example Results (students’ may differ cleanly):</strong> ${task.exampleResults}</p><p><strong>Rubric:</strong> ${task.rubric.map(r => `${r[0]} (${r[1]} marks)`).join(' · ')}</p>`
        }
      ]
    }));
  }

  function verifyAllTasks() {
    const errors = [];
    const expected = {
      bt_separate: ['magnet', 'filter', 'distill'],
      bt_filter: ['gravel', 'sand', 'carbon'],
      bt_forensic: ['carbon', 'ro', 'sensor']
    };
    TASKS.forEach(t => {
      const r = t.solve(expected[t.id] || []);
      const failed = r.checks.filter(c => !c.pass);
      if (failed.length) errors.push(`[${t.id}] Feasibility failed: ${failed.map(f => f.label).join(', ')}`);
    });
    return { ok: errors.length === 0, checked: TASKS.length, errors };
  }

  RIV.openLab = { TASKS, PARTS, render, getBuildSections, verifyAllTasks };
})(window);
