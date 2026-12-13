/* ==========================================================================
   Chapter 7: Rescue — Unit Synthesis (Physical vs Chemical, Open CER, Beacon)
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CH7_CER = {
    id: 'ch7_rescue_cer',
    title: 'Unit Synthesis CER (Open)',
    obj: ['Cii', 'Aii', 'Aiii'],
    fadeLevel: 3, // Open support (no frames, minimal starters)
    markTitle: '1. Review a sample Unit Synthesis CER',
    markInstruction: 'Tag each sentence as Claim, Evidence, Reasoning, or Leave white.',
    sentences: [
      { text: 'Purifying water in a solar still uses physical changes, whereas firing a wood signal beacon relies on a chemical change.', role: 'claim', why: 'States a clear comparative claim answering the prompt.' },
      { text: 'In the still, 112 g of seawater boiled at 100 °C to leave 12 g of salt crystals and pure water drops; in the beacon, 2 kg of wood burned at 220 °C into grey ash and smoke.', role: 'evidence', why: 'Gives specific measured data from both processes.' },
      { text: 'The beacon looked very dramatic from the ocean cove.', role: 'none', why: 'Descriptive opinion rather than scientific evidence.' },
      { text: 'Evaporating and condensing only change water particle spacing reversibly without making new substances, while burning rearranges wood and oxygen into irreversible new products.', role: 'reasoning', why: 'Links particle rules and new-substance evidence to both claims.' }
    ],
    critique: {
      prompt: 'Which synthesis paragraph uses particle science best?',
      paragraphs: [
        'Water and fire are both super helpful on the island. Water cools down and fire gets hot and smoky so boats see you.',
        'Solar desalination separates water reversibly via evaporation and condensation because water particles stay water throughout. By contrast, signal combustion is an irreversible chemical change because wood reacts with oxygen to form new ash, smoke, and light.'
      ],
      strongIdx: 1,
      why: 'Paragraph B explains both processes accurately using particle identity, reversibility, and new-product formation.'
    },
    writePrompt: 'Question: Compare one physical change and one chemical change you used on the island. Use evidence from the data table to explain how particles behave in each.',
    evidenceHTML: `<table class="sh-data-table"><thead><tr><th>Island Task</th><th>Temp (°C)</th><th>Before → After</th><th>Reversible?</th></tr></thead><tbody><tr><td>Wax flare seal</td><td>60 → 20</td><td>Solid wax → liquid → solid seal</td><td>Yes</td></tr><tr><td>Seawater still</td><td>95 → 22</td><td>Salt solution → vapour → pure water + salt</td><td>Yes</td></tr><tr><td>Egg breakfast</td><td>85 → 22</td><td>Clear liquid egg → firm white solid</td><td>No</td></tr><tr><td>Signal fire</td><td>220</td><td>Brown logs + O₂ → grey ash + CO₂ smoke</td><td>No</td></tr></tbody></table>`,
    words: ['physical change', 'chemical change', 'particles', 'reversible', 'irreversible', 'new substance'],
    starters: ['On the island, an example of a physical change was…'],
    reminder: 'Open synthesis: include a clear Claim, at least two observations/temperatures from the table, and particle reasoning for both changes.',
    model: 'Sealing a flare with wax (60 °C melt, 20 °C cool) and purifying seawater (95 °C evaporation) are reversible physical changes because particles only change spacing and speed without forming new substances. By contrast, cooking an egg at 85 °C and burning signal logs at 220 °C are irreversible chemical changes because particles rearrange into brand-new products (cooked protein mesh, ash, and CO₂ smoke) that cannot turn back when cooled.',
    checklist: [
      'Contrasts one reversible physical change and one irreversible chemical change',
      'Uses specific observations/temperatures from the summary table',
      'Explains particle behaviour (spacing/speed vs rearranging into new substances)'
    ]
  };

  const STATIONS = [
    { id: 'wax', name: '1. Waterproof Flare Seal', sub: 'wax', temp: 65, kind: 'physical', prompt: 'Melt wax at 65 °C around the flare cap, then cool to 20 °C.', answer: 0, msg: 'Melting and re-solidifying wax is a reversible physical change — wax particles keep the same identity.' },
    { id: 'water', name: '2. Emergency Water Bottle', sub: 'seawater', temp: 96, kind: 'physical', prompt: 'Evaporate seawater under a cool lid to condense pure drinking drops.', answer: 0, msg: 'Evaporation and condensation physically separate pure water from dissolved salt without creating a new substance.' },
    { id: 'mirror', name: '3. Rust-Free Signal Mirror', sub: 'iron_rust', temp: 25, kind: 'prevent', prompt: 'Keep the iron mirror polished dry inside the shelter away from salt spray.', answer: 1, msg: 'Keeping water and salt away stops the chemical reaction between iron and oxygen that forms orange rust.' },
    { id: 'fire', name: '4. Cliffside Signal Fire', sub: 'wood_fire', temp: 220, kind: 'chemical', prompt: 'Burn dry logs with oxygen and top with damp leaves for bright flame + thick smoke.', answer: 2, msg: 'Combustion is an irreversible chemical change releasing heat, light, ash, and rising smoke gases.' }
  ];

  const CHAPTER_7 = {
    num: 7,
    id: 'ch7_rescue',
    title: 'Rescue',
    sprite: 'signal_beacon',
    minutes: 30,
    hook: 'Combine everything you learned about physical and chemical changes to build and light the cliffside rescue beacon!',
    skillLabel: 'Logbook Reading + Open CER',
    skillTab: 'Logbook & CER',
    unlockName: 'Signal Beacon',
    goal: 'Synthesise states of matter, particle theory, separation, and chemical changes to distinguish physical from chemical processes.',
    vocab: ['physical change', 'chemical change', 'reversible', 'irreversible', 'particle theory', 'evaporate', 'condense', 'combustion', 'rust'],
    misconceptions: ['m_melt_chem', 'm_part_melt', 'm_salt_vanish'],
    cerItems: [CH7_CER],

    renderLearn(host, api) {
      const { esc, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch7.learn', { doneStations: {}, keyChoice: null, keyLocked: false });
      let curIdx = 0;
      let engine = null;

      function save() { store.set('ch7.learn', st); }

      function draw() {
        const s = STATIONS[curIdx];
        const allStationsDone = STATIONS.every(x => !!st.doneStations[x.id]);
        const done = allStationsDone && st.keyLocked;
        if (done) store.set('progress.ch7.learnDone', true);
        api.refreshProgress();

        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “Paola spotted a coastguard rescue boat near the reef! Review <strong>Arthur's whole-unit summary</strong> first, then check off our 4 rescue prep stations together.”
          </div>
          <div id="c7LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(7, ['particle theory', 'physical change', 'chemical change', 'reversible', 'irreversible'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Prep 4 Survival Stations</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Completed ${Object.keys(st.doneStations).filter(k => st.doneStations[k]).length} of 4</span>
          </div>

          <div class="wood-panel">
            <div class="wood-head">
              <span>Step 1 · Rescue Prep Stations</span>
              <span>Completed: ${Object.keys(st.doneStations).filter(k => st.doneStations[k]).length} of 4</span>
            </div>
            <div class="wood-body">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
                ${STATIONS.map((x, i) => `<button type="button" class="btn mini ${curIdx === i ? 'primary' : ''}" data-c7st="${i}">${esc(x.name)} ${st.doneStations[x.id] ? '✓' : ''}</button>`).join('')}
              </div>
              <div class="bench-grid">
                <div>
                  <h3 style="margin-top:0">${esc(s.name)}</h3>
                  <p>${esc(s.prompt)}</p>
                  <p><strong>Which kind of chemistry change is Tara using here?</strong></p>
                  <div class="q-opts">
                    ${[
                      'Physical change (state change or separation — no new substance)',
                      'Preventing a chemical change (keeping reactants apart)',
                      'Chemical change (reaction making new substances + energy)',
                      'Destroying particles completely (matter disappears into empty space)'
                    ].map((opt, oi) => `<button type="button" class="q-opt" data-c7ans="${oi}">${esc(opt)}</button>`).join('')}
                  </div>
                  <div id="c7StMsg" class="q-fb ${st.doneStations[s.id] ? 'good' : 'info'}">${st.doneStations[s.id] ? '✓ ' + esc(s.msg) : 'Choose an option to test this station!'}</div>
                </div>
                <div>
                  <canvas id="c7Canvas" class="bench-canvas" width="440" height="270"></canvas>
                </div>
              </div>
            </div>
          </div>

          <div class="sh-key-idea">
            <strong>Unit Synthesis Key Idea — Tap the completely true rule:</strong>
            <div class="q-opts" style="margin-top:8px;font-weight:500;font-size:.96rem">
              ${WAB.core.shuffled([
                'Physical changes only happen in solids like wax, while liquids and gases can never undergo physical changes.',
                'Dissolving salt into seawater creates a brand-new liquid element that destroys all salt particles forever.',
                'Physical changes keep the same particles and identity (melting, dissolving, evaporating), whereas chemical changes rearrange particles into new substances (burning, cooking, rusting, CO₂ fizzing).',
                'Heating an object only melts or swells each individual particle slightly larger without ever rearranging them.'
              ].map((txt, i) => ({ txt, i })), 709).map(({ txt, i }) => {
                const sel = st.keyChoice === i;
                let cls = sel ? 'selected' : '';
                if (st.keyLocked) cls = sel ? (i === 2 ? 'right' : 'wrong') : (i === 2 ? 'reveal-right' : '');
                return `<button type="button" class="q-opt ${cls}" data-c7key="${i}" ${st.keyLocked ? 'disabled' : ''}>${esc(txt)}</button>`;
              }).join('')}
            </div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c7KeyBtn">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Correct! You connected the whole Grade 6 matter unit.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ All 4 rescue stations prepped! Next: read the Final Logbook and write your Open CER.</span>
              <button type="button" class="btn primary mini" id="c7ToAct">Next: Logbook & CER →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch7Recap(host.querySelector('#c7LeoLesson'), store);

        if (engine) engine.destroy();
        engine = WAB.particles.create(host.querySelector('#c7Canvas'), {
          substance: s.sub,
          temp: s.temp,
          dry: s.id === 'mirror',
          condenser: s.id === 'water',
          theme: 'bench'
        });
        api.onCleanup && api.onCleanup(() => engine && engine.destroy());
        for (let i = 0; i < 35; i++) engine.step(0.04);

        host.querySelectorAll('[data-c7st]').forEach(b => b.addEventListener('click', () => { curIdx = Number(b.dataset.c7st); draw(); }));
        host.querySelectorAll('[data-c7ans]').forEach(b => b.addEventListener('click', () => {
          const pick = Number(b.dataset.c7ans);
          if (pick === s.answer) {
            st.doneStations[s.id] = true; save();
            api.recordRun(`Ch 7 Station: ${s.name}`, s.msg, [s.kind]);
            toast('Station cleared!', 'good');
            draw();
          } else {
            toast('Not quite — look closely at whether a new substance is formed!', 'bad');
          }
        }));
        host.querySelectorAll('[data-c7key]').forEach(b => b.addEventListener('click', () => { st.keyChoice = Number(b.dataset.c7key); save(); draw(); }));
        host.querySelector('#c7KeyBtn')?.addEventListener('click', () => {
          if (st.keyChoice == null) { toast('Tap one rule first.'); return; }
          st.keyLocked = true; save(); draw();
        });
        host.querySelector('#c7ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }
      draw();
    },

    renderActivity(host, api) {
      const store = api.store;

      function drawActivity() {
        if (!store.get('disc.ch7_log', false) && STR.scenes) {
          host.innerHTML = `<div id="c7DiscHost"></div>`;
          STR.scenes.renderDiscoveryBeat(host.querySelector('#c7DiscHost'), {
            id: 'ch7_log',
            store,
            speaker: 'Classmate Tara',
            sprite: 'maya_celebrating',
            title: '📖 Class Field-Trip Logbook · Ready for Review',
            message: '“Before we light the cliffside rescue beacon for our Grade 6 class, open our camp logbook so we can check all our chemistry evidence together!”',
            detail: 'Click below to unlatch the waterproof class logbook and compare every physical and chemical change from our 7 days on the island.',
            btnId: 'c7OpenLogBtn',
            buttonLabel: '📖 Open our class camp logbook',
            toastMsg: '📖 Class camp logbook opened!',
            onOpened: drawActivity
          });
          return;
        }

        host.innerHTML = `<div id="c7LogHost"></div><div id="c7CerHost"></div><div id="c7ActNext"></div>`;

        const checkDone = () => {
          const s = store.get('scroll.c7_logbook', {});
          const q = store.get('q.c7_log_q', {});
          const cer = store.get(`literacy.cer.${CH7_CER.id}`, {});
          if (s.keyLocked && q.locked && cer.markLocked && cer.critLocked && cer.writeLocked) {
            store.set('progress.ch7.activityDone', true);
            api.refreshProgress();
            host.querySelector('#c7ActNext').innerHTML = `
              <div class="sh-banner good">
                <span>✓ Final Logbook & Open CER complete! Now fire the Rescue Signal Beacon!</span>
                <button type="button" class="btn primary mini" id="c7ToBuild">Next: Light Signal Beacon →</button>
              </div>`;
            host.querySelector('#c7ToBuild').addEventListener('click', () => api.setStage('build'));
          }
        };

        STR.widgets.renderScrollReader('#c7LogHost', {
          id: 'c7_logbook',
          title: 'Final Class Logbook — Day 7 Summary',
          intro: 'Read our class\'s final logbook entry, tap the key sentence, and answer the review question.',
          paragraphs: [
            'Day 7: When our Grade 6 ferry washed ashore, chocolate melted in the sun and seawater ruined our utility knife with rust. Using the Brass Particle Lens showed our class that every solid, liquid, and gas is made of identical tiny particles simply moving at different speeds.',
            'Our solar still proved that dissolving never destroys salt particles: water evaporates and condenses cleanly while salt stays behind in dry crystals. Unlike reversible melting and dissolving where particles stay the same, our fire pit, clay oven, and lime-and-soda island bread proved that chemical reactions rearrange particles into permanent new products like ash, firm cooked egg proteins, and carbon dioxide gas.',
            'Tonight we will seal our signal flare with cooled melted wax, keep our mirror dry, and ignite the cliffside beacon so the coastguard boat spots our class!'
          ],
          keyPrompt: 'explains the difference between physical changes where particles stay the same and chemical reactions.',
          sentences: [
            'Tonight we will seal our signal flare with cooled melted wax, keep our mirror dry, and ignite the cliffside beacon so the coastguard boat spots our class!',
            'Using the Brass Particle Lens showed our class that every solid, liquid, and gas is made of identical tiny particles simply moving at different speeds.',
            'Our solar still proved that dissolving never destroys salt particles: water evaporates and condenses cleanly while salt stays behind in dry crystals.',
            'Unlike reversible melting and dissolving where particles stay the same, our fire pit, clay oven, and lime-and-soda island bread proved that chemical reactions rearrange particles into permanent new products like ash, firm cooked egg proteins, and carbon dioxide gas.'
          ],
          keyAnswer: 3,
          keyWhy: 'Rearranging particles into permanent new products (ash, cooked proteins, CO₂) is the defining sign of a chemical reaction.',
          question: {
            id: 'c7_log_q',
            type: 'mcq',
            prompt: 'Which pair from the class logbook are BOTH reversible physical changes?',
            options: [
              'Melting wax for flares and evaporating/condensing fresh water',
              'Cooking breakfast eggs and burning driftwood logs',
              'Iron knife rusting in sea spray and baking clay hard in an oven',
              'Mixing lime juice with baking soda and burning green leaves for smoke'
            ],
            answer: 0,
            model: 'Melting wax and evaporating/condensing water only change physical state without making new substances.',
            feedback: 'Cooking, burning, rusting, firing clay, and acid+soda fizzing are all chemical changes; melting and evaporating/condensing are reversible physical changes.'
          }
        }, { store, onUpdate: checkDone });

        WAB.literacy.renderCERBuilder('#c7CerHost', CH7_CER, { store, onUpdate: checkDone });
        checkDone();
      }

      drawActivity();
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch7.build', { base: '', fuel: '', smoke: '', built: false });
      let camp = null;

      function draw() {
        const bOk = st.base === 'stone_cliff';
        const fOk = st.fuel === 'dry_vented';
        const sOk = st.smoke === 'green_leaves';
        const allOk = st.built && bOk && fOk && sOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Final Build: Cliffside Rescue Signal Beacon</span>
              <span>${STR.sprites.imgHTML('signal_beacon', 'Signal Beacon', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c7BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch7_beacon', st) : ''}</div>
              <div style="display:grid;gap:10px;margin:10px 0">
                <label class="sh-card" style="margin:0"><strong>1. Beacon Platform:</strong>
                  <select id="c7bBase" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose platform --</option>
                    <option value="stone_cliff" ${st.base === 'stone_cliff' ? 'selected' : ''}>Stacked flat stones high on the north-east cliff</option>
                    <option value="wet_tide" ${st.base === 'wet_tide' ? 'selected' : ''}>Low beach sand near high-tide waves</option>
                    <option value="plastic_crate" ${st.base === 'plastic_crate' ? 'selected' : ''}>Hollow plastic storage crate from the ferry</option>
                    <option value="bamboo_raft" ${st.base === 'bamboo_raft' ? 'selected' : ''}>Floating bamboo poles tied at the shoreline</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Fuel & Oxygen Setup:</strong>
                  <select id="c7bFuel" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose fuel --</option>
                    <option value="dry_vented" ${st.fuel === 'dry_vented' ? 'selected' : ''}>Crisscrossed dry logs with open gaps for airflow</option>
                    <option value="buried_logs" ${st.fuel === 'buried_logs' ? 'selected' : ''}>Damp driftwood covered tightly under wet sand</option>
                    <option value="green_alone" ${st.fuel === 'green_alone' ? 'selected' : ''}>Fresh green leaves piled alone with zero dry kindling</option>
                    <option value="brine_soaked" ${st.fuel === 'brine_soaked' ? 'selected' : ''}>Driftwood soaked cold inside salty brine</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. High-Visibility Signal Topper:</strong>
                  <select id="c7bSmoke" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose topper --</option>
                    <option value="green_leaves" ${st.smoke === 'green_leaves' ? 'selected' : ''}>Fresh green palm leaves laid onto hot flames</option>
                    <option value="salt_sand" ${st.smoke === 'salt_sand' ? 'selected' : ''}>Heavy buckets of wet beach sand poured over embers</option>
                    <option value="seawater_pour" ${st.smoke === 'seawater_pour' ? 'selected' : ''}>Ten litres of cold seawater dumped over the logs</option>
                    <option value="iron_lid" ${st.smoke === 'iron_lid' ? 'selected' : ''}>Heavy solid cooking lid sealed airtight on top</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c7BuildBtn">🚨 Light Rescue Signal Beacon!</button>
              ${st.built ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${bOk ? 'done' : 'bad'}">${bOk ? '✓' : '✗'} High stone cliff platform</span>
                  <span class="sh-pill ${fOk ? 'done' : 'bad'}">${fOk ? '✓' : '✗'} Dry vented fuel</span>
                  <span class="sh-pill ${sOk ? 'done' : 'bad'}">${sOk ? '✓' : '✗'} Green smoke topper</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <div style="display:flex;align-items:center;gap:12px">
                    ${STR.sprites.imgHTML('maya_celebrating', 'Tara celebrating', 3)}
                    <div><strong>RESCUE BOAT SPOTTED!</strong><br>Your beacon shines across the dusk water! Complete the final Unit Check to save your Grade 6 worksheet.</div>
                  </div>
                  <button type="button" class="btn primary mini" id="c7ToCheck">Start Unit Check →</button>
                </div>
                <div class="camp-canvas-wrap" style="margin-top:10px">
                  <canvas id="c7RescueCamp" class="camp-canvas px-art" width="640" height="360"></canvas>
                </div>` : ''}
            </div>
          </div>`;

        if (allOk) {
          const cv = host.querySelector('#c7RescueCamp');
          if (cv) {
            camp = STR.camp.create(cv, {
              unlocked: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true },
              lighting: 'dusk',
              rescued: true
            });
            api.onCleanup && api.onCleanup(() => camp && camp.destroy());
          }
        }

        host.querySelector('#c7bBase').addEventListener('change', e => { st.base = e.target.value; store.set('ch7.build', st); });
        host.querySelector('#c7bFuel').addEventListener('change', e => { st.fuel = e.target.value; store.set('ch7.build', st); });
        host.querySelector('#c7bSmoke').addEventListener('change', e => { st.smoke = e.target.value; store.set('ch7.build', st); });
        host.querySelector('#c7BuildBtn').addEventListener('click', () => {
          if (!st.base || !st.fuel || !st.smoke) { toast('Choose all three beacon parts first.'); return; }
          st.built = true; store.set('ch7.build', st);
          if (st.base === 'stone_cliff' && st.fuel === 'dry_vented' && st.smoke === 'green_leaves') {
            api.markDone('build');
            api.recordRun('Ch 7 Signal Beacon Lit!', 'Built and ignited the cliffside beacon — rescue boat approaching the cove!', ['Rescued!']);
            toast('Signal Beacon lit — Rescue boat incoming!', 'good');
          } else {
            toast('Your signal failed to light properly — check your platform, airflow, or topper!', 'bad');
          }
          draw();
        });
        host.querySelector('#c7ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c7_q1',
        type: 'sort',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Sort all four island processes from Chapters 1–7 into Physical Change or Chemical Change:',
        groups: ['Physical change', 'Chemical change'],
        items: [
          { text: 'Melting wax scraps in a warm metal pot to make a new candle', group: 0 },
          { text: 'Evaporating seawater in a salt pan to leave solid salt', group: 0 },
          { text: 'Iron knife reacting with saltwater and oxygen into orange rust', group: 1 },
          { text: 'Baking soda reacting with lime juice to produce CO₂ bubbles', group: 1 }
        ],
        model: 'Physical: melting wax, evaporating seawater. Chemical: iron rusting, baking soda + lime fizzing.',
        feedback: 'Physical changes keep the same substances; chemical changes make new products like rust or carbon dioxide.'
      },
      {
        id: 'c7_q2',
        type: 'graph-pick',
        dir: 'text-to-data',
        obj: ['Ci', 'Aiii'],
        prompt: '<strong>Words → Graph:</strong> A castaway heats a mystery liquid from 20 °C. Its temperature climbs steadily until it boils flat at 85 °C, then climbs again as gas. Which graph matches?',
        axes: { xLabel: 'Time (min)', yLabel: 'Temp (°C)', xTicks: ['0', '5', '10'], yTicks: ['20', '85', '120'] },
        graphs: [
          { kind: 'line', points: [[0, 0.08], [0.4, 0.65], [0.75, 0.65], [1.0, 0.94]], alt: 'Rises steadily then plateaus flat at 85 °C before rising again' },
          { kind: 'line', points: [[0, 0.94], [0.4, 0.65], [0.75, 0.65], [1.0, 0.08]], alt: 'Cools down with a flat plateau' },
          { kind: 'line', points: [[0, 0.08], [0.35, 0.35], [0.7, 0.65], [1.0, 0.94]], alt: 'Straight rising line with no boiling plateau' },
          { kind: 'line', points: [[0, 0.65], [0.4, 0.65], [0.75, 0.65], [1.0, 0.65]], alt: 'Flat horizontal line at 85 °C the whole time' }
        ],
        answer: 0,
        model: 'The upward graph showing a steady climb, a flat boiling plateau at 85 °C, and a climb afterward.',
        feedback: 'Boiling produces a flat plateau while heat energy separates liquid particles into gas.'
      },
      {
        id: 'c7_q3',
        type: 'reason',
        sure: true,
        dir: 'model-to-scenario',
        obj: ['Aii', 'Aiii'],
        prompt: '<strong>Who is right?</strong> Tara, Arthur, and Paola review particle theory before boarding the rescue boat.',
        voices: [
          { name: 'Tara', say: 'Heating water to steam melts the individual water particles so each one grows larger.' },
          { name: 'Arthur', say: 'Every water particle stays the same size; heating makes them move faster and spread far apart.' },
          { name: 'Paola', say: 'Heating water to 100 °C is a chemical reaction that splits water into black ash.' }
        ],
        answers: ['Tara is right', 'Arthur is right', 'Paola is right'],
        answerIdx: 1,
        reasons: [
          'Heating water at camp turns clear droplets into solid black driftwood ash',
          'State changes only alter particle speed and spacing, keeping the same particles',
          'All changes above 100 °C are irreversible chemical reactions',
          'Individual particles themselves swell larger when heated from liquid into gas'
        ],
        reasonIdx: 1,
        model: 'Arthur is right because physical state changes only change particle speed and spacing without altering the particles themselves.',
        feedback: 'Particles never melt, swell, or vanish during physical changes.'
      },
      {
        id: 'c7_q4',
        type: 'fix',
        dir: 'scenario-to-model',
        obj: ['Aii'],
        prompt: '<strong>Spot the mistake:</strong> A student wrote these review notes on dissolving. Tap the wrong line and fix it.',
        lines: [
          'Salt is a solute that dissolves into water (the solvent) to make a solution.',
          'Because the salt turns invisible, 100 g water + 10 g salt weighs only 100 g.',
          'Evaporating the water lets you recover the 10 g of salt crystals again.'
        ],
        wrongLine: 1,
        acceptFix: ['110', 'conserved', 'still there', 'same mass', 'stays'],
        model: 'Line 2 should say: 100 g water + 10 g salt still weighs 110 g because the salt particles remain inside the solution.',
        feedback: 'Mass is conserved when solids dissolve — total mass equals 110 g.'
      },
      {
        id: 'c7_q5',
        type: 'tick',
        dir: 'data-to-text',
        obj: ['Aiii', 'Cii'],
        prompt: 'Look at the island chemistry test summary table below. Tick <strong>all</strong> true statements supported by the table.',
        dataTable: {
          title: 'Summary of Island Survival Tests',
          cols: ['Material', 'Heated to (°C)', 'Result after cooling to 20 °C'],
          rows: [['Wax', '60', 'Hard solid wax again'], ['Sugar', '200', 'Black brittle carbon'], ['Raw Egg', '85', 'Firm solid white mesh'], ['Seawater', '100', 'Pure condensed water + salt']]
        },
        options: [
          'Wax and seawater underwent physical changes because original materials were recovered.',
          'Sugar at 200 °C and raw egg at 85 °C underwent irreversible chemical changes.',
          'Heating any solid always reverses back to the exact same material when cooled.',
          'Evaporating seawater destroys all salt particles so no crystals remain.'
        ],
        answers: [0, 1],
        model: 'True: Wax & seawater were physical/recoverable; Sugar at 200 °C & egg at 85 °C were irreversible chemical changes.',
        feedback: 'Wax melting and seawater desalination are physical (recoverable), while charring sugar and cooking egg proteins make permanent new products.'
      },
      {
        id: 'c7_q6',
        type: 'gap',
        dir: 'model-to-scenario',
        obj: ['Ai'],
        prompt: 'Complete the final island particle review:',
        text: 'Particles inside a solid {0} in place. When steam cools on a lid, water vapour particles {1} back into liquid drops. Burning dry wood in the signal beacon is an {2} chemical change.',
        gaps: [
          { accept: ['vibrate', 'vibrating', 'shake'] },
          { accept: ['condense', 'condenses'] },
          { accept: ['irreversible', 'not reversible'] }
        ],
        model: 'vibrate; condense; irreversible.',
        feedback: 'Solid particles vibrate; cooling gas condenses into liquid; combustion is irreversible.'
      },
      {
        id: 'c7_q7',
        type: 'explain',
        dir: 'data-to-text',
        obj: ['Ai', 'Aii', 'Di'],
        prompt: 'Compare one physical change and one chemical change from your island survival journey. Explain what happens to particles in each and why one is reversible while the other is not.',
        words: ['physical change', 'chemical change', 'particles', 'reversible', 'irreversible', 'evidence'],
        starters: ['One physical change on the island was…', 'In contrast, one chemical change was…'],
        minWords: 16,
        model: 'Purifying seawater in a solar still is a reversible physical change: heat makes water particles evaporate into gas and cool back into liquid without making new substances, leaving solid salt crystals behind. Burning logs in the signal beacon is an irreversible chemical change: wood reacts with oxygen to rearrange particles into brand-new products (ash, smoke, and heat), which cannot turn back into wood.',
        checklist: [
          'Describes one reversible physical change with evidence',
          'Describes one irreversible chemical change with evidence',
          'Explains particle identity staying the same vs rearranging into new substances'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_7);
})(window);
