/* ==========================================================================
   Chapter 7: The Tribunal (Unit Synthesis & Final Verdict)
   Evidence Matrix -> Gazette + Open CER (2+ quantitative data) -> Convict
   Emerald Textile Dye Works & Restore River -> 7-Question Unit Check
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const CER_ITEM = {
    id: 'c7_cer',
    fadeLevel: 4,
    title: 'Final Tribunal Argument: Identify the True Silver River Culprit',
    writePrompt: 'Present your full forensic Claim, cite at least TWO specific quantitative measurements with units from Chapters 1–6, and explain the chemistry mechanism eliminating other suspects.',
    words: ['solution', 'Rf', '0.65', '01:00 AM', 'adsorption', 'crystallization'],
    model: 'Emerald Textile Dye Works poisoned Silver River at 01:00 AM with soluble Acid Emerald dye. First, unlike Construction silt suspension which settled in 20 minutes or Laundry Salt which crystallized out at 14 °C, the green plume showed zero settling and no Tyndall cone (a true solution). Second, paper chromatography measured Rf = 0.65 (5.2 cm ÷ 8.0 cm) matching Dye Works Acid Emerald while ruling out Metal Recycler Coolant (Rf = 0.85), and the 180 m plume travelling at 36 m/hr confirms a 5.0-hour 01:00 AM discharge.',
    checklist: [
      'States unmistakable claim convicting Emerald Textile Dye Works',
      'Cites at least TWO specific quantitative figures with units (e.g. Rf 0.65 vs 0.85, 180 m / 36 m/hr = 5 hr, 14–15 °C solubility)',
      'Explains physical/chemical mechanisms clearing all innocent businesses'
    ],
    obj: ['Aiii', 'Cii']
  };

  const QUESTIONS = [
    {
      id: 'c7_q1',
      type: 'sort',
      dir: 'scenario-to-model',
      obj: ['Ai'],
      prompt: 'Unit Synthesis Sort: Match each Silver River material to its scientific category.',
      groups: ['Pure Element', 'Pure Compound', 'Solution', 'Suspension'],
      items: [
        { text: 'Copper wire specks (Cu atoms only)', group: 0 },
        { text: 'Ammonium nitrate fertiliser (NH₄NO₃ bonded salt)', group: 1 },
        { text: 'Acid Emerald river dye (uniformly dissolved, no Tyndall cone)', group: 2 },
        { text: 'Excavation silt runoff (settles into mud layer)', group: 3 }
      ],
      model: 'Cu = Element; NH₄NO₃ = Compound; Acid Emerald = Solution; Silt = Suspension.',
      feedback: 'Elements have 1 atom type; compounds bond 2+ types; solutions stay uniformly dissolved; suspensions settle out.'
    },
    {
      id: 'c7_q2',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Cii'],
      prompt: 'Over 4 minutes of continuous closed-loop Activated Carbon treatment, Silver River effluent drops steadily from 45 ppm dye down to 0.4 ppm and stays safe below 1 ppm. Which graph matches?',
      axes: { xLabel: 'Treatment Time (min)', yLabel: 'Dye Concentration (ppm)', xTicks: ['0', '2', '4'], yTicks: ['0', '25', '50'] },
      graphs: [
        { kind: 'line', points: [[0, 0.9], [0.33, 0.42], [0.66, 0.14], [1, 0.03]] },
        { kind: 'line', points: [[0, 0.05], [0.33, 0.35], [0.66, 0.72], [1, 0.92]] },
        { kind: 'line', points: [[0, 0.9], [0.33, 0.9], [0.66, 0.9], [1, 0.9]] },
        { kind: 'line', points: [[0, 0.2], [0.33, 0.9], [0.66, 0.2], [1, 0.9]] }
      ],
      answer: 0,
      model: 'Exponentially falling curve dropping cleanly from 45 ppm down below 1 ppm.',
      feedback: 'As activated carbon adsorbs dissolved dye molecules, effluent ppm falls smoothly toward near zero.'
    },
    {
      id: 'c7_q3',
      type: 'reason',
      dir: 'evidence-to-claim',
      obj: ['Aiii'],
      sure: true,
      prompt: 'Viktor Krol argued at the Tribunal: “Copper flakes floated in the river, so Metal Recycler must have leaked my green dye!” Why does chromatography defeat this claim?',
      answers: [
        'Green dye and solid copper separated into two clean spots both giving Rf = 0.85 together',
        'Chromatography isolates soluble dyes on Rf fingerprint — River Toxin gave Rf 0.65 (Dye Works), clearing Recycler (0.85)'
      ],
      answerIdx: 1,
      reasons: [
        'Because chromatography separates unbonded mixture components, Acid Emerald’s unique Rf = 0.65 proves it came directly from Dye Works regardless of copper silt nearby',
        'Copper particles magnetically dissolve inside green dye solution to raise every dye Rf past 1.50 cleanly',
        'Activated carbon converts soluble copper metal straight into oxygen gas bubbles during chromatography trials',
        'Cooling warm dye effluent forces dissolved Metal Recycler coolants to evaporate silently through sand beds'
      ],
      reasonIdx: 0,
      model: 'Rf = 0.65 isolates and identifies Dye Works Acid Emerald independently of any insoluble copper particles.',
      feedback: 'In a river mixture carrying multiple unbonded pollutants, chromatography pinpoints who owns the Acid Emerald pigment!'
    },
    {
      id: 'c7_q4',
      type: 'num',
      dir: 'data-to-text',
      obj: ['Aii'],
      prompt: 'Town engineers distill a 500 g river sample (containing 22.5 g dissolved solids) using closed-loop distillation. What percentage concentration of pure H₂O mass is recovered as pure distillate if 477.5 g distils cleanly?',
      clue: 'Divide pure distilled water mass (477.5 g) by total starting mass (500 g) × 100.',
      answer: 95.5,
      tol: 0.5,
      unit: '%',
      units: ['%', 'g', 'ppm'],
      answerUnit: '%',
      model: '(477.5 ÷ 500) × 100 = 95.5% pure distilled water recovered.',
      feedback: '(477.5 ÷ 500) × 100 = 95.5% pure distillate!'
    },
    {
      id: 'c7_q5',
      type: 'fix',
      dir: 'model-to-scenario',
      obj: ['Ai', 'Aii'],
      prompt: 'Spot the scientific error in this Tribunal summary press release and rewrite the line accurately.',
      lines: [
        'Line 1: Silver River contaminants formed an unbonded physical mixture of copper specks and Acid Emerald dye.',
        'Line 2: Porous activated carbon removes dissolved Acid Emerald dye by melting the water into solid alloy blocks.',
        'Line 3: Diffusion speed measurements confirmed the plume started flowing at 01:00 AM upstream.'
      ],
      wrongLine: 1,
      acceptFix: ['adsorp', 'adsorb', 'surface', 'trap', 'bind', 'porous'],
      model: 'Activated carbon traps dissolved dye molecules onto its porous surface through adsorption, leaving clean water flowing.',
      feedback: 'Activated carbon cleans dye via surface adsorption — never by freezing water into metal alloys!'
    },
    {
      id: 'c7_q6',
      type: 'gap',
      dir: 'claim-to-evidence',
      obj: ['Ai', 'Di'],
      prompt: 'Complete the final forensic case record.',
      text: 'Separating insoluble solids uses {0}, recovering pure condensed water uses {1}, matching dissolved dyes uses {2}, and stripping dissolved dye from drinking water uses {3}.',
      gaps: [
        { accept: ['filtration'], placeholder: 'insoluble trap' },
        { accept: ['distillation'], placeholder: 'boil & condense' },
        { accept: ['chromatography'], placeholder: 'Rf strips' },
        { accept: ['activated carbon', 'adsorption'], placeholder: 'carbon process' }
      ],
      model: 'filtration · distillation · chromatography · activated carbon',
      feedback: 'Every mixture problem picks the exact physical separation tool matched to particle size, boiling point, or surface adsorption!'
    },
    {
      id: 'c7_q7',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Aiii', 'Di', 'Dii'],
      prompt: 'Present your complete final verdict explaining WHY Dye Works is guilty AND WHY mandatory closed-loop carbon treatment benefits Silver Valley sustainably.',
      words: ['solution', 'Rf', '01:00 AM', 'activated carbon', 'SDG 6'],
      minWords: 16,
      checklist: [
        'Cites multiple quantitative lab proofs convicting Dye Works (Rf = 0.65, 01:00 AM timing, zero settling)',
        'Recommends closed-loop activated carbon treatment keeping river effluent safe (<1 ppm)',
        'Evaluates environmental & social/economic balance (SDG 6 safe water + 85 town jobs saved)'
      ],
      model: 'Emerald Textile Dye Works discharged Acid Emerald solution at 01:00 AM, proved by chromatogram Rf = 0.65 (matching 5.2/8.0 cm) and 180 m ÷ 36 m/hr plume timing. Rather than closing the plant and cutting 85 jobs, mandating closed-loop activated carbon filtration removes dye via adsorption to restore SDG 6 clean drinking water and silver trout habitats sustainably.',
      feedback: 'Outstanding unit synthesis — real quantitative forensic science integrated with sustainable solutions!'
    }
  ];

  RIV.chapters.push({
    id: 'ch7',
    num: 7,
    badge: '⚖️',
    title: 'The Tribunal',
    minutes: 30,
    suspectEliminated: null,
    goal: 'Synthesize all forensic evidence before the Tribunal, convict The Dye Works, and verify sustainable remediation.',
    vocab: ['claim', 'evidence', 'reasoning', 'anomaly', 'SDG 6'],
    misconceptions: [
      'Relying on correlation (presence of copper) instead of chromatographic Rf isolation',
      'Failing to back Tribunal claims with specific numeric evidence and units'
    ],
    stepsList: ['1. Evidence Matrix', '2. Open CER', '3. Final Verdict', '4. Unit Check'],
    cerItems: [CER_ITEM],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('ch7.sci', { m1: '', m2: '', m3: '', checked: false });
      const save = () => store.set('ch7.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      host.innerHTML = `
        <div id="ch7VanceBrief"></div>
        <div id="ch7KeyWords"></div>
        <div class="part-divider">📋 Part 2 · Verify the Master Evidence Matrix Before Tribunal</div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>Cross-Check All 6 Forensic Findings Against Suspects</span>
            <span class="sh-pill ${st.checked ? 'done' : 'todo'}">${st.checked ? '✓ Dossier Verified' : 'Audit Matrix'}</span>
          </div>
          <div class="noir-body">
            ${WAB.questions.renderDataTableHTML({
              cols: ['Chapter Lab Test', 'Measured Outcome', 'Suspect Impact'],
              rows: [
                ['Ch 1 · Particle Class', 'Unbonded Mixture (H₂O + Cu + Dye)', 'Clears The Farm (NH₄NO₃ has no Cu)'],
                ['Ch 2 · Tyndall & Settling', '0% settling, zero laser cone (Solution)', 'Clears Construction Silt (Suspension)'],
                ['Ch 3 · Cooling Solubility', '0 g crystals at 15 °C', 'Clears Laundry Salt (30 g crystals at 15 °C)'],
                ['Ch 4 · Chromatography', 'River Dye Rf = 0.65 (5.2 ÷ 8.0 cm)', 'Clears Recycler (Rf 0.85); Matches Dye Works'],
                ['Ch 5 · Plume Diffusion', '180 m ÷ 36 m/hr = 5.0 hr flow', 'Pinpoints 01:00 AM Valve Opening'],
                ['Ch 6 · Activated Carbon', '1.2 NTU & 0.4 ppm outlet', 'Restores Town Water Standard']
              ]
            })}
            <div style="display:grid;gap:8px;margin-top:12px;background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
              <label><strong>1. Which separation test gave the unique chemical match Rf = 0.65?</strong>
                <select id="c7M1" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.checked ? 'disabled' : ''}>
                  <option value="">Choose test...</option>
                  <option value="chrom" ${st.m1 === 'chrom' ? 'selected' : ''}>Paper Chromatography</option>
                  <option value="mag" ${st.m1 === 'mag' ? 'selected' : ''}>Magnetism</option>
                </select>
              </label>
              <label><strong>2. What exact clock time did the diffusion plume calculation identify?</strong>
                <select id="c7M2" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.checked ? 'disabled' : ''}>
                  <option value="">Choose time...</option>
                  <option value="01" ${st.m2 === '01' ? 'selected' : ''}>01:00 AM (5 hours before 06:00 AM discovery)</option>
                  <option value="12" ${st.m2 === '12' ? 'selected' : ''}>12:00 PM noon</option>
                </select>
              </label>
            </div>
            <div class="auto-log-note">📓 Auditing this matrix automatically saves your consolidated case log in the Journal.</div>
            <div id="c7ObsFb" style="margin-top:8px"></div>
            <button type="button" class="btn primary mini" id="c7ObsBtn" style="margin-top:8px" ${st.checked ? 'disabled' : ''}>${st.checked ? '✓ Master Dossier Verified' : 'Verify Case Matrix'}</button>
            <div id="c7NextWrap" style="margin-top:12px"></div>
          </div>
        </div>`;

      RIV.teach.ch7SynthesisGuide(host.querySelector('#ch7VanceBrief'), store);
      RIV.widgets.renderKeyWordsCard(host.querySelector('#ch7KeyWords'), [
        { term: 'Converging Evidence', def: 'Multiple independent measurements (Rf, Tyndall, solubility, timing) pointing to one conclusion.' },
        { term: 'Anomaly', def: 'An irregular outlier point differing clearly from the main pattern.' }
      ]);

      if (st.checked) {
        store.set('progress.c_7.scienceDone', true);
        host.querySelector('#c7ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Master Evidence Matrix Confirmed!</strong> Every link in the forensic chain holds cleanly!</div>`;
        host.querySelector('#c7NextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Ready for Tribunal Testimony! Draft your Open CER next.</span><button type="button" class="btn primary mini" id="c7ToCase">Next: 2. Open CER →</button></div>`;
        host.querySelector('#c7ToCase').addEventListener('click', () => api.setStage('case'));
      }

      host.querySelector('#c7M1')?.addEventListener('change', e => { st.m1 = e.target.value; save(); });
      host.querySelector('#c7M2')?.addEventListener('change', e => { st.m2 = e.target.value; save(); });
      host.querySelector('#c7ObsBtn')?.addEventListener('click', () => {
        if (st.m1 !== 'chrom' || st.m2 !== '01') {
          host.querySelector('#c7ObsFb').innerHTML = `<div class="q-fb bad">Verify the exact rows in the Master Evidence Table above (Rf = 0.65 &amp; 01:00 AM).</div>`;
          return;
        }
        st.checked = true; save();
        autoLog('ch7:matrix', 'Ch 7 Master Forensic Matrix Verified', 'Confirmed Ch 1–6 converging evidence naming Acid Emerald Dye Works at 01:00 AM.', ['Rf 0.65', '01:00 AM']);
        WAB.core.toast('Master Evidence Matrix verified!', 'good');
        api.refreshProgress();
      });
    },

    renderCaseFile(host, api) {
      host.innerHTML = `<div id="c7GazHost"></div><div id="c7CerHost"></div><div id="c7CaseNext" style="margin-top:12px"></div>`;
      const sc = WAB.scaffolding.createScaffoldController({ store: api.store, scopeKey: 'lv_ch7_cer', gradeMode: 'G78' });
      const checkDone = () => {
        const g = api.store.get('gazette.c7_gaz', {});
        const cer = api.store.get('literacy.cer.c7_cer', {});
        const ok = !!(g.sLocked && g.qLocked && cer.writeLocked);
        api.store.set('progress.c_7.caseDone', ok);
        if (ok) {
          host.querySelector('#c7CaseNext').innerHTML = `<div class="sh-banner good"><span>✓ Final Gazette &amp; Open CER Complete! Deliver your Tribunal Verdict.</span><button type="button" class="btn primary mini" id="c7ToSolve">Next: 3. Final Verdict →</button></div>`;
          host.querySelector('#c7ToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      RIV.widgets.renderGazetteReader('#c7GazHost', {
        id: 'c7_gaz',
        store: api.store,
        paperTitle: 'The Silver River Gazette — Final Tribunal Special',
        headline: 'EMERGENCY TRIBUNAL CONVENES OVER SILVER RIVER',
        dateline: 'Town Hall Special Edition',
        paragraphs: [
          'After seven forensic investigations, four upstream businesses — The Farm, Construction Site, Commercial Laundry, and Metal Recycler — have been publicly cleared by laboratory data.',
          'Prosecutors now present the combined case linking Emerald Textile Dye Works’ Acid Emerald dye (Rf = 0.65) and 01:00 AM night-shift discharge directly to the downstream plume.',
          'Viktor Krol has agreed to comply if the Tribunal specifies an engineering remedy that both protects town tap water permanently and avoids shutting down 85 jobs.'
        ],
        keyPrompt: 'identifies the two combined forensic findings linking Emerald Dye Works to the plume.',
        sentences: [
          'Four upstream businesses have been publicly cleared by laboratory data.',
          'Prosecutors link Acid Emerald dye (Rf = 0.65) and the 01:00 AM discharge directly to Emerald Dye Works.',
          'Town Hall seats filled an hour before morning proceedings began.',
          'Viktor Krol attended the hearing with the factory legal team.'
        ],
        keyAnswer: 1,
        keyWhy: 'Chemical identity (Rf = 0.65) paired with hydrodynamic timing (01:00 AM) proves both WHO and WHEN.',
        question: {
          prompt: 'Which combination of evidence forms an airtight Tribunal conviction?',
          options: [
            'Suspecting the closest building without running any bench separation or timing tests',
            'Combining green solution optics (Ch 2), chromatogram Rf 0.65 match (Ch 4), and 01:00 AM timing (Ch 5)',
            'Proving that dry copper wire contains only one kind of iron atom cleanly',
            'Banning every factory from boiling clean distilled water inside winter months'
          ],
          answer: 1,
          feedback: 'Independent tests from Chapters 2, 4, and 5 converge cleanly on Emerald Dye Works.'
        },
        onDone: checkDone
      });

      WAB.literacy.renderCERBuilder('#c7CerHost', {
        ...CER_ITEM,
        sentences: [
          { text: 'Emerald Textile Dye Works released soluble Acid Emerald dye into Silver River at 01:00 AM.', role: 'claim', why: 'Direct Tribunal Claim naming culprit and time.' },
          { text: 'Chromatography matched river dye and Acid Emerald at Rf = 0.65 (5.2 cm / 8.0 cm) while clearing Coolant (Rf = 0.85), and 180 m travel at 36 m/hr proves a 01:00 AM dump.', role: 'evidence', why: 'Specific quantitative data citing units from multiple chapters.' },
          { text: 'Because only identical dissolved dye molecules travel at the same capillary ratio and random particle kinetic transport scales predictably, both source and hour are scientifically proven.', role: 'reasoning', why: 'Underlying chemical mechanism.' }
        ],
        critique: {
          prompt: 'Which final Tribunal CER paragraph meets Mastery standard (multiple quantified data + mechanism)?',
          paragraphs: [
            'Dye Works did it because they make dye and nobody else uses green near the river.',
            'Emerald Dye Works released Acid Emerald solution (zero settling, no Tyndall cone) at 01:00 AM, proved by Rf = 0.65 (5.2÷8.0 cm vs Recycler 0.85) and 180 m ÷ 36 m/hr = 5 hr timing.'
          ],
          strongIdx: 1,
          why: 'Strong proves every element of the case using quantified units and optical/chromatographic mechanisms.'
        },
        starters: ['Verdict Claim:', 'Quantified Forensic Evidence:', 'Chemical Reasoning:']
      }, { store: api.store, scaffold: sc, onUpdate: checkDone });
      checkDone();
    },

    renderSolve(host, api) {
      const st = api.store.get('ch7.solve', { culprit: null, remedy: null, solved: false });
      const save = () => api.store.set('ch7.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>⚖️ Solve Stage 7 · Deliver Final Tribunal Verdict</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Case Closed & River Restored!' : 'Final Decision'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch7_tribunal')}</div>
            <div style="display:grid;gap:12px">
              <div>
                <strong>1. Convict the guilty upstream business proven by Chapters 1–5:</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
                  ${[
                    ['farm', 'The Farm'],
                    ['construction', 'Construction Site'],
                    ['laundry', 'Commercial Laundry'],
                    ['recycler', 'Metal Recycler'],
                    ['dyeworks', 'Emerald Textile Dye Works']
                  ].map(([id, nm]) => `<button type="button" class="btn mini ${st.culprit === id ? 'primary' : ''}" data-c7cul="${id}" ${st.solved ? 'disabled' : ''}>${nm}</button>`).join('')}
                </div>
              </div>
              <div>
                <strong>2. Mandate the sustainable engineering remedy verified in Ch 6 &amp; Side File:</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
                  ${[
                    ['fine', 'Small Fine + Continue Discharge'],
                    ['retrofit', 'Closed-Loop Activated Carbon Filtration & Continuous Sensor Monitoring'],
                    ['demolish', 'Permanent Shutdown']
                  ].map(([id, nm]) => `<button type="button" class="btn mini ${st.remedy === id ? 'primary' : ''}" data-c7rem="${id}" ${st.solved ? 'disabled' : ''}>${nm}</button>`).join('')}
                </div>
              </div>
            </div>
            <div id="c7SolveFb" style="margin-top:10px"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c7SolveBtn" style="margin-top:10px">🔨 Strike Gavel: Deliver Verdict →</button>`
              : `<div class="sh-banner good" style="margin-top:10px"><span>🎉 CASE CLOSED! Emerald Dye Works convicted, Closed-Loop Carbon installed, and Silver River runs sparkling clean again! Head to 4. Unit Check.</span><button type="button" class="btn primary mini" id="c7ToChk">Next: 4. Unit Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-c7cul]').forEach(b => b.addEventListener('click', () => {
        st.culprit = b.dataset.c7cul; save();
        host.querySelectorAll('[data-c7cul]').forEach(x => x.classList.toggle('primary', x.dataset.c7cul === st.culprit));
      }));
      host.querySelectorAll('[data-c7rem]').forEach(b => b.addEventListener('click', () => {
        st.remedy = b.dataset.c7rem; save();
        host.querySelectorAll('[data-c7rem]').forEach(x => x.classList.toggle('primary', x.dataset.c7rem === st.remedy));
      }));
      host.querySelector('#c7SolveBtn')?.addEventListener('click', () => {
        if (st.culprit !== 'dyeworks' || st.remedy !== 'retrofit') {
          host.querySelector('#c7SolveFb').innerHTML = `<div class="q-fb bad">Verify who matched Rf = 0.65 @ 01:00 AM AND pick the sustainable Closed-Loop Activated Carbon Filtration remedy!</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_7.solveDone', true);
        WAB.core.toast('CASE CLOSED! Emerald Dye Works convicted and River Restored!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c7ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
