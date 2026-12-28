/* ==========================================================================
   Science Chef Academy — Explore Kitchen (Interactive X-Ray Particle Lab)
   - Separated Pour-In Bench: mixing/reaction experiments start with
     Ingredient B waiting in a bottle/scoop above the jar — drag it down
     (or click Pour & Mix!) to visibly stream particles into the jar!
   - Sealed Syringe slider only appears on state/gas squish experiments
     (zero stray "Won't squish!" banners on chemical reactions!).
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};

  const KITCHEN_LAB_ITEMS = [
    { id: 'water',               label: 'Ice / Water / Steam',  img: 'prop-ice-glass',       trigger: null,              syringe: true },
    { id: 'butter',              label: 'Kitchen Butter',       img: 'prop-butter-solid',    trigger: null,              syringe: true },
    { id: 'air_gas',             label: 'Air in a Bag (Gas)',   img: 'prop-air-bag',         trigger: null,              syringe: true },
    { id: 'sugar_water',         label: 'Sugar + Water',        img: 'prop-sugar-bowl',      trigger: 'Pour & Stir Sugar',pour: { emoji: '🥄', name: 'Sugar Spoon',        jar: 'Plain Water' } },
    { id: 'cooking_egg',         label: 'Raw Egg in Pan',       img: 'prop-egg-raw',         trigger: null },
    { id: 'bread_toast',         label: 'Bread in Toaster',     img: 'prop-toast',           trigger: null },
    { id: 'apple_air',           label: 'Cut Apple in Air',     img: 'prop-apple-halves',    trigger: 'Toggle Wrap' },
    { id: 'baking_soda_water',   label: 'Baking Soda + Water',  img: 'prop-baking-powders',  trigger: 'Pour Baking Soda', pour: { emoji: '🥄', name: 'Baking Soda Scoop', jar: 'Plain Water' } },
    { id: 'baking_soda_sour',    label: 'Baking Soda + Lemon',  img: 'prop-lemon-vinegar',   trigger: 'Pour Lemon Juice', pour: { emoji: '🍋', name: 'Lemon Juice Jug',   jar: 'Baking Soda Pile' } },
    { id: 'baking_powder_water', label: 'Baking Powder + Water',img: 'prop-baking-powders',  trigger: 'Pour Water In',    pour: { emoji: '💧', name: 'Water Beaker',      jar: 'Dry Baking Powder' } },
    { id: 'yeast_dough',         label: 'Yeast + Warm Sugar',   img: 'prop-yeast-dough',     trigger: 'Pour Sugar In',    pour: { emoji: '🍬', name: 'Warm Sugar Cup',    jar: 'Resting Yeast' } }
  ];

  const TRY_THIS = [
    { title: '1. Physical vs. Chemical Heat Trap', text: 'Warm Kitchen Butter to 60 °C, then cool it back to 15 °C. Now do the same to Raw Egg at 80 °C, then cool it back. Which one stays changed forever?' },
    { title: '2. Baking Soda vs. Baking Powder', text: 'Leave the stove OFF (22 °C). Pour Baking Soda into Water, then pour Water onto Baking Powder. Why does only one fizz right away?' },
    { title: '3. Empty Space Test', text: 'Switch to Air in a Bag, turn on Empty-Space Tap, and push the Sealed Syringe. Where do the air particles go when you squish them?' }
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
    let poured = false;
    let engine = null;

    function destroy() {
      if (engine) { try { engine.destroy(); } catch (_) {} engine = null; }
    }

    function openExploreCoach(force) {
      if (!WAB.coach) return null;
      return WAB.coach.open({
        id: 'explore_kitchen',
        store,
        force,
        kicker: 'QUICK TRY-IT · EXPLORE KITCHEN',
        title: 'How to zoom inside food & pour ingredients',
        subtitle: 'Pick any experiment, drag/tap to pour ingredients together, and toggle the X-Ray lenses!',
        initialStatus: '👆 Tap either X-Ray lens button below (<strong>🧲 Pull-Lines</strong> or <strong>💨 Speed Trails</strong>) to preview what it reveals!',
        renderBody: (chHost, api) => {
          let tried = '';
          const paint = () => {
            chHost.innerHTML = `
              <div class="wab-coach-steps">
                <div class="wab-cstep done"><span>1</span> Pick a food</div>
                <div class="wab-cstep done"><span>2</span> Drag / tap to pour</div>
                <div class="wab-cstep ${tried ? 'done' : 'cur'}"><span>3</span> Try an X-Ray lens</div>
              </div>
              <div class="wab-coach-demo-box">
                <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:8px">
                  <button type="button" class="btn ${tried === 'pull' ? 'good' : !tried ? 'wab-step-pulse' : ''}" data-exlens="pull">🧲 Pull-Lines</button>
                  <button type="button" class="btn ${tried === 'speed' ? 'good' : !tried ? 'wab-step-pulse' : ''}" data-exlens="speed">💨 Speed Trails</button>
                  <button type="button" class="btn ${tried === 'probe' ? 'good' : ''}" data-exlens="probe">👆 Empty-Space Tap</button>
                </div>
                ${tried ? `<div class="wab-demo-note good">${
                  tried === 'pull' ? '<strong>🧲 Pull-Lines:</strong> Shows the invisible pull holding solid &amp; liquid particles together — watch them snap apart as you heat!' :
                  tried === 'speed' ? '<strong>💨 Speed Trails:</strong> Shows tiny motion tails so you can see particles zip faster when warm and slow down when cold!' :
                  '<strong>👆 Empty-Space Tap:</strong> Tap any dark gap in the jar to prove there is empty space (nothing!) between particles!'
                }</div>` : ''}
              </div>`;
            chHost.querySelectorAll('[data-exlens]').forEach(b => b.addEventListener('click', () => {
              tried = b.dataset.exlens;
              api.setDone(true, '✅ Awesome! Remember to drag or tap the pouring jug above the jar — press <strong>Got it — start!</strong>');
              paint();
            }));
          };
          paint();
        }
      });
    }

    function drawShell() {
      destroy();
      const spec = WAB.particles.SUBSTANCES[activeSub] || WAB.particles.SUBSTANCES.water;
      const item = KITCHEN_LAB_ITEMS.find(k => k.id === activeSub) || KITCHEN_LAB_ITEMS[0];
      const hasPour = !!item.pour;
      const hasSyringe = !!item.syringe;

      host.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Welcome to the <strong>Explore Kitchen</strong>! Pick any food, <strong>drag or click to pour</strong> ingredients straight into the X-Ray jar, and watch the particles really collide!')}
          <div class="sc-bench">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 6px">
                <p style="margin:0;font-weight:800">1. Choose a kitchen experiment:</p>
                <button type="button" class="btn soft mini lit-help-btn" id="expHowBtn">? How to do this</button>
              </div>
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
              ${hasPour ? `
                <div class="sc-pour-strip ${poured ? 'is-poured' : ''}">
                  <button type="button" class="sc-pour-source ${poured ? 'tipped' : ''}" id="scPourSourceBtn" ${poured ? 'disabled' : ''}>
                    <span class="sc-ps-emoji">${item.pour.emoji}</span>
                    <span>
                      <strong>${poured ? '✓ Poured In!' : esc(item.pour.name)}</strong>
                      <small>${poured ? 'Watch the particles collide below!' : 'Drag down or tap to pour into ' + esc(item.pour.jar) + ' ↓'}</small>
                    </span>
                  </button>
                  ${poured ? `<span class="sc-pour-badge">✓ Mixed!</span>` : `<span class="sc-pour-arrow">⤵</span>`}
                </div>
              ` : ''}

              <div class="sc-canvas-drop" id="scExpDropWrap">
                <canvas id="scExploreCanvas" class="sc-canvas" width="480" height="310"></canvas>
              </div>
              <div id="scExploreNote" class="q-fb info" style="margin-top:8px"></div>

              <div style="margin-top:10px">
                <label style="font-weight:800">🌡️ Temperature (${spec.minTemp} °C to ${spec.maxTemp} °C):</label>
                <div class="sc-slider-row">
                  <input type="range" id="scExpTempR" min="${spec.minTemp}" max="${spec.maxTemp}" value="${spec.defaultTemp}">
                  <input type="number" class="sc-num-input" id="scExpTempN" min="${spec.minTemp}" max="${spec.maxTemp}" value="${spec.defaultTemp}">
                  <span style="font-weight:800">°C</span>
                </div>
              </div>

              ${hasSyringe ? `
                <div style="margin-top:8px">
                  <label style="font-weight:800">💉 Push Sealed Syringe (0% to 100%):</label>
                  <div class="sc-slider-row">
                    <input type="range" id="scExpPlungeR" min="0" max="100" value="${Math.round(plunger * 100)}">
                    <input type="number" class="sc-num-input" id="scExpPlungeN" min="0" max="100" value="${Math.round(plunger * 100)}">
                    <span style="font-weight:800">%</span>
                  </div>
                </div>
              ` : ''}

              <div class="sc-toggle-row" style="margin-top:10px">
                ${item.trigger ? `<button type="button" class="btn primary" id="scExpActionBtn" ${hasPour && poured ? 'disabled' : ''}>${hasPour ? '🫗' : '⚡'} ${poured && hasPour ? 'Already Poured!' : esc(item.trigger)}</button>` : ''}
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
        if (hasPour && !poured) {
          noteEl.innerHTML = `<strong>Waiting to pour (${esc(item.pour.jar)} inside)</strong> — Drag or tap <strong>${esc(item.pour.name)}</strong> above to pour it in and watch the particles mix!`;
          return;
        }
        noteEl.innerHTML = `<strong>${esc(d.phase || '')}</strong> (${esc(d.change || '')}) — ${esc(d.note || '')}`;
      }

      engine = WAB.particles.create(host.querySelector('#scExploreCanvas'), {
        substance: activeSub,
        temp: spec.defaultTemp,
        showAttractions: showPull,
        showSpeedTrails: showSpeed,
        emptySpaceProbe: showProbe,
        syringeMode: activeSub === 'air_gas',
        separatedStart: hasPour && !poured,
        plunger: hasSyringe ? plunger : 0,
        dry: protectedApple,
        onChange: updateNote
      });
      updateNote(engine.getState());
      SC._exploreEngine = engine;

      function doPour() {
        if (poured) return;
        poured = true;
        SC.bistroSfx && SC.bistroSfx.play(activeSub.includes('soda_sour') || activeSub.includes('powder') ? 'fizz' : 'boil');
        engine.triggerReaction();
        const strip = host.querySelector('.sc-pour-strip');
        const btn = host.querySelector('#scPourSourceBtn');
        const act = host.querySelector('#scExpActionBtn');
        if (strip) strip.classList.add('is-poured');
        if (btn) {
          btn.classList.add('tipped');
          btn.disabled = true;
          btn.querySelector('strong').textContent = '✓ Poured In!';
          btn.querySelector('small').textContent = 'Watch the particles collide below!';
        }
        if (act) { act.disabled = true; act.textContent = '✓ Already Poured!'; }
        const st = engine.getState();
        journal && journal.addRun({
          title: `Explore: ${spec.name}`,
          sentence: st.description.note,
          chips: [`${st.temp} °C`, st.description.phase]
        });
      }

      // Pointer drag-or-tap on the Pour bottle/scoop above the canvas!
      const pourBtn = host.querySelector('#scPourSourceBtn');
      const dropWrap = host.querySelector('#scExpDropWrap');
      if (pourBtn && !poured) {
        pourBtn.addEventListener('pointerdown', (e) => {
          if (e.button && e.button !== 0) return;
          const sx = e.clientX, sy = e.clientY;
          let moved = false;
          let ghost = null;
          const onMove = (me) => {
            if (!moved && Math.hypot(me.clientX - sx, me.clientY - sy) > 6) {
              moved = true;
              ghost = document.createElement('div');
              ghost.className = 'bs-drag-ghost';
              ghost.innerHTML = `<span style="font-size:2rem">${item.pour.emoji}</span><strong style="font-size:.78rem">${esc(item.pour.name)}</strong>`;
              document.body.appendChild(ghost);
            }
            if (ghost) {
              ghost.style.left = `${me.clientX - 48}px`;
              ghost.style.top = `${me.clientY - 36}px`;
              if (dropWrap) {
                const r = dropWrap.getBoundingClientRect();
                dropWrap.classList.toggle('drag-over', me.clientX >= r.left && me.clientX <= r.right && me.clientY >= r.top && me.clientY <= r.bottom);
              }
            }
          };
          const onUp = (ue) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            if (dropWrap) dropWrap.classList.remove('drag-over');
            if (ghost) { ghost.remove(); ghost = null; }
            if (!moved) {
              doPour();
            } else if (dropWrap) {
              const r = dropWrap.getBoundingClientRect();
              if (ue.clientX >= r.left && ue.clientX <= r.right && ue.clientY >= r.top && ue.clientY <= r.bottom) doPour();
            }
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      }

      host.querySelectorAll('[data-esub]').forEach(b => b.addEventListener('click', () => {
        activeSub = b.dataset.esub;
        plunger = 0;
        protectedApple = false;
        poured = false;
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
          const st = engine.getState();
          journal && journal.addRun({ title: `Explore: ${spec.name}`, sentence: st.description.note, chips: [`${st.temp} °C`, st.description.phase] });
        } else {
          doPour();
        }
      });

      host.querySelector('#scExpResetBtn')?.addEventListener('click', () => {
        plunger = 0;
        protectedApple = false;
        poured = false;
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
      host.querySelector('#expHowBtn')?.addEventListener('click', () => openExploreCoach(true));
    }

    drawShell();
    if (host.isConnected) setTimeout(() => { if (host.isConnected) openExploreCoach(false); }, 140);
    return { destroy, openExploreCoach };
  }

  SC.explore = { render: renderExplore };
})(window);
