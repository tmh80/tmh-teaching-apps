/* ==========================================================================
   Chapter 1: Washed Up — States of Matter & Reversible vs Irreversible Changes
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CHAPTER_1 = {
    num: 1,
    id: 'ch1_washed_up',
    title: 'Washed Up',
    sprite: 'shelter',
    minutes: 25,
    hook: 'Test washed-up food, seawater, and driftwood in shade, hot sun, and sparks to build your first island shelter.',
    skillLabel: 'Reading (Bottle Diary)',
    skillTab: 'Bottle Diary',
    unlockName: 'Leaf & Driftwood Shelter',
    goal: 'Classify solids, liquids, and gases, and distinguish reversible physical changes from irreversible chemical changes.',
    vocab: ['matter', 'solid', 'liquid', 'gas', 'melt', 'evaporate', 'reversible', 'irreversible', 'physical change', 'chemical change'],
    misconceptions: ['m_melt_chem', 'm_all_heat_chem'],

    renderLearn(host, api) {
      const { esc, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch1.learn', {
        predict: null,
        predictLocked: false,
        tested: { chocolate: false, seawater: false, wood: false },
        logged: {},
        obs: { choc: '', sea: '', wood: '' },
        obsChecked: false,
        keyGap: '',
        keyLocked: false
      });
      if (!st.logged) st.logged = {};
      let item = 'chocolate';
      let cond = 'sun';
      let obsErr = '';
      let engine = null;

      function save() { store.set('ch1.learn', st); }

      function benchSummary(it, cnd) {
        const temp = cnd === 'shade' ? 20 : cnd === 'sun' ? 38 : (it === 'seawater' ? 105 : 220);
        let msg = '';
        if (it === 'chocolate') {
          msg = cnd === 'shade' ? 'In cool 20 °C shade, chocolate stays a solid bar.' : 'At 38 °C in the sun, chocolate melts into a thick liquid — and cooling it in shade turns it solid again (reversible!).';
        } else if (it === 'seawater') {
          msg = cnd === 'sparks' ? 'Boiling seawater turns water into steam gas, leaving solid white salt crystals behind.' : 'At 20–38 °C seawater stays a liquid mixture; try Fire Sparks (220 °C) to separate salt!';
        } else {
          msg = cnd === 'sparks' ? 'At 220 °C, driftwood burns into grey ash, smoke, and heat — an irreversible chemical change!' : 'In shade or warm sun, driftwood stays a solid log. Try Fire Sparks (220 °C)!';
        }
        return { temp, msg };
      }

      function recordBenchTest(it, cnd) {
        const { temp, msg } = benchSummary(it, cnd);
        st.tested[it] = true;
        const lk = `${it}_${cnd}`;
        if (!st.logged[lk]) {
          st.logged[lk] = true;
          api.recordRun(`Ch 1 Test: ${it} (${temp} °C)`, msg, [`Item: ${it}`, `Temp: ${temp} °C`]);
        }
        save();
      }

      function renderBench() {
        const allTested = st.tested.chocolate && st.tested.seawater && st.tested.wood;
        const done = st.predictLocked && allTested && st.obsChecked && st.keyLocked;
        if (done) store.set('progress.ch1.learnDone', true);
        api.refreshProgress();
        const curBench = benchSummary(item, cond);

        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “Welcome to Camp! Before experimenting, <strong>Arthur (your class science whiz)</strong> will walk you through how solids, liquids, gases, and physical vs. chemical changes work. Explore his notebook first, then apply what you learned below!”
          </div>
          <div id="c1LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(1, ['solid', 'liquid', 'gas', 'physical change', 'chemical change', 'reversible', 'irreversible'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Predict, Test & Record</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Tested ${Object.values(st.tested).filter(Boolean).length} of 3</span>
          </div>

          <div class="sh-card ${st.predictLocked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Step 1 · Predict before testing</strong>
              <span class="sh-pill ${st.predictLocked ? 'done' : 'todo'}">${st.predictLocked ? '✓ Locked in' : 'To do'}</span>
            </div>
            <p>If we leave a chocolate bar in the hot 38 °C sun and later move it back into a cool 20 °C cave, what do you predict will happen?</p>
            <div class="q-opts">
              ${[
                'It will evaporate straight into invisible steam at 38 °C.',
                'It will burn into black ash in the sun and stay ash inside the cool cave.',
                'It will melt into a liquid in the sun and turn back into solid chocolate in the cool cave.',
                'It will melt into liquid chocolate in the sun and stay runny forever even after cooling down.'
              ].map((opt, i) => `
                <button type="button" class="q-opt ${st.predict === i ? 'selected' : ''}" data-c1p="${i}" ${st.predictLocked ? 'disabled' : ''}>${esc(opt)}</button>
              `).join('')}
            </div>
            ${!st.predictLocked ? `<button type="button" class="btn primary mini" id="c1PredGo">Lock in prediction</button>` : `<p style="font-size:.88rem;color:var(--good);margin:6px 0 0">Prediction saved! Now test all three items below to check it.</p>`}
          </div>

          <div class="wood-panel">
            <div class="wood-head">
              <span>Step 2 · Beach Observation Bench</span>
              <span>Tested: ${Object.values(st.tested).filter(Boolean).length} of 3</span>
            </div>
            <div class="wood-body">
              <div class="bench-grid">
                <div>
                  <p><strong>1. Pick an item to test:</strong></p>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini ${item === 'chocolate' ? 'primary' : ''}" data-c1item="chocolate">${STR.sprites.imgHTML('chocolate', '', 2)} Chocolate ${st.tested.chocolate ? '✓' : ''}</button>
                    <button type="button" class="btn mini ${item === 'seawater' ? 'primary' : ''}" data-c1item="seawater">${STR.sprites.imgHTML('seawater_jug', '', 2)} Seawater ${st.tested.seawater ? '✓' : ''}</button>
                    <button type="button" class="btn mini ${item === 'wood' ? 'primary' : ''}" data-c1item="wood">${STR.sprites.imgHTML('fire_pit', '', 2)} Driftwood ${st.tested.wood ? '✓' : ''}</button>
                  </div>
                  <p><strong>2. Pick a condition (runs & logs automatically):</strong></p>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini ${cond === 'shade' ? 'primary' : ''}" data-c1cond="shade">🌴 Cool Shade (20 °C)</button>
                    <button type="button" class="btn mini ${cond === 'sun' ? 'primary' : ''}" data-c1cond="sun">☀️ Hot Beach Sun (38 °C)</button>
                    ${item === 'chocolate' ? `<button type="button" class="btn mini" disabled title="Use Sun or Shade for chocolate">🔥 Fire Sparks (not needed for chocolate)</button>`
                      : `<button type="button" class="btn mini ${cond === 'sparks' ? 'primary' : ''}" data-c1cond="sparks">🔥 Fire Sparks (220 °C)</button>`}
                  </div>
                  <div id="c1TestResult" class="q-fb info">${esc(curBench.msg)}</div>
                  <div class="auto-log-note">✓ Tests auto-save to your Journal as you explore all 3 items (Chocolate, Seawater, Driftwood).</div>
                </div>
                <div>
                  <canvas id="c1BenchCanvas" class="bench-canvas" width="440" height="280"></canvas>
                </div>
              </div>
            </div>
          </div>

          <div class="sh-card ${st.obsChecked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong>Step 3 · Record your own observations</strong>
              <span class="sh-pill ${st.obsChecked ? 'done' : 'todo'}">${st.obsChecked ? '✓ Checked' : 'Type all 3 rows'}</span>
            </div>
            <div style="display:grid;gap:8px">
              <label>Chocolate in 38 °C sun — what state did it change into?
                <input type="text" data-c1obs="choc" value="${esc(st.obs.choc)}" placeholder="Describe what state you saw..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>Seawater heated until water evaporates — what solid stays behind?
                <input type="text" data-c1obs="sea" value="${esc(st.obs.sea)}" placeholder="Name the solid left behind..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>Driftwood heated by fire sparks — what new substances are made?
                <input type="text" data-c1obs="wood" value="${esc(st.obs.wood)}" placeholder="Describe what new substances formed..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
            </div>
            <button type="button" class="btn primary mini" id="c1ObsCheckBtn" style="margin-top:10px" ${st.obsChecked ? 'disabled' : ''}>${st.obsChecked ? '✓ Observations Checked & Saved' : 'Check my observations'}</button>
            ${obsErr ? `<div class="q-fb bad" style="margin-top:8px">${esc(obsErr)}</div>` : ''}
            ${st.obsChecked ? `<div class="q-fb good" style="margin-top:8px">✓ Great observing! Chocolate melting and water evaporating only change state (physical), while burning wood makes brand-new ash and smoke (chemical).</div>` : ''}
          </div>

          <div class="sh-key-idea">
            <div><strong>Key Idea:</strong> A <strong>physical change</strong> (like melting or evaporating) changes how matter looks or flows without making a new substance, so it is often <strong>reversible</strong>. A <strong>chemical change</strong> (like burning) makes new substances and is <input type="text" id="c1KeyInp" value="${esc(st.keyGap)}" placeholder="type key word..." style="width:155px;padding:3px 7px;border:1.5px solid var(--accent);border-radius:6px" ${st.keyLocked ? 'disabled' : ''}>.</div>
            <div style="font-size:.84rem;color:var(--muted);margin-top:6px">Look back at <strong>🔑 Key Words to Know</strong> above if you need the exact word or spelling.</div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c1KeyBtn" style="margin-top:8px">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Correct! Chemical changes are <strong>irreversible</strong>.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ Chapter 1 Learn complete! Look at the shoreline — waves just washed a corked glass bottle with a rolled paper inside onto the sand!</span>
              <button type="button" class="btn primary mini" id="c1ToAct">Next: Open Message in a Bottle →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch1Basics(host.querySelector('#c1LeoLesson'), store);

        const cv = host.querySelector('#c1BenchCanvas');
        if (engine) engine.destroy();
        const subMap = { chocolate: 'chocolate', seawater: 'seawater', wood: 'wood_fire' };
        const tMap = { shade: 20, sun: 38, sparks: 220 };
        engine = WAB.particles.create(cv, { substance: subMap[item], temp: tMap[cond], theme: 'bench' });
        for (let i = 0; i < 30; i++) engine.step(0.04);

        host.querySelectorAll('[data-c1p]').forEach(b => b.addEventListener('click', () => { st.predict = Number(b.dataset.c1p); save(); renderBench(); }));
        host.querySelector('#c1PredGo')?.addEventListener('click', () => {
          if (st.predict == null) { toast('Pick a prediction first.'); return; }
          st.predictLocked = true; save(); renderBench();
        });
        host.querySelectorAll('[data-c1item]').forEach(b => b.addEventListener('click', () => {
          item = b.dataset.c1item;
          if (item === 'chocolate' && cond === 'sparks') cond = 'sun';
          if ((item === 'seawater' || item === 'wood') && !st.tested[item]) cond = 'sparks';
          recordBenchTest(item, cond);
          renderBench();
        }));
        host.querySelectorAll('[data-c1cond]').forEach(b => b.addEventListener('click', () => {
          cond = b.dataset.c1cond;
          recordBenchTest(item, cond);
          renderBench();
        }));

        host.querySelectorAll('[data-c1obs]').forEach(inp => inp.addEventListener('input', () => {
          obsErr = '';
          st.obsChecked = false;
          st.obs[inp.dataset.c1obs] = inp.value; save();
        }));
        host.querySelector('#c1ObsCheckBtn')?.addEventListener('click', () => {
          const c = st.obs.choc.toLowerCase(), s = st.obs.sea.toLowerCase(), w = st.obs.wood.toLowerCase();
          if (!c.trim() || !s.trim() || !w.trim()) {
            obsErr = 'Type your observation in all 3 boxes first.';
            toast(obsErr, 'bad'); renderBench(); return;
          }
          const cOk = c.includes('liquid') || c.includes('melt') || c.includes('runny');
          const sOk = s.includes('salt') || s.includes('crystal');
          const wOk = w.includes('ash') || w.includes('smoke') || w.includes('char') || w.includes('burn') || w.includes('gas') || w.includes('soot') || w.includes('carbon');
          const missed = [];
          if (!cOk) missed.push('Chocolate');
          if (!sOk) missed.push('Seawater');
          if (!wOk) missed.push('Driftwood');
          if (missed.length) {
            obsErr = `Re-check your observation for: ${missed.join(', ')}. Test that item on the Beach Bench above!`;
            toast(obsErr, 'bad'); renderBench(); return;
          }
          obsErr = '';
          st.obsChecked = true; save();
          toast('Observations checked and saved!', 'good');
          renderBench();
        });
        host.querySelector('#c1KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
        host.querySelector('#c1KeyBtn')?.addEventListener('click', () => {
          if (!WAB.questions.matchSynonym(st.keyGap, ['irreversible', 'not reversible'])) {
            toast('Not quite — what is the opposite of a reversible change? Check the Glossary or Key Words card!', 'bad'); return;
          }
          st.keyLocked = true; save(); renderBench();
        });
        host.querySelector('#c1ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }

      renderBench();
    },

    renderActivity(host, api) {
      const store = api.store;
      const userName = (api.identity && api.identity.getUser().name) || 'explorer';

      function drawActivity() {
        const opened = !!store.get('ch1.bottleOpened', false);
        if (!opened && STR.scenes) {
          host.innerHTML = `<div id="c1BottleSceneHost"></div>`;
          STR.scenes.renderBottleDiscovery(host.querySelector('#c1BottleSceneHost'), {
            store,
            userName,
            onOpened: drawActivity,
            onCleanup: fn => api.onCleanup && api.onCleanup(fn)
          });
          return;
        }

        host.innerHTML = `
          <div style="display:flex;justify-content:flex-end;margin-bottom:8px">
            <button type="button" class="btn mini soft" id="c1ReplayBottle">🍾 Replay bottle wash-up</button>
          </div>
          <div id="c1ScrollHost"></div>
          <div id="c1ActNext"></div>`;

        host.querySelector('#c1ReplayBottle')?.addEventListener('click', () => {
          store.set('ch1.bottleOpened', false);
          drawActivity();
        });

        const updateDone = () => {
          const s = store.get('scroll.c1_bottle', {});
          const q = store.get('q.c1_act_q', {});
          const done = !!(s.keyLocked && q.locked);
          if (done) {
            store.set('progress.ch1.activityDone', true);
            api.refreshProgress();
            host.querySelector('#c1ActNext').innerHTML = `
              <div class="sh-banner good">
                <span>✓ Bottle Diary read! Now use what you learned to build your Class Shelter.</span>
                <button type="button" class="btn primary mini" id="c1ToBuild">Next: Build Shelter →</button>
              </div>`;
            host.querySelector('#c1ToBuild').addEventListener('click', () => api.setStage('build'));
          }
        };

        STR.widgets.renderScrollReader('#c1ScrollHost', {
          id: 'c1_bottle',
          title: 'Message in a Bottle — Castaway Diary (Day 1)',
          intro: 'Read the damp diary you just pulled from the bottle, tap the key sentence, then answer the check question.',
          paragraphs: [
            'If you find this bottle, learn from my mistakes! On my first morning I left my wax candle and chocolate on the hot beach sand. Both melted into runny puddles, so I thought they were ruined forever.',
            'When I moved the melted wax into a shady palm grove, the cool night air turned it back into a solid block. That change was completely reversible because the wax stayed wax.',
            'Unfortunately, I also burned half of my dry driftwood crate trying to signal a plane during a fog. The wood turned into grey ash and floating smoke, and no amount of cooling could ever turn that ash back into solid wood.'
          ],
          keyPrompt: 'explains why cooling brought the wax back into a solid.',
          sentences: [
            'The wood turned into grey ash and floating smoke, and no amount of cooling could ever turn that ash back into solid wood.',
            'Both melted into runny puddles, so I thought they were ruined forever.',
            'When I moved the melted wax into a shady palm grove, the cool night air turned it back into a solid block.',
            'That change was completely reversible because the wax stayed wax.'
          ],
          keyAnswer: 3,
          keyWhy: 'Because melting did not create a new substance, cooling the wax reversed the physical change back to a solid.',
          question: {
            id: 'c1_act_q',
            type: 'mcq',
            prompt: 'Which observation from the bottle diary describes an irreversible chemical change?',
            options: [
              'Wax melting into a runny liquid puddle on hot sand',
              'Rainwater drying off warm beach pebbles into the air',
              'Driftwood burning into grey ash and rising smoke',
              'Liquid wax hardening back into a solid block at night'
            ],
            answer: 2,
            model: 'Driftwood burning into grey ash and rising smoke makes new substances and cannot be reversed.',
            feedback: 'Burning wood produces new substances (ash and smoke), whereas melting, freezing, and evaporating only change state.'
          }
        }, { store, onUpdate: updateDone });

        updateDone();
      }

      drawActivity();
    },

    renderBuild(host, api) {
      const { esc, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch1.build', { frame: null, roof: null, foodSpot: null, built: false });

      function draw() {
        const frameOk = st.frame === 'driftwood';
        const roofOk = st.roof === 'palm';
        const spotOk = st.foodSpot === 'shade';
        const allOk = st.built && frameOk && roofOk && spotOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Leaf & Driftwood Shelter</span>
              <span>${STR.sprites.imgHTML('shelter', 'Shelter', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c1BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch1_shelter', st) : ''}</div>
              <p>Use what you learned about solids, liquids, gases, and heat to build a realistic castaway shelter that protects supplies.</p>
              <div style="display:grid;gap:12px;margin:12px 0">
                <div class="sh-card">
                  <strong>1. Choose rigid frame poles (must hold a fixed shape and volume):</strong>
                  <div class="q-opts" style="margin-bottom:0">
                    <button type="button" class="q-opt ${st.frame === 'driftwood' ? 'selected' : ''}" data-bf="driftwood">Sturdy driftwood logs</button>
                    <button type="button" class="q-opt ${st.frame === 'wet_clay' ? 'selected' : ''}" data-bf="wet_clay">Stacked wet riverbank clay mounds</button>
                    <button type="button" class="q-opt ${st.frame === 'vines' ? 'selected' : ''}" data-bf="vines">Bundles of thin flexible green vines</button>
                    <button type="button" class="q-opt ${st.frame === 'dry_sand' ? 'selected' : ''}" data-bf="dry_sand">Packed ridges of loose beach sand</button>
                  </div>
                </div>
                <div class="sh-card">
                  <strong>2. Choose roof cover (keeps rain and hot sun off):</strong>
                  <div class="q-opts" style="margin-bottom:0">
                    <button type="button" class="q-opt ${st.roof === 'palm' ? 'selected' : ''}" data-br="palm">Overlapping broad green palm leaves</button>
                    <button type="button" class="q-opt ${st.roof === 'wax' ? 'selected' : ''}" data-br="wax">Flat sheets of cooled ferry candle wax</button>
                    <button type="button" class="q-opt ${st.roof === 'grass' ? 'selected' : ''}" data-br="grass">Loose un-woven layer of dry beach grass</button>
                    <button type="button" class="q-opt ${st.roof === 'paper' ? 'selected' : ''}" data-br="paper">Folded paper chart sheets from the ferry</button>
                  </div>
                </div>
                <div class="sh-card">
                  <strong>3. Where will you store spare solid rations and supplies?</strong>
                  <div class="q-opts" style="margin-bottom:0">
                    <button type="button" class="q-opt ${st.foodSpot === 'shade' ? 'selected' : ''}" data-bs="shade">Inside a cool 20 °C shaded shelf off the ground</button>
                    <button type="button" class="q-opt ${st.foodSpot === 'dark_box' ? 'selected' : ''}" data-bs="dark_box">Inside a closed dark plastic crate sitting in 35 °C sun</button>
                    <button type="button" class="q-opt ${st.foodSpot === 'sand' ? 'selected' : ''}" data-bs="sand">Out on a hot 38 °C sunlit beach rock</button>
                    <button type="button" class="q-opt ${st.foodSpot === 'tide_pool' ? 'selected' : ''}" data-bs="tide_pool">Inside a shallow saltwater tidal rock pool</button>
                  </div>
                </div>
              </div>
              <button type="button" class="btn primary" id="c1BuildTest">🔨 Build & Test Shelter</button>
              ${st.built ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${frameOk ? 'done' : 'bad'}">${frameOk ? '✓' : '✗'} Rigid solid frame</span>
                  <span class="sh-pill ${roofOk ? 'done' : 'bad'}">${roofOk ? '✓' : '✗'} Heat-safe shade roof</span>
                  <span class="sh-pill ${spotOk ? 'done' : 'bad'}">${spotOk ? '✓' : '✗'} Cool solid storage</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Leaf & Driftwood Shelter built! Sandbox Survival Mode is now open, and your Check is next to make your worksheet.</span>
                  <button type="button" class="btn primary mini" id="c1ToCheck">Start the Check →</button>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelectorAll('[data-bf]').forEach(b => b.addEventListener('click', () => { st.frame = b.dataset.bf; store.set('ch1.build', st); draw(); }));
        host.querySelectorAll('[data-br]').forEach(b => b.addEventListener('click', () => { st.roof = b.dataset.br; store.set('ch1.build', st); draw(); }));
        host.querySelectorAll('[data-bs]').forEach(b => b.addEventListener('click', () => { st.foodSpot = b.dataset.bs; store.set('ch1.build', st); draw(); }));
        host.querySelector('#c1BuildTest').addEventListener('click', () => {
          if (!st.frame || !st.roof || !st.foodSpot) { toast('Pick all three shelter choices first.'); return; }
          st.built = true;
          store.set('ch1.build', st);
          if (st.frame === 'driftwood' && st.roof === 'palm' && st.foodSpot === 'shade') {
            api.markDone('build');
            api.recordRun('Ch 1 Shelter Built', 'Built a shaded Leaf & Driftwood Shelter keeping snacks solid at 20 °C.', ['Solid frame', '20 °C shade']);
            toast('Shelter built! Stamp earned!', 'good');
          } else {
            toast('One part of your shelter failed — check the badges and adjust it!', 'bad');
          }
          draw();
        });
        host.querySelector('#c1ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c1_q1',
        type: 'sort',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Sort each island substance into its state of matter at room temperature (22 °C).',
        groups: ['Solid', 'Liquid', 'Gas'],
        items: [
          { text: 'Driftwood branch', group: 0 },
          { text: 'Seawater inside a glass bottle', group: 1 },
          { text: 'Water vapour rising off a hot rock', group: 2 },
          { text: 'Chocolate bar in cool shade', group: 0 }
        ],
        model: 'Driftwood and cool chocolate are solids; seawater is a liquid; water vapour is a gas.',
        feedback: 'Solids keep their own shape, liquids flow to fill the bottom of a container, and gases spread into the air.'
      },
      {
        id: 'c1_q2',
        type: 'mcq',
        sure: true,
        dir: 'model-to-scenario',
        obj: ['Aii'],
        prompt: 'Tara leaves a chocolate bar on a sunny rock and it turns into a shiny puddle. Which statement describes this change accurately?',
        options: [
          'It is a physical change because the chocolate only changed state from solid to liquid.',
          'It is a chemical change because the chocolate formed a brand-new liquid substance.',
          'It is a chemical change because heat energy always makes changes irreversible.',
          'It is a physical change because the chocolate evaporated away into invisible gas.'
        ],
        answer: 0,
        model: 'It is a physical change because the chocolate only changed state from solid to liquid.',
        feedback: 'Melting changes shape and state without forming a new substance; cooling it turns it right back into solid chocolate.'
      },
      {
        id: 'c1_q3',
        type: 'gap',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Complete the summary sentence about island changes:',
        text: 'Melting wax in the sun is a {0} change because it can turn solid again when cooled. Burning driftwood into ash is a {1} change because new substances are made.',
        gaps: [
          { accept: ['physical', 'reversible'] },
          { accept: ['chemical', 'irreversible'] }
        ],
        model: 'physical (or reversible); chemical (or irreversible).',
        feedback: 'Melting is a reversible physical change, whereas burning wood forms new substances and is an irreversible chemical change.'
      },
      {
        id: 'c1_q4',
        type: 'reason',
        dir: 'model-to-scenario',
        obj: ['Aiii'],
        prompt: '<strong>Who is right?</strong> Tara, Arthur, and Paola are arguing about heat and changes on the beach.',
        voices: [
          { name: 'Tara', say: 'Every change caused by heat is permanent and cannot be undone.' },
          { name: 'Arthur', say: 'Melting wax with heat can be undone by cooling, while burning wood cannot.' },
          { name: 'Paola', say: 'Both melting wax and burning wood can be reversed if you cool them down.' }
        ],
        answers: ['Tara is right', 'Arthur is right', 'Paola is right'],
        answerIdx: 1,
        reasons: [
          'All solids shrink away into invisible gas every time sunlight touches them',
          'Melting only changes state, while burning forms new ash and smoke',
          'Heating always destroys old substances and ruins every material permanently',
          'Cooling any hot material always turns it back into what it started as'
        ],
        reasonIdx: 1,
        model: 'Arthur is right because melting only changes state (reversible), while burning forms new ash and smoke (irreversible).',
        feedback: 'Heat can cause both reversible physical changes (melting) and irreversible chemical changes (burning).'
      },
      {
        id: 'c1_q5',
        type: 'pick',
        dir: 'scenario-to-model',
        obj: ['Aii'],
        prompt: 'Choose the best words to describe how shape and volume behave in each state of matter.',
        text: 'A solid driftwood pole {0}. Liquid water poured into a cup {1}. Water vapour gas escaping from a puddle {2}.',
        picks: [
          [['keeps a fixed shape and fixed volume', 'changes shape to fit the bottom of a cup', 'expands to fill the whole room', 'turns into invisible empty space'], 0],
          [['keeps a rigid fixed shape like a wooden block', 'flows to fit the container bottom while keeping a fixed volume', 'expands its volume to fill the entire sky', 'loses half its volume every time it is poured'], 1],
          [['keeps a fixed rectangular shape on the sand', 'sinks tightly to the bottom with a fixed volume', 'spreads out to change both shape and volume, filling the space', 'stays locked in fixed rows vibrating in place'], 2]
        ],
        model: 'keeps a fixed shape and fixed volume; flows to fit the container bottom while keeping a fixed volume; spreads out to change both shape and volume, filling the space.',
        feedback: 'Solids keep a fixed shape and fixed volume, liquids keep a fixed volume while changing shape to fit their container bottom, and gases change both shape and volume to fill available space.'
      },
      {
        id: 'c1_q6',
        type: 'explain',
        dir: 'model-to-scenario',
        obj: ['Ai', 'Aiii'],
        prompt: 'When you cool melted chocolate down to 20 °C it turns back into a chocolate bar, but when you cool wood ash down to 20 °C it stays ash. Explain why.',
        words: ['physical change', 'chemical change', 'reversible', 'irreversible', 'new substance'],
        starters: ['Cooling melted chocolate works because…', 'However, cooling wood ash does not give wood back because…'],
        minWords: 12,
        model: 'Melting chocolate is a reversible physical change because no new substance was made, so cooling turns the liquid back into solid chocolate. Burning wood is an irreversible chemical change that made new substances (ash and smoke), so cooling cannot turn ash back into wood.',
        checklist: [
          'Identifies melting chocolate as a reversible physical change (no new substance)',
          'Identifies burning wood as an irreversible chemical change',
          'Mentions that burning created new substances (ash/smoke)'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_1);
})(window);
