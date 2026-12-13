/* ==========================================================================
   Chapter 2: The Particle Lens — Particle Theory, Heating Curves & Sugar
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  STR.chapters = STR.chapters || [];

  const CHAPTER_2 = {
    num: 2,
    id: 'ch2_particle_lens',
    title: 'The Particle Lens',
    sprite: 'lens_stand',
    minutes: 25,
    hook: 'Peer through the washed-up brass lens to see how heat changes particle motion in water and sugar.',
    skillLabel: 'Graphing (Read Heating Curve)',
    skillTab: 'Heating Curve',
    unlockName: 'Brass Particle Lens',
    goal: 'Use particle theory to explain states of matter, melting/boiling plateaus on a heating curve, and burning vs melting.',
    vocab: ['particle', 'particle theory', 'vibrate', 'heat energy', 'temperature', 'boil', 'heating curve', 'plateau', 'char'],
    misconceptions: ['m_part_melt', 'm_melt_chem'],

    renderLearn(host, api) {
      const { esc, clamp, toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch2.learn', {
        predict: null,
        predictLocked: false,
        visitedWater: false,
        visitedSugar: false,
        logged: {},
        obs: { ice: '', steam: '', sugarBurn: '' },
        obsChecked: false,
        keyChoice: null,
        keyLocked: false
      });
      if (!st.logged) st.logged = {};
      let sub = 'water';
      let temp = -10;
      let paused = false;
      let obsErr = '';
      let engine = null;

      function save() { store.set('ch2.learn', st); }

      function autoRecord(info) {
        const lk = `${info.substance}_${info.description.phase}`;
        if (!st.logged[lk]) {
          st.logged[lk] = true;
          save();
          api.recordRun(`Ch 2 Particle View: ${WAB.particles.SUBSTANCES[info.substance].name}`, info.description.note, [`Temp: ${info.temp} °C`, info.description.phase]);
        }
      }

      function draw() {
        const done = st.predictLocked && st.visitedWater && st.visitedSugar && st.obsChecked && st.keyLocked;
        if (done) store.set('progress.ch2.learnDone', true);
        api.refreshProgress();

        const sp = WAB.particles.SUBSTANCES[sub];
        host.innerHTML = `
          <div class="sh-speech">
            <strong>Tara & Arthur:</strong> “Arthur pulled a brass magnifier from our field-trip crate so we can zoom right down onto <strong>particles</strong>! Explore Arthur's particle rules first, then test water and sugar across temperatures.”
          </div>
          <div id="c2LeoLesson"></div>
          ${STR.widgets.keyWordsCardHTML(2, ['particle', 'vibrate', 'melting point', 'boiling point', 'plateau'])}

          <div class="part-divider">
            <span>Part 2 · Apply What You Learned: Predict, Zoom & Record</span>
            <span style="font-size:.82rem;font-weight:600;color:var(--muted)">Water ${st.visitedWater ? '✓' : '○'} · Sugar ${st.visitedSugar ? '✓' : '○'}</span>
          </div>

          <div class="sh-card ${st.predictLocked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Step 1 · Predict before looking</strong>
              <span class="sh-pill ${st.predictLocked ? 'done' : 'todo'}">${st.predictLocked ? '✓ Locked in' : 'To do'}</span>
            </div>
            <p>When ice melts into liquid water and then boils into steam, what happens to each individual water particle?</p>
            <div class="q-opts">
              ${[
                'The ice particles burst into hot orange smoke and turn into new wood ash.',
                'Each particle stays the same size, but heat makes particles move faster and spread further apart.',
                'Half of the water particles vanish completely once the ice melts into a puddle.',
                'Each solid particle itself softens, melts, and swells up much larger inside liquid water.'
              ].map((o, i) => `<button type="button" class="q-opt ${st.predict === i ? 'selected' : ''}" data-c2p="${i}" ${st.predictLocked ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
            </div>
            ${!st.predictLocked ? `<button type="button" class="btn primary mini" id="c2PredBtn">Lock in prediction</button>` : `<p style="font-size:.88rem;color:var(--good);margin:6px 0 0">Prediction saved! Now test both Water and Sugar in the Particle Bench below.</p>`}
          </div>

          <div class="wood-panel">
            <div class="wood-head">
              <span>Step 2 · Particle Heat Bench</span>
              <span>Water ${st.visitedWater ? '✓' : '○'} · Sugar ${st.visitedSugar ? '✓' : '○'}</span>
            </div>
            <div class="wood-body">
              <div class="bench-grid">
                <div>
                  <p><strong>1. Choose substance:</strong></p>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
                    <button type="button" class="btn mini ${sub === 'water' ? 'primary' : ''}" data-c2sub="water">💧 Water (${st.visitedWater ? '✓' : 'test me'})</button>
                    <button type="button" class="btn mini ${sub === 'sugar' ? 'primary' : ''}" data-c2sub="sugar">${STR.sprites.imgHTML('sugar_jar', '', 2)} Sugar (${st.visitedSugar ? '✓' : 'test me'})</button>
                  </div>
                  <label style="display:block;margin-bottom:10px"><strong>2. Slide temperature smoothly (°C):</strong>
                    <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
                      <input type="range" id="c2TempRange" min="${sp.minTemp}" max="${sp.maxTemp}" value="${temp}" style="flex:1">
                      <input type="number" id="c2TempNum" min="${sp.minTemp}" max="${sp.maxTemp}" value="${temp}" style="width:78px;padding:5px 7px;border:1.5px solid var(--line);border-radius:7px">
                    </div>
                  </label>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                    <button type="button" class="btn mini" id="c2PauseBtn">${paused ? '▶ Play' : '⏸ Pause'}</button>
                    <button type="button" class="btn mini" id="c2ResetBtn">↻ Reset Substance</button>
                  </div>
                  <div class="q-fb info" id="c2LensNote">Move the temperature slider to watch particle spacing and speed change smoothly!</div>
                  <div class="auto-log-note">✓ New states auto-save to your Journal as you explore.</div>
                </div>
                <div style="text-align:center">
                  <div class="brass-lens-frame">
                    <canvas id="c2Canvas" width="320" height="320"></canvas>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="sh-card ${st.obsChecked ? 'is-done' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong>Step 3 · Type what the particles do</strong>
              <span class="sh-pill ${st.obsChecked ? 'done' : 'todo'}">${st.obsChecked ? '✓ Checked' : 'Fill all 3'}</span>
            </div>
            <div style="display:grid;gap:8px">
              <label>At −10 °C (ice), how are the water particles moving?
                <input type="text" data-c2obs="ice" value="${esc(st.obs.ice)}" placeholder="Describe how the solid particles are arranged and moving..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>At 110 °C (steam), how are the water particles arranged and moving?
                <input type="text" data-c2obs="steam" value="${esc(st.obs.steam)}" placeholder="Describe the spacing and movement of the gas particles..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
              <label>Heat sugar above 185 °C, then cool it back to 25 °C — what happened?
                <input type="text" data-c2obs="sugarBurn" value="${esc(st.obs.sugarBurn)}" placeholder="Describe what happened to the heated sugar..." style="width:100%;padding:7px 9px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
              </label>
            </div>
            <button type="button" class="btn primary mini" id="c2ObsBtn" style="margin-top:10px" ${st.obsChecked ? 'disabled' : ''}>${st.obsChecked ? '✓ Notes Checked & Saved' : 'Check particle notes'}</button>
            ${obsErr ? `<div class="q-fb bad" style="margin-top:8px">${esc(obsErr)}</div>` : ''}
            ${st.obsChecked ? `<div class="q-fb good" style="margin-top:8px">✓ Spot-on particle notes! Solid particles vibrate in fixed rows, gas particles spread far apart moving fast, and overheated sugar burns irreversibly into black carbon.</div>` : ''}
          </div>

          <div class="sh-key-idea">
            <strong>Key Idea Check — Tap the true statement about particles:</strong>
            <div class="q-opts" style="margin-top:8px;font-weight:500;font-size:.96rem">
              ${WAB.core.shuffled([
                'Boiling pure water destroys the water particles and turns them into sea salt.',
                'Sugar melting at 160 °C and burning into black carbon at 195 °C are both reversible physical changes.',
                'When ice melts, the water particles stay the same size; added heat energy makes them move faster and slide past one another.',
                'When ice melts, each individual ice particle warms up, softens, and swells bigger until it becomes a liquid droplet.'
              ].map((s, i) => ({ s, i })), 209).map(({ s, i }) => {
                const sel = st.keyChoice === i;
                let cls = sel ? 'selected' : '';
                if (st.keyLocked) cls = sel ? (i === 2 ? 'right' : 'wrong') : (i === 2 ? 'reveal-right' : '');
                return `<button type="button" class="q-opt ${cls}" data-c2key="${i}" ${st.keyLocked ? 'disabled' : ''}>${esc(s)}</button>`;
              }).join('')}
            </div>
            ${!st.keyLocked ? `<button type="button" class="btn primary mini" id="c2KeyBtn">Check key idea</button>` : `<div style="margin-top:6px;color:var(--good);font-size:.9rem">✓ Right! Particles never melt or grow — only their speed and spacing change.</div>`}
          </div>

          ${done ? `
            <div class="sh-banner good">
              <span>✓ Chapter 2 Learn complete! Next: read a real heating curve graph.</span>
              <button type="button" class="btn primary mini" id="c2ToAct">Next: Heating Curve →</button>
            </div>` : ''}`;

        STR.teach && STR.teach.ch2Particles(host.querySelector('#c2LeoLesson'), store);

        if (engine) engine.destroy();
        const cv = host.querySelector('#c2Canvas');
        engine = WAB.particles.create(cv, {
          substance: sub,
          temp,
          paused,
          theme: 'brass-lens',
          onChange: info => {
            const n = host.querySelector('#c2LensNote');
            if (n && info.description) n.textContent = `${info.description.phase} — ${info.description.note}`;
            autoRecord(info);
          }
        });
        const initInfo = engine.getState();
        api.onCleanup && api.onCleanup(() => engine && engine.destroy());
        host.querySelector('#c2LensNote').textContent = `${initInfo.description.phase} — ${initInfo.description.note}`;
        if (sub === 'water') st.visitedWater = true; else st.visitedSugar = true;
        autoRecord(initInfo);
        save();

        host.querySelectorAll('[data-c2p]').forEach(b => b.addEventListener('click', () => { st.predict = Number(b.dataset.c2p); save(); draw(); }));
        host.querySelector('#c2PredBtn')?.addEventListener('click', () => {
          if (st.predict == null) { toast('Pick a prediction first.'); return; }
          st.predictLocked = true; save(); draw();
        });
        host.querySelectorAll('[data-c2sub]').forEach(b => b.addEventListener('click', () => {
          sub = b.dataset.c2sub;
          temp = WAB.particles.SUBSTANCES[sub].defaultTemp;
          if (sub === 'water') st.visitedWater = true; else st.visitedSugar = true;
          save(); draw();
        }));

        const rEl = host.querySelector('#c2TempRange');
        const nEl = host.querySelector('#c2TempNum');
        rEl?.addEventListener('input', () => {
          temp = Number(rEl.value);
          nEl.value = temp;
          engine.setTemp(temp);
        });
        nEl?.addEventListener('change', () => {
          temp = clamp(Number(nEl.value) || 0, sp.minTemp, sp.maxTemp);
          nEl.value = temp; rEl.value = temp;
          engine.setTemp(temp);
        });
        host.querySelector('#c2PauseBtn')?.addEventListener('click', () => {
          paused = !paused;
          engine.setPaused(paused);
          host.querySelector('#c2PauseBtn').textContent = paused ? '▶ Play' : '⏸ Pause';
        });
        host.querySelector('#c2ResetBtn')?.addEventListener('click', () => { engine.reset(); });

        host.querySelectorAll('[data-c2obs]').forEach(inp => inp.addEventListener('input', () => {
          obsErr = '';
          st.obsChecked = false;
          st.obs[inp.dataset.c2obs] = inp.value; save();
        }));
        host.querySelector('#c2ObsBtn')?.addEventListener('click', () => {
          const a = st.obs.ice.toLowerCase(), b = st.obs.steam.toLowerCase(), c = st.obs.sugarBurn.toLowerCase();
          if (!a.trim() || !b.trim() || !c.trim()) {
            obsErr = 'Type all three particle observations first.';
            toast(obsErr, 'bad'); draw(); return;
          }
          const aOk = a.includes('vibrat') || a.includes('shak') || a.includes('row') || a.includes('grid') || a.includes('close') || a.includes('tight') || a.includes('pack') || a.includes('fixed') || a.includes('still') || a.includes('order');
          const bOk = b.includes('far') || b.includes('fast') || b.includes('spread') || b.includes('gas') || b.includes('fly') || b.includes('bounce') || b.includes('free') || b.includes('apart') || b.includes('everywhere');
          const cOk = c.includes('burn') || c.includes('char') || c.includes('black') || c.includes('carbon') || c.includes('irrevers') || c.includes('smoke') || c.includes('new') || c.includes('chemical') || c.includes('dark');
          const missed = [];
          if (!aOk) missed.push('Ice');
          if (!bOk) missed.push('Steam');
          if (!cOk) missed.push('Hot sugar');
          if (missed.length) {
            obsErr = `Re-check your observation for: ${missed.join(', ')}. Inspect that substance on the Particle Bench above!`;
            toast(obsErr, 'bad'); draw(); return;
          }
          obsErr = '';
          st.obsChecked = true; save();
          toast('Particle notes checked and saved!', 'good');
          draw();
        });
        host.querySelectorAll('[data-c2key]').forEach(b => b.addEventListener('click', () => { st.keyChoice = Number(b.dataset.c2key); save(); draw(); }));
        host.querySelector('#c2KeyBtn')?.addEventListener('click', () => {
          if (st.keyChoice == null) { toast('Tap one statement first.'); return; }
          st.keyLocked = true; save(); draw();
        });
        host.querySelector('#c2ToAct')?.addEventListener('click', () => api.setStage('activity'));
      }

      draw();
    },

    renderActivity(host, api) {
      const store = api.store;
      const curveSVG = WAB.questions.renderMiniGraphSVG({
        kind: 'line',
        xLabel: 'Heating time (min)',
        yLabel: 'Temperature (°C)',
        xTicks: ['0', '2', '4', '6', '8', '10'],
        yTicks: ['-20', '0', '20', '40', '60', '80', '100', '120'],
        points: [[0, 10 / 140], [0.2, 20 / 140], [0.4, 20 / 140], [0.6, 72 / 140], [0.8, 120 / 140], [1.0, 120 / 140]],
        alt: 'Heating curve of water showing flat plateaus at 0 °C (melting point) and 100 °C (boiling point)'
      });

      host.innerHTML = `
        <div id="c2CurveLeo"></div>
        <div class="wood-panel">
          <div class="wood-head"><span>📈 Skill Activity: Reading a Heating Curve</span></div>
          <div class="wood-body">
            <p>Tara heated a cup of crushed ice over steady embers and measured the temperature every 2 minutes. Use what Arthur showed you above to read the flat plateaus at the <strong>melting point</strong> (0 °C) and <strong>boiling point</strong> (100 °C)!</p>
            <div class="bench-grid">
              <div>
                <div class="sh-data-table-wrap">
                  <table class="sh-data-table">
                    <caption>Heating pure water from ice to steam (melting point 0 °C, boiling point 100 °C)</caption>
                    <thead><tr><th>Time (min)</th><th>Temp (°C)</th><th>What Tara saw</th></tr></thead>
                    <tbody>
                      <tr><td>0</td><td>-10</td><td>Solid ice</td></tr>
                      <tr><td>2</td><td>0</td><td>Ice starting to melt</td></tr>
                      <tr><td>4</td><td>0</td><td>Half ice, half water</td></tr>
                      <tr><td>6</td><td>52</td><td>Warm liquid water</td></tr>
                      <tr><td>8</td><td>100</td><td>Bubbling water + steam</td></tr>
                      <tr><td>10</td><td>100</td><td>Still boiling</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div style="background:#fff;border:1.5px solid var(--line);border-radius:10px;padding:8px">
                ${curveSVG}
              </div>
            </div>
            <div id="c2ActQs" style="margin-top:12px"></div>
            <div id="c2ActNext"></div>
          </div>
        </div>`;

      STR.teach && STR.teach.ch2HeatingCurve(host.querySelector('#c2CurveLeo'), store);

      const qs = [
        {
          id: 'c2_act_q1',
          type: 'pick',
          prompt: 'Read the heating curve table and graph above to explain what happens on the flat parts:',
          text: 'Between 2 and 4 minutes, the temperature stays flat at {0} while ice turns to liquid. Between 8 and 10 minutes, the flat plateau at 100 °C shows {1} because heat energy goes into {2}.',
          picks: [
            [['−10 °C', '0 °C', '52 °C', '100 °C'], 1],
            [['condensing', 'freezing', 'boiling', 'charring'], 2],
            [['cooling down the cup lid', 'separating particles into steam', 'melting individual water particles larger', 'destroying water particles inside the cup'], 1]
          ],
          model: '0 °C; boiling; separating particles into steam.',
          feedback: 'Flat plateaus happen at the melting point (0 °C) and boiling point (100 °C) because heat energy breaks attractions between particles instead of raising temperature.'
        }
      ];

      const updateDone = () => {
        if (store.get('q.c2_act_q1', {}).locked) {
          store.set('progress.ch2.activityDone', true);
          api.refreshProgress();
          host.querySelector('#c2ActNext').innerHTML = `
            <div class="sh-banner good">
              <span>✓ Heating curve mastered! Now calibrate the Brass Particle Lens.</span>
              <button type="button" class="btn primary mini" id="c2ToBuild">Next: Build Brass Lens →</button>
            </div>`;
          host.querySelector('#c2ToBuild').addEventListener('click', () => api.setStage('build'));
        }
      };

      const qHost = host.querySelector('#c2ActQs');
      qs.forEach(q => qHost.appendChild(WAB.questions.renderQuestionCard(q, { store, storePrefix: 'q', onUpdate: updateDone })));
      updateDone();
    },

    renderBuild(host, api) {
      const { toast } = WAB.core;
      const store = api.store;
      const st = store.get('ch2.build', { solid: '', liquid: '', gas: '', calibrated: false });

      function draw() {
        const sOk = st.solid === 'tight_vibrate';
        const lOk = st.liquid === 'close_slide';
        const gOk = st.gas === 'far_fast';
        const allOk = st.calibrated && sOk && lOk && gOk;

        host.innerHTML = `
          <div class="wood-panel">
            <div class="wood-head">
              <span>🔨 Build Challenge: Camp Particle Field Guide & Viewer</span>
              <span>${STR.sprites.imgHTML('lens_stand', 'Particle Viewer', 2)}</span>
            </div>
            <div class="wood-body">
              <div class="bp-box" id="c2BuildBlueprint">${STR.blueprints ? STR.blueprints.render('ch2_guide', st) : ''}</div>
              <p>Complete all three panels of Arthur's Camp Particle Field Guide so your whole class can unlock the portable Particle Viewer in the top bar!</p>
              <div style="display:grid;gap:10px;margin:12px 0">
                <label class="sh-card" style="margin:0"><strong>1. Solid Matter Panel (Ice at −10 °C):</strong>
                  <select id="c2bSolid" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- pick particle arrangement --</option>
                    <option value="tight_vibrate" ${st.solid === 'tight_vibrate' ? 'selected' : ''}>Packed tightly in fixed rows, vibrating in place</option>
                    <option value="close_slide" ${st.solid === 'close_slide' ? 'selected' : ''}>Close together, sliding randomly past one another</option>
                    <option value="far_fast" ${st.solid === 'far_fast' ? 'selected' : ''}>Far apart, bouncing fast across the whole container</option>
                    <option value="swell" ${st.solid === 'swell' ? 'selected' : ''}>Individual particles soften and swell bigger as ice cools</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>2. Liquid Matter Panel (Water at 25 °C):</strong>
                  <select id="c2bLiquid" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- pick particle arrangement --</option>
                    <option value="tight_vibrate" ${st.liquid === 'tight_vibrate' ? 'selected' : ''}>Packed tightly in fixed rows, vibrating in place</option>
                    <option value="close_slide" ${st.liquid === 'close_slide' ? 'selected' : ''}>Close together, sliding past one another at the bottom</option>
                    <option value="far_fast" ${st.liquid === 'far_fast' ? 'selected' : ''}>Far apart, bouncing fast across the whole container</option>
                    <option value="swell" ${st.liquid === 'swell' ? 'selected' : ''}>Individual ice particles melt into soft, enlarged blobs</option>
                  </select>
                </label>
                <label class="sh-card" style="margin:0"><strong>3. Gas Matter Panel (Steam at 110 °C):</strong>
                  <select id="c2bGas" style="width:100%;padding:8px;border:1.5px solid var(--line);border-radius:8px;margin-top:6px">
                    <option value="">-- pick particle arrangement --</option>
                    <option value="tight_vibrate" ${st.gas === 'tight_vibrate' ? 'selected' : ''}>Packed tightly in fixed rows, vibrating in place</option>
                    <option value="close_slide" ${st.gas === 'close_slide' ? 'selected' : ''}>Close together, sliding past one another at the bottom</option>
                    <option value="far_fast" ${st.gas === 'far_fast' ? 'selected' : ''}>Far apart, moving fast to fill the whole space</option>
                    <option value="swell" ${st.gas === 'swell' ? 'selected' : ''}>Same-number particles shrink until half disappear into air</option>
                  </select>
                </label>
              </div>
              <button type="button" class="btn primary" id="c2CalBtn">🔍 Complete Field Guide & Unlock Particle Viewer</button>
              ${st.calibrated ? `
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
                  <span class="sh-pill ${sOk ? 'done' : 'bad'}">${sOk ? '✓' : '✗'} Solid panel</span>
                  <span class="sh-pill ${lOk ? 'done' : 'bad'}">${lOk ? '✓' : '✗'} Liquid panel</span>
                  <span class="sh-pill ${gOk ? 'done' : 'bad'}">${gOk ? '✓' : '✗'} Gas panel</span>
                </div>` : ''}
              ${allOk ? `
                <div class="sh-banner good" style="margin-top:12px">
                  <span>🎉 Camp Particle Field Guide complete! The Particle Viewer is now unlocked in your top bar.</span>
                  <div style="display:flex;gap:8px;flex-wrap:wrap">
                    <button type="button" class="btn mini" id="c2TestTopLens">🔍 Try Portable Viewer</button>
                    <button type="button" class="btn primary mini" id="c2ToCheck">Start the Check →</button>
                  </div>
                </div>` : ''}
            </div>
          </div>`;

        host.querySelector('#c2bSolid').addEventListener('change', e => { st.solid = e.target.value; store.set('ch2.build', st); draw(); });
        host.querySelector('#c2bLiquid').addEventListener('change', e => { st.liquid = e.target.value; store.set('ch2.build', st); draw(); });
        host.querySelector('#c2bGas').addEventListener('change', e => { st.gas = e.target.value; store.set('ch2.build', st); draw(); });
        host.querySelector('#c2CalBtn').addEventListener('click', () => {
          if (!st.solid || !st.liquid || !st.gas) { toast('Choose all three particle guide panels first.'); return; }
          st.calibrated = true; store.set('ch2.build', st);
          if (st.solid === 'tight_vibrate' && st.liquid === 'close_slide' && st.gas === 'far_fast') {
            api.markDone('build');
            api.recordRun('Ch 2 Particle Field Guide Built', 'Matched Solid, Liquid, and Gas panels to unlock the portable Particle Viewer.', ['Portable Viewer Unlocked']);
            toast('Particle Field Guide complete & Viewer unlocked!', 'good');
          } else {
            toast('One panel does not match — check the badges and fix it!', 'bad');
          }
          draw();
        });
        host.querySelector('#c2TestTopLens')?.addEventListener('click', () => STR.widgets.openParticleLens('water'));
        host.querySelector('#c2ToCheck')?.addEventListener('click', () => api.setStage('check'));
      }
      draw();
    },

    questions: [
      {
        id: 'c2_q1',
        type: 'graph-pick',
        dir: 'text-to-data',
        obj: ['Ci', 'Aiii'],
        prompt: '<strong>Words → Graph:</strong> Tara warms solid ice from −10 °C. It stays flat while melting at 0 °C, warms smoothly as liquid water, stays flat while boiling at 100 °C, then rises as steam. Which heating curve matches?',
        axes: { xLabel: 'Time (min)', yLabel: 'Temp (°C)', xTicks: ['0', '5', '10'], yTicks: ['-10', '0', '100'] },
        graphs: [
          { kind: 'line', points: [[0, 0.05], [0.18, 0.18], [0.38, 0.18], [0.58, 0.78], [0.82, 0.78], [1.0, 0.96]], alt: 'Heating curve with two flat plateaus at 0 °C and 100 °C' },
          { kind: 'line', points: [[0, 0.05], [0.25, 0.28], [0.5, 0.52], [0.75, 0.75], [1.0, 0.96]], alt: 'Straight rising line with no plateaus' },
          { kind: 'line', points: [[0, 0.96], [0.22, 0.78], [0.42, 0.78], [0.64, 0.18], [0.84, 0.18], [1.0, 0.05]], alt: 'Cooling curve going downward with plateaus' },
          { kind: 'line', points: [[0, 0.5], [0.3, 0.5], [0.6, 0.5], [1.0, 0.5]], alt: 'Single flat horizontal line across the middle' }
        ],
        answer: 0,
        model: 'The upward heating curve with two flat horizontal plateaus (at 0 °C for melting and 100 °C for boiling).',
        feedback: 'Phase changes create flat plateaus while energy separates particles instead of raising temperature.'
      },
      {
        id: 'c2_q2',
        type: 'reason',
        sure: true,
        dir: 'model-to-scenario',
        obj: ['Aii'],
        prompt: '<strong>Who is right?</strong> Three students look through the Particle Viewer while ice melts into liquid water.',
        voices: [
          { name: 'Tara', say: 'Each water particle stays the same size, but moves faster and slides freely.' },
          { name: 'Paola', say: 'Each ice particle melts into a softer, bigger liquid particle.' },
          { name: 'Arthur', say: 'Heat turns water particles into empty air gaps with fewer particles left.' }
        ],
        answers: ['Tara is right', 'Paola is right', 'Arthur is right'],
        answerIdx: 0,
        reasons: [
          'Individual particles do not melt or grow; only their speed and spacing change',
          'Adding heat to pure water turns hydrogen gas directly into table salt crystals',
          'Melting destroys half of the solid particles to leave room for liquid droplets',
          'Solid water particles themselves soften and swell larger when temperature rises above 0 °C'
        ],
        reasonIdx: 0,
        model: 'Tara is right because individual particles do not melt or grow; added heat only increases their speed and spacing.',
        feedback: 'Particles themselves stay identical in solid, liquid, and gas states — only how fast they move and how tightly they are packed changes.'
      },
      {
        id: 'c2_q3',
        type: 'fix',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: '<strong>Spot the mistake:</strong> A student wrote notes about boiling pure water over a fire. Tap the wrong line and write a correct replacement.',
        lines: [
          'Liquid water particles move faster as the pot warms up to 100 °C.',
          'While boiling at 100 °C, the temperature keeps shooting up to 140 °C in the liquid.',
          'At the boiling point, added heat energy separates particles into steam gas.'
        ],
        wrongLine: 1,
        acceptFix: ['100', 'flat', 'same', 'constant', 'plateau', 'stays'],
        model: 'Line 2 should say: While boiling, the temperature stays flat at 100 °C until all the liquid turns to steam.',
        feedback: 'During boiling, pure water stays at a steady 100 °C plateau because heat breaks attractions between liquid particles.'
      },
      {
        id: 'c2_q4',
        type: 'tick',
        dir: 'data-to-text',
        obj: ['Cii', 'Aii'],
        prompt: 'Look at the island heating table below. Tick <strong>all</strong> true statements supported by the data.',
        dataTable: {
          title: 'Heating Mystery Island Wax',
          cols: ['Time (min)', 'Temperature (°C)', 'Observation'],
          rows: [['0', '22', 'Hard solid wax'], ['3', '55', 'Starting to melt'], ['6', '55', 'Half solid, half liquid'], ['9', '78', 'Clear liquid']]
        },
        options: [
          'The melting point of this wax is 55 °C.',
          'Between 3 min and 6 min, heat energy went into melting the solid instead of raising temperature.',
          'At 9 minutes the wax particles were locked in tight fixed rows.',
          'Heating melted the wax into a brand-new substance that cannot freeze again.'
        ],
        answers: [0, 1],
        model: 'True: the melting point is 55 °C, and between 3 and 6 min heat energy melted the solid while temperature stayed flat.',
        feedback: 'The flat plateau at 55 °C tells us the melting point; melting is reversible and liquid particles slide rather than staying locked.'
      },
      {
        id: 'c2_q5',
        type: 'gap',
        dir: 'scenario-to-model',
        obj: ['Ai'],
        prompt: 'Complete the particle rules for heating solids and sugar:',
        text: 'Inside a cold solid, particles are packed tightly and {0} in place. Adding heat energy makes particles move {1}. However, overheating sugar above 185 °C causes an {2} chemical change into black carbon.',
        gaps: [
          { accept: ['vibrate', 'vibrating', 'shake'] },
          { accept: ['faster', 'speed up', 'quicker'] },
          { accept: ['irreversible', 'not reversible'] }
        ],
        model: 'vibrate; faster; irreversible.',
        feedback: 'Solid particles vibrate in place; heat speeds them up; overheating sugar causes an irreversible chemical charring reaction.'
      },
      {
        id: 'c2_q6',
        type: 'explain',
        dir: 'data-to-text',
        obj: ['Aii', 'Cii'],
        prompt: 'Explain how a heating curve shows melting and boiling, and explain why heating sugar to 200 °C behaves differently from heating ice to 110 °C.',
        words: ['plateau', 'heat energy', 'particles', 'physical change', 'chemical change'],
        starters: ['On a heating curve, flat plateaus show…', 'Sugar at 200 °C is different because…'],
        minWords: 14,
        model: 'Flat plateaus at 0 °C and 100 °C show melting and boiling because heat energy breaks attractions between particles instead of raising temperature. Heating ice to 110 °C is a physical change (reversible), whereas heating sugar to 200 °C causes a chemical change that chars it irreversibly into black carbon and smoke.',
        checklist: [
          'Links flat plateaus to melting/boiling where heat separates particles',
          'Notes temperature stays constant during a phase change',
          'Contrasts reversible physical change (water) with irreversible chemical burning (sugar)'
        ]
      }
    ]
  };

  STR.chapters.push(CHAPTER_2);
})(window);
