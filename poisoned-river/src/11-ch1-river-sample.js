/* ==========================================================================
   Chapter 1: The River Sample (Pure Substances vs Mixtures)
   Science -> Gazette Reading -> Solve (Eliminate The Farm) -> Check
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const QUESTIONS = [
    {
      id: 'c1_q1',
      type: 'sort',
      dir: 'scenario-to-model',
      obj: ['Ai'],
      prompt: 'Sort each material tested in Chapter 1 into Pure Element, Pure Compound, or Mixture.',
      groups: ['Pure Element', 'Pure Compound', 'Mixture'],
      items: [
        { text: 'Metallic copper flakes (Cu atoms only)', group: 0 },
        { text: 'Oxygen gas molecules (O₂ — bonded identical atoms)', group: 0 },
        { text: 'Pure distilled water (H₂O — 2H bonded to 1O)', group: 1 },
        { text: 'Silver River sample (water + copper specks + green dye)', group: 2 }
      ],
      model: 'Copper (Cu) and Oxygen gas (O₂) are Elements (1 atom type); Water (H₂O) is a Compound; River Sample is an unbonded Mixture.',
      feedback: 'An element contains only one atom kind even when two identical atoms bond (O₂). Different atoms chemically bonded make a compound (H₂O); unbonded substances together form a mixture.'
    },
    {
      id: 'c1_q2',
      type: 'mcq',
      dir: 'model-to-scenario',
      obj: ['Aii'],
      sure: true,
      prompt: 'Which particle diagram description correctly matches pure farm fertiliser (NH₄NO₃) rather than a mixture?',
      options: [
        'Unbonded nitrogen atoms mixed loosely next to loose green dye particles',
        'Repeating clusters where nitrogen, hydrogen, and oxygen atoms are chemically bonded in one fixed ratio',
        'Identical single orange copper atoms packed tightly in rows with no other elements present',
        'Random blobs of soil grains floating alongside unbonded gas bubbles in muddy river water'
      ],
      answer: 1,
      model: 'Repeating clusters where different elements are chemically bonded in a fixed ratio represent a pure compound (NH₄NO₃).',
      feedback: 'Compounds have 2+ different elements chemically bonded into identical repeating units. Unbonded particles form a mixture; one atom type alone forms an element.'
    },
    {
      id: 'c1_q3',
      type: 'gap',
      dir: 'claim-to-evidence',
      obj: ['Ai', 'Aii'],
      prompt: 'Complete the forensic particle summary from the river lab.',
      text: 'Because copper flakes, water molecules, and green dye sit together without chemical bonds, the Silver River sample is a {0}. Farm fertiliser particles are different elements bonded in a fixed ratio, making fertiliser a pure {1}.',
      gaps: [
        { accept: ['mixture'], placeholder: 'type class of matter' },
        { accept: ['compound'], placeholder: 'type pure class' }
      ],
      model: 'mixture · compound',
      feedback: 'Substances combined without chemical bonds form a mixture; different elements bonded chemically in a fixed ratio form a compound.'
    },
    {
      id: 'c1_q4',
      type: 'reason',
      dir: 'evidence-to-claim',
      obj: ['Aiii'],
      prompt: 'Debate at the Lab Bench: Does finding pure metallic copper flakes eliminate Harlan Greaves (The Farm) as the sole source?',
      voices: [
        { name: 'Sam', say: 'Yes — farm fertiliser is an ionic compound of nitrogen, hydrogen, and oxygen; it contains zero metallic copper atoms.' },
        { name: 'Zoe', say: 'No — nitrogen and oxygen molecules inside fertiliser break apart in cold river water to create brand-new copper metal.' }
      ],
      answers: [
        'Zoe is right: cold river water turns fertiliser directly into copper atoms',
        'Sam is right: farm fertiliser contains no copper elements to supply Cu flakes'
      ],
      answerIdx: 1,
      reasons: [
        'Dissolving fertiliser in water creates brand-new metallic elements that were not originally present',
        'Physical mixing does not change one element into another; copper atoms must come from a copper source',
        'Compounds contain only metallic atoms stacked in rigid solid lattices like copper strips',
        'Pure water molecules react with plastic buckets overnight to release solid copper crystals'
      ],
      reasonIdx: 1,
      model: 'Sam is right: fertiliser contains only N, H, and O, and physical mixing cannot create new copper atoms.',
      feedback: 'Elements cannot be manufactured out of different elements by dissolving in river water — the copper specks must come from another facility.'
    },
    {
      id: 'c1_q5',
      type: 'pick',
      dir: 'model-to-scenario',
      obj: ['Ai', 'Aii'],
      prompt: 'Choose the exact words explaining why physical tests work on river samples.',
      text: 'In a mixture, parts are {0} bonded together, so their particles keep {1} properties and can be separated {2}.',
      picks: [
        { options: ['not chemically', 'permanently'], answer: 0 },
        { options: ['identical', 'their own'], answer: 1 },
        { options: ['physically', 'only by burning'], answer: 0 }
      ],
      model: 'not chemically · their own · physically',
      feedback: 'Because substances in a mixture are not chemically bonded, each keeps its original properties and can be separated by physical methods.'
    },
    {
      id: 'c1_q6',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Ai', 'Aiii'],
      prompt: 'Explain to Dr. Vance why inspecting the river water under the Particle Viewer allows you to clear The Farm of releasing metallic copper specks.',
      words: ['element', 'compound', 'mixture', 'bonded', 'atom'],
      minWords: 12,
      checklist: [
        'Distinguishes an element (copper, 1 atom type) from a compound (bonded fertiliser units) or mixture',
        'States that river sample particles sit together without chemical bonding',
        'Concludes fertiliser lacks copper atoms, clearing The Farm of the metallic copper trace'
      ],
      model: 'Under the Particle Viewer, copper flakes are an element made of only copper atoms, whereas the Silver River sample is an unbonded mixture. Farm fertiliser is a pure compound built from N, H, and O bonded atoms with zero copper, so it cannot supply metallic copper.',
      feedback: 'Strong explanations link the visual particle evidence (Cu atoms vs bonded NH₄NO₃ compound vs unbonded mixture) directly to eliminating The Farm.'
    }
  ];

  RIV.chapters.push({
    id: 'ch1',
    num: 1,
    badge: '🔬',
    title: 'The River Sample',
    minutes: 25,
    suspectEliminated: 'The Farm',
    goal: 'Classify elements, compounds, and mixtures using the Particle Viewer to eliminate The Farm.',
    vocab: ['atom', 'element', 'molecule', 'compound', 'pure substance', 'mixture'],
    misconceptions: [
      'Confusing diatomic elements (O2) with compounds',
      'Thinking elements in a mixture chemically bond together',
      'Assuming dissolving creates new elements'
    ],
    stepsList: ['1. Science', '2. Gazette File', '3. Solve Board', '4. Check'],
    questions: QUESTIONS,

    renderScience(host, api) {
      const { store, toast } = { store: api.store, toast: WAB.core.toast };
      const st = store.get('ch1.sci', { sub: 'pure_element_cu', temp: 20, obs: {}, obsChecked: false, keyGap: '', keyLocked: false, tested: [] });
      const save = () => store.set('ch1.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      host.innerHTML = `
        <div id="ch1VanceBrief"></div>
        <div id="ch1KeyWords"></div>
        <div class="part-divider">⚗️ Part 2 · Forensic Bench: Inspect Matter Classes</div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>Cold-Cyan Particle Analyser — Compare Sample Vials</span>
            <span class="sh-pill ${st.obsChecked && st.keyLocked ? 'done' : 'info'}">${st.tested.length} of 5 inspected</span>
          </div>
          <div class="noir-body">
            <div class="lab-split">
              <div>
                <canvas id="c1Canvas" class="lab-canvas" width="460" height="285"></canvas>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px" id="c1SubBtns">
                  ${[
                    ['pure_element_cu', 'Copper Flakes (Cu)'],
                    ['pure_element_o2', 'Oxygen Gas (O₂)'],
                    ['pure_compound_h2o', 'Distilled Water (H₂O)'],
                    ['pure_compound_nh4no3', 'Farm Fertiliser'],
                    ['river_mixture', 'Silver River Sample']
                  ].map(([id, lbl]) => `<button type="button" class="btn mini ${st.sub === id ? 'primary' : ''}" data-sub="${id}">${lbl}</button>`).join('')}
                </div>
                <div class="auto-log-note">📓 Selecting any sample automatically logs its particle evidence in your Case Journal.</div>
              </div>
              <div>
                <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line);margin-bottom:10px">
                  <strong>Classify the 3 key bench samples from what you see:</strong>
                  <div style="display:grid;gap:8px;margin-top:8px">
                    ${[
                      ['o2', 'Oxygen Gas (O₂ — bonded identical red pairs)', ['Pure Element', 'Pure Compound', 'Mixture']],
                      ['fert', 'Farm Fertiliser (bonded N + H + O repeating units)', ['Pure Element', 'Pure Compound', 'Mixture']],
                      ['riv', 'Silver River Sample (H₂O + loose Cu + green dye)', ['Pure Element', 'Pure Compound', 'Mixture']]
                    ].map(([k, lbl, opts]) => `
                      <label style="font-size:.9rem"><strong>${lbl}:</strong>
                        <select data-c1obs="${k}" style="width:100%;margin-top:3px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.obsChecked ? 'disabled' : ''}>
                          <option value="">Pick classification...</option>
                          ${opts.map(o => `<option value="${o}" ${st.obs[k] === o ? 'selected' : ''}>${o}</option>`).join('')}
                        </select>
                      </label>`).join('')}
                  </div>
                  <div id="c1ObsFb" style="margin-top:8px"></div>
                  <button type="button" class="btn primary mini" id="c1ObsCheck" style="margin-top:8px" ${st.obsChecked ? 'disabled' : ''}>
                    ${st.obsChecked ? '✓ Observations Confirmed' : 'Check Bench Notes'}
                  </button>
                </div>

                <div style="background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
                  <strong>Key Term Lock:</strong>
                  <p style="font-size:.88rem;margin:4px 0 6px">Unbonded substances mixed together that can be separated physically form a:</p>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    <input id="c1KeyInp" type="text" value="${WAB.core.esc(st.keyGap)}" placeholder="Type key term" ${st.keyLocked ? 'disabled' : ''} style="flex:1;min-width:130px;padding:6px 9px;border-radius:7px;border:1.5px solid var(--line)">
                    <button type="button" class="btn primary mini" id="c1KeyBtn" ${st.keyLocked ? 'disabled' : ''}>${st.keyLocked ? '✓ Locked' : 'Check'}</button>
                  </div>
                  <div id="c1KeyFb" style="margin-top:6px"></div>
                </div>
              </div>
            </div>
            <div id="c1NextWrap" style="margin-top:12px"></div>
          </div>
        </div>`;

      RIV.teach.ch1MatterClasses(host.querySelector('#ch1VanceBrief'), store);
      RIV.widgets.renderKeyWordsCard(host.querySelector('#ch1KeyWords'), [
        { term: 'Pure Element', def: 'Only ONE kind of atom (whether single atoms like Cu or identical pairs like O₂).' },
        { term: 'Pure Compound', def: 'Two or more different atoms chemically bonded in a fixed ratio (e.g. H₂O, NH₄NO₃).' },
        { term: 'Mixture', def: 'Two or more substances combined physically without chemical bonds.' }
      ]);

      const pv = WAB.particles.create(host.querySelector('#c1Canvas'), {
        substance: st.sub,
        temp: st.temp,
        theme: 'forensic-cyan'
      });
      api.onCleanup(() => pv && pv.destroy());

      function checkCompletion() {
        const ready = st.obsChecked && st.keyLocked;
        store.set('progress.c_1.scienceDone', ready);
        if (ready) {
          host.querySelector('#c1NextWrap').innerHTML = `
            <div class="sh-banner good">
              <span>✓ Chapter 1 Science Complete! Next: examine the Morning Gazette report.</span>
              <button type="button" class="btn primary mini" id="c1ToCase">Next: 2. Gazette File →</button>
            </div>`;
          host.querySelector('#c1ToCase').addEventListener('click', () => api.setStage('case'));
        }
      }

      function renderObsFb() {
        if (st.obsChecked) {
          host.querySelector('#c1ObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Bench Notes Saved!</strong> O₂ is still a Pure Element (one atom type), NH₄NO₃ is a Pure Compound, and the River Sample is a physical Mixture.</div>`;
        }
        if (st.keyLocked) {
          host.querySelector('#c1KeyFb').innerHTML = `<div class="q-fb good"><strong>✓ Correct:</strong> A <strong>mixture</strong> is physically separable!</div>`;
        }
      }
      renderObsFb();
      checkCompletion();

      host.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', () => {
        st.sub = b.dataset.sub;
        if (!st.tested.includes(st.sub)) st.tested.push(st.sub);
        pv.setSubstance(st.sub);
        save();
        host.querySelectorAll('[data-sub]').forEach(x => x.classList.toggle('primary', x.dataset.sub === st.sub));
        const info = pv.getState().description;
        autoLog(`ch1:${st.sub}`, `Ch 1 Bench: ${WAB.particles.SUBSTANCES[st.sub].name}`, `${info.phase} — ${info.note}`, [info.change]);
      }));

      host.querySelectorAll('[data-c1obs]').forEach(sel => sel.addEventListener('change', () => {
        st.obs[sel.dataset.c1obs] = sel.value; save();
      }));
      host.querySelector('#c1ObsCheck')?.addEventListener('click', () => {
        if (st.obs.o2 !== 'Pure Element' || st.obs.fert !== 'Pure Compound' || st.obs.riv !== 'Mixture') {
          host.querySelector('#c1ObsFb').innerHTML = `<div class="q-fb bad">Check O₂ carefully: bonded pairs of IDENTICAL oxygen atoms contain only 1 element type!</div>`;
          toast('Recheck one classification row in your bench notes.', 'bad');
          return;
        }
        st.obsChecked = true; save();
        toast('Observations confirmed & saved!', 'good');
        api.refreshProgress();
      });

      host.querySelector('#c1KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
      host.querySelector('#c1KeyBtn')?.addEventListener('click', () => {
        if (!WAB.questions.matchSynonym(st.keyGap, ['mixture'])) {
          host.querySelector('#c1KeyFb').innerHTML = `<div class="q-fb bad">Re-read Key Words above — what do unbonded substances together form?</div>`;
          toast('Check the Key Words card first!', 'bad');
          return;
        }
        st.keyLocked = true; save();
        toast('Key term locked!', 'good');
        api.refreshProgress();
      });
    },

    renderCaseFile(host, api) {
      host.innerHTML = `<div id="c1GazHost"></div><div id="c1CaseNext" style="margin-top:12px"></div>`;
      const updateNext = () => {
        const g = api.store.get('gazette.c1_gaz', {});
        const done = !!(g.sLocked && g.qLocked);
        api.store.set('progress.c_1.caseDone', done);
        if (done) {
          host.querySelector('#c1CaseNext').innerHTML = `
            <div class="sh-banner good">
              <span>✓ Gazette evidence logged! Head to the Suspect Board to apply your findings.</span>
              <button type="button" class="btn primary mini" id="c1ToSolve">Next: 3. Solve Board →</button>
            </div>`;
          host.querySelector('#c1ToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      RIV.widgets.renderGazetteReader(host.querySelector('#c1GazHost'), {
        id: 'c1_gaz',
        store: api.store,
        paperTitle: 'The Silver River Gazette — Outfall Investigation Desk',
        headline: 'MIDNIGHT FISH KILL CLOSES TOWN INTAKE',
        dateline: 'Morning Extra · Water Authority Forensic Desk',
        paragraphs: [
          'Emergency samplers recovered water buckets downstream of Industrial Bend showing two distinct anomalies: tiny glints of pure metallic copper specks near the bend and a soluble bright-green chemical colouring the channel.',
          'Fertiliser manufacturer Harlan Greaves (The Farm) holds bulk ammonium nitrate (NH₄NO₃) fertiliser compound in dry storage silos two miles above the bend.',
          'Dr. Elena Vance noted that ammonia-nitrate fertiliser dissolves as a clear, colourless salt solution containing nitrogen, hydrogen, and oxygen — with zero metallic copper or bright green dye pigment.'
        ],
        keyPrompt: 'explains what chemical evidence was actually recovered from the Silver River sample.',
        sentences: [
          'Ammonia-nitrate fertiliser dissolves as a clear, colourless salt solution.',
          'Emergency samplers recovered water buckets showing tiny glints of pure metallic copper specks and a soluble bright-green chemical.',
          'Harlan Greaves holds dry storage silos two miles above the industrial bend.',
          'Town officials closed all municipal water gates prior to sunrise.'
        ],
        keyAnswer: 1,
        keyWhy: 'The river mixture physically held metallic copper specks (element) plus dissolved green dye — neither matches colourless NH₄NO₃ fertiliser compound.',
        question: {
          prompt: 'Which conclusion best matches both the lab particle scans and the Gazette report?',
          options: [
            'River fish absorbed hydrogen gas bubbles directly from pure H₂O molecules',
            'Fertiliser silos released insoluble sand grains that turned copper overnight',
            'Because fertiliser contains only N, H, and O, the metallic Cu specks rule out The Farm as the copper culprit',
            'Oxygen O₂ bubbles combined chemically with distilled water to produce green copper'
          ],
          answer: 2,
          feedback: 'A compound made only of N, H, and O cannot magically turn into metallic copper atoms — Physical chemistry eliminates The Farm!'
        },
        onDone: updateNext
      });
      updateNext();
    },

    renderSolve(host, api) {
      const st = api.store.get('ch1.solve', { pick: null, why: '', solved: false });
      const save = () => api.store.set('ch1.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>🗂️ Solve Stage 1 · Suspect Elimination Decision</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Farm Eliminated' : 'Pending Verdict'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('ch1_board')}</div>
            <p>Based on particle composition evidence (elements vs compounds vs mixtures), which upstream suspect can you officially stamp <strong>CLEARED</strong>?</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:10px 0">
              ${[
                ['farm', '1. The Farm (NH₄NO₃ Compound)'],
                ['construction', '2. Construction Site'],
                ['laundry', '3. Commercial Laundry'],
                ['dyeworks', '5. The Dye Works']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-c1s="${id}" ${st.solved ? 'disabled' : ''}>${lbl}</button>`).join('')}
            </div>
            <label><strong>State the particle evidence justifying your elimination:</strong>
              <textarea id="c1SolveTxt" class="lit-textarea" rows="3" style="min-height:76px;margin-top:6px" ${st.solved ? 'disabled' : ''} placeholder="Compare atoms/compounds found in the sample vs fertiliser composition...">${WAB.core.esc(st.why)}</textarea>
            </label>
            <div id="c1SolveFb" style="margin-top:10px"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="c1SolveBtn" style="margin-top:8px">Stamp Suspect CLEARED →</button>`
              : `<div class="sh-banner good" style="margin-top:10px"><span>✓ STAMP APPLIED: The Farm is CLEARED! Proceed to Chapter 1 Check.</span><button type="button" class="btn primary mini" id="c1ToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-c1s]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.c1s; save();
        host.querySelectorAll('[data-c1s]').forEach(x => x.classList.toggle('primary', x.dataset.c1s === st.pick));
      }));
      host.querySelector('#c1SolveTxt')?.addEventListener('input', e => { st.why = e.target.value; save(); });
      host.querySelector('#c1SolveBtn')?.addEventListener('click', () => {
        if (st.pick !== 'farm') {
          host.querySelector('#c1SolveFb').innerHTML = `<div class="q-fb bad">We have not tested silt or dyes yet! Look at the fertiliser compound evidence to see which suspect is ruled out now.</div>`;
          WAB.core.toast('Pick the suspect whose fertiliser lacks Cu and green dye.', 'bad');
          return;
        }
        if ((st.why || '').trim().split(/\s+/).length < 6) {
          host.querySelector('#c1SolveFb').innerHTML = `<div class="q-fb bad">Write at least 6 words explaining why fertiliser composition rules out The Farm.</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_1.solveDone', true);
        WAB.core.toast('The Farm stamped CLEARED on the Evidence Board!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#c1ToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
