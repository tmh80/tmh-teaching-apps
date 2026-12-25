/* ==========================================================================
   Science Chef Academy — Chef Pat's Secret Bistro UI (Session 2)
   Two-piece open kitchen: Aim Picker, Main + Side Prep Stations with
   Class 1–6 reward unlocks, Cool-Down Undo Test, optional X-Ray Peek,
   animated Breath-of-the-Wild reveal modal, and Recipe Discovery Book.
   (Session 3 adds the 4-round Chef Pat Pitch + Tasting Card PDF.)
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  const { esc, toast } = WAB.core;

  const DIET_META = {
    meat:  { label: 'Meat',  cls: 'diet-meat',  emoji: '🍖' },
    veg:   { label: 'Veg',   cls: 'diet-veg',   emoji: '🥚' },
    vegan: { label: 'Vegan', cls: 'diet-vegan', emoji: '🌱' }
  };

  function art(key) {
    return (global.SC_ART && global.SC_ART[key]) || (SC.art ? SC.art(key) : '');
  }

  function renderStars(n) {
    const filled = Math.max(0, Math.min(3, n || 0));
    return '★'.repeat(filled) + '☆'.repeat(3 - filled);
  }

  function defaultPiece(role, foodId, stationId, heatId, timeId) {
    return { foodId, role, stationId, prepId: 'whole', helperId: 'none', heatId, timeId };
  }

  function render(host, opts) {
    const B = SC.bistroData;
    const sfx = SC.bistroSfx;
    const store = opts.store;
    const identity = opts.identity;
    const onOpenClass = opts.onOpenClass || (() => {});

    let destroyed = false;
    let activeRevealTimer = null;

    // Load or seed persistent kitchen state
    function loadState() {
      const saved = store.get('bistro.state', null);
      if (saved && saved.main && saved.side) return saved;
      return {
        aimId: 'contrast',
        main: defaultPiece('main', 'egg', 'pan', 'medium', '300'),
        side: defaultPiece('side', 'butter', 'pan', 'low', '60'),
        activeSlot: 'main', // mobile-friendly tab switcher
        openedAnyway: false
      };
    }

    let state = loadState();
    function saveState() { store.set('bistro.state', state); }

    function getDiscoveries() { return store.get('bistro.discoveries', []); }
    function getHistory() { return store.get('bistro.history', []); }

    function getProgress() {
      const user = (identity && identity.getUser) ? identity.getUser() : {};
      const unlocked = B.getUnlocked(store);
      if (user.teacher) {
        unlocked.bistroOpen = true;
      }
      return { user, unlocked };
    }

    function ensureUnlockedSelection(unlocked) {
      const foodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const stIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const hIds = new Set(unlocked.unlockedHelpers.map(h => h.id));
      ['main', 'side'].forEach(slot => {
        const cfg = state[slot];
        if (!foodIds.has(cfg.foodId)) {
          const fallback = unlocked.unlockedFoods.find(f => f.role === slot);
          if (fallback) cfg.foodId = fallback.id;
        }
        if (!stIds.has(cfg.stationId)) cfg.stationId = 'pan';
        if (!hIds.has(cfg.helperId)) cfg.helperId = 'none';
      });
    }

    function checkNewCrate(unlocked) {
      const seen = Number(store.get('bistro.seenMaxClass', 0));
      if (unlocked.bistroOpen && unlocked.maxClass > seen) {
        store.set('bistro.seenMaxClass', unlocked.maxClass);
        if (seen >= 1 || unlocked.maxClass >= 2) {
          const freshFoods = B.FOODS.filter(f => f.unlockClass > seen && f.unlockClass <= unlocked.maxClass);
          const freshStations = B.STATIONS.filter(s => s.unlockClass > seen && s.unlockClass <= unlocked.maxClass);
          const freshHelpers = B.HELPERS.filter(h => h.unlockClass > seen && h.unlockClass <= unlocked.maxClass);
          if (freshFoods.length || freshStations.length || freshHelpers.length) {
            return { classNum: unlocked.maxClass, foods: freshFoods, stations: freshStations, helpers: freshHelpers };
          }
        }
      }
      return null;
    }

    function showCrateModal(crate) {
      sfx && sfx.play('unlock');
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';
      modal.innerHTML = `
        <div class="bs-crate-card">
          <div class="bs-crate-badge">📦 NEW PANTRY CRATE!</div>
          <h2>Unlocked from Class ${crate.classNum}!</h2>
          <p class="bs-muted">Chef Pat just stocked your Secret Bistro with fresh tools and ingredients:</p>
          <div class="bs-crate-grid">
            ${crate.foods.map(f => `<div class="bs-crate-item"><img src="${art(f.sprites.cooked)}" alt="${esc(f.name)}"><span>${esc(f.name)}</span></div>`).join('')}
            ${crate.stations.map(s => `<div class="bs-crate-item">${s.icon ? `<img src="${art(s.icon)}" alt="">` : `<div class="bs-big-emoji">${s.emoji}</div>`}<span>${esc(s.label)}</span></div>`).join('')}
            ${crate.helpers.map(h => `<div class="bs-crate-item"><div class="bs-big-emoji">${h.emoji}</div><span>${esc(h.label)}</span></div>`).join('')}
          </div>
          <button type="button" class="btn primary" id="bsCrateOk">Awesome, let’s cook! →</button>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector('#bsCrateOk').addEventListener('click', () => modal.remove());
    }

    function renderPieceCard(slot, unlocked) {
      const cfg = state[slot];
      const roleTitle = slot === 'main' ? '🍽️ Main Dish' : '🥗 Side Dish';
      const roleFoods = B.FOODS.filter(f => f.role === slot);
      const curFood = B.getFood(cfg.foodId);
      const curStation = B.getStation(cfg.stationId);
      const curPrep = B.getPrep(cfg.prepId);
      const curHelper = B.getHelper(cfg.helperId);
      const curTime = B.getTime(cfg.timeId);
      const timeIdx = Math.max(0, B.TIMES.findIndex(t => t.id === cfg.timeId));
      const previewSim = B.simulatePiece(cfg);
      const unlockedFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const unlockedStIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const unlockedHelperIds = new Set(unlocked.unlockedHelpers.map(h => h.id));

      return `
        <div class="bs-piece-card ${slot === 'main' ? 'bs-main-card' : 'bs-side-card'}">
          <div class="bs-piece-head">
            <h3>${roleTitle}</h3>
            <span class="bs-diet-pill ${DIET_META[curFood.diet].cls}">${DIET_META[curFood.diet].emoji} ${DIET_META[curFood.diet].label}</span>
          </div>

          <div class="bs-preview-stage">
            <div class="bs-preview-plate-wrap">
              <img class="bs-preview-plate" src="${art('bistro-plate')}" alt="">
              <img class="bs-preview-food" src="${art(curPrep.id === 'whole' ? curFood.sprites.raw : curFood.sprites.prepped)}" alt="${esc(curFood.name)}">
            </div>
            <div class="bs-preview-info">
              <div class="bs-food-title">${esc(curFood.name)}</div>
              <p class="bs-food-tag">${esc(curFood.tagline)}</p>
              <div class="bs-live-chips">
                <span>${curStation.emoji} ${esc(curStation.label)}</span>
                <span>${curPrep.emoji} ${esc(curPrep.label)}</span>
                <span>⏱ ${esc(curTime.label)}</span>
                ${curStation.usesHeat ? `<span>${previewSim.heat.emoji} ${esc(previewSim.heat.label)}</span>` : `<span>❄️ Stove OFF</span>`}
              </div>
            </div>
          </div>

          <div class="bs-sublabel">1. Pick a ${slot === 'main' ? 'Main' : 'Side'}</div>
          <div class="bs-food-grid">
            ${roleFoods.map(f => {
              const isOpen = unlockedFoodIds.has(f.id);
              const isSel = f.id === cfg.foodId;
              const dm = DIET_META[f.diet];
              return `<button type="button" class="bs-food-btn ${isSel ? 'sel' : ''} ${isOpen ? '' : 'locked'}" data-slot="${slot}" data-food="${f.id}" ${isOpen ? '' : 'disabled'} title="${isOpen ? esc(f.tagline) : `Complete Class ${f.unlockClass} to unlock!`}">
                <img src="${art(f.sprites.raw)}" alt="">
                <span class="bs-fb-name">${esc(f.name)}</span>
                <span class="bs-fb-meta">${isOpen ? dm.emoji : `🔒 Cl.${f.unlockClass}`}</span>
              </button>`;
            }).join('')}
          </div>

          <div class="bs-controls-row">
            <div class="bs-ctrl-group">
              <div class="bs-sublabel">2. Prep Step</div>
              <div class="bs-chip-row">
                ${B.PREPS.filter(p => curFood.prepOptions.includes(p.id)).map(p =>
                  `<button type="button" class="bs-chip ${cfg.prepId === p.id ? 'sel' : ''}" data-slot="${slot}" data-prep="${p.id}" title="${esc(p.note)}">${p.emoji} ${esc(p.label)}</button>`
                ).join('')}
              </div>
            </div>

            <div class="bs-ctrl-group">
              <div class="bs-sublabel">3. Station</div>
              <div class="bs-chip-row">
                ${B.STATIONS.map(st => {
                  const open = unlockedStIds.has(st.id);
                  return `<button type="button" class="bs-chip ${cfg.stationId === st.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="${slot}" data-station="${st.id}" ${open ? '' : 'disabled'} title="${open ? esc(st.desc) : `Complete Class ${st.unlockClass} to unlock!`}">${open ? st.emoji : '🔒'} ${esc(st.label)}${open ? '' : ` (Cl.${st.unlockClass})`}</button>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="bs-ctrl-group">
            <div class="bs-sublabel">4. Add a Helper <span class="bs-hint">(optional)</span></div>
            <div class="bs-chip-row">
              ${B.HELPERS.map(h => {
                const open = unlockedHelperIds.has(h.id);
                return `<button type="button" class="bs-chip ${cfg.helperId === h.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="${slot}" data-helper="${h.id}" ${open ? '' : 'disabled'} title="${open ? esc(h.desc) : `Complete Class ${h.unlockClass} to unlock!`}">${open ? h.emoji : '🔒'} ${esc(h.label)}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="bs-controls-row bs-heat-time-row">
            <div class="bs-ctrl-group">
              <div class="bs-sublabel">5. Heat Dial</div>
              ${curStation.usesHeat ? `
                <div class="bs-chip-row">
                  ${B.HEATS.map(h =>
                    `<button type="button" class="bs-chip bs-heat-${h.id} ${cfg.heatId === h.id ? 'sel' : ''}" data-slot="${slot}" data-heat="${h.id}">${h.emoji} ${esc(h.label)}</button>`
                  ).join('')}
                </div>
              ` : `<div class="bs-cold-note">❄️ Cold station — stove stays OFF!</div>`}
            </div>

            <div class="bs-ctrl-group">
              <div class="bs-sublabel">6. Time: <strong>${esc(curTime.label)}</strong></div>
              <input type="range" class="bs-time-slider" min="0" max="${B.TIMES.length - 1}" step="1" value="${timeIdx}" data-slot="${slot}" data-time-slider aria-label="Cooking time for ${roleTitle}">
              <div class="bs-time-ticks">
                ${B.TIMES.map(t => `<button type="button" class="bs-tick ${cfg.timeId === t.id ? 'sel' : ''}" data-slot="${slot}" data-time="${t.id}">${esc(t.label)}</button>`).join('')}
              </div>
            </div>
          </div>

          ${curHelper.id !== 'none' ? `<div class="bs-helper-note">${curHelper.emoji} <strong>${esc(curHelper.label)}:</strong> ${esc(curHelper.desc)}</div>` : ''}
        </div>
      `;
    }

    function openDiscoveryBook(initialTab) {
      const earned = new Set(getDiscoveries());
      const history = getHistory();
      let tab = initialTab || 'discoveries';

      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';

      function paint() {
        modal.innerHTML = `
          <div class="bs-book-card">
            <div class="bs-book-head">
              <div>
                <h2 style="margin:0">📖 Bistro Recipe &amp; Discovery Book</h2>
                <p class="bs-muted" style="margin:2px 0 0">${earned.size} of ${B.DISCOVERIES.length} kitchen discoveries found · ${history.length} plates saved</p>
              </div>
              <button type="button" class="btn mini" id="bsBookClose">✕ Close</button>
            </div>
            <div class="bs-book-tabs">
              <button type="button" class="bs-chip ${tab === 'discoveries' ? 'sel' : ''}" data-btab="discoveries">🏅 Discoveries (${earned.size}/${B.DISCOVERIES.length})</button>
              <button type="button" class="bs-chip ${tab === 'log' ? 'sel' : ''}" data-btab="log">🍽️ Plate Log (${history.length})</button>
            </div>
            ${tab === 'discoveries' ? `
              <div class="bs-disc-grid">
                ${B.DISCOVERIES.map(d => {
                  const ok = earned.has(d.id);
                  return `<div class="bs-disc-card ${ok ? 'earned' : 'hidden-disc'}">
                    <div class="bs-disc-emoji">${ok ? d.emoji : '❓'}</div>
                    <div class="bs-disc-title">${ok ? esc(d.title) : 'Mystery Discovery'}</div>
                    <div class="bs-disc-desc">${esc(d.desc)}</div>
                  </div>`;
                }).join('')}
              </div>
            ` : `
              ${history.length === 0 ? `<div class="bs-empty-log">No plates cooked yet — hit <strong>Cook &amp; Reveal My Dish!</strong> to start your log.</div>` : `
                <div class="bs-log-list">
                  ${history.map(item => `
                    <div class="bs-log-row">
                      <div class="bs-log-thumb">
                        <img src="${art('bistro-plate')}" alt="" class="bs-lt-plate">
                        <img src="${art(item.mainSprite)}" alt="" class="bs-lt-main">
                        <img src="${art(item.sideSprite)}" alt="" class="bs-lt-side">
                      </div>
                      <div class="bs-log-info">
                        <div class="bs-log-name">${esc(item.dishName)}</div>
                        <div class="bs-log-meta">${esc(item.aimTitle)} · ${esc(item.mainChange)} + ${esc(item.sideChange)} · Aim ${renderStars(item.stars.aim)}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            `}
          </div>
        `;
        modal.querySelector('#bsBookClose').addEventListener('click', () => modal.remove());
        modal.querySelectorAll('[data-btab]').forEach(btn => btn.addEventListener('click', () => {
          tab = btn.dataset.btab;
          paint();
        }));
      }
      paint();
      modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }

    function openRevealModal(plate) {
      // Save discoveries + history right away
      const prevDisc = getDiscoveries();
      const newDiscIds = plate.discoveries.filter(id => !prevDisc.includes(id));
      if (newDiscIds.length) store.set('bistro.discoveries', [...prevDisc, ...newDiscIds]);

      const histEntry = {
        at: Date.now(),
        dishName: plate.dishName,
        aimId: plate.aim.id,
        aimTitle: plate.aim.title,
        dubious: plate.dubious,
        stars: plate.stars,
        mainSprite: plate.main.spriteKey,
        sideSprite: plate.side.spriteKey,
        mainChange: plate.main.changeType,
        sideChange: plate.side.changeType,
        mainCfg: Object.assign({}, state.main),
        sideCfg: Object.assign({}, state.side),
        undoTested: false,
        xrayUsed: false
      };
      store.set('bistro.lastPlate', histEntry);
      const nextHist = [histEntry, ...getHistory()].slice(0, 20);
      store.set('bistro.history', nextHist);

      // Play cooking station sound
      const mainSt = B.getStation(state.main.stationId);
      sfx && sfx.play(mainSt.sfx || 'sizzle');

      let showUndo = false;
      let showXray = false;

      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg bs-reveal-bg';
      document.body.appendChild(modal);

      // Phase 1: Suspenseful rattle
      modal.innerHTML = `
        <div class="bs-suspense-card">
          <div class="bs-suspense-icon">
            ${mainSt.icon ? `<img src="${art(mainSt.icon)}" alt="">` : `<div style="font-size:4rem">${mainSt.emoji}</div>`}
          </div>
          <div class="bs-suspense-text">Cooking your dish…</div>
          <div class="bs-suspense-sub">${esc(plate.main.food.name)} + ${esc(plate.side.food.name)}</div>
        </div>
      `;

      function paintReveal() {
        const fxList = [...new Set([...plate.main.fxKeys, ...plate.side.fxKeys])].slice(0, 3);
        const newDiscObjs = newDiscIds.map(id => B.DISCOVERIES.find(d => d.id === id)).filter(Boolean);
        modal.innerHTML = `
          <div class="bs-reveal-card ${plate.dubious ? 'is-dubious' : 'is-tasty'}">
            <button type="button" class="bs-x-close" id="bsRevClose" aria-label="Close reveal">✕</button>

            <div class="bs-reveal-banner">
              <div class="bs-reveal-kicker">${plate.dubious ? '💨 OH NO… A DUBIOUS DISH!' : '✨ DISH COMPLETE!'}</div>
              <h2 class="bs-dish-name">${esc(plate.dishName)}</h2>
            </div>

            <div class="bs-reveal-stage">
              <div class="bs-sunburst-wrap ${plate.dubious ? 'dubious-spin' : ''}">
                <img class="bs-sunburst" src="${art(plate.dubious ? 'bistro-fx-dubious' : 'bistro-sunburst')}" alt="">
              </div>
              <div class="bs-hero-plate-comp">
                <img class="bs-hp-plate" src="${art('bistro-plate')}" alt="Diner plate">
                <img class="bs-hp-main" src="${art(plate.main.spriteKey)}" alt="${esc(plate.main.food.name)}">
                <img class="bs-hp-side" src="${art(plate.side.spriteKey)}" alt="${esc(plate.side.food.name)}">
                ${fxList.map((k, i) => `<img class="bs-hp-fx bs-hp-fx-${i}" src="${art(k)}" alt="">`).join('')}
              </div>
              <img class="bs-chef-react" src="${art(plate.chefMood)}" alt="Chef Pat reaction">
            </div>

            <div class="bs-pip-strip">
              <img src="${art('bistro-pip-judge')}" alt="Sous-Chef Pip">
              <div><strong>Pip says:</strong> ${esc(plate.pipLine)}</div>
            </div>

            <div class="bs-stats-row">
              <div class="bs-stat-box"><span>Aim Match</span><strong>${renderStars(plate.stars.aim)}</strong></div>
              <div class="bs-stat-box"><span>Science Mix</span><strong>${renderStars(plate.stars.science)}</strong></div>
              <div class="bs-stat-box"><span>Creativity</span><strong>${renderStars(plate.stars.creativity)}</strong></div>
            </div>

            <div class="bs-aim-result ${plate.aimRes.ok ? 'good' : 'warn'}">
              ${plate.aimRes.ok ? '✅' : '🎯'} <strong>${esc(plate.aim.title)}:</strong> ${esc(plate.aimRes.note)}
            </div>

            ${newDiscObjs.length ? `
              <div class="bs-new-disc-bar">
                🎉 <strong>New Discovery!</strong>
                ${newDiscObjs.map(d => `<span class="bs-new-disc-chip">${d.emoji} ${esc(d.title)}</span>`).join('')}
              </div>
            ` : ''}

            <div class="bs-tool-btns">
              <button type="button" class="btn ${showUndo ? 'primary' : ''}" id="bsUndoBtn">❄️ Cool It Back Down (Undo Test)</button>
              <button type="button" class="btn ${showXray ? 'primary' : ''}" id="bsXrayBtn">🥽 ${showXray ? 'Hide' : 'Peek with'} X-Ray Goggles</button>
            </div>

            ${showUndo ? `
              <div class="bs-science-cards">
                <div class="bs-sci-card ${plate.main.reversible ? 'rev-yes' : 'rev-no'}">
                  <div class="bs-sci-head">${plate.main.reversible ? '↩️ Can Undo!' : '🔒 Cannot Undo'} · ${esc(plate.main.food.name)}</div>
                  <p>${esc(plate.main.undoMsg)}</p>
                  <div class="bs-mass-note">⚖️ Mass: ${plate.main.massBeforeG} g → ${plate.main.massAfterG} g</div>
                </div>
                <div class="bs-sci-card ${plate.side.reversible ? 'rev-yes' : 'rev-no'}">
                  <div class="bs-sci-head">${plate.side.reversible ? '↩️ Can Undo!' : '🔒 Cannot Undo'} · ${esc(plate.side.food.name)}</div>
                  <p>${esc(plate.side.undoMsg)}</p>
                  <div class="bs-mass-note">⚖️ Mass: ${plate.side.massBeforeG} g → ${plate.side.massAfterG} g</div>
                </div>
              </div>
            ` : ''}

            ${showXray ? `
              <div class="bs-science-cards">
                <div class="bs-sci-card bs-xray-card">
                  <div class="bs-sci-head">🥽 Particle View · ${esc(plate.main.food.name)} (${esc(plate.main.changeType)})</div>
                  <p><strong>Before:</strong> ${esc(plate.main.particles.before)}<br><strong>After:</strong> ${esc(plate.main.particles.after)}</p>
                  <div class="bs-rule-note">💡 ${esc(plate.main.particles.rule)}</div>
                </div>
                <div class="bs-sci-card bs-xray-card">
                  <div class="bs-sci-head">🥽 Particle View · ${esc(plate.side.food.name)} (${esc(plate.side.changeType)})</div>
                  <p><strong>Before:</strong> ${esc(plate.side.particles.before)}<br><strong>After:</strong> ${esc(plate.side.particles.after)}</p>
                  <div class="bs-rule-note">💡 ${esc(plate.side.particles.rule)}</div>
                </div>
              </div>
            ` : ''}

            <div class="bs-reveal-actions">
              <button type="button" class="btn primary" id="bsPitchBtn">🎤 Pitch to Chef Pat (Coming in Session 3)</button>
              <button type="button" class="btn" id="bsRevBookBtn">📖 Discovery Book</button>
              <button type="button" class="btn" id="bsCookAgainBtn">🔄 Cook Another Plate</button>
            </div>
          </div>
        `;

        modal.querySelector('#bsRevClose').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsCookAgainBtn').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsRevBookBtn').addEventListener('click', () => openDiscoveryBook('discoveries'));
        modal.querySelector('#bsUndoBtn').addEventListener('click', () => {
          showUndo = !showUndo;
          if (showUndo) {
            histEntry.undoTested = true;
            store.set('bistro.lastPlate', histEntry);
            sfx && sfx.play('tick');
          }
          paintReveal();
        });
        modal.querySelector('#bsXrayBtn').addEventListener('click', () => {
          showXray = !showXray;
          if (showXray) {
            histEntry.xrayUsed = true;
            store.set('bistro.lastPlate', histEntry);
            sfx && sfx.play('tick');
          }
          paintReveal();
        });
        modal.querySelector('#bsPitchBtn').addEventListener('click', () => {
          toast('Your plate is saved! Session 3 adds Chef Pat’s 4-round Pitch & Tasting Card PDF.', 'info');
        });
      }

      activeRevealTimer = setTimeout(() => {
        if (destroyed || !modal.isConnected) return;
        sfx && sfx.play(plate.dubious ? 'dubious' : 'reveal');
        paintReveal();
        // Refresh discovery count badge in background
        paint();
      }, 650);
    }

    function bindEvents(unlocked) {
      host.querySelector('#bsSfxToggle')?.addEventListener('click', () => {
        if (sfx) {
          sfx.toggle();
          paint();
        }
      });
      host.querySelector('#bsBookBtn')?.addEventListener('click', () => openDiscoveryBook('discoveries'));
      host.querySelector('#bsOpenAnywayBtn')?.addEventListener('click', () => {
        state.openedAnyway = true;
        saveState();
        paint();
      });
      host.querySelector('#bsGoClass1Btn')?.addEventListener('click', () => onOpenClass('class1_pantry'));
      host.querySelector('#bsTeacherUnlockBtn')?.addEventListener('click', () => {
        const next = !store.get('bistro.unlockAll', false);
        store.set('bistro.unlockAll', next);
        toast(next ? 'All 16 Bistro foods, stations, and helpers unlocked!' : 'Reset to normal Class 1–6 progression.', 'info');
        paint();
      });

      host.querySelectorAll('[data-aim]').forEach(btn => btn.addEventListener('click', () => {
        state.aimId = btn.dataset.aim;
        sfx && sfx.play('tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-slot-tab]').forEach(btn => btn.addEventListener('click', () => {
        state.activeSlot = btn.dataset.slotTab;
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-food]').forEach(btn => btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        const food = B.getFood(btn.dataset.food);
        state[slot].foodId = food.id;
        if (!food.prepOptions.includes(state[slot].prepId)) state[slot].prepId = food.prepOptions[0];
        sfx && sfx.play('tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-prep]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].prepId = btn.dataset.prep;
        sfx && sfx.play(btn.dataset.prep === 'chopped' ? 'chop' : 'tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-station]').forEach(btn => btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        const st = B.getStation(btn.dataset.station);
        state[slot].stationId = st.id;
        if (!st.usesHeat) state[slot].heatId = 'off';
        else if (state[slot].heatId === 'off') state[slot].heatId = 'medium';
        sfx && sfx.play('tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-helper]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].helperId = btn.dataset.helper;
        sfx && sfx.play('tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-heat]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].heatId = btn.dataset.heat;
        sfx && sfx.play('tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-time]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].timeId = btn.dataset.time;
        sfx && sfx.play('tick');
        saveState();
        paint();
      }));

      host.querySelectorAll('[data-time-slider]').forEach(slider => slider.addEventListener('input', () => {
        const t = B.TIMES[Number(slider.value)] || B.TIMES[2];
        state[slider.dataset.slot].timeId = t.id;
        saveState();
        paint();
      }));

      host.querySelector('#bsCookBtn')?.addEventListener('click', () => {
        const plate = B.simulatePlate(state.main, state.side, state.aimId);
        openRevealModal(plate);
      });

      host.querySelector('#bsSurpriseBtn')?.addEventListener('click', () => {
        const mains = unlocked.unlockedFoods.filter(f => f.role === 'main');
        const sides = unlocked.unlockedFoods.filter(f => f.role === 'side');
        const sts = unlocked.unlockedStations;
        const hs = unlocked.unlockedHelpers;
        const pick = arr => arr[Math.floor(Math.random() * arr.length)];
        const mFood = pick(mains);
        const sFood = pick(sides);
        const mSt = pick(sts);
        const sSt = pick(sts);
        state.main = {
          foodId: mFood.id, role: 'main', stationId: mSt.id,
          prepId: pick(mFood.prepOptions), helperId: pick(hs).id,
          heatId: mSt.usesHeat ? pick(B.HEATS.slice(1)).id : 'off',
          timeId: pick(B.TIMES).id
        };
        state.side = {
          foodId: sFood.id, role: 'side', stationId: sSt.id,
          prepId: pick(sFood.prepOptions), helperId: pick(hs).id,
          heatId: sSt.usesHeat ? pick(B.HEATS.slice(1)).id : 'off',
          timeId: pick(B.TIMES).id
        };
        sfx && sfx.play('unlock');
        saveState();
        paint();
        toast('Chef Pat rolled a surprise two-piece combo!', 'info');
      });
    }

    function paint() {
      if (destroyed) return;
      const { user, unlocked } = getProgress();
      ensureUnlockedSelection(unlocked);
      const discs = getDiscoveries();
      const canEnter = unlocked.bistroOpen || state.openedAnyway;
      const curAim = B.getAim(state.aimId);

      const newCrate = canEnter ? checkNewCrate(unlocked) : null;

      if (!canEnter) {
        host.innerHTML = `
          <div class="bs-hero-banner" style="background-image:url('${art('bistro-backdrop')}')">
            <div class="bs-hero-scrim">
              <div class="bs-lock-card">
                <img src="${art('bistro-pat-skeptic')}" alt="Chef Pat">
                <div>
                  <h2>🔒 Chef Pat’s Secret Bistro</h2>
                  <p>Finish <strong>Class 1: The Pantry</strong> to unlock the Bistro — and unlock more ingredients, stations, and helpers after every class!</p>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
                    <button type="button" class="btn primary" id="bsGoClass1Btn">🚀 Start Class 1: The Pantry</button>
                    <button type="button" class="btn" id="bsOpenAnywayBtn">Open Bistro anyway</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        bindEvents(unlocked);
        return;
      }

      const mainFood = B.getFood(state.main.foodId);
      const sideFood = B.getFood(state.side.foodId);
      const soundMuted = sfx ? sfx.isMuted() : true;

      host.innerHTML = `
        <div class="bs-shell">
          <div class="bs-hero-banner" style="background-image:url('${art('bistro-backdrop')}')">
            <div class="bs-hero-scrim">
              <div class="bs-hero-top">
                <div class="bs-hero-title-wrap">
                  <img class="bs-hero-pat" src="${art('bistro-pat-kiss')}" alt="Chef Pat">
                  <div>
                    <div class="bs-kicker">Open-Ended Kitchen · Two-Piece Meal Challenge</div>
                    <h1>🍽️ Chef Pat’s Secret Bistro</h1>
                  </div>
                </div>
                <div class="bs-hero-actions">
                  <span class="bs-stat-pill">🧺 ${unlocked.unlockedFoods.length}/${B.FOODS.length} Foods</span>
                  <button type="button" class="btn mini" id="bsBookBtn">📖 Discoveries (${discs.length}/${B.DISCOVERIES.length})</button>
                  <button type="button" class="btn mini ${soundMuted ? '' : 'primary'}" id="bsSfxToggle">${soundMuted ? '🔇 Sound Off' : '🔊 Sound On'}</button>
                  ${user.teacher ? `<button type="button" class="btn mini" id="bsTeacherUnlockBtn">${unlocked.unlockAll ? '🔒 Test Normal Unlocks' : '🔓 Unlock All (Teacher)'}</button>` : ''}
                </div>
              </div>
              ${unlocked.nextRewards ? `
                <div class="bs-next-crate">
                  📦 <strong>Next Pantry Crate (Class ${unlocked.nextRewards.classNum}):</strong>
                  ${[...unlocked.nextRewards.foods.map(f => f.name), ...unlocked.nextRewards.stations.map(s => s.label), ...unlocked.nextRewards.helpers.map(h => h.label)].join(' · ')}
                </div>
              ` : `<div class="bs-next-crate bs-all-unlocked">🏆 All 16 Bistro foods, stations, and helpers unlocked!</div>`}
            </div>
          </div>

          <section class="bs-aim-section">
            <div class="bs-sec-head">
              <h2>Step 1 · Pick Your Aim</h2>
              <span class="bs-muted">Current ticket: <strong>${curAim.emoji} ${esc(curAim.title)}</strong></span>
            </div>
            <div class="bs-aim-grid">
              ${B.AIMS.map(a => `
                <button type="button" class="bs-aim-card ${state.aimId === a.id ? 'sel' : ''}" data-aim="${a.id}">
                  <span class="bs-aim-emoji">${a.emoji}</span>
                  <strong>${esc(a.title)}</strong>
                  <span>${esc(a.desc)}</span>
                </button>
              `).join('')}
            </div>
          </section>

          <section class="bs-kitchen-section">
            <div class="bs-sec-head">
              <h2>Step 2 · Prep Your Two-Piece Plate</h2>
              <button type="button" class="btn mini" id="bsSurpriseBtn">🎲 Surprise Me</button>
            </div>
            <div class="bs-mobile-slot-tabs">
              <button type="button" class="bs-chip ${state.activeSlot === 'main' ? 'sel' : ''}" data-slot-tab="main">🍽️ Main: ${esc(mainFood.name)}</button>
              <button type="button" class="bs-chip ${state.activeSlot === 'side' ? 'sel' : ''}" data-slot-tab="side">🥗 Side: ${esc(sideFood.name)}</button>
            </div>
            <div class="bs-two-col" data-active-slot="${state.activeSlot}">
              ${renderPieceCard('main', unlocked)}
              ${renderPieceCard('side', unlocked)}
            </div>
          </section>

          <div class="bs-cook-bar">
            <div class="bs-cook-summary">
              <div class="bs-mini-plate">
                <img src="${art('bistro-plate')}" alt="" class="bs-mp-plate">
                <img src="${art(mainFood.sprites.raw)}" alt="" class="bs-mp-main">
                <img src="${art(sideFood.sprites.raw)}" alt="" class="bs-mp-side">
              </div>
              <div>
                <div class="bs-cs-title">${esc(mainFood.name)} + ${esc(sideFood.name)}</div>
                <div class="bs-cs-sub">${curAim.emoji} ${esc(curAim.title)} · Ready to cook!</div>
              </div>
            </div>
            <button type="button" class="btn primary bs-cook-btn" id="bsCookBtn">🍽️ Cook &amp; Reveal My Dish!</button>
          </div>
        </div>
      `;

      bindEvents(unlocked);
      if (newCrate) {
        setTimeout(() => { if (!destroyed) showCrateModal(newCrate); }, 180);
      }
    }

    paint();

    const api = {
      refresh: paint,
      getState: () => state,
      openDiscoveryBook,
      cookNow: () => openRevealModal(B.simulatePlate(state.main, state.side, state.aimId)),
      destroy: () => {
        destroyed = true;
        if (activeRevealTimer) clearTimeout(activeRevealTimer);
      }
    };
    global.__bistro = api;
    return api;
  }

  SC.bistro = { render };
})(window);
