/* ==========================================================================
   Chapter 3: Fresh Water — Dissolving, Evaporation, Condensation & Recycling
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CHAPTER_3 = {
    num: 3,
    id: 'ch3_fresh_water',
    title: 'Fresh Water',
    sprite: 'solar_still',
    minutes: 28,
    hook: 'Turn salty ocean water into safe drinking drops using a solar still, recover salt crystals, and melt wax into a new candle.',
    skillLabel: 'Reading + Method Order',
    skillTab: 'Survival Manual',
    unlockName: 'Solar Still, Salt Pans & Candle Mould',
    goal: 'Explain dissolving as spreading particles with conserved mass, and use evaporation, condensation, and melting to purify water and recycle materials.',
    vocab: ['dissolve', 'solute', 'solvent', 'solution', 'evaporate', 'condense', 'solar still', 'salt pan', 'mould', 'recycling'],
    misconceptions: ['m_salt_vanish', 'm_evap_gone'],

    renderLearn(host, api) {
      const { esc, clamp, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch3.learn', {
        predict: null,
        predictLocked: false,
        testedSea: false,
        testedWax: false,
        logged: {},
        obs: { mass: '', pure: '', wax: '' },
        obsChecked: false,
        keyGap: '',
        keyLocked: false
      });
      if (!st.logged) st.logged = {};
      let sub = 'seawater';
      let temp = 24;
      let condenser = true;
      let obsErr = '';
      let engine = null;

      function save() { store.set('ch3.learn', st); }

      function autoRecord(info) {
        const lk = `${info.substance}_${info.description.phase}`;
        if (!st.logged[lk]) {
          st.logged[lk] = true;
          save();
          const spCur = WAB.particles.SUBSTANCES[info.substance];
          api.recordRun(`Ch 3 ${spCur.name} (${info.temp} °C)`, info.description.note, [`Temp: ${info.temp} °C`, info.substance === 'seawater' ? `Fresh drops: ${info.freshDrops}` : info.description.phase]);
        }
      }

      function draw() {
        const done = st.predictLocked && st.testedSea && st.testedWax && st.obsChecked && st.keyLocked;
        if (done) store.set('progress.ch3.learnDone', true);
        api.refreshProgress();

        const sp = WAB.particles.SUBSTANCES[sub];
        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “We cannot drink salty seawater! First let's check <strong>Arthur's notebook</strong> on where dissolved salt goes and how a solar still works—then test seawater and wax on the camp bench.”
          </div>
          <div id="c3LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(3, ['dissolve', 'solute', 'solvent', 'evaporate', 'condense'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Predict, Test & Record</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Seawater ${st.testedSea ? '✓' : '○'} · Wax ${st.testedWax ? '✓' : '○'}</span>
          </div>

          <div class="sh-card ${st.predictLocked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Step 1 · Predict before stirring</strong>
              <span class="sh-pill ${st.predictLocked ? 'done' : 'todo'}">${st.predictLocked ? '✓ Locked in' : 'To do'}</span>
            </div>
            <p>Tara places 100 g of fresh water and 12 g of solid salt on a digital scale, then stirs until the salt dissolves completely. What will the scale read?</p>
            <div class="q-opts">
              ${[
                '200 g — stirring doubles the liquid mass inside the beaker.',
                '88 g — dissolving lets the salt eat away 12 g of the liquid water.',
                '100 g — dissolved salt crystals become invisible and lose all their mass.',
                '112 g — all the salt particles are still present, spread invisibly among the water particles.'
              ].map((o, i) => `<button type="button" class="q-opt ${st.predict === i ? 'selected' : ''}" data-c3p="${i}" ${st.predictLocked ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
            </div>
            ${!st.predictLocked ? `<button type="button" class="btn primary mini" id="c3PredBtn">Lock in prediction</button>` : `<p style="font-size:.88rem;color:var(--good);margin:6px 0 0">Prediction saved! Check the live scale readout inside the lab bench below.</p>`}
          </div>

          <div class="wood-panel">
            <div class="wood-head">
              <span>Step 2 · Solar Still & Wax Recycling Bench</span>
              <span>Seawater ${st.testedSea ? '✓' : '○'} · Wax ${st.testedWax ? '✓' : '○'}</span>
            </div>
            <div class="wood-body">
              <div class="bench-grid">
                <div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini ${sub === 'seawater' ? 'primary' : ''}" data-c3sub="seawater">${STR.sprites.imgHTML('seawater_jug', '', 2)} Seawater Still ${st.testedSea ? '✓' : ''}</button>
                    <button type="button" class="btn mini ${sub === 'wax' ? 'primary' : ''}" data-c3sub="wax">${STR.sprites.imgHTML('candle_mould', '', 2)} Wax Recycler ${st.testedWax ? '✓' : ''}</button>
                  </div>
                  ${sub === 'seawater' ? `
                    <div class="sh-card" style="padding:10px 12px;margin-bottom:10px">
                      <strong>⚖️ Balance Readout:</strong> <span style="font-family:var(--f-num);font-weight:700">100 g water + 12 g dissolved salt = 112 g solution</span><br>
                      <label style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;cursor:pointer">
                        <input type="checkbox" id="c3CondChk" ${condenser ? 'checked' : ''}> Keep cool angled cover lid on (condenser)
                      </label>
                    </div>` : `<div class="sh-card" style="padding:10px 12px;margin-bottom:10px"><strong>🕯️ Wax Mould:</strong> Heat solid scraps above 55 °C to melt and pour, then cool below 55 °C to harden into a fresh candle.</div>`}
                  <label style="display:block;margin-bottom:10px"><strong>Heat Temperature (°C):</strong>
                    <div style="display:flex;align-items:center;gap:8px;margin-top:5px">
                      <input type="range" id="c3TempRange" min="${sp.minTemp}" max="${sp.maxTemp}" value="${temp}" style="flex:1">
                      <input type="number" id="c3TempNum" min="${sp.minTemp}" max="${sp.maxTemp}" value="${temp}" style="width:76px;padding:5px 7px;border:1.5px solid var(--line);border-radius:7px">
                    </div>
                  </label>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini" id="c3ResetBtn">↻ Reset</button>
                  </div>
                  <div class="q-fb info" id="c3Note">Adjust temperature and watch particles!</div>
                  <div class="auto-log-note">✓ Tests auto-save to your Journal as you explore Seawater & Wax.</div>
                </div>
                <div>
                  <canvas id="c3Canvas" class="bench-canvas" width="440" height="280"></canvas>
                </div>
              </div>
            </div>
          </div>

          <div class="sh-card ${st.obsChecked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong>Step 3 · Record your observations</strong>
              <span class="sh-pill ${st.obsChecked ? 'done' : 'todo'}">${st.obsChecked ? '✓ Checked' : 'Fill all 3'}</span>
            </div>
            <div style="display:grid;gap:8px">
              <label>1. What did the balance show for 100 g water + 12 g dissolved salt (in g)?
                <input type="text" data-c3obs="mass" value="${esc(st.obs.mass)}" placeholder="Type the total mass in grams (g)..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>2. When heated seawater hits 90–100 °C under the cool lid, which particles evaporate and condense as fresh water?
                <input type="text" data-c3obs="pure" value="${esc(st.obs.pure)}" placeholder="Explain which particles evaporate and which stay behind..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>3. How can you recycle messy wax scraps into a straight new candle without making a new substance?
                <input type="text" data-c3obs="wax" value="${esc(st.obs.wax)}" placeholder="Describe how to reshape the wax using a physical change..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
            </div>
            <button type="button" class="btn primary mini" id="c3ObsBtn" style="margin-top:10px" ${st.obsChecked ? 'disabled' : ''}>${st.obsChecked ? '✓ Observations Checked & Saved' : 'Check observations'}</button>
            ${obsErr ? `<div class="q-fb bad" style="margin-top:8px">${esc(obsErr)}</div>` : ''}
            ${st.obsChecked ? `<div class="q-fb good" style="margin-top:8px">✓ Great notes! Dissolved salt keeps its mass (112 g), pure water evaporates and condenses cleanly, and wax melts and refreezes reversibly.</div>` : ''}
          </div>

          <div class="sh-key-idea">
            <div><strong>Key Idea:</strong> Dissolving spreads solute particles evenly through a solvent without losing mass. Heating makes water <input type="text" id="c3KeyInp" value="${esc(st.keyGap)}" placeholder="type key word..." style="width:140px;padding:3px 7px;border:1.5px solid var(--accent);border-radius:6px" ${st.keyLocked ? 'disabled' : ''}> into gas, leaving salt behind, before cooling condenses pure fresh water droplets.</div>
            <div style="margin-top:4px;font-size:.86rem;color:var(--muted)">Need a hint? Check the word bank inside <strong>🔑 Key Words to Know</strong> above.</div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c3KeyBtn" style="margin-top:8px">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Correct! Water evaporates as gas and condenses back to pure liquid.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ Chapter 3 Learn complete! Next: read the Survival Manual & order the still steps.</span>
              <button type="button" class="btn primary mini" id="c3ToAct">Next: Survival Manual →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch3Dissolving(host.querySelector('#c3LeoLesson'), store);

        if (engine) engine.destroy();
        engine = WAB.particles.create(host.querySelector('#c3Canvas'), {
          substance: sub, temp, condenser, theme: 'bench',
          onChange: info => {
            const n = host.querySelector('#c3Note');
            if (n && info.description) n.textContent = `${info.description.phase} — ${info.description.note}`;
            autoRecord(info);
          }
        });
        api.onCleanup && api.onCleanup(() => engine && engine.destroy());
        const initInfo = engine.getState();
        host.querySelector('#c3Note').textContent = `${initInfo.description.phase} — ${initInfo.description.note}`;
        if (sub === 'seawater') st.testedSea = true; else st.testedWax = true;
        autoRecord(initInfo);
        save();

        host.querySelectorAll('[data-c3p]').forEach(b => b.addEventListener('click', () => { st.predict = Number(b.dataset.c3p); save(); draw(); }));
        host.querySelector('#c3PredBtn')?.addEventListener('click', () => {
          if (st.predict == null) { toast('Pick a prediction first.'); return; }
          st.predictLocked = true; save(); draw();
        });
        host.querySelectorAll('[data-c3sub]').forEach(b => b.addEventListener('click', () => {
          sub = b.dataset.c3sub;
          temp = sub === 'seawater' ? 95 : 65;
          if (sub === 'seawater') st.testedSea = true; else st.testedWax = true;
          save(); draw();
        }));
        host.querySelector('#c3CondChk')?.addEventListener('change', e => {
          condenser = e.target.checked;
          engine.setCondenser(condenser);
        });
        const rEl = host.querySelector('#c3TempRange');
        const nEl = host.querySelector('#c3TempNum');
        rEl?.addEventListener('input', () => { temp = Number(rEl.value); nEl.value = temp; engine.setTemp(temp); });
        nEl?.addEventListener('change', () => {
          temp = clamp(Number(nEl.value) || 0, sp.minTemp, sp.maxTemp);
          nEl.value = temp; rEl.value = temp; engine.setTemp(temp);
        });
        host.querySelector('#c3ResetBtn')?.addEventListener('click', () => { engine.reset(); });
        host.querySelectorAll('[data-c3obs]').forEach(inp => inp.addEventListener('input', () => {
          obsErr = '';
          st.obsChecked = false;
          st.obs[inp.dataset.c3obs] = inp.value; save();
        }));
        host.querySelector('#c3ObsBtn')?.addEventListener('click', () => {
          const m = st.obs.mass.toLowerCase(), p = st.obs.pure.toLowerCase(), w = st.obs.wax.toLowerCase();
          if (!m.trim() || !p.trim() || !w.trim()) {
            obsErr = 'Type all three observations first.';
            toast(obsErr, 'bad'); draw(); return;
          }
          const mOk = m.includes('112');
          const pOk = p.includes('water') || p.includes('vapour') || p.includes('vapor') || p.includes('steam') || p.includes('h2o');
          const wOk = w.includes('melt') || w.includes('cool') || w.includes('mould') || w.includes('mold') || w.includes('heat') || w.includes('warm') || w.includes('pour') || w.includes('liquid') || w.includes('solid');
          const missed = [];
          if (!mOk) missed.push('Mass');
          if (!pOk) missed.push('Fresh drops');
          if (!wOk) missed.push('Wax');
          if (missed.length) {
            obsErr = `Re-check your observation for: ${missed.join(', ')}. Test it on the Still Bench above!`;
            toast(obsErr, 'bad'); draw(); return;
          }
          obsErr = '';
          st.obsChecked = true; save();
          toast('Observations checked and saved!', 'good');
          draw();
        });
        host.querySelector('#c3KeyInp')?.addEventListener('input', e => { st.keyGap = e.target.value; save(); });
        host.querySelector('#c3KeyBtn')?.addEventListener('click', () => {
          if (!WAB.questions.matchSynonym(st.keyGap, ['evaporate', 'evaporates', 'turn into gas', 'boil'])) {
            toast('Not quite — what is the name for liquid turning into gas at the surface? Check Key Words or Glossary!', 'bad'); return;
          }
          st.keyLocked = true; save(); draw();
        });
        host.querySelector('#c3ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }
      draw();
    },

    renderActivity(host, api) {
      const store = api.store;

      function drawActivity() {
        if (!store.get('disc.ch3_manual', false) && STR.scenes) {
          host.innerHTML = `<div id="c3DiscHost"></div>`;
          STR.scenes.renderDiscoveryBeat(host.querySelector('#c3DiscHost'), {
            id: 'ch3_manual',
            store,
            speaker: 'Classmate Tara',
            sprite: 'solar_still',
            title: '📦 Waterproof Ferry Supply Case · Washed Ashore',
            message: '“Look what Arthur found wedged between the rocks from our SS Science Explorer supply locker! Pop open this waterproof survival crate before we run out of drinking water.”',
            detail: 'Click below to unlatch the waterproof ferry crate and pull out Page 14 of the Survival Manual on desalination and solar stills.',
            btnId: 'c3OpenCrateBtn',
            buttonLabel: '📦 Unlatch waterproof crate & read manual',
            toastMsg: '📦 Found Page 14 of the Survival Manual!',
            onOpened: drawActivity
          });
          return;
        }

        host.innerHTML = `<div id="c3ScrollHost"></div><div id="c3OrderHost"></div><div id="c3ActNext"></div>`;

        const updateDone = () => {
          const s = store.get('scroll.c3_manual', {});
          const q1 = store.get('q.c3_act_q', {});
          const q2 = store.get('q.c3_method_ord', {});
          if (s.keyLocked && q1.locked && q2.locked) {
            store.set('progress.ch3.activityDone', true);
            api.refreshProgress();
            host.querySelector('#c3ActNext').innerHTML = `
              <div class="sh-banner good">
                <span>✓ Survival Manual and Method Order complete! Now build the real Solar Still.</span>
                <button type="button" class="btn primary mini" id="c3ToBuild">Next: Build Solar Still →</button>
              </div>`;
            host.querySelector('#c3ToBuild').addEventListener('click', () => api.setStage('build'));
          }
        };

        STR.widgets.renderScrollReader('#c3ScrollHost', {
          id: 'c3_manual',
          title: 'Washed-Up Survival Manual — Page 14: Desalination & Recycling',
          intro: 'Read how a solar still separates fresh water from dissolved salt, and how melting lets castaways recycle wax and plastics.',
          paragraphs: [
            'A solar still cleans seawater using two reversible physical changes: evaporation and condensation. Sunlight warms salty water in a lined dark pit so water particles escape into the air as pure water vapour, leaving heavier salt particles behind in salt pans.',
            'Build it in order: set a clean catch cup in the centre of the lined pit first, pour seawater carefully around the outside of the cup, and seal a clear plastic cover with a small pebble above the cup. When warm water vapour touches the cool plastic cover, it condenses into fresh drops and drips down the pebble slope into the catch cup.',
            'Solid scraps of wax or clean plastic can also be recycled without burning them: gently warm them until they melt, pour into a hollow mould, and wait for cooling to solidify them into useful candles or plugs.'
          ],
          keyPrompt: 'explains how the pure water vapour turns back into drinking droplets.',
          sentences: [
            'Gently warm wax scraps until they melt and wait for cooling to solidify them into useful candles or plugs.',
            'Sunlight warms salty water in a lined dark pit so water particles escape into the air as pure water vapour, leaving heavier salt particles behind in salt pans.',
            'Build it in order: set a clean catch cup in the centre of the lined pit first, pour seawater carefully around the outside of the cup, and seal a clear plastic cover with a small pebble above the cup.',
            'When warm water vapour touches the cool plastic cover, it condenses into fresh drops and drips down the pebble slope into the catch cup.'
          ],
          keyAnswer: 3,
          keyWhy: 'Condensation happens when gas vapour cools on a surface and turns back into pure liquid droplets.',
          question: {
            id: 'c3_act_q',
            type: 'mcq',
            prompt: 'Why is the water collected inside the catch cup fresh instead of salty?',
            options: [
              'The clear plastic sheet turns ocean salt into floating wood ash.',
              'Sunlight turns salt particles into sweet sugar crystals inside the still.',
              'Heavy salt particles sink straight into the bottom sand before water can move.',
              'Water particles evaporate as vapour while salt particles stay behind in the pit.'
            ],
            answer: 3,
            model: 'Water evaporates as vapour while dissolved salt particles stay behind in the pit.',
            feedback: 'Salt has a much higher boiling point than water, so only water evaporates at solar still temperatures.'
          }
        }, { store, onUpdate: updateDone });

        STR.widgets.renderMethodOrderer('#c3OrderHost', {
          id: 'c3_method_ord',
          prompt: 'Put these 6 hands-on steps for building and running a solar still into the right order:',
          first: 'Prepare the pit',
          last: 'Collect fresh water',
          steps: [
            'Dig a shallow pit in sunny sand and line it with a waterproof dark sheet.',
            'Set an empty clean catch cup in the middle of the lined pit.',
            'Pour seawater carefully around the outside of the cup (keeping water out of the cup).',
            'Stretch a clear plastic cover tightly over the pit and seal the edges with rocks.',
            'Place one small pebble in the centre of the plastic cover directly above the cup.',
            'Leave in bright sun so water evaporates, condenses under the cover, and drips into the cup.'
          ],
          model: 'Line dark pit → Set catch cup in centre → Pour seawater around cup → Seal clear cover → Add centre pebble → Collect condensed fresh drops.',
          feedback: 'Set the empty catch cup in the middle first, then pour seawater around it before sealing the cover and adding the pebble.'
        }, { store, onUpdate: updateDone });

        updateDone();
      }
      drawActivity();
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch3.build', { base: '', cover: '', wax: '', built: false });

      function draw() {
        const bOk = st.base === 'dark_lined';
        const cOk = st.cover === 'clear_pebble';
        const wOk = st.wax === 'melt_mould';
        const allOk = st.built && bOk && cOk && wOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Solar Still, Salt Pans & Candle Mould</span>
              <span>${STR.sprites.imgHTML('solar_still', 'Solar Still', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c3BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch3_still', st) : ''}</div>
              <div style="display:grid;gap:10px;margin:10px 0">
                <label class="sh-card" style="margin:0"><strong>1. Seawater & Salt Pan Base:</strong>
                  <select id="c3bBase" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose pit liner --</option>
                    <option value="dark_lined" ${st.base === 'dark_lined' ? 'selected' : ''}>Dark waterproof rock liner basin</option>
                    <option value="open_sand" ${st.base === 'open_sand' ? 'selected' : ''}>Bare dry beach sand hollow</option>
                    <option value="pebbles" ${st.base === 'pebbles' ? 'selected' : ''}>Loose gravel and broken coral pebbles</option>
                    <option value="driftwood_slats" ${st.base === 'driftwood_slats' ? 'selected' : ''}>Unsealed slotted driftwood planks</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Condensing Top Cover:</strong>
                  <select id="c3bCover" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose cover --</option>
                    <option value="clear_pebble" ${st.cover === 'clear_pebble' ? 'selected' : ''}>Clear plastic sheet tilted with a small centre pebble</option>
                    <option value="thick_wood" ${st.cover === 'thick_wood' ? 'selected' : ''}>Solid flat wooden plank lid</option>
                    <option value="opaque_tarp" ${st.cover === 'opaque_tarp' ? 'selected' : ''}>Thick black canvas tarp stretched flat</option>
                    <option value="mesh_net" ${st.cover === 'mesh_net' ? 'selected' : ''}>Open woven fishing net</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. Recycling Washed-Up Wax Scraps:</strong>
                  <select id="c3bWax" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- choose method --</option>
                    <option value="melt_mould" ${st.wax === 'melt_mould' ? 'selected' : ''}>Warm gently at 60 °C to melt, pour into hollow mould, and cool</option>
                    <option value="burn_wax" ${st.wax === 'burn_wax' ? 'selected' : ''}>Burn over an open campfire at 250 °C</option>
                    <option value="cold_crush" ${st.wax === 'cold_crush' ? 'selected' : ''}>Hammer cold solid chips inside a wooden bowl without heat</option>
                    <option value="saltwater_soak" ${st.wax === 'saltwater_soak' ? 'selected' : ''}>Soak wax chips overnight in cold ocean water</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c3BuildBtn">🔨 Assemble Still & Candle Mould</button>
              ${st.built ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${bOk ? 'done' : 'bad'}">${bOk ? '✓' : '✗'} Warm waterproof basin</span>
                  <span class="sh-pill ${cOk ? 'done' : 'bad'}">${cOk ? '✓' : '✗'} Sloped condenser lid</span>
                  <span class="sh-pill ${wOk ? 'done' : 'bad'}">${wOk ? '✓' : '✗'} Reversible wax mould</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Solar Still, Salt Pans & Candle Mould unlocked on your Island Map! Complete your Check to save the worksheet.</span>
                  <button type="button" class="btn primary mini" id="c3ToCheck">Start the Check →</button>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelector('#c3bBase').addEventListener('change', e => { st.base = e.target.value; store.set('ch3.build', st); });
        host.querySelector('#c3bCover').addEventListener('change', e => { st.cover = e.target.value; store.set('ch3.build', st); });
        host.querySelector('#c3bWax').addEventListener('change', e => { st.wax = e.target.value; store.set('ch3.build', st); });
        host.querySelector('#c3BuildBtn').addEventListener('click', () => {
          if (!st.base || !st.cover || !st.wax) { toast('Pick all three parts first.'); return; }
          st.built = true; store.set('ch3.build', st);
          if (st.base === 'dark_lined' && st.cover === 'clear_pebble' && st.wax === 'melt_mould') {
            api.markDone('build');
            api.recordRun('Ch 3 Solar Still Built', 'Assembled dark pit still, sloped condensing cover, salt pan, and recycled wax candle.', ['Fresh water ready']);
            toast('Solar Still unlocked!', 'good');
          } else {
            toast('Check the badges — one part will fail in the sun!', 'bad');
          }
          draw();
        });
        host.querySelector('#c3ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c3_q1',
        type: 'order',
        dir: 'scenario-to-model',
        obj: ['Aii'],
        prompt: 'Order how water particles move through a working solar still from start to finish:',
        steps: [
          'Liquid water particles in seawater absorb heat from sunlight.',
          'Water particles escape from the surface and evaporate into gas vapour.',
          'Water vapour hits the cool lid, slows down, and condenses into liquid drops.',
          'Pure fresh water drops slide down the sloped cover into the catch cup.'
        ],
        model: 'Absorb heat → Evaporate as vapour → Condense on cool lid → Drip into catch cup.',
        feedback: 'Evaporation turns salty liquid into gas vapour; cooling on the lid condenses pure liquid drops.'
      },
      {
        id: 'c3_q2',
        type: 'reason',
        sure: true,
        dir: 'model-to-scenario',
        obj: ['Aii'],
        prompt: '<strong>Who is right?</strong> Your class dissolves 15 g of salt into 150 g of water until the solution looks completely clear.',
        voices: [
          { name: 'Tara', say: 'The cup still weighs 165 g because the salt particles spread out between water particles.' },
          { name: 'Paola', say: 'The cup weighs 150 g because the salt vanished when it became invisible.' },
          { name: 'Arthur', say: 'The cup weighs 135 g because dissolving destroys solid particles.' }
        ],
        answers: ['Tara is right', 'Paola is right', 'Arthur is right'],
        answerIdx: 0,
        reasons: [
          'Dissolving spreads solute particles evenly without destroying their mass',
          'Adding solid crystals to a cup always makes all mass vanish into empty space',
          'Stirring fast with a wooden spoon splits salt crystals into floating smoke',
          'Once dissolved crystals become invisible to our eyes, they no longer push down on a scale'
        ],
        reasonIdx: 0,
        model: 'Tara is right (165 g) because dissolving spreads solute particles between solvent particles without losing mass.',
        feedback: 'Even when salt dissolves invisibly, its particles are still there and keep all 15 g of mass.'
      },
      {
        id: 'c3_q3',
        type: 'mcq',
        dir: 'model-to-scenario',
        obj: ['Di', 'Aii'],
        prompt: 'Islanders melt washed-up plastic bottle caps in a metal container and pour them into a boat-plug mould. Why does this recycling method work?',
        options: [
          'Melting is a physical change, so cooling turns the liquid back into solid plastic.',
          'Heating plastic permanently breaks it into salty brine that dries into rock.',
          'Warming plastic makes it evaporate and condense cleanly inside a fresh-water still.',
          'Cooling any melted or burned material inside a tight mould brings back solid plastic.'
        ],
        answer: 0,
        model: 'Melting is a physical change, so cooling turns the liquid back into solid plastic.',
        feedback: 'Recycling by melting uses a reversible physical change — the substance stays plastic throughout.'
      },
      {
        id: 'c3_q4',
        type: 'sort',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Match each observation to the correct physical change:',
        groups: ['Melting', 'Evaporation', 'Condensation'],
        items: [
          { text: 'Droplets forming on the cold underside of a plastic sheet', group: 2 },
          { text: 'Solid wax turning runny in a warm pan', group: 0 },
          { text: 'Water leaving a shallow pan on a sunny afternoon to leave salt', group: 1 },
          { text: 'Morning mist turning into wet dew on cool palm leaves', group: 2 }
        ],
        model: 'Cold lid droplets & dew = Condensation; warm wax = Melting; sunlit pan drying = Evaporation.',
        feedback: 'Solid → liquid = melting; liquid → gas = evaporation; gas → liquid = condensation.'
      },
      {
        id: 'c3_q5',
        type: 'gap',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Complete the seawater separation explanation:',
        text: 'When seawater sits in a sunny salt pan, liquid water particles {0} into the air as gas, while the solid {1} particles stay behind in crystals.',
        gaps: [
          { accept: ['evaporate', 'vaporize', 'boil'] },
          { accept: ['salt', 'solute'] }
        ],
        model: 'evaporate; salt (or solute).',
        feedback: 'Water particles evaporate into gas, leaving dissolved salt crystals behind in the pan.'
      },
      {
        id: 'c3_q6',
        type: 'explain',
        dir: 'model-to-scenario',
        obj: ['Ai', 'Aiii', 'Di'],
        prompt: 'A student thinks salt disappears forever when it dissolves in seawater. Explain how the solar still and salt pans prove the salt is still there and how the still makes fresh drinking water.',
        words: ['dissolve', 'evaporate', 'condense', 'salt particles', 'fresh water'],
        starters: ['Salt does not disappear because…', 'In a solar still, fresh water separates when…'],
        minWords: 14,
        model: 'When salt dissolves, salt particles spread between water particles without disappearing. In a solar still, sunlight makes water particles evaporate into vapour while salt particles stay behind as crystals in the pan. The vapour hits the cool lid and condenses into pure fresh water drops.',
        checklist: [
          'States salt particles spread out when dissolving rather than vanishing',
          'Explains water evaporates as vapour while salt stays behind in the pan/pit',
          'Explains vapour condenses on the cool lid into fresh liquid water'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_3);
})(window);
