/* ==========================================================================
   Science Chef Academy — Explore Kitchen (Free X-Ray Particle Sandbox)
   Unlocks after Class 1 is completed (with "Open it anyway" before then).
   Offers all kitchen substances + Attraction Pull-Lines + Speed Trails +
   Empty-Space Tap Probe + Squish Plunger + "Try This!" fair-test prompts.
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};

  const KITCHEN_LAB_ITEMS = [
    { id: 'water', label: 'Ice / Water / Steam', img: 'prop-ice-glass', trigger: null },
    { id: 'butter', label: 'Kitchen Butter', img: 'prop-butter-solid', trigger: null },
    { id: 'air_gas', label: 'Air in a Bag (Gas)', img: 'prop-air-bag', trigger: null },
    { id: 'sugar_water', label: 'Sugar + Water', img: 'prop-sugar-bowl', trigger: 'Stir Sugar' },
    { id: 'cooking_egg', label: 'Raw Egg in Pan', img: 'prop-egg-raw', trigger: null },
    { id: 'bread_toast', label: 'Bread in Toaster', img: 'prop-toast', trigger: null },
    { id: 'apple_air', label: 'Cut Apple in Air', img: 'prop-apple-halves', trigger: 'Toggle Wrap' },
    { id: 'baking_soda_water', label: 'Baking Soda + Water', img: 'prop-baking-powders', trigger: 'Mix (Stove OFF)' },
    { id: 'baking_soda_sour', label: 'Baking Soda + Lemon', img: 'prop-lemon-vinegar', trigger: 'Mix (Stove OFF)' },
    { id: 'baking_powder_water', label: 'Baking Powder + Water', img: 'prop-baking-powders', trigger: 'Add Water' },
    { id: 'yeast_dough', label: 'Yeast + Warm Sugar', img: 'prop-yeast-dough', trigger: 'Wake Yeast' }
  ];

  const TRY_THIS = [
    { title: '1. Physical vs. Chemical Heat Trap', text: 'Warm Kitchen Butter to 60 °C, then cool it back to 15 °C. Now do the same to Raw Egg at 80 °C, then cool it back. Which one stays changed forever?' },
    { title: '2. Baking Soda vs. Baking Powder', text: 'Leave the stove OFF (22 °C). Test Baking Soda + Water, then Baking Powder + Water. Why does only one fizz in plain water?' },
    { title: '3. Empty Space Test', text: 'Turn on the Empty-Space Tap Probe and push the Sealed Syringe on Air vs. Water. Where do the air particles go when you squish them?' }
  ];

  function renderExplore(host, ctx) {
    const { store, journal } = ctx;
    const { esc, clamp } = WAB.core;
    const art = SC.art;

    let activeSub = 'water';
    let showPull = true;
    let showSpeed = true;
    let showProbe = true;
    let plunger = 0;
    let protectedApple = false;
    let engine = null;

    function destroy() {
      if (engine) { try { engine.destroy(); } catch (_) {} engine = null; }
    }

    function drawShell() {
      destroy();
      const spec = WAB.particles.SUBSTANCES[activeSub] || WAB.particles.SUBSTANCES.water;
      const item = KITCHEN_LAB_ITEMS.find(k => k.id === activeSub) || KITCHEN_LAB_ITEMS[0];

      host.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Welcome to the <strong>Explore Kitchen</strong>! Pick any food, turn the stove up or down, or mix ingredients with the stove OFF — and watch what the particles really do!')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. Choose a kitchen experiment:</p>
              <div class="sc-prop-grid" style="margin-bottom:12px">
                ${KITCHEN_LAB_ITEMS.map(k => `
                  <button type="button" class="sc-prop-btn ${k.id === activeSub ? 'active' : ''}" data-esub="${k.id}">
                    <img src="${art(k.img)}" alt="${esc(k.label)}">
                    <span>${esc(k.label)}</span>
                  </button>
                `).join('')}
              </div>

              <div class="sc-chalkboard">
                <h3>🧪 Try These Mini-Experiments</h3>
                ${TRY_THIS.map(t => `<p style="margin:6px 0;font-size:.88rem;line-height:1.4"><strong>${esc(t.title)}:</strong> ${esc(t.text)}</p>`).join('')}
              </div>
            </div>

            <div>
              <canvas id="scExploreCanvas" class="sc-canvas" width="480" height="310"></canvas>
              <div id="scExploreNote" class="q-fb info" style="margin-top:8px"></div>

              <div style="margin-top:10px">
                <label style="font-weight:800">🌡️ Temperature (${spec.minTemp} °C to ${spec.maxTemp} °C):</label>
                <div class="sc-slider-row">
                  <input type="range" id="scExpTempR" min="${spec.minTemp}" max="${spec.maxTemp}" value="${spec.defaultTemp}">
                  <input type="number" class="sc-num-input" id="scExpTempN" min="${spec.minTemp}" max="${spec.maxTemp}" value="${spec.defaultTemp}">
                  <span style="font-weight:800">°C</span>
                </div>
              </div>

              <div style="margin-top:8px">
                <label style="font-weight:800">💉 Push Sealed Syringe (0% to 100%):</label>
                <div class="sc-slider-row">
                  <input type="range" id="scExpPlungeR" min="0" max="100" value="${Math.round(plunger * 100)}">
                  <input type="number" class="sc-num-input" id="scExpPlungeN" min="0" max="100" value="${Math.round(plunger * 100)}">
                  <span style="font-weight:800">%</span>
                </div>
              </div>

              <div class="sc-toggle-row" style="margin-top:10px">
                ${item.trigger ? `<button type="button" class="btn primary" id="scExpActionBtn">⚡ ${esc(item.trigger)}</button>` : ''}
                <button type="button" class="btn" id="scExpResetBtn">↺ Reset dish</button>
                <button type="button" class="sc-toggle ${showPull ? 'on' : ''}" id="scExpPull">🧲 Pull-Lines: ${showPull ? 'ON' : 'OFF'}</button>
                <button type="button" class="sc-toggle ${showSpeed ? 'on' : ''}" id="scExpSpeed">💨 Speed Trails: ${showSpeed ? 'ON' : 'OFF'}</button>
                <button type="button" class="sc-toggle ${showProbe ? 'on' : ''}" id="scExpProbe">👆 Empty-Space Tap: ${showProbe ? 'ON' : 'OFF'}</button>
              </div>
            </div>
          </div>
        </div>
      `;

      const noteEl = host.querySelector('#scExploreNote');
      function updateNote(st) {
        if (!noteEl) return;
        const d = st.description || {};
        noteEl.innerHTML = `<strong>${esc(d.phase || '')}</strong> (${esc(d.change || '')}) — ${esc(d.note || '')}`;
      }

      engine = WAB.particles.create(host.querySelector('#scExploreCanvas'), {
        substance: activeSub,
        temp: spec.defaultTemp,
        showAttractions: showPull,
        showSpeedTrails: showSpeed,
        emptySpaceProbe: showProbe,
        syringeMode: activeSub === 'air_gas',
        plunger,
        dry: protectedApple,
        onChange: updateNote
      });
      updateNote(engine.getState());
      SC._exploreEngine = engine;

      host.querySelectorAll('[data-esub]').forEach(b => b.addEventListener('click', () => {
        activeSub = b.dataset.esub;
        plunger = 0;
        protectedApple = false;
        drawShell();
      }));

      const tR = host.querySelector('#scExpTempR');
      const tN = host.querySelector('#scExpTempN');
      function setT(v) {
        const c = clamp(Number(v), spec.minTemp, spec.maxTemp);
        tR.value = c; tN.value = c;
        engine.setTemp(c);
      }
      tR?.addEventListener('input', e => setT(e.target.value));
      tN?.addEventListener('change', e => setT(e.target.value));

      const pR = host.querySelector('#scExpPlungeR');
      const pN = host.querySelector('#scExpPlungeN');
      function setP(v) {
        const c = clamp(Number(v) || 0, 0, 100);
        pR.value = c; pN.value = c;
        plunger = c / 100;
        engine.setPlunger(plunger);
      }
      pR?.addEventListener('input', e => setP(e.target.value));
      pN?.addEventListener('change', e => setP(e.target.value));

      host.querySelector('#scExpActionBtn')?.addEventListener('click', () => {
        if (activeSub === 'apple_air') {
          protectedApple = !protectedApple;
          engine.setDry(protectedApple);
        } else {
          engine.triggerReaction();
        }
        const st = engine.getState();
        journal && journal.addRun({
          title: `Explore: ${spec.name}`,
          sentence: st.description.note,
          chips: [`${st.temp} °C`, st.description.phase]
        });
      });

      host.querySelector('#scExpResetBtn')?.addEventListener('click', () => {
        plunger = 0;
        protectedApple = false;
        drawShell();
      });
      host.querySelector('#scExpPull')?.addEventListener('click', () => {
        showPull = !showPull;
        engine.setShowAttractions(showPull);
        host.querySelector('#scExpPull').classList.toggle('on', showPull);
        host.querySelector('#scExpPull').textContent = `🧲 Pull-Lines: ${showPull ? 'ON' : 'OFF'}`;
      });
      host.querySelector('#scExpSpeed')?.addEventListener('click', () => {
        showSpeed = !showSpeed;
        engine.setShowSpeedTrails(showSpeed);
        host.querySelector('#scExpSpeed').classList.toggle('on', showSpeed);
        host.querySelector('#scExpSpeed').textContent = `💨 Speed Trails: ${showSpeed ? 'ON' : 'OFF'}`;
      });
      host.querySelector('#scExpProbe')?.addEventListener('click', () => {
        showProbe = !showProbe;
        engine.setEmptySpaceProbe(showProbe);
        host.querySelector('#scExpProbe').classList.toggle('on', showProbe);
        host.querySelector('#scExpProbe').textContent = `👆 Empty-Space Tap: ${showProbe ? 'ON' : 'OFF'}`;
      });
    }

    drawShell();
    return { destroy };
  }

  SC.explore = { render: renderExplore };
})(window);
