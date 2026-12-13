/* ==========================================================================
   Chapter 4: Fire and Food — Evidence of Chemical Change, Graphing & CER
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CH4_CER = {
    id: 'ch4_egg_cer',
    title: 'Cooking vs Melting CER',
    obj: ['Cii', 'Aii'],
    fadeLevel: 1,
    markTitle: '1. Take apart a sample CER paragraph',
    markInstruction: 'Pick a label below, then tap each sentence to show whether it is Claim, Evidence, Reasoning, or does not belong.',
    sentences: [
      { text: 'Burning dry driftwood in our pit is an irreversible chemical change.', role: 'claim', why: 'It directly answers the question with a clear claim.' },
      { text: 'Before burning, the wood was hard and brown, whereas afterwards it formed grey ash and rising smoke.', role: 'evidence', why: 'It states specific observable evidence.' },
      { text: 'My friends liked sitting beside the warm fire.', role: 'none', why: 'A personal feeling is not scientific evidence.' },
      { text: 'Wood reacted with oxygen to form brand-new substances (ash and gases) that cannot turn back into wood when cooled.', role: 'reasoning', why: 'It explains why new substances prove a chemical change.' }
    ],
    critique: {
      prompt: 'Which paragraph gives stronger scientific evidence and reasoning?',
      paragraphs: [
        'Cooking fish is definitely a chemical change because it gets hot and tastes much nicer to eat on the island.',
        'Cooking raw fish is a chemical change. Clear raw flesh turns solid white permanently at 70 °C and releases a cooked aroma. Heat rearranges protein particles into a new solid structure that cannot turn raw when cooled.'
      ],
      strongIdx: 1,
      why: 'Paragraph B gives observable evidence with temperature (70 °C, colour/texture change) and explains the particle rearrangement.'
    },
    writePrompt: 'Question: Is frying a raw egg in a pan a physical change or a chemical change? Write a CER paragraph using the observations on the right.',
    evidenceHTML: `<table class="sh-data-table"><thead><tr><th>Stage</th><th>Temp (°C)</th><th>Observation</th></tr></thead><tbody><tr><td>Raw egg</td><td>22</td><td>Runny clear liquid + yellow yolk</td></tr><tr><td>Cooked egg</td><td>80</td><td>Firm white solid mesh</td></tr><tr><td>Cooled back</td><td>22</td><td>Stays firm white solid (cannot uncook)</td></tr></tbody></table>`,
    words: ['chemical change', 'new substance', 'irreversible', 'protein', '80 °C'],
    starters: ['Cooking a raw egg is a…', 'In the bench test, at 80 °C the egg changed from… and when cooled to 22 °C it…', 'This proves a chemical change happened because…'],
    reminder: 'Claim = physical or chemical? Evidence = temperature + permanent colour/texture observations. Reasoning = why new particle links make it irreversible.',
    model: 'Cooking a raw egg is an irreversible chemical change. At 22 °C the egg is a runny clear liquid, whereas at 80 °C it turns into a firm white solid that stays solid even after cooling back to 22 °C. Heat permanently uncoiled and locked the protein particles into a new solid mesh that cannot return to raw liquid.',
    checklist: [
      'States a clear Claim that cooking an egg is a chemical change',
      'Gives specific observations and temperatures (22 °C vs 80 °C)',
      'Explains why new particle bonding makes the change irreversible'
    ]
  };

  const CHAPTER_4 = {
    num: 4,
    id: 'ch4_fire_food',
    title: 'Fire and Food',
    sprite: 'fire_pit',
    minutes: 30,
    hook: 'Cook eggs and fish, burn dry fuel safely, and stop salty sea spray from rusting your only iron knife.',
    skillLabel: 'Graphing (Make) + CER (Scaffolded)',
    skillTab: 'Graph & CER',
    unlockName: 'Stone Fire Pit',
    goal: 'Identify observable signs of chemical change (colour/texture change, gas, heat/light, rusting), plot heating/cooling data, and write a scaffolded CER.',
    vocab: ['chemical change', 'chemical reaction', 'reactant', 'product', 'combustion', 'rust', 'irreversible', 'evidence', 'claim', 'reasoning'],
    misconceptions: ['m_all_heat_chem', 'm_rust_dirt'],
    cerItems: [CH4_CER],

    getExtraBlocks(store) {
      return [
        STR.widgets.getGraphBlock(store, 'ch4.graph', 'Campfire Heating & Cooling Graph', 'Scatter graph titled with Time (min) on x-axis and Temperature (°C) on y-axis; rises to 185 °C peak at 6 min then cools to 45 °C.')
      ];
    },

    renderLearn(host, api) {
      const { esc, clamp, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch4.learn', {
        predict: null,
        predictLocked: false,
        tested: { egg: false, wood: false, rust: false },
        logged: {},
        obs: { egg: '', wood: '', rust: '' },
        obsChecked: false,
        keyGap: '',
        keyLocked: false
      });
      if (!st.logged) st.logged = {};
      let sub = 'cooking_egg';
      let temp = 22;
      let dry = false;
      let obsErr = '';
      let engine = null;

      function save() { store.set('ch4.learn', st); }

      function autoRecord(info) {
        const lk = `${info.substance}_${info.description.phase}`;
        if (!st.logged[lk]) {
          st.logged[lk] = true;
          save();
          const spCur = WAB.particles.SUBSTANCES[info.substance];
          api.recordRun(`Ch 4 ${spCur.name}`, info.description.note, [`Temp: ${info.temp} °C`, info.description.phase]);
        }
      }

      function draw() {
        const done = st.predictLocked && st.tested.egg && st.tested.wood && st.tested.rust && st.obsChecked && st.keyLocked;
        if (done) store.set('progress.ch4.learnDone', true);
        api.refreshProgress();

        const sp = WAB.particles.SUBSTANCES[sub];
        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “Our class needs hot food and rust-free tools! First check <strong>Arthur's notebook</strong> on the clues that prove a chemical reaction happened, then test eggs, driftwood, and our iron knife.”
          </div>
          <div id="c4LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(4, ['chemical change', 'reactant', 'product', 'combustion', 'rust'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Predict, Test & Record</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Tested ${Object.values(st.tested).filter(Boolean).length} of 3</span>
          </div>

          <div class="sh-card ${st.predictLocked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Step 1 · Predict before testing</strong>
              <span class="sh-pill ${st.predictLocked ? 'done' : 'todo'}">${st.predictLocked ? '✓ Locked in' : 'To do'}</span>
            </div>
            <p>Tara heats a raw egg to 85 °C until it turns firm and white, then lets it cool back to 22 °C. What will happen?</p>
            <div class="q-opts">
              ${[
                'It will turn into salty ocean water and evaporate away at 22 °C.',
                'It will ignite into grey driftwood ash as soon as it cools back to 22 °C.',
                'It will stay a firm cooked solid because heat caused an irreversible chemical change.',
                'It will melt back into runny clear raw egg once it cools down, just like wax.'
              ].map((o, i) => `<button type="button" class="q-opt ${st.predict === i ? 'selected' : ''}" data-c4p="${i}" ${st.predictLocked ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
            </div>
            ${!st.predictLocked ? `<button type="button" class="btn primary mini" id="c4PredBtn">Lock in prediction</button>` : `<p style="font-size:.88rem;color:var(--good);margin:6px 0 0">Prediction saved! Test all three items on the bench below.</p>`}
          </div>

          <div class="wood-panel">
            <div class="wood-head">
              <span>Step 2 · Campfire & Rust Bench</span>
              <span>Egg ${st.tested.egg ? '✓' : '○'} · Wood ${st.tested.wood ? '✓' : '○'} · Knife ${st.tested.rust ? '✓' : '○'}</span>
            </div>
            <div class="wood-body">
              <div class="bench-grid">
                <div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini ${sub === 'cooking_egg' ? 'primary' : ''}" data-c4sub="cooking_egg">${STR.sprites.imgHTML('egg', '', 2)} Raw Egg ${st.tested.egg ? '✓' : ''}</button>
                    <button type="button" class="btn mini ${sub === 'wood_fire' ? 'primary' : ''}" data-c4sub="wood_fire">${STR.sprites.imgHTML('fire_pit', '', 2)} Driftwood ${st.tested.wood ? '✓' : ''}</button>
                    <button type="button" class="btn mini ${sub === 'iron_rust' ? 'primary' : ''}" data-c4sub="iron_rust">${STR.sprites.imgHTML('rusty_knife', '', 2)} Iron Knife ${st.tested.rust ? '✓' : ''}</button>
                  </div>
                  ${sub === 'iron_rust' ? `
                    <div class="sh-card" style="padding:10px;margin-bottom:10px">
                      <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                        <input type="checkbox" id="c4DryChk" ${dry ? 'checked' : ''}> Store iron knife in DRY shelter (keep salt spray off!)
                      </label>
                    </div>` : `
                    <label style="display:block;margin-bottom:10px"><strong>Temperature (°C):</strong>
                      <div style="display:flex;align-items:center;gap:8px;margin-top:5px">
                        <input type="range" id="c4TempRange" min="${sp.minTemp}" max="${sp.maxTemp}" value="${temp}" style="flex:1">
                        <input type="number" id="c4TempNum" min="${sp.minTemp}" max="${sp.maxTemp}" value="${temp}" style="width:76px;padding:5px 7px;border:1.5px solid var(--line);border-radius:7px">
                      </div>
                    </label>`}
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini" id="c4ResetBtn">↻ Reset</button>
                  </div>
                  <div class="q-fb info" id="c4Note">Test each item to spot chemical change clues!</div>
                  <div class="auto-log-note">✓ Tests auto-save to your Journal as you explore Egg, Wood, and Iron Knife.</div>
                </div>
                <div>
                  <canvas id="c4Canvas" class="bench-canvas" width="440" height="280"></canvas>
                </div>
              </div>
            </div>
          </div>

          <div class="sh-card ${st.obsChecked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong>Step 3 · Record signs of chemical change</strong>
              <span class="sh-pill ${st.obsChecked ? 'done' : 'todo'}">${st.obsChecked ? '✓ Checked' : 'Fill all 3'}</span>
            </div>
            <div style="display:grid;gap:8px">
              <label>1. Egg heated above 65 °C — what permanent change did you see?
                <input type="text" data-c4obs="egg" value="${esc(st.obs.egg)}" placeholder="Describe how the heated egg changed..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>2. Driftwood at 220 °C (burning / combustion with oxygen) — what clues show a chemical reaction happened?
                <input type="text" data-c4obs="wood" value="${esc(st.obs.wood)}" placeholder="List the clues of chemical change you observed..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>3. Wet iron knife in sea air — how do you stop orange rust forming?
                <input type="text" data-c4obs="rust" value="${esc(st.obs.rust)}" placeholder="Explain how to protect the iron blade..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
            </div>
            <button type="button" class="btn primary mini" id="c4ObsBtn" style="margin-top:10px" ${st.obsChecked ? 'disabled' : ''}>${st.obsChecked ? '✓ Observations Checked & Saved' : 'Check observations'}</button>
            ${obsErr ? `<div class="q-fb bad" style="margin-top:8px">${esc(obsErr)}</div>` : ''}
            ${st.obsChecked ? `<div class="q-fb good" style="margin-top:8px">✓ Great observations! Cooked egg, burnt wood ash/smoke, and rust prevention all show how chemical changes create or prevent new substances.</div>` : ''}
          </div>

          <div class="sh-key-idea">
            <div><strong>Key Idea:</strong> Signs like a permanent colour change, smoke or gas bubbles, heat/light during burning (combustion), and flaky rust show a <input type="text" id="c4KeyInp" value="${esc(st.keyGap)}" placeholder="type key words..." style="width:160px;padding:3px 7px;border:1.5px solid var(--accent);border-radius:6px" ${st.keyLocked ? 'disabled' : ''}> because reactants rearrange into brand-new products.</div>
            <div style="font-size:.84rem;color:var(--muted);margin-top:6px">Look back at <strong>🔑 Key Words to Know</strong> above if you need the exact words or spelling.</div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c4KeyBtn" style="margin-top:8px">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Correct! Those clues signal a <strong>chemical change</strong>.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ Chapter 4 Learn complete! Next: plot the campfire temperature graph and build a CER paragraph.</span>
              <button type="button" class="btn primary mini" id="c4ToAct">Next: Graph & CER →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch4Clues(host.querySelector('#c4LeoLesson'), store);

        if (engine) engine.destroy();
        engine = WAB.particles.create(host.querySelector('#c4Canvas'), {
          substance: sub, temp, dry, theme: 'bench',
          onChange: info => {
            const n = host.querySelector('#c4Note');
            if (n && info.description) n.textContent = `${info.description.phase} — ${info.description.note}`;
            autoRecord(info);
          }
        });
        api.onCleanup && api.onCleanup(() => engine && engine.destroy());
        const initInfo = engine.getState();
        host.querySelector('#c4Note').textContent = `${initInfo.description.phase} — ${initInfo.description.note}`;
        if (sub === 'cooking_egg') st.tested.egg = true;
        else if (sub === 'wood_fire') st.tested.wood = true;
        else st.tested.rust = true;
        autoRecord(initInfo);
        save();

        host.querySelectorAll('[data-c4p]').forEach(b => b.addEventListener('click', () => { st.predict = Number(b.dataset.c4p); save(); draw(); }));
        host.querySelector('#c4PredBtn')?.addEventListener('click', () => {
          if (st.predict == null) { toast('Pick a prediction first.'); return; }
          st.predictLocked = true; save(); draw();
        });
        host.querySelectorAll('[data-c4sub]').forEach(b => b.addEventListener('click', () => {
          sub = b.dataset.c4sub;
          temp = sub === 'cooking_egg' ? 85 : sub === 'wood_fire' ? 210 : 25;
          draw();
        }));
        host.querySelector('#c4DryChk')?.addEventListener('change', e => { dry = e.target.checked; engine.setDry(dry); });
        const rEl = host.querySelector('#c4TempRange');
        const nEl = host.querySelector('#c4TempNum');
        rEl?.addEventListener('input', () => { temp = Number(rEl.value); nEl.value = temp; engine.setTemp(temp); });
        nEl?.addEventListener('change', () => {
          temp = clamp(Number(nEl.value) || 0, sp.minTemp, sp.maxTemp);
          nEl.value = temp; rEl.value = temp; engine.setTemp(temp);
        });
        host.querySelector('#c4ResetBtn')?.addEventListener('click', () => { engine.reset(); });
        host.querySelectorAll('[data-c4obs]').forEach(inp => inp.addEventListener('input', () => {
          obsErr = '';
          st.obsChecked = false;
          st.obs[inp.dataset.c4obs] = inp.value; save();
        }));
        host.querySelector('#c4ObsBtn')?.addEventListener('click', () => {
          const e = st.obs.egg.toLowerCase(), w = st.obs.wood.toLowerCase(), r = st.obs.rust.toLowerCase();
          if (!e.trim() || !w.trim() || !r.trim()) {
            obsErr = 'Type all three observations first.';
            toast(obsErr, 'bad'); draw(); return;
          }
          const eOk = e.includes('solid') || e.includes('white') || e.includes('cook') || e.includes('firm') || e.includes('hard') || e.includes('mesh') || e.includes('protein') || e.includes('irrevers');
          const wOk = w.includes('ash') || w.includes('smoke') || w.includes('gas') || w.includes('heat') || w.includes('flame') || w.includes('light') || w.includes('burn') || w.includes('char') || w.includes('fire') || w.includes('black');
          const rOk = r.includes('dry') || r.includes('salt') || r.includes('water') || r.includes('shelter') || r.includes('wipe') || r.includes('shield') || r.includes('inside') || r.includes('moisture');
          const missed = [];
          if (!eOk) missed.push('Egg');
          if (!wOk) missed.push('Driftwood');
          if (!rOk) missed.push('Iron knife');
          if (missed.length) {
            obsErr = `Re-check your observation for: ${missed.join(', ')}. Test it on the Campfire & Rust Bench above!`;
            toast(obsErr, 'bad'); draw(); return;
          }
          obsErr = '';
          st.obsChecked = true; save();
          toast('Observations checked and saved!', 'good');
          draw();
        });
        host.querySelector('#c4KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
        host.querySelector('#c4KeyBtn')?.addEventListener('click', () => {
          if (!WAB.questions.matchSynonym(st.keyGap, ['chemical change', 'chemical reaction', 'irreversible'])) {
            toast('Not quite — what kind of change creates brand-new substances? Check Key Words or Glossary!', 'bad'); return;
          }
          st.keyLocked = true; save(); draw();
        });
        host.querySelector('#c4ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }
      draw();
    },

    renderActivity(host, api) {
      const store = api.store;
      const fireTable = {
        cols: ['Time (min)', 'Temperature (°C)'],
        rows: [['0', '22'], ['2', '74'], ['4', '145'], ['6', '185'], ['8', '120'], ['10', '45']],
        defaultType: 'scatter'
      };

      host.innerHTML = `
        <div class="wood-panel">
          <div class="wood-head"><span>📊 Part 1 · Make a Campfire Heating & Cooling Graph</span><span id="c4GrPill" class="sh-pill todo">To do</span></div>
          <div class="wood-body">
            <p>Tara timed a driftwood campfire as it burned hotter up to 6 minutes, then cooled down as the embers turned to ash. Plot all 6 points from the table below!</p>
            <div class="sh-data-table-wrap">
              <table class="sh-data-table">
                <caption>Campfire Rock Temperature Over Time</caption>
                <thead><tr><th>Time (min)</th><th>Temperature (°C)</th></tr></thead>
                <tbody>${fireTable.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody>
              </table>
            </div>
            <div id="c4GraphHost"></div>
          </div>
        </div>
        <div id="c4CerHost"></div>
        <div id="c4ActNext"></div>`;

      let graphCtrl = null;
      const checkActDone = () => {
        const gOk = graphCtrl ? graphCtrl.isDone() : false;
        const gPill = host.querySelector('#c4GrPill');
        if (gPill) {
          gPill.className = 'sh-pill ' + (gOk ? 'done' : 'todo');
          gPill.textContent = gOk ? '✓ Graph complete' : 'To do';
        }
        const cerSt = store.get(`literacy.cer.${CH4_CER.id}`, {});
        const cerOk = !!(cerSt.markLocked && cerSt.critLocked && cerSt.writeLocked);
        if (gOk && cerOk) {
          store.set('progress.ch4.activityDone', true);
          api.refreshProgress();
          host.querySelector('#c4ActNext').innerHTML = `
            <div class="sh-banner good">
              <span>✓ Graph and CER complete! Now build your Stone Fire Pit.</span>
              <button type="button" class="btn primary mini" id="c4ToBuild">Next: Build Fire Pit →</button>
            </div>`;
          host.querySelector('#c4ToBuild').addEventListener('click', () => api.setStage('build'));
        }
      };

      graphCtrl = WAB.graphMaker.create(host.querySelector('#c4GraphHost'), {
        store,
        storeKey: 'ch4.graph',
        initialTable: fireTable,
        onUpdate: checkActDone
      });
      api.onCleanup && api.onCleanup(() => graphCtrl && graphCtrl.destroy());

      WAB.literacy.renderCERBuilder(host.querySelector('#c4CerHost'), CH4_CER, {
        store,
        onUpdate: checkActDone
      });
      checkActDone();
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch4.build', { ring: '', fuel: '', rack: '', built: false });

      function draw() {
        const rOk = st.ring === 'stone';
        const fOk = st.fuel === 'dry_airflow';
        const kOk = st.rack === 'dry_shelter';
        const allOk = st.built && rOk && fOk && kOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Stone Fire Pit & Dry Tool Rack</span>
              <span>${STR.sprites.imgHTML('fire_pit', 'Fire Pit', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c4BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch4_fire', st) : ''}</div>
              <div style="display:grid;gap:10px;margin:10px 0">
                <label class="sh-card" style="margin:0"><strong>1. Fire Pit Ring Material:</strong>
                  <select id="c4bRing" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose ring --</option>
                    <option value="stone" ${st.ring === 'stone' ? 'selected' : ''}>Heavy river stones</option>
                    <option value="plastic" ${st.ring === 'plastic' ? 'selected' : ''}>Stacked plastic ferry crates</option>
                    <option value="dry_bark" ${st.ring === 'dry_bark' ? 'selected' : ''}>Circles of dried palm bark</option>
                    <option value="wet_sand" ${st.ring === 'wet_sand' ? 'selected' : ''}>Thin ridge of loose wet mud</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Fuel & Oxygen Setup:</strong>
                  <select id="c4bFuel" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose fuel setup --</option>
                    <option value="dry_airflow" ${st.fuel === 'dry_airflow' ? 'selected' : ''}>Tent-shaped stack of dry driftwood with open air gaps</option>
                    <option value="wet_smother" ${st.fuel === 'wet_smother' ? 'selected' : ''}>Damp green logs packed tightly together</option>
                    <option value="sand_buried" ${st.fuel === 'sand_buried' ? 'selected' : ''}>Dry sticks buried completely under deep sand</option>
                    <option value="seashells" ${st.fuel === 'seashells' ? 'selected' : ''}>Piled cracked oyster and clam shells</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. Iron Knife Storage:</strong>
                  <select id="c4bRack" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose storage --</option>
                    <option value="dry_shelter" ${st.rack === 'dry_shelter' ? 'selected' : ''}>Wiped clean and hung under a dry covered shelf</option>
                    <option value="wet_beach" ${st.rack === 'wet_beach' ? 'selected' : ''}>Left damp on rocks beside breaking ocean waves</option>
                    <option value="tide_pool" ${st.rack === 'tide_pool' ? 'selected' : ''}>Submerged inside a shallow saltwater tidal pool</option>
                    <option value="damp_ground" ${st.rack === 'damp_ground' ? 'selected' : ''}>Laid directly on damp mossy forest soil</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c4BuildBtn">🔥 Light Stone Fire Pit</button>
              ${st.built ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${rOk ? 'done' : 'bad'}">${rOk ? '✓' : '✗'} Fireproof stone ring</span>
                  <span class="sh-pill ${fOk ? 'done' : 'bad'}">${fOk ? '✓' : '✗'} Dry fuel + oxygen</span>
                  <span class="sh-pill ${kOk ? 'done' : 'bad'}">${kOk ? '✓' : '✗'} Rust-free knife storage</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Stone Fire Pit built! It even glows warmly at Dusk and Night on your Island Map!</span>
                  <button type="button" class="btn primary mini" id="c4ToCheck">Start the Check →</button>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelector('#c4bRing').addEventListener('change', e => { st.ring = e.target.value; store.set('ch4.build', st); });
        host.querySelector('#c4bFuel').addEventListener('change', e => { st.fuel = e.target.value; store.set('ch4.build', st); });
        host.querySelector('#c4bRack').addEventListener('change', e => { st.rack = e.target.value; store.set('ch4.build', st); });
        host.querySelector('#c4BuildBtn').addEventListener('click', () => {
          if (!st.ring || !st.fuel || !st.rack) { toast('Choose all three parts first.'); return; }
          st.built = true; store.set('ch4.build', st);
          if (st.ring === 'stone' && st.fuel === 'dry_airflow' && st.rack === 'dry_shelter') {
            api.markDone('build');
            api.recordRun('Ch 4 Fire Pit Built', 'Built stone ring fire pit with dry airflow and rust-free knife rack.', ['Fire Pit lit']);
            toast('Stone Fire Pit built!', 'good');
          } else {
            toast('One part failed — check the badges and adjust!', 'bad');
          }
          draw();
        });
        host.querySelector('#c4ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c4_q1',
        type: 'graph-pick',
        dir: 'text-to-data',
        obj: ['Ci', 'Aiii'],
        prompt: '<strong>Words → Graph:</strong> Tara burns dry driftwood for 6 minutes until the temperature peaks at 185 °C, then lets the embers cool steadily to 45 °C. Which graph matches?',
        axes: { xLabel: 'Time (min)', yLabel: 'Temp (°C)', xTicks: ['0', '6', '10'], yTicks: ['20', '100', '185'] },
        graphs: [
          { kind: 'line', points: [[0, 0.08], [0.25, 0.42], [0.6, 0.96], [0.8, 0.58], [1.0, 0.22]], alt: 'Rises to 185 °C peak at 6 min then cools down' },
          { kind: 'line', points: [[0, 0.94], [0.3, 0.68], [0.6, 0.42], [1.0, 0.12]], alt: 'Cools continuously from the start' },
          { kind: 'line', points: [[0, 0.1], [0.3, 0.38], [0.6, 0.68], [1.0, 0.95]], alt: 'Rises continuously without ever cooling' },
          { kind: 'line', points: [[0, 0.45], [0.3, 0.45], [0.6, 0.45], [1.0, 0.45]], alt: 'Flat constant temperature line' }
        ],
        answer: 0,
        model: 'The graph rising steadily to a peak around 6 minutes (185 °C) and then falling as the embers cool.',
        feedback: 'Heating raises temperature up to the 6-minute peak; letting embers die down makes the temperature drop.'
      },
      {
        id: 'c4_q2',
        type: 'sort',
        dir: 'evidence-to-claim',
        obj: ['Ai'],
        prompt: 'Classify each island event as a physical change or a chemical change:',
        groups: ['Physical change', 'Chemical change'],
        items: [
          { text: 'Frying a runny egg into a firm white solid', group: 1 },
          { text: 'Melting coconut oil into liquid in a warm spoon', group: 0 },
          { text: 'Wet iron knife developing flaky orange rust', group: 1 },
          { text: 'Fresh water boiling into steam over the fire', group: 0 }
        ],
        model: 'Physical: melting coconut oil, boiling water. Chemical: frying egg, rusting iron.',
        feedback: 'Frying eggs and rusting iron rearrange particles into new substances; melting and boiling only change state.'
      },
      {
        id: 'c4_q3',
        type: 'reason',
        sure: true,
        dir: 'claim-to-evidence',
        obj: ['Aii', 'Aiii'],
        prompt: '<strong>Who is right?</strong> Tara notices flaky orange crust covering an iron knife left near salty waves.',
        voices: [
          { name: 'Tara', say: 'That orange crust is just ocean mud sitting on the metal.' },
          { name: 'Paola', say: 'The iron reacted with oxygen and saltwater to form a brand-new substance called rust.' },
          { name: 'Arthur', say: 'Hot sunshine melted the silver iron into orange liquid.' }
        ],
        answers: ['Tara is right', 'Paola is right', 'Arthur is right'],
        answerIdx: 1,
        reasons: [
          'Sunshine on a beach is hot enough to melt solid iron tools',
          'Rust has different properties from iron and cannot wipe back into shiny metal',
          'Rust flakes off easily because it is ordinary dried sand washed onto the blade',
          'Salty sea air simply stains the outer layer of the silver iron darker without forming a new substance'
        ],
        reasonIdx: 1,
        model: 'Paola is right because iron reacted chemically with oxygen and water to form rust, a new substance with different properties.',
        feedback: 'Rust is iron oxide — a permanent new substance formed by a slow chemical reaction between iron, oxygen, and water.'
      },
      {
        id: 'c4_q4',
        type: 'fix',
        dir: 'evidence-to-claim',
        obj: ['Cii'],
        prompt: '<strong>Spot the mistake:</strong> Paola wrote this conclusion about burning driftwood. Tap the wrong line and fix it.',
        lines: [
          'Wood reacts with oxygen when heated to 200 °C and releases heat and light.',
          'The grey ash left in the fire pit is a reversible change that turns back to wood when cooled.',
          'Ash and smoke are new products formed during combustion.'
        ],
        wrongLine: 1,
        acceptFix: ['irreversible', 'cannot', 'chemical', 'not reversible'],
        model: 'Line 2 should say: The grey ash is an irreversible chemical change and cannot turn back into wood when cooled.',
        feedback: 'Combustion produces brand-new substances (ash and smoke), so cooling cannot turn ash back into wood.'
      },
      {
        id: 'c4_q5',
        type: 'gap',
        dir: 'data-to-text',
        obj: ['Ai'],
        prompt: 'Use Tara\'s knife storage table below to complete the summary sentence:',
        dataTable: {
          title: 'Iron Knife Test After 5 Days',
          cols: ['Knife Spot', 'Saltwater Spray', 'Knife Surface'],
          rows: [['Beach Rock', 'Yes', 'Flaky orange rust'], ['Inside Shelter', 'No', 'Clean shiny grey iron']]
        },
        text: 'The beach knife formed flaky orange {0}, which is a {1} substance made when iron reacts with water and oxygen.',
        gaps: [
          { accept: ['rust', 'iron oxide'] },
          { accept: ['new', 'chemical'] }
        ],
        model: 'rust (or iron oxide); new (or chemical).',
        feedback: 'Keeping the knife dry stopped rusting because water and oxygen are needed to make the new substance rust.'
      },
      {
        id: 'c4_q6',
        type: 'explain',
        dir: 'claim-to-evidence',
        obj: ['Ai', 'Aiii'],
        prompt: 'What evidence from your campfire and knife tests proves that cooking an egg and rusting a knife are chemical changes, and how can Tara keep her tools rust-free?',
        words: ['chemical change', 'new substance', 'irreversible', 'evidence', 'rust'],
        starters: ['The evidence showing these are chemical changes is…', 'Tara can prevent rust by…'],
        minWords: 14,
        model: 'Cooking an egg permanently changes clear runny liquid into a firm white solid, and rusting turns shiny grey iron into flaky orange rust. Neither can be reversed back to the original material because new substances formed. Tara can keep her tools rust-free by wiping them dry and storing them inside the shelter away from saltwater.',
        checklist: [
          'Gives observable evidence (permanent white solid egg, flaky orange rust)',
          'States new substances formed and changes are irreversible',
          'Explains keeping tools dry/away from saltwater prevents rusting'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_4);
})(window);
