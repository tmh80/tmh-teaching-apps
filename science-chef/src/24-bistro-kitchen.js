/* ==========================================================================
   Science Chef Academy — Chef Pat's Secret Bistro UI (v2: Real Diner Upgrade)
   - Main Dish (Base + up to 2 Mix-Ins -> real recipes like Spanish Omelette,
     Meat & Potato Pie, Cheesy Toastie, Cheeseburger, Veggie Pizza, etc.)
   - Real Side Dish (Crispy Chips, Veggie Medley, Apple Slices, Side Toast)
   - Optional Drink / Treat (Fizzy Lemonade, Berry Ice Slush, Hot Chocolate)
   - Interactive Drag-and-Drop Cooking Bench (Pan, Open/Close Oven, Pot,
     Stand Mixer Bowl, Chopping Board) with live Doneness Bar & animations
   - Animated BoTW Reveal with bespoke hero dish + side + drink sprites
   - 4-Round Chef Pat Comic Pitch + Verdict Stamp + 2-Page Tasting Card PDF
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  const { esc, toast, slugFile } = WAB.core;

  const DIET_META = {
    meat:  { label: 'Meat',  cls: 'diet-meat',  emoji: '🍖' },
    veg:   { label: 'Veg',   cls: 'diet-veg',   emoji: '🥚' },
    vegan: { label: 'Vegan', cls: 'diet-vegan', emoji: '🌱' }
  };

  const CHANGE_OPTIONS = [
    { id: 'physical', label: 'Physical change', emoji: '↩️', sub: 'Same stuff, can often undo' },
    { id: 'chemical', label: 'Chemical change', emoji: '🧪', sub: 'Brand-new stuff, cannot undo' },
    { id: 'none',     label: 'No real change',  emoji: '⏸️', sub: 'Still raw / unchanged' }
  ];

  const KEY_SAMPLE_RECORD = {
    at: 0,
    aimId: 'contrast',
    mainCfg: { foodId: 'bread', role: 'main', mixIns: ['cheese'], stationId: 'pan', prepId: 'whole', helperId: 'none', heatId: 'medium', timeId: '60' },
    sideCfg: { foodId: 'potato', role: 'side', stationId: 'oven', prepId: 'chopped', helperId: 'oil', heatId: 'medium', timeId: '300' },
    drinkCfg: { foodId: 'fizzcup', role: 'side', stationId: 'bowl', prepId: 'mixed', helperId: 'soda', heatId: 'off', timeId: '60' },
    undoTested: true,
    xrayUsed: true,
    pitch: {
      answers: {
        r1Hit: 'yes',
        r1Note: 'Yes! The bread toasted golden brown while the cheese melted gooey and my potato chips crisped up.',
        r2MainType: 'chemical',
        r2SideType: 'chemical',
        r2Clues: ['state_change', 'undo_yes', 'perm_colour', 'undo_no', 'new_gas'],
        r3Why: 'Heat made the cheese particles move faster and weaken their pull on each other so it melted (a physical change that cools back solid). Heat toasted the bread into a new substance we cannot undo (a chemical change). Baking soda + sour lemon made cold gas bubbles in my lemonade!',
        r4WhatIf: 'If I chopped the potato into smaller pieces, heat would reach inside faster so the chips would brown sooner and burn faster on High heat.'
      }
    }
  };

  function art(key) {
    return (global.SC_ART && global.SC_ART[key]) || (SC.art ? SC.art(key) : '');
  }

  function renderStars(n) {
    const filled = Math.max(0, Math.min(3, n || 0));
    return '★'.repeat(filled) + '☆'.repeat(3 - filled);
  }

  function defaultMain() {
    return { foodId: 'egg', role: 'main', mixIns: ['potato'], stationId: 'pan', prepId: 'whole', helperId: 'none', heatId: 'medium', timeId: '300' };
  }
  function defaultSide() {
    return { foodId: 'apple', role: 'side', stationId: 'air', prepId: 'chopped', helperId: 'none', heatId: 'off', timeId: '300' };
  }
  function defaultDrink() {
    return { foodId: 'berryice', role: 'side', stationId: 'air', prepId: 'whole', helperId: 'none', heatId: 'off', timeId: '60' };
  }

  function buildFullPlate(record) {
    const B = SC.bistroData;
    if (!record || !record.mainCfg || !record.sideCfg) return null;
    return B.simulatePlate(record.mainCfg, record.sideCfg, record.aimId || 'contrast', record.drinkCfg || null);
  }

  function wordCount(str) {
    return String(str || '').trim().split(/\s+/).filter(Boolean).length;
  }

  function matchedWordsFor(plate, text) {
    const low = String(text || '').toLowerCase();
    return plate.wordsToUse.filter(w => low.includes(w.toLowerCase().split(' ')[0]));
  }

  function detectRound2Traps(plate, ans) {
    const traps = [];
    const chosenClues = Array.isArray(ans.r2Clues) ? ans.r2Clues : [];
    const allTraps = (plate.allParts || [plate.main, plate.side]).flatMap(p => p.traps || []);
    if ((plate.side.traps.includes('boiling_not_chem') || (plate.drink && plate.drink.traps.includes('boiling_not_chem'))) && ans.r2SideType === 'chemical' && chosenClues.includes('boiling_bubbles')) {
      traps.push({
        who: 'Chef Pat',
        mood: 'bistro-pat-skeptic',
        msg: 'Wait a second! Boiling water bubbles are just STEAM (liquid water turning to gas) — that is a physical change!'
      });
    } else if (
      (plate.main.traps.includes('heat_not_always_chem') && ans.r2MainType === 'chemical') ||
      (plate.side.traps.includes('heat_not_always_chem') && ans.r2SideType === 'chemical')
    ) {
      traps.push({
        who: 'Chef Pat',
        mood: 'bistro-pat-skeptic',
        msg: 'Heat trap! Just because the stove was ON does not prove it was chemical — try picturing the Cool Back Down test!'
      });
    }
    if (allTraps.includes('butter_time_flip') && plate.side.outcome === 'burnt' && ans.r2SideType === 'physical') {
      traps.push({
        who: 'Chef Pat',
        mood: 'bistro-pat-skeptic',
        msg: 'Butter flipped! Gentle heat melts it (physical), but high heat turned it brown and nutty (chemical).'
      });
    }
    if (allTraps.includes('sugar_dissolve_vs_caramel') && plate.side.outcome === 'dissolved' && ans.r2SideType === 'chemical') {
      traps.push({
        who: 'Sous-Chef Pip',
        mood: 'bistro-pip-judge',
        msg: 'Psst! Dissolving sugar just spreads it into empty spaces between water particles — it is still sugar!'
      });
    }
    return traps;
  }

  function savePitchToStore(store, record, answers, result) {
    const pitch = { answers: Object.assign({}, answers, { r2Clues: [...(answers.r2Clues || [])] }), result, pitchedAt: Date.now() };
    record.pitch = pitch;
    const last = store.get('bistro.lastPlate', null);
    if (last && (last.at === record.at || !record.at)) {
      last.pitch = pitch;
      last.undoTested = !!(last.undoTested || record.undoTested);
      last.xrayUsed = !!(last.xrayUsed || record.xrayUsed);
      store.set('bistro.lastPlate', last);
    }
    const hist = store.get('bistro.history', []);
    let touched = false;
    const nextHist = hist.map(item => {
      if (item && item.at === record.at) {
        touched = true;
        return Object.assign({}, item, {
          pitch,
          undoTested: !!(item.undoTested || record.undoTested),
          xrayUsed: !!(item.xrayUsed || record.xrayUsed)
        });
      }
      return item;
    });
    if (touched) store.set('bistro.history', nextHist);
    return pitch;
  }

  function getStampTone(score, dubious) {
    if (score >= 5) return 'stamp-gold';
    if (score >= 3) return 'stamp-green';
    if (dubious) return 'stamp-purple';
    return 'stamp-amber';
  }

  function capChange(t) {
    if (t === 'both') return 'Physical + Chemical';
    return t ? t[0].toUpperCase() + t.slice(1) : '—';
  }

  function getTeacherTask() {
    const samplePlate = buildFullPlate(KEY_SAMPLE_RECORD);
    return {
      id: 'bistro_tasting_card',
      kind: 'bistro',
      title: "Chef Pat's Secret Bistro · Build, Cook & Pitch a Meal",
      shortTitle: 'Bistro Tasting Card',
      minutes: 25,
      obj: ['Ai', 'Aii', 'Aiii', 'Diii'],
      vocab: ['particles', 'heat', 'physical change', 'chemical change', 'reversible', 'cannot undo', 'new substance', 'dissolve', 'state change', 'gas bubbles'],
      goal: 'Combine a Main base with Mix-Ins, add a Side and optional Drink/Treat, cook them on the interactive stations (pan, oven, pot, mixer, board), explain the particle science to Chef Pat in a 4-round pitch, and save a Bistro Tasting Card PDF.',
      brief: '1. Open Chef Pat’s Secret Bistro and pick an Aim ticket.\n2. Combine a Main Base + up to 2 Mix-Ins (like Bread + Cheese or Egg + Potato), pick a real Side, and optionally add a Drink/Treat.\n3. Cook on the interactive bench (drag ingredients in, open/close oven, press Start/Stop on the doneness bar).\n4. Run Undo Test + X-Ray Goggles, finish the 4-round Pitch, and save your Tasting Card PDF.',
      modelBuild: `Sample meal: "${samplePlate.dishName}" (Aim: ${samplePlate.aim.title}). Bread toasts in the pan (chemical — cannot undo) while Cheese melts inside (physical — cools back solid). Side: Crispy Chips (oven). Drink: Fizzy Lemonade (cold fizz).`,
      resultsColumns: ['Part', 'Station', 'Heat / Time', 'Change Type', 'Mass'],
      exampleResults: [
        [`${samplePlate.main.food.name} (+ Cheese)`, samplePlate.main.station.label, `${samplePlate.main.heat.label} · ${samplePlate.main.time.label}`, samplePlate.main.changeType, `${samplePlate.main.massBeforeG} g → ${samplePlate.main.massAfterG} g`],
        [samplePlate.side.food.name, samplePlate.side.station.label, `${samplePlate.side.heat.label} · ${samplePlate.side.time.label}`, samplePlate.side.changeType, `${samplePlate.side.massBeforeG} g → ${samplePlate.side.massAfterG} g`]
      ],
      questions: [
        {
          id: 'bt_r1',
          type: 'explain',
          obj: ['Ai', 'Aiii'],
          prompt: 'Round 1 · Aim Check: Did you hit your aim, and what did you actually see on the plate?',
          checklist: ['Honest Yes/Partly/No match to the Aim check', '4+ word observation describing visible changes on the meal'],
          model: KEY_SAMPLE_RECORD.pitch.answers.r1Note
        },
        {
          id: 'bt_r2',
          type: 'sort',
          obj: ['Ai', 'Aii'],
          prompt: 'Round 2 · Change Detective: Classify both Main base and Side correctly as Physical, Chemical, or No real change.',
          groups: ['Physical', 'Chemical', 'No change'],
          items: [
            { text: 'Main piece (1 pt)', group: 1 },
            { text: 'Side piece (1 pt)', group: 1 }
          ],
          model: '1 mark for Main piece matching the sim outcome + 1 mark for Side piece matching the sim outcome. Watch for heat/boiling-bubble/sugar-dissolving traps.'
        },
        {
          id: 'bt_r3',
          type: 'explain',
          obj: ['Aii', 'Diii'],
          prompt: 'Round 3 · Particle "Why?": Explain why an ingredient changed using particle ideas and dynamic Words to use chips.',
          words: ['particles', 'heat', 'physical change', 'chemical change'],
          checklist: ['Writes 8+ clear words explaining how particles behaved', 'Uses at least 2 science words from the dynamic Words to use chips'],
          model: KEY_SAMPLE_RECORD.pitch.answers.r3Why
        },
        {
          id: 'bt_r4',
          type: 'explain',
          obj: ['Aii', 'Aiii'],
          prompt: 'Round 4 · What-If Twist: Predict what would change under a different condition and explain why.',
          checklist: ['Predicts a plausible outcome AND explains why in 6+ words'],
          model: KEY_SAMPLE_RECORD.pitch.answers.r4WhatIf
        }
      ],
      rubric: [
        ['Round 1 · Aim Check & honest visible observation (4+ words)', 1, ['Ai', 'Aiii']],
        ['Round 2 · Main & Side classified correctly (1 pt each)', 2, ['Ai', 'Aii']],
        ['Round 3 · Particle "Why?" explanation (8+ words, 2+ science words)', 2, ['Aii', 'Diii']],
        ['Round 4 · What-If prediction and reason (6+ words)', 1, ['Aii', 'Aiii']]
      ]
    };
  }

  /* ---- Interactive Drag-and-Drop Cooking Bench Modal ---- */
  function openCookBench(opts) {
    const B = SC.bistroData;
    const sfx = SC.bistroSfx;
    const cfg = opts.cfg;
    const slotLabel = opts.slotLabel || 'Main Dish';
    const onFinish = opts.onFinish || (() => {});
    const onCancel = opts.onCancel || (() => {});

    const food = B.getFood(cfg.foodId);
    const mixFoods = (Array.isArray(cfg.mixIns) ? cfg.mixIns : []).filter(id => id && id !== cfg.foodId).map(id => B.getFood(id));
    const helper = B.getHelper(cfg.helperId);
    const st = B.getStation(cfg.stationId);
    const isOven = st.id === 'oven';
    const isPan = st.id === 'pan';
    const isPot = st.id === 'pot';
    const isMixer = st.id === 'bowl';
    const isBoard = st.id === 'board';
    const usesHeat = st.usesHeat;

    // Tray items that student drags (or clicks!) into the appliance
    const trayItems = [
      { id: food.id, label: food.name, sprite: food.sprites.raw, kind: 'base' },
      ...mixFoods.map(f => ({ id: f.id, label: f.name, sprite: f.sprites.raw, kind: 'mixin' })),
      ...(helper.id !== 'none' ? [{ id: `h_${helper.id}`, label: helper.label, emoji: helper.emoji, kind: 'helper' }] : [])
    ];

    let loadedIds = new Set();
    let ovenOpen = isOven; // start open so kids can slide ingredients straight in!
    let running = false;
    let choppedCount = 0;
    let speedMult = 1;
    let heatId = usesHeat ? (cfg.heatId === 'off' ? 'medium' : cfg.heatId) : 'off';
    let progress = 0; // 0..1 along the Doneness Bar
    let rafId = null;
    let lastTs = 0;
    let draggedId = null;
    let ghostEl = null;
    let finishSoundTick = 0;

    // Compute target sweet-spot range for the base food on the Doneness Bar
    const doneness0 = B.computeDoneness(Object.assign({}, cfg, { heatId, timeId: '300' }));
    const idealStart = doneness0.idealStart;
    const idealEnd = doneness0.idealEnd;
    const maxScale = (food.cookRange ? food.cookRange[1] : 1.9) * 1.45;

    const modal = document.createElement('div');
    modal.className = 'bs-modal-bg bs-bench-bg';
    document.body.appendChild(modal);

    function progressToTimeId(p) {
      if (!usesHeat) return cfg.timeId || '60';
      const heatMult = B.getHeat(heatId).mult || 1;
      const prepMult = B.getPrep(cfg.prepId).speedMult || 1;
      const stMult = st.id === 'pot' ? 0.9 : st.id === 'oven' ? 0.95 : 1.05;
      const rawScore = p * maxScale;
      const targetMinMult = rawScore / Math.max(0.1, heatMult * prepMult * stMult);
      let best = B.TIMES[0];
      let bestDiff = Infinity;
      for (const t of B.TIMES) {
        const d = Math.abs(t.minMult - targetMinMult);
        if (d < bestDiff) { bestDiff = d; best = t; }
      }
      return best.id;
    }

    function zoneLabelFor(p) {
      if (isBoard) return choppedCount >= 3 ? { txt: 'Chopped & Ready!', cls: 'zone-good' } : { txt: `Tap to chop (${choppedCount}/3)`, cls: 'zone-warm' };
      if (isMixer) return progress >= 0.95 ? { txt: 'Mixed Smoothly!', cls: 'zone-good' } : running ? { txt: 'Mixing…', cls: 'zone-warm' } : { txt: 'Ready to Mix', cls: 'zone-raw' };
      if (!usesHeat) return progress >= 0.5 ? { txt: 'Rested!', cls: 'zone-good' } : { txt: 'Room Temp', cls: 'zone-raw' };
      if (p < idealStart * 0.45) return { txt: 'Raw / Cold', cls: 'zone-raw' };
      if (p < idealStart) return { txt: 'Warming Up…', cls: 'zone-warm' };
      if (p <= idealEnd) return { txt: '✨ Golden / Just Right!', cls: 'zone-good' };
      if (p <= Math.min(0.95, idealEnd + 0.14)) return { txt: '⚠️ Getting Overdone!', cls: 'zone-over' };
      return { txt: '💨 Burnt / Dubious!', cls: 'zone-burnt' };
    }

    function currentStageKey() {
      if (isBoard) return choppedCount >= 2 ? 'prepped' : 'raw';
      if (isMixer) return progress >= 0.45 ? 'prepped' : 'raw';
      if (!usesHeat) return 'raw';
      if (progress < idealStart * 0.55) return 'raw';
      if (progress <= idealEnd + 0.12) return 'cooked';
      return 'burnt';
    }

    function cleanupLoop() {
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (ghostEl) { ghostEl.remove(); ghostEl = null; }
    }

    function closeAndCancel() {
      cleanupLoop();
      modal.remove();
      onCancel();
    }

    function finishAndServe() {
      cleanupLoop();
      const nextCfg = Object.assign({}, cfg, {
        heatId: usesHeat ? heatId : 'off',
        timeId: usesHeat ? progressToTimeId(Math.max(0.08, progress)) : (cfg.timeId || '60'),
        prepId: isBoard && choppedCount >= 2 ? 'chopped' : (isMixer && progress >= 0.45 && food.prepOptions.includes('mixed') ? 'mixed' : cfg.prepId)
      });
      modal.remove();
      onFinish(nextCfg);
    }

    function loadItem(id) {
      if (!loadedIds.has(id)) {
        if (isOven && !ovenOpen) {
          ovenOpen = true;
          toast('Oven door opened — sliding your food in!', 'info');
        }
        loadedIds.add(id);
        sfx && sfx.play(isBoard ? 'chop' : 'tick');
        paintBench();
      }
    }

    function loadAll() {
      if (isOven && !ovenOpen) ovenOpen = true;
      trayItems.forEach(it => loadedIds.add(it.id));
      sfx && sfx.play('tick');
      paintBench();
    }

    function tick(ts) {
      if (!running || !modal.isConnected) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      const hMult = usesHeat ? (B.getHeat(heatId).mult || 0.6) : 1.0;
      const rate = (isMixer ? 0.28 : 0.105 * hMult) * speedMult;
      progress = Math.min(1, progress + dt * rate);

      // Periodic subtle sound pulse while cooking
      finishSoundTick += dt;
      if (finishSoundTick > 1.4) {
        finishSoundTick = 0;
        sfx && sfx.play(isPot ? 'boil' : isPan ? 'sizzle' : isMixer ? 'fizz' : 'tick');
      }

      // Live DOM update without wiping drag listeners
      const fill = modal.querySelector('#bsDoneFill');
      const marker = modal.querySelector('#bsDoneMarker');
      const zBadge = modal.querySelector('#bsDoneLabel');
      const stImg = modal.querySelector('#bsStageBaseFood');
      if (fill) fill.style.width = `${Math.round(progress * 100)}%`;
      if (marker) marker.style.left = `${Math.round(progress * 100)}%`;
      if (zBadge) {
        const zl = zoneLabelFor(progress);
        zBadge.textContent = zl.txt;
        zBadge.className = `bs-done-badge ${zl.cls}`;
      }
      if (stImg) stImg.src = art(food.sprites[currentStageKey()] || food.sprites.raw);

      if (progress >= 1) {
        running = false;
        sfx && sfx.play(usesHeat ? 'dubious' : 'oven');
        paintBench();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function toggleRun() {
      if (loadedIds.size === 0) {
        toast(`Drop ${food.name} into the ${st.label} first!`, 'info');
        return;
      }
      if (isOven && ovenOpen) {
        ovenOpen = false; // close oven door automatically when starting bake!
      }
      if (running) {
        running = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        sfx && sfx.play(isOven ? 'oven' : 'tick');
        paintBench();
      } else {
        running = true;
        lastTs = 0;
        finishSoundTick = 0;
        sfx && sfx.play(st.sfx || 'sizzle');
        paintBench();
        rafId = requestAnimationFrame(tick);
      }
    }

    function attachPointerDrag() {
      modal.querySelectorAll('[data-drag-item]').forEach(el => {
        el.addEventListener('pointerdown', (e) => {
          if (e.button && e.button !== 0) return;
          const id = el.dataset.dragItem;
          if (loadedIds.has(id)) return;
          draggedId = id;
          const startX = e.clientX, startY = e.clientY;
          let moved = false;
          const rect = el.getBoundingClientRect();

          const onMove = (me) => {
            if (!moved && Math.hypot(me.clientX - startX, me.clientY - startY) > 6) {
              moved = true;
              ghostEl = el.cloneNode(true);
              ghostEl.className = 'bs-drag-ghost';
              ghostEl.style.width = `${rect.width}px`;
              document.body.appendChild(ghostEl);
            }
            if (ghostEl) {
              ghostEl.style.left = `${me.clientX - rect.width / 2}px`;
              ghostEl.style.top = `${me.clientY - rect.height / 2}px`;
              const drop = modal.querySelector('#bsDropZone');
              if (drop) {
                const dr = drop.getBoundingClientRect();
                const inside = me.clientX >= dr.left && me.clientX <= dr.right && me.clientY >= dr.top && me.clientY <= dr.bottom;
                drop.classList.toggle('drag-over', inside);
              }
            }
          };

          const onUp = (ue) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            const drop = modal.querySelector('#bsDropZone');
            if (drop) drop.classList.remove('drag-over');
            if (ghostEl) { ghostEl.remove(); ghostEl = null; }
            if (!moved) {
              // Tap fallback adds straight into the station!
              loadItem(id);
            } else if (drop) {
              const dr = drop.getBoundingClientRect();
              if (ue.clientX >= dr.left && ue.clientX <= dr.right && ue.clientY >= dr.top && ue.clientY <= dr.bottom) {
                loadItem(id);
              }
            }
            draggedId = null;
          };

          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      });
    }

    function paintBench() {
      const allLoaded = trayItems.every(it => loadedIds.has(it.id));
      const appSprite = isOven
        ? (ovenOpen ? 'bistro-app-oven-open' : 'bistro-st-oven')
        : (st.liveSprite || 'bistro-plate');
      const zl = zoneLabelFor(progress);
      const showFizz = (isMixer || st.id === 'air') && (helper.id === 'soda' || helper.id === 'powder' || food.id === 'fizzcup') && loadedIds.size > 0;
      const inItems = trayItems.filter(it => loadedIds.has(it.id));

      modal.innerHTML = `
        <div class="bs-bench-card">
          <button type="button" class="bs-x-close" id="bsBenchClose" aria-label="Close cooking bench">✕</button>
          <div class="bs-bench-head">
            <div class="bs-kicker" style="color:#c75a1a">Interactive Station · ${esc(slotLabel)}</div>
            <h2 style="margin:2px 0 0">${st.emoji} ${esc(st.label)}: ${esc(food.name)}${mixFoods.length ? ` + ${mixFoods.map(f => esc(f.name)).join(' + ')}` : ''}</h2>
            <p class="bs-muted" style="margin:2px 0 0">Drag (or tap!) each ingredient into the ${esc(st.label)}, then ${isBoard ? 'tap to chop' : 'press Start & watch the doneness bar'}!</p>
          </div>

          <div class="bs-bench-grid">
            <div class="bs-tray-panel">
              <div class="bs-sublabel">1. Drag or Tap Ingredients</div>
              <div class="bs-tray-list">
                ${trayItems.map(it => {
                  const done = loadedIds.has(it.id);
                  return `<button type="button" class="bs-tray-item ${done ? 'loaded' : ''}" data-drag-item="${esc(it.id)}" ${done ? 'disabled' : ''}>
                    ${it.sprite ? `<img src="${art(it.sprite)}" alt="" draggable="false">` : `<span class="bs-tray-emoji">${it.emoji}</span>`}
                    <span>${esc(it.label)}</span>
                    <small>${done ? '✓ In!' : 'Drag / Tap →'}</small>
                  </button>`;
                }).join('')}
              </div>
              ${!allLoaded ? `<button type="button" class="btn mini" id="bsLoadAllBtn" style="margin-top:8px;width:100%">⚡ Drop All In</button>` : `<div class="bs-all-in-pill">✅ Everything is inside!</div>`}
            </div>

            <div class="bs-stage-panel">
              <div class="bs-drop-zone ${running ? 'is-running' : ''} ${isOven && !ovenOpen ? 'oven-closed' : ''} ${loadedIds.size > 0 ? 'has-food' : ''}" id="bsDropZone">
                <img class="bs-app-img ${isMixer && running ? 'is-mixing' : ''} ${isPan && running ? 'is-sizzling' : ''}" src="${art(appSprite)}" alt="${esc(st.label)}" draggable="false">
                <div class="bs-inside-items ${isOven && !ovenOpen ? 'behind-glass' : ''} ${isBoard ? 'on-board' : ''} ${isMixer ? 'in-mixer' : isPan ? 'in-pan' : isPot ? 'in-pot' : isOven ? 'in-oven' : ''} ${inItems.length === 0 ? 'is-empty' : ''}">
                  ${inItems.length === 0 ? `<div class="bs-drop-hint">Drop food here!</div>` : inItems.map((it, idx) =>
                    it.sprite
                      ? `<img ${idx === 0 ? 'id="bsStageBaseFood"' : ''} class="bs-inside-food ${running ? 'bob' : ''}" src="${art(idx === 0 ? food.sprites[currentStageKey()] : it.sprite)}" alt="" draggable="false">`
                      : `<span class="bs-inside-emoji ${running ? 'bob' : ''}">${it.emoji}</span>`
                  ).join('')}
                </div>
                ${running && (isPan || isPot) ? `<img class="bs-stage-fx bs-fx-steam" src="${art('bistro-fx-steam')}" alt="">` : ''}
                ${showFizz && (running || progress > 0.1) ? `<img class="bs-stage-fx bs-fx-fizz" src="${art('bistro-fx-fizz')}" alt="">` : ''}
                ${isOven && !ovenOpen && running ? `<div class="bs-oven-glow"></div>` : ''}
                ${isBoard && loadedIds.size > 0 ? `<button type="button" class="bs-chop-overlay" id="bsChopBtn">🔪 Tap to Chop! (${choppedCount}/3)</button>` : ''}
              </div>

              ${usesHeat || isMixer ? `
                <div class="bs-doneness-wrap">
                  <div class="bs-done-head">
                    <span>${isMixer ? 'Mix Progress' : 'Doneness Bar'}</span>
                    <span id="bsDoneLabel" class="bs-done-badge ${zl.cls}">${zl.txt}</span>
                  </div>
                  <div class="bs-done-track ${isMixer ? 'is-mix' : ''}">
                    ${!isMixer ? `<div class="bs-done-sweet" style="left:${Math.round(idealStart*100)}%;width:${Math.round((idealEnd-idealStart)*100)}%"></div>` : ''}
                    <div class="bs-done-fill" id="bsDoneFill" style="width:${Math.round(progress*100)}%"></div>
                    <div class="bs-done-marker" id="bsDoneMarker" style="left:${Math.round(progress*100)}%"></div>
                  </div>
                  ${!isMixer ? `<div class="bs-done-ticks"><span>Raw</span><span>Warming</span><span>Golden!</span><span>Burnt</span></div>` : ''}
                </div>
              ` : ''}

              <div class="bs-bench-controls">
                ${isOven ? `<button type="button" class="btn mini" id="bsOvenDoorBtn">${ovenOpen ? '🚪 Close Oven Door' : '🚪 Open Oven Door'}</button>` : ''}
                ${usesHeat ? `
                  <div class="bs-chip-row">
                    ${B.HEATS.slice(1).map(h => `<button type="button" class="bs-chip bs-heat-${h.id} ${heatId === h.id ? 'sel' : ''}" data-bheat="${h.id}">${h.emoji} ${esc(h.label)}</button>`).join('')}
                  </div>
                ` : ''}
                ${usesHeat || isMixer ? `<button type="button" class="btn mini" id="bsSpeedBtn">${speedMult === 2 ? '⏩ 2× Speed' : '▶ 1× Speed'}</button>` : ''}
              </div>

              <div class="bs-bench-actions">
                ${isBoard ? `
                  <button type="button" class="btn primary" id="bsBoardDoneBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>✓ Put on Plate!</button>
                ` : (usesHeat || isMixer) ? `
                  <button type="button" class="btn ${running ? 'bs-stop-btn' : 'primary'}" id="bsStartStopBtn">${running ? '⏹ Stop!' : (isMixer ? '▶ Start Mixer' : isOven ? '▶ Start Baking' : '▶ Start Cooking')}</button>
                  <button type="button" class="btn primary" id="bsServeBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>🍽️ Take Off &amp; Serve!</button>
                ` : `
                  <button type="button" class="btn primary" id="bsServeBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>🍽️ Serve on Plate!</button>
                `}
                <button type="button" class="btn mini" id="bsResetBenchBtn">↺ Reset</button>
              </div>
            </div>
          </div>
        </div>
      `;

      modal.querySelector('#bsBenchClose').addEventListener('click', closeAndCancel);
      modal.querySelector('#bsLoadAllBtn')?.addEventListener('click', loadAll);
      modal.querySelector('#bsOvenDoorBtn')?.addEventListener('click', () => {
        ovenOpen = !ovenOpen;
        sfx && sfx.play('tick');
        paintBench();
      });
      modal.querySelector('#bsChopBtn')?.addEventListener('click', () => {
        choppedCount = Math.min(3, choppedCount + 1);
        sfx && sfx.play('chop');
        paintBench();
      });
      modal.querySelector('#bsSpeedBtn')?.addEventListener('click', () => {
        speedMult = speedMult === 1 ? 2 : 1;
        paintBench();
      });
      modal.querySelectorAll('[data-bheat]').forEach(btn => btn.addEventListener('click', () => {
        heatId = btn.dataset.bheat;
        sfx && sfx.play('tick');
        paintBench();
      }));
      modal.querySelector('#bsStartStopBtn')?.addEventListener('click', toggleRun);
      modal.querySelector('#bsServeBtn')?.addEventListener('click', finishAndServe);
      modal.querySelector('#bsBoardDoneBtn')?.addEventListener('click', finishAndServe);
      modal.querySelector('#bsResetBenchBtn')?.addEventListener('click', () => {
        cleanupLoop();
        loadedIds = new Set();
        progress = 0;
        choppedCount = 0;
        ovenOpen = isOven;
        paintBench();
      });

      attachPointerDrag();
    }

    paintBench();
    modal.addEventListener('click', e => { if (e.target === modal) closeAndCancel(); });
    return modal;
  }

  /* ---- Bistro Tasting Card PDF (Student / Blank / Key — strictly <= 2 A4 pages) ---- */
  function openTastingCard(mode, ctx, recordOverride) {
    const B = SC.bistroData;
    const store = ctx.store;
    const identity = ctx.identity;
    const user = (identity && identity.getUser) ? identity.getUser() : { name: '', cls: '', teacher: false };
    mode = mode || 'student';

    if (mode === 'student' && !user.teacher && (!user.name || !user.cls)) {
      toast('No name, no Tasting Card! Enter your name and class first.', 'bad');
      return;
    }

    const record = mode === 'key'
      ? KEY_SAMPLE_RECORD
      : mode === 'blank'
      ? null
      : (recordOverride || store.get('bistro.lastPlate', null));

    if (mode === 'student' && !record) {
      toast('Cook a dish in the Secret Bistro first to make your Tasting Card PDF!', 'info');
      return;
    }

    const plate = record ? buildFullPlate(record) : null;
    const pitch = (record && record.pitch) ? record.pitch : null;
    const ans = (pitch && pitch.answers) ? pitch.answers : {};
    const evalRes = (plate && (pitch && pitch.result ? pitch.result : (mode === 'key' ? B.evaluateInterview(plate, KEY_SAMPLE_RECORD.pitch.answers) : null))) || null;

    const dishLabel = mode === 'blank' ? 'Blank template' : mode === 'key' ? 'Answer key' : (user.name || 'Student');
    const shortDish = plate ? plate.dishName.slice(0, 42) : "Chef Pat's Secret Bistro";
    const fileTitle = slugFile(`Bistro Tasting Card - ${shortDish} - ${dishLabel}`);

    const stuBlue = (txt) => `<span class="ws-blue">${esc(txt)}</span>`;

    function pieceRowHTML(label, p, mixList) {
      if (mode === 'blank') {
        return `<tr>
          <td><strong>${label}</strong></td>
          <td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td>
        </tr>`;
      }
      if (!p) return '';
      const cls = mode === 'student' ? 'ws-blue' : '';
      const heatTxt = p.station.usesHeat ? p.heat.label : 'OFF';
      const mixTxt = (mixList && mixList.length) ? ` + ${mixList.map(m => m.food.name).join(', ')}` : '';
      return `<tr>
        <td><strong>${label}</strong></td>
        <td class="${cls}">${esc(p.food.name + mixTxt)} <span style="font-size:.66rem;color:#555">(${esc(DIET_META[p.food.diet].label)})</span></td>
        <td class="${cls}">${esc(p.prep.label)}</td>
        <td class="${cls}">${esc(p.station.label)}</td>
        <td class="${cls}">${esc(p.helper.label)}</td>
        <td class="${cls}">${esc(heatTxt)}</td>
        <td class="${cls}">${esc(p.time.label)}</td>
        <td class="${cls}">${esc(capChange(p.changeType))}</td>
        <td class="${cls}">${p.massBeforeG}g → ${p.massAfterG}g</td>
      </tr>`;
    }

    const heroSection = mode === 'blank' ? `
      <div class="bt-hero-row bt-blank-hero">
        <div class="bt-blank-plate-box">
          <span>Draw or paste your plated meal here</span>
          <img src="${art('bistro-plate')}" alt="" style="width:110px;opacity:.35;margin-top:4px">
        </div>
        <div class="bt-hero-meta">
          <div class="bt-field"><strong>Dish Name:</strong> <div class="bt-line"></div></div>
          <div class="bt-field"><strong>Aim Ticket:</strong> <div class="bt-line"></div></div>
          <div class="bt-stars-blank">Aim: ☆ ☆ ☆ &nbsp;·&nbsp; Science: ☆ ☆ ☆ &nbsp;·&nbsp; Creativity: ☆ ☆ ☆</div>
        </div>
      </div>
    ` : `
      <div class="bt-hero-row ${plate.dubious ? 'is-dubious' : ''}">
        <div class="bt-plate-visual bt-pv-combo">
          <img class="bt-pv-burst" src="${art(plate.dubious ? 'bistro-fx-dubious' : 'bistro-sunburst')}" alt="">
          <img class="bt-pv-hero-dish" src="${art(plate.heroSprite || plate.main.spriteKey)}" alt="${esc(plate.dishName)}">
          ${plate.side ? `<img class="bt-pv-side-chip" src="${art(plate.sideHeroSprite || plate.side.spriteKey)}" alt="${esc(plate.side.food.name)}">` : ''}
          ${plate.drink ? `<img class="bt-pv-drink" src="${art(plate.drinkHeroSprite || plate.drink.spriteKey)}" alt="${esc(plate.drink.food.name)}">` : ''}
        </div>
        <div class="bt-hero-meta">
          <div class="bt-dish-kicker">${plate.dubious ? 'DUBIOUS / MYSTERY DISH' : plate.recipe && plate.recipe.isCombo ? 'SIGNATURE BISTRO MEAL' : 'PLATED DISH'} · ${mode === 'key' ? 'TEACHER SAMPLE' : 'SECRET BISTRO'}</div>
          <h2 class="bt-dish-title ${mode === 'student' ? 'ws-blue' : ''}">${esc(plate.dishName)}</h2>
          <div class="bt-aim-line"><strong>Aim:</strong> <span class="${mode === 'student' ? 'ws-blue' : ''}">${plate.aim.emoji} ${esc(plate.aim.title)}</span> — <span style="font-size:.78rem">${esc(plate.aimRes.note)}</span></div>
          <div class="bt-star-strip">
            <span>Aim <strong class="${mode === 'student' ? 'ws-blue' : ''}">${renderStars(plate.stars.aim)}</strong></span>
            <span>Science <strong class="${mode === 'student' ? 'ws-blue' : ''}">${renderStars(plate.stars.science)}</strong></span>
            <span>Creativity <strong class="${mode === 'student' ? 'ws-blue' : ''}">${renderStars(plate.stars.creativity)}</strong></span>
          </div>
        </div>
      </div>
    `;

    const undoXraySection = mode === 'blank' ? `
      <div class="bt-tags-row">
        <div class="bt-tag-box">☐ <strong>Cool-Down Undo Test:</strong> Main: ☐ Can undo ☐ Cannot &nbsp;|&nbsp; Side: ☐ Can undo ☐ Cannot</div>
        <div class="bt-tag-box">☐ <strong>X-Ray Goggles Peek:</strong> Note 1 particle clue you saw: ___________________________</div>
      </div>
    ` : `
      <div class="bt-tags-row">
        <div class="bt-tag-box ${record.undoTested ? 'done' : 'skipped'}">
          <span class="${mode === 'student' && record.undoTested ? 'ws-blue' : ''}">${record.undoTested ? '☑' : '☐'}</span>
          <strong>Cool-Down Undo Test</strong>
          <span class="bt-tag-pill ${record.undoTested ? 'ok' : ''}">${record.undoTested ? 'Tested' : 'Not opened yet'}</span>
          <div class="bt-tag-detail">
            <strong>${esc(plate.main.food.name)}:</strong> ${plate.main.reversible ? 'Can undo' : 'Cannot undo'}${plate.mixIns && plate.mixIns.length ? ` · <strong>${esc(plate.mixIns[0].food.name)}:</strong> ${plate.mixIns[0].reversible ? 'Can undo' : 'Cannot undo'}` : ''} ·
            <strong>${esc(plate.side.food.name)}:</strong> ${plate.side.reversible ? 'Can undo' : 'Cannot undo'}
          </div>
        </div>
        <div class="bt-tag-box ${record.xrayUsed ? 'done' : 'skipped'}">
          <span class="${mode === 'student' && record.xrayUsed ? 'ws-blue' : ''}">${record.xrayUsed ? '☑' : '☐'}</span>
          <strong>X-Ray Goggles Peek</strong>
          <span class="bt-tag-pill ${record.xrayUsed ? 'ok' : ''}">${record.xrayUsed ? 'Used' : 'Not opened yet'}</span>
          <div class="bt-tag-detail">
            <strong>Main:</strong> ${esc(plate.main.particles.rule)}
            <br><strong>Side:</strong> ${esc(plate.side.particles.rule)}
          </div>
        </div>
      </div>
    `;

    const cluesSet = new Set(Array.isArray(ans.r2Clues) ? ans.r2Clues : []);
    const wordsToShow = plate ? plate.wordsToUse : ['particles', 'heat', 'physical change', 'chemical change', 'new substance', 'cannot undo'];
    const matchedKw = (plate && ans.r3Why) ? matchedWordsFor(plate, ans.r3Why) : [];
    const r1Prompt = plate ? plate.interview.round1Prompt : 'You aimed for your ticket. Did you hit it — and what happened to the food you could actually see?';
    const r3Prompt = plate ? plate.interview.round3Prompt : 'Pick ONE ingredient on your plate (or drink) and explain WHY it changed using particle ideas!';
    const r4Prompt = plate ? plate.interview.round4Prompt : 'What if you changed heat, time, or station next time — what would happen and why?';
    const fmtChange = (id) => id === 'physical' ? 'Physical change' : id === 'chemical' ? 'Chemical change' : id === 'none' ? 'No real change' : '(Not chosen)';

    const r1Block = `
      <div class="bt-round">
        <div class="bt-r-head"><span>Round 1 · Aim Check</span><span class="bt-pts">1 mark</span></div>
        <div class="bt-r-prompt">${esc(r1Prompt)}</div>
        ${mode === 'blank' ? `
          <div class="bt-r-choices">Hit my aim? &nbsp; ☐ Yes &nbsp; ☐ Partly &nbsp; ☐ Not quite</div>
          <div class="ws-blank-lines"></div>
        ` : mode === 'key' ? `
          <div class="bt-key-text"><strong>Model (Yes/Partly/No matches sim):</strong> ${esc(ans.r1Note)}</div>
          <div class="bt-look-for">Look for: honest match to aim result + 4+ word visible observation.</div>
        ` : `
          <div class="bt-r-choices">Hit my aim? &nbsp; ${ans.r1Hit ? stuBlue(ans.r1Hit === 'yes' ? '☑ Yes' : ans.r1Hit === 'partly' ? '☑ Partly' : '☑ Not quite') : '<span style="color:#777">(Not pitched yet)</span>'}</div>
          <div class="bt-ans-box ws-blue">${esc(ans.r1Note || '(No Round 1 note saved yet — click Pitch to Chef Pat!)')}</div>
        `}
      </div>
    `;

    const r2Block = `
      <div class="bt-round">
        <div class="bt-r-head"><span>Round 2 · Change Detective (Main, Side &amp; Clues)</span><span class="bt-pts">2 marks</span></div>
        ${mode === 'blank' ? `
          <div class="bt-r2-grid">
            <div class="bt-r2-cell"><strong>Main:</strong> ☐ Physical &nbsp; ☐ Chemical &nbsp; ☐ No change</div>
            <div class="bt-r2-cell"><strong>Side:</strong> ☐ Physical &nbsp; ☐ Chemical &nbsp; ☐ No change</div>
          </div>
          <div class="bt-clue-grid">${B.CLUE_CHIPS.map(c => `<span>☐ ${esc(c.label)}</span>`).join('')}</div>
        ` : mode === 'key' ? `
          <div class="bt-r2-grid">
            <div class="bt-r2-cell"><strong>Main (${esc(plate.main.food.name)}):</strong> <span class="bt-key-text">${fmtChange(plate.interview.round2MainExpected)}</span></div>
            <div class="bt-r2-cell"><strong>Side (${esc(plate.side.food.name)}):</strong> <span class="bt-key-text">${fmtChange(plate.interview.round2SideExpected)}</span></div>
          </div>
          <div class="bt-look-for">Look for: 1 mark Main + 1 mark Side. Watch for boiling-water steam, heat-always-chemical, melted-vs-burnt butter, and dissolving sugar traps.</div>
        ` : `
          <div class="bt-r2-grid">
            <div class="bt-r2-cell"><strong>Main (${esc(plate.main.food.name)}):</strong> ${ans.r2MainType ? stuBlue(fmtChange(ans.r2MainType)) : '<span style="color:#777">(Not chosen)</span>'}</div>
            <div class="bt-r2-cell"><strong>Side (${esc(plate.side.food.name)}):</strong> ${ans.r2SideType ? stuBlue(fmtChange(ans.r2SideType)) : '<span style="color:#777">(Not chosen)</span>'}</div>
          </div>
          <div class="bt-clue-grid">
            ${B.CLUE_CHIPS.map(c => {
              const on = cluesSet.has(c.id);
              return `<span class="${on ? 'picked' : ''}">${on ? '<span class="ws-blue">☑</span>' : '☐'} <span class="${on ? 'ws-blue' : ''}">${esc(c.label)}</span></span>`;
            }).join('')}
          </div>
        `}
      </div>
    `;

    const r3Block = `
      <div class="bt-round">
        <div class="bt-r-head"><span>Round 3 · Particle “Why?”</span><span class="bt-pts">2 marks</span></div>
        <div class="bt-r-prompt">${esc(r3Prompt)}</div>
        <div class="bt-word-bank">
          <strong>Words to use:</strong>
          ${wordsToShow.map(w => {
            const used = mode === 'student' && matchedKw.includes(w);
            return `<span class="bt-wb-chip ${used ? 'used' : ''}">${used ? '✓ ' : ''}${esc(w)}</span>`;
          }).join('')}
        </div>
        ${mode === 'blank' ? `
          <div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>
        ` : mode === 'key' ? `
          <div class="bt-key-text"><strong>Model:</strong> ${esc(ans.r3Why)}</div>
          <div class="bt-look-for">Look for: 8+ clear words explaining particle behaviour + at least 2 words from the dynamic Words to use list.</div>
        ` : `
          <div class="bt-ans-box ws-blue">${esc(ans.r3Why || '(No Round 3 explanation saved yet)')}</div>
        `}
      </div>
    `;

    const r4Block = `
      <div class="bt-round">
        <div class="bt-r-head"><span>Round 4 · What-If Twist</span><span class="bt-pts">1 mark</span></div>
        <div class="bt-r-prompt">${esc(r4Prompt)}</div>
        ${mode === 'blank' ? `
          <div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>
        ` : mode === 'key' ? `
          <div class="bt-key-text"><strong>Model:</strong> ${esc(ans.r4WhatIf)}</div>
          <div class="bt-look-for">Look for: clear prediction of what changes AND scientific reason why (6+ words).</div>
        ` : `
          <div class="bt-ans-box ws-blue">${esc(ans.r4WhatIf || '(No Round 4 answer saved yet)')}</div>
        `}
      </div>
    `;

    const verdictSection = mode === 'blank' ? `
      <div class="bt-verdict-box bt-verdict-blank">
        <img src="${art('bistro-pat-kiss')}" alt="Chef Pat">
        <div>
          <div class="bt-v-kicker">CHEF PAT’S VERDICT STAMP</div>
          <div style="font-size:.82rem;color:#555;margin-top:2px">Pitch score: ____ / 6 &nbsp;·&nbsp; Stamp: _______________________</div>
        </div>
        <div class="bt-stamp-outline">VERDICT<br>____ / 6</div>
      </div>
    ` : `
      <div class="bt-verdict-box">
        <img src="${art(evalRes ? evalRes.patMood : 'bistro-pat-skeptic')}" alt="Chef Pat">
        <div class="bt-v-info">
          <div class="bt-v-kicker">${mode === 'key' ? 'SAMPLE VERDICT (6-MARK RUBRIC)' : 'CHEF PAT’S VERDICT &amp; ROUND CHECK'}</div>
          ${evalRes ? `
            <ul class="bt-fb-list">
              ${evalRes.feedback.map(f => `<li><strong>R${f.round}:</strong> ${f.ok ? '✓' : '→'} ${esc(f.msg)}</li>`).join('')}
            </ul>
            ${evalRes.trapsCaught && evalRes.trapsCaught.length ? `<div class="bt-trap-print">⚠ <strong>Trap note:</strong> ${esc(evalRes.trapsCaught.join(' '))}</div>` : ''}
          ` : `<div style="font-size:.8rem;color:#666">Open <strong>Pitch to Chef Pat</strong> in the Secret Bistro to earn your Verdict Stamp and score out of 6!</div>`}
        </div>
        <div class="bt-stamp-print ${evalRes ? getStampTone(evalRes.score, plate.dubious) : 'stamp-pending'}">
          <div class="bt-sp-emoji">${evalRes ? evalRes.stampEmoji : '📝'}</div>
          <div class="bt-sp-title">${evalRes ? esc(evalRes.stamp) : 'Unpitched'}</div>
          <div class="bt-sp-score">${evalRes ? `${evalRes.score} / ${evalRes.maxScore}` : '— / 6'}</div>
        </div>
      </div>
    `;

    const rubricKey = mode === 'key' ? `
      <div class="bt-key-rubric">
        <strong>Marking Rubric (6 marks · MYP Year 1: Ai, Aii, Aiii, Diii)</strong> —
        R1 Aim Check &amp; observation (1m) · R2 Main &amp; Side classification (2m) · R3 Particle “Why?” (2m) · R4 What-If twist (1m).
        <em>Accept any correct scientific wording; no marks off for spelling unless meaning is unclear. Feedback in Toddle uses STATED bullet points.</em>
      </div>
    ` : '';

    const overlay = document.createElement('div');
    overlay.className = 'ws-overlay';
    overlay.innerHTML = `
      <div class="ws-bar no-print">
        <div><strong>${esc(fileTitle)}</strong></div>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn primary mini" id="wsPrintBtn">🖨️ Print or Save as PDF</button>
          <button type="button" class="btn mini" id="wsCloseBtn" style="background:#fff;color:#111">Close ✕</button>
        </div>
      </div>
      <div class="ws-sheet bt-sheet" id="wsSheetInner">
        <div class="bt-page-1">
          <div class="bt-header">
            <div>
              <div class="bt-brand">Science Chef Academy · Chef Pat’s Secret Bistro</div>
              <h1>Bistro Tasting Card ${mode === 'blank' ? '(Blank Template)' : mode === 'key' ? '(Answer Key — Teacher Only)' : ''}</h1>
            </div>
            <div class="bt-id-box">
              <div>Name: ${mode === 'student' ? stuBlue(user.name) : '_________________'}</div>
              <div>Class: ${mode === 'student' ? stuBlue(user.cls) : '_______'} · Date: ${new Date().toLocaleDateString('en-GB')}</div>
            </div>
          </div>
          ${mode === 'student' ? `<p class="bt-blue-note"><em>Everything printed in <span class="ws-blue">blue</span> was added by the student in the sim.</em></p>` : ''}

          ${heroSection}

          <div class="bt-section-title">Cooking Steps Log</div>
          <table class="bt-table">
            <thead>
              <tr>
                <th>Slot</th><th>Food / Mix-Ins</th><th>Prep</th><th>Station</th><th>Helper</th><th>Heat</th><th>Time</th><th>Change</th><th>Mass</th>
              </tr>
            </thead>
            <tbody>
              ${pieceRowHTML('Main', plate ? plate.main : null, plate ? plate.mixIns : [])}
              ${pieceRowHTML('Side', plate ? plate.side : null)}
              ${plate && plate.drink ? pieceRowHTML('Drink', plate.drink) : ''}
              ${mode === 'blank' ? pieceRowHTML('Drink', null) : ''}
            </tbody>
          </table>

          ${undoXraySection}
          ${r1Block}
        </div>

        <div class="bt-page-2 ws-page-break">
          <div class="bt-mini-banner">
            <strong>Chef Pat’s 4-Round Pitch</strong>
            <span>${mode === 'student' && plate ? esc(plate.dishName) : mode === 'key' && plate ? `Sample: ${esc(plate.dishName)}` : 'Tasting Card · Page 2'}</span>
          </div>
          ${r2Block}
          ${r3Block}
          ${r4Block}
          ${verdictSection}
          ${rubricKey}
        </div>
      </div>
    `;

    document.body.dataset.ws = '1';
    document.body.appendChild(overlay);

    const sheet = overlay.querySelector('#wsSheetInner');
    if (sheet) {
      const targetH = 2 * 1020;
      let z = 1;
      while (sheet.scrollHeight * z > targetH && z > 0.72) {
        z = Math.round((z - 0.03) * 100) / 100;
      }
      sheet.style.setProperty('--ws-zoom', String(z));
    }

    overlay.querySelector('#wsCloseBtn').addEventListener('click', () => {
      delete document.body.dataset.ws;
      overlay.remove();
    });
    overlay.querySelector('#wsPrintBtn').addEventListener('click', () => {
      const oldTitle = document.title;
      document.title = fileTitle;
      const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
      window.addEventListener('afterprint', restore);
      window.print();
      setTimeout(restore, 1500);
    });
  }

  /* ---- 4-Round Chef Pat Comic Pitch + Verdict Stamp Modal ---- */
  function openPitchModal(record, opts) {
    const B = SC.bistroData;
    const store = opts.store;
    const identity = opts.identity;
    const sfx = SC.bistroSfx;
    const onDone = opts.onDone || (() => {});

    const plate = buildFullPlate(record);
    if (!plate) {
      toast('Cook a dish first before pitching to Chef Pat!', 'info');
      return null;
    }

    const existing = (record.pitch && record.pitch.answers) ? record.pitch.answers : {};
    const draft = {
      r1Hit: existing.r1Hit || '',
      r1Note: existing.r1Note || '',
      r2MainType: existing.r2MainType || '',
      r2SideType: existing.r2SideType || '',
      r2Clues: Array.isArray(existing.r2Clues) ? [...existing.r2Clues] : [],
      r3Why: existing.r3Why || '',
      r4WhatIf: existing.r4WhatIf || ''
    };

    let step = (record.pitch && record.pitch.result && opts.startAtVerdict) ? 5 : 1;
    let verdict = (record.pitch && record.pitch.result) ? record.pitch.result : null;
    let trapNotice = [];

    const modal = document.createElement('div');
    modal.className = 'bs-modal-bg bs-pitch-bg';
    document.body.appendChild(modal);

    function closeModal() {
      modal.remove();
      onDone();
    }

    function updateDraftFromDom() {
      const n1 = modal.querySelector('#bsR1Note');
      if (n1) draft.r1Note = n1.value;
      const n3 = modal.querySelector('#bsR3Why');
      if (n3) draft.r3Why = n3.value;
      const n4 = modal.querySelector('#bsR4WhatIf');
      if (n4) draft.r4WhatIf = n4.value;
    }

    function refreshRound3Chips() {
      const matched = new Set(matchedWordsFor(plate, draft.r3Why));
      modal.querySelectorAll('[data-wchip]').forEach(el => {
        el.classList.toggle('used', matched.has(el.dataset.wchip));
      });
      const countEl = modal.querySelector('#bsR3Meta');
      if (countEl) {
        countEl.textContent = `${wordCount(draft.r3Why)} words · ${matched.size} of ${plate.wordsToUse.length} science words used (aim for 8+ words & 2+ words from the chips)`;
      }
    }

    function renderRoundBody() {
      if (step === 1) {
        return `
          <div class="bs-comic-bubble">
            <img src="${art('bistro-pat-skeptic')}" alt="Chef Pat">
            <div class="bs-bubble-text">
              <div class="bs-bubble-who">CHEF PAT · ROUND 1</div>
              <p>${esc(plate.interview.round1Prompt)}</p>
            </div>
          </div>
          <div class="bs-sublabel">Did your meal hit the aim “${esc(plate.aim.title)}”?</div>
          <div class="bs-chip-row bs-pitch-choices">
            <button type="button" class="bs-chip bs-pchoice ${draft.r1Hit === 'yes' ? 'sel' : ''}" data-r1hit="yes">✅ Yes, nailed it!</button>
            <button type="button" class="bs-chip bs-pchoice ${draft.r1Hit === 'partly' ? 'sel' : ''}" data-r1hit="partly">🤏 Partly</button>
            <button type="button" class="bs-chip bs-pchoice ${draft.r1Hit === 'no' ? 'sel' : ''}" data-r1hit="no">❌ Not quite</button>
          </div>
          <label class="bs-sublabel" for="bsR1Note" style="display:block;margin-top:10px">What happened to the food that you could actually see?</label>
          <textarea id="bsR1Note" class="bs-pitch-ta" rows="3" placeholder="e.g. The egg set firm around the golden potatoes and the toast turned brown...">${esc(draft.r1Note)}</textarea>
          <div class="bs-pitch-meta" id="bsR1Meta">${wordCount(draft.r1Note)} words (aim for 4+ words)</div>
        `;
      }

      if (step === 2) {
        const clueSet = new Set(draft.r2Clues);
        const liveTraps = trapNotice.length ? trapNotice : detectRound2Traps(plate, draft);
        return `
          <div class="bs-comic-bubble">
            <img src="${art('bistro-pat-skeptic')}" alt="Chef Pat">
            <div class="bs-bubble-text">
              <div class="bs-bubble-who">CHEF PAT · ROUND 2</div>
              <p>Be the Change Detective! What happened to your <strong>${esc(plate.main.food.name)}</strong> and <strong>${esc(plate.side.food.name)}</strong> — and which clues prove it?</p>
            </div>
          </div>
          <div class="bs-r2-pick-grid">
            <div class="bs-r2-box">
              <div class="bs-r2-item">
                <img src="${art(plate.main.spriteKey)}" alt="${esc(plate.main.food.name)}">
                <div><strong>Main:</strong> ${esc(plate.main.food.name)}</div>
              </div>
              <div class="bs-r2-opts">
                ${CHANGE_OPTIONS.map(o => `<button type="button" class="bs-r2-btn ${draft.r2MainType === o.id ? 'sel' : ''}" data-r2main="${o.id}"><span>${o.emoji} ${esc(o.label)}</span><small>${esc(o.sub)}</small></button>`).join('')}
              </div>
            </div>
            <div class="bs-r2-box">
              <div class="bs-r2-item">
                <img src="${art(plate.sideHeroSprite || plate.side.spriteKey)}" alt="${esc(plate.side.food.name)}">
                <div><strong>Side:</strong> ${esc(plate.side.food.name)}</div>
              </div>
              <div class="bs-r2-opts">
                ${CHANGE_OPTIONS.map(o => `<button type="button" class="bs-r2-btn ${draft.r2SideType === o.id ? 'sel' : ''}" data-r2side="${o.id}"><span>${o.emoji} ${esc(o.label)}</span><small>${esc(o.sub)}</small></button>`).join('')}
              </div>
            </div>
          </div>
          <div class="bs-sublabel" style="margin-top:9px">Tap any clues you observed on your meal:</div>
          <div class="bs-chip-row bs-clue-picker">
            ${B.CLUE_CHIPS.map(c => `<button type="button" class="bs-chip bs-clue-chip ${clueSet.has(c.id) ? 'sel' : ''}" data-clue="${c.id}">${clueSet.has(c.id) ? '✓ ' : ''}${esc(c.label)}</button>`).join('')}
          </div>
          ${liveTraps.map(t => `
            <div class="bs-trap-callout">
              <img src="${art(t.mood)}" alt="${esc(t.who)}">
              <div><strong>${esc(t.who)} trap check!</strong> ${esc(t.msg)}</div>
            </div>
          `).join('')}
        `;
      }

      if (step === 3) {
        const matched = new Set(matchedWordsFor(plate, draft.r3Why));
        return `
          <div class="bs-comic-bubble bs-bubble-pip">
            <img src="${art('bistro-pip-judge')}" alt="Sous-Chef Pip">
            <div class="bs-bubble-text">
              <div class="bs-bubble-who">SOUS-CHEF PIP · ROUND 3</div>
              <p>${esc(plate.interview.round3Prompt)}</p>
            </div>
          </div>
          <div class="bs-sublabel">Words to use <span class="bs-hint">(tap a chip to drop it into your answer!)</span></div>
          <div class="bs-word-chips">
            ${plate.wordsToUse.map(w => `<button type="button" class="bs-wchip ${matched.has(w) ? 'used' : ''}" data-wchip="${esc(w)}">+ ${esc(w)}</button>`).join('')}
          </div>
          <textarea id="bsR3Why" class="bs-pitch-ta" rows="4" placeholder="Talk about particles, heat, empty space, or new substances...">${esc(draft.r3Why)}</textarea>
          <div class="bs-pitch-meta" id="bsR3Meta">${wordCount(draft.r3Why)} words · ${matched.size} of ${plate.wordsToUse.length} science words used (aim for 8+ words &amp; 2+ words from the chips)</div>
        `;
      }

      if (step === 4) {
        return `
          <div class="bs-comic-bubble">
            <img src="${art('bistro-pat-laugh')}" alt="Chef Pat">
            <div class="bs-bubble-text">
              <div class="bs-bubble-who">CHEF PAT · ROUND 4 (FINAL TWIST!)</div>
              <p>${esc(plate.interview.round4Prompt)}</p>
            </div>
          </div>
          <label class="bs-sublabel" for="bsR4WhatIf" style="display:block;margin-top:6px">Tell Chef Pat what would happen AND why:</label>
          <textarea id="bsR4WhatIf" class="bs-pitch-ta" rows="4" placeholder="If I changed that, then... because...">${esc(draft.r4WhatIf)}</textarea>
          <div class="bs-pitch-meta" id="bsR4Meta">${wordCount(draft.r4WhatIf)} words (aim for 6+ words)</div>
        `;
      }

      const res = verdict || B.evaluateInterview(plate, draft);
      const tone = getStampTone(res.score, plate.dubious);
      return `
        <div class="bs-verdict-hero">
          <img class="bs-verdict-pat" src="${art(res.patMood)}" alt="Chef Pat">
          <div class="bs-verdict-center">
            <div class="bs-v-sub">Chef Pat’s Verdict on</div>
            <h3>${esc(plate.dishName)}</h3>
            <div class="bs-v-stars">Aim ${renderStars(plate.stars.aim)} · Science ${renderStars(plate.stars.science)} · Creativity ${renderStars(plate.stars.creativity)}</div>
          </div>
          <div class="bs-verdict-stamp ${tone}" id="bsVerdictStamp">
            <div class="bs-vs-emoji">${res.stampEmoji}</div>
            <div class="bs-vs-title">${esc(res.stamp)}</div>
            <div class="bs-vs-score">${res.score} / ${res.maxScore}</div>
          </div>
        </div>

        ${res.trapsCaught && res.trapsCaught.length ? `
          <div class="bs-verdict-traps">
            ${res.trapsCaught.map((msg, i) => `
              <div class="bs-trap-callout">
                <img src="${art(msg.startsWith('Pip') ? 'bistro-pip-judge' : 'bistro-pat-skeptic')}" alt="">
                <div><strong>${i === 0 ? 'Chef’s Trap Callout!' : 'Another Catch!'}</strong> ${esc(msg)}</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="bs-verdict-fb">
          ${res.feedback.map(f => `
            <div class="bs-vfb-row ${f.ok ? 'ok' : 'tip'}">
              <span class="bs-vfb-badge">R${f.round}</span>
              <span>${f.ok ? '✅' : '💡'} ${esc(f.msg)}</span>
            </div>
          `).join('')}
        </div>

        <div class="bs-verdict-actions">
          <button type="button" class="btn primary" id="bsVerdictPdfBtn">📄 Make Tasting Card PDF</button>
          <button type="button" class="btn" id="bsRevisePitchBtn">✏️ Revise Pitch</button>
          <button type="button" class="btn" id="bsVerdictBookBtn">📖 Discovery Book</button>
          <button type="button" class="btn" id="bsVerdictDoneBtn">🔄 Back to Kitchen</button>
        </div>
      `;
    }

    function paintModal() {
      const steps = [
        { n: 1, lbl: 'R1 · Aim' },
        { n: 2, lbl: 'R2 · Clues' },
        { n: 3, lbl: 'R3 · Why?' },
        { n: 4, lbl: 'R4 · What If' },
        { n: 5, lbl: 'Stamp!' }
      ];
      modal.innerHTML = `
        <div class="bs-pitch-card">
          <button type="button" class="bs-x-close" id="bsPitchClose" aria-label="Close pitch">✕</button>
          <div class="bs-pitch-head">
            <img class="bs-pitch-hero-thumb" src="${art(plate.heroSprite || plate.main.spriteKey)}" alt="">
            <div>
              <div class="bs-pitch-kicker">🎤 Chef Pat’s 4-Round Comic Pitch</div>
              <h2 class="bs-pitch-title">${esc(plate.dishName)}</h2>
            </div>
          </div>

          <div class="bs-pitch-steps">
            ${steps.map(s => `<button type="button" class="bs-pstep ${step === s.n ? 'cur' : ''} ${(s.n < step || (s.n === 5 && verdict)) ? 'done' : ''}" data-pstep="${s.n}" ${s.n === 5 && !verdict ? 'disabled' : ''}>${s.lbl}</button>`).join('')}
          </div>

          <div class="bs-pitch-body">${renderRoundBody()}</div>

          ${step < 5 ? `
            <div class="bs-pitch-nav">
              <button type="button" class="btn" id="bsPitchBack" ${step === 1 ? 'style="visibility:hidden"' : ''}>← Back</button>
              <span class="bs-muted">Round ${step} of 4</span>
              ${step < 4
                ? `<button type="button" class="btn primary" id="bsPitchNext">Next Round →</button>`
                : `<button type="button" class="btn primary" id="bsPitchSubmit">🥁 Get Chef Pat’s Verdict!</button>`
              }
            </div>
          ` : ''}
        </div>
      `;

      modal.querySelector('#bsPitchClose').addEventListener('click', closeModal);
      modal.querySelectorAll('[data-pstep]').forEach(btn => btn.addEventListener('click', () => {
        updateDraftFromDom(); step = Number(btn.dataset.pstep); trapNotice = []; paintModal();
      }));
      modal.querySelectorAll('[data-r1hit]').forEach(btn => btn.addEventListener('click', () => {
        updateDraftFromDom(); draft.r1Hit = btn.dataset.r1hit; sfx && sfx.play('tick'); paintModal();
      }));
      modal.querySelector('#bsR1Note')?.addEventListener('input', e => {
        draft.r1Note = e.target.value;
        const m = modal.querySelector('#bsR1Meta');
        if (m) m.textContent = `${wordCount(draft.r1Note)} words (aim for 4+ words)`;
      });
      modal.querySelectorAll('[data-r2main]').forEach(btn => btn.addEventListener('click', () => {
        draft.r2MainType = btn.dataset.r2main; trapNotice = detectRound2Traps(plate, draft); sfx && sfx.play('tick'); paintModal();
      }));
      modal.querySelectorAll('[data-r2side]').forEach(btn => btn.addEventListener('click', () => {
        draft.r2SideType = btn.dataset.r2side; trapNotice = detectRound2Traps(plate, draft); sfx && sfx.play('tick'); paintModal();
      }));
      modal.querySelectorAll('[data-clue]').forEach(btn => btn.addEventListener('click', () => {
        const cid = btn.dataset.clue;
        draft.r2Clues = draft.r2Clues.includes(cid) ? draft.r2Clues.filter(x => x !== cid) : [...draft.r2Clues, cid];
        trapNotice = detectRound2Traps(plate, draft); sfx && sfx.play('tick'); paintModal();
      }));
      modal.querySelectorAll('[data-wchip]').forEach(btn => btn.addEventListener('click', () => {
        const ta = modal.querySelector('#bsR3Why');
        const word = btn.dataset.wchip;
        if (ta) {
          const sep = ta.value && !/\s$/.test(ta.value) ? ' ' : '';
          ta.value = ta.value + sep + word + ' ';
          draft.r3Why = ta.value;
          ta.focus();
        }
        sfx && sfx.play('tick'); refreshRound3Chips();
      }));
      modal.querySelector('#bsR3Why')?.addEventListener('input', e => { draft.r3Why = e.target.value; refreshRound3Chips(); });
      modal.querySelector('#bsR4WhatIf')?.addEventListener('input', e => {
        draft.r4WhatIf = e.target.value;
        const m = modal.querySelector('#bsR4Meta');
        if (m) m.textContent = `${wordCount(draft.r4WhatIf)} words (aim for 6+ words)`;
      });
      modal.querySelector('#bsPitchBack')?.addEventListener('click', () => { updateDraftFromDom(); step = Math.max(1, step - 1); trapNotice = []; paintModal(); });
      modal.querySelector('#bsPitchNext')?.addEventListener('click', () => { updateDraftFromDom(); step = Math.min(4, step + 1); trapNotice = []; sfx && sfx.play('tick'); paintModal(); });
      modal.querySelector('#bsPitchSubmit')?.addEventListener('click', () => {
        updateDraftFromDom();
        verdict = B.evaluateInterview(plate, draft);
        savePitchToStore(store, record, draft, verdict);
        step = 5;
        sfx && sfx.play('stamp');
        paintModal();
      });
      modal.querySelector('#bsRevisePitchBtn')?.addEventListener('click', () => { step = 1; trapNotice = []; paintModal(); });
      modal.querySelector('#bsVerdictPdfBtn')?.addEventListener('click', () => { closeModal(); openTastingCard('student', { store, identity }, record); });
      modal.querySelector('#bsVerdictBookBtn')?.addEventListener('click', () => { if (global.__bistro?.openDiscoveryBook) global.__bistro.openDiscoveryBook('log'); });
      modal.querySelector('#bsVerdictDoneBtn')?.addEventListener('click', closeModal);
    }

    paintModal();
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    return modal;
  }

  /* ---- Main Bistro Kitchen Controller ---- */
  function render(host, opts) {
    const B = SC.bistroData;
    const sfx = SC.bistroSfx;
    const store = opts.store;
    const identity = opts.identity;
    const onOpenClass = opts.onOpenClass || (() => {});

    let destroyed = false;
    let activeRevealTimer = null;

    function loadState() {
      const saved = store.get('bistro.state_v2', null);
      if (saved && saved.main && saved.side) return saved;
      return {
        aimId: 'contrast',
        main: defaultMain(),
        side: defaultSide(),
        drink: defaultDrink(),
        hasDrink: true,
        activeSlot: 'main', // mobile tab switcher
        openedAnyway: false
      };
    }

    let state = loadState();
    function saveState() { store.set('bistro.state_v2', state); }
    function getDiscoveries() { return store.get('bistro.discoveries', []); }
    function getHistory() { return store.get('bistro.history', []); }
    function getLastPlate() { return store.get('bistro.lastPlate', null); }

    function getProgress() {
      const user = (identity && identity.getUser) ? identity.getUser() : {};
      const unlocked = B.getUnlocked(store);
      if (user.teacher) unlocked.bistroOpen = true;
      return { user, unlocked };
    }

    function ensureUnlockedSelection(unlocked) {
      const foodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const stIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const hIds = new Set(unlocked.unlockedHelpers.map(h => h.id));
      if (!foodIds.has(state.main.foodId)) state.main.foodId = 'egg';
      state.main.mixIns = (Array.isArray(state.main.mixIns) ? state.main.mixIns : []).filter(id => foodIds.has(id) && id !== state.main.foodId).slice(0, 2);
      if (!foodIds.has(state.side.foodId)) state.side.foodId = 'potato';
      if (state.drink && !foodIds.has(state.drink.foodId)) state.drink.foodId = 'berryice';
      ['main', 'side', 'drink'].forEach(k => {
        const cfg = state[k];
        if (!cfg) return;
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

    function renderMainCard(unlocked) {
      const cfg = state.main;
      const openFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const openStIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const openHIds = new Set(unlocked.unlockedHelpers.map(h => h.id));
      const curFood = B.getFood(cfg.foodId);
      const curSt = B.getStation(cfg.stationId);
      const curPrep = B.getPrep(cfg.prepId);
      const curTime = B.getTime(cfg.timeId);
      const timeIdx = Math.max(0, B.TIMES.findIndex(t => t.id === cfg.timeId));
      const curHelper = B.getHelper(cfg.helperId);
      const previewSim = B.simulatePiece(cfg);
      const mixSims = (cfg.mixIns || []).filter(id => id !== cfg.foodId).map(id => B.simulatePiece(Object.assign({}, cfg, { foodId: id })));
      const recipe = B.resolveMainRecipe(previewSim, mixSims);
      const bar = B.computeDoneness(cfg);

      return `
        <div class="bs-piece-card bs-main-card">
          <div class="bs-piece-head">
            <h3>🍽️ Main Dish <span class="bs-role-sub">Base + up to 2 Mix-Ins</span></h3>
            <span class="bs-diet-pill ${DIET_META[curFood.diet].cls}">${DIET_META[curFood.diet].emoji} ${DIET_META[curFood.diet].label}</span>
          </div>

          <div class="bs-preview-stage ${recipe.isWeird ? 'is-weird' : recipe.isCombo ? 'is-combo' : ''}">
            <img class="bs-preview-hero-img" src="${art(recipe.heroSprite || curFood.sprites.raw)}" alt="${esc(recipe.title)}">
            <div class="bs-preview-info">
              <div class="bs-recipe-kicker">${recipe.isWeird ? '🤪 SECRET WEIRD COMBO!' : recipe.isCombo ? '✨ REAL RECIPE MATCH!' : 'PLAIN BASE — TRY ADDING A MIX-IN!'}</div>
              <div class="bs-food-title">${esc(recipe.title)}</div>
              <div class="bs-live-chips">
                <span>${curSt.emoji} ${esc(curSt.label)}</span>
                <span>${curPrep.emoji} ${esc(curPrep.label)}</span>
                <span>⏱ ${esc(curTime.label)}</span>
                ${curSt.usesHeat ? `<span>${previewSim.heat.emoji} ${esc(previewSim.heat.label)}</span>` : `<span>❄️ Stove OFF</span>`}
              </div>
              ${curSt.usesHeat ? `
                <div class="bs-mini-bar"><div class="bs-mb-sweet" style="left:${Math.round(bar.idealStart*100)}%;width:${Math.round((bar.idealEnd-bar.idealStart)*100)}%"></div><div class="bs-mb-dot" style="left:${Math.round(bar.progress*100)}%"></div></div>
              ` : ''}
            </div>
          </div>

          <div class="bs-sublabel">1. Pick a Base</div>
          <div class="bs-food-grid bs-grid-4">
            ${B.MAIN_BASE_IDS.map(id => {
              const f = B.getFood(id);
              const open = openFoodIds.has(f.id);
              const sel = f.id === cfg.foodId;
              return `<button type="button" class="bs-food-btn ${sel ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="main" data-food="${f.id}" ${open ? '' : 'disabled'} title="${open ? esc(f.tagline) : `Complete Class ${f.unlockClass} to unlock!`}">
                <img src="${art(f.sprites.raw)}" alt="">
                <span class="bs-fb-name">${esc(f.name)}</span>
                <span class="bs-fb-meta">${open ? DIET_META[f.diet].emoji : `🔒 Cl.${f.unlockClass}`}</span>
              </button>`;
            }).join('')}
          </div>

          <div class="bs-sublabel">2. Add Mix-Ins / Toppings <span class="bs-hint">(pick up to 2 — e.g. Egg + Potato, Bread + Cheese!)</span></div>
          <div class="bs-chip-row bs-mixin-row">
            ${B.MIXIN_IDS.filter(id => id !== cfg.foodId).map(id => {
              const f = B.getFood(id);
              const open = openFoodIds.has(f.id);
              const on = (cfg.mixIns || []).includes(f.id);
              return `<button type="button" class="bs-chip bs-mixin-chip ${on ? 'sel' : ''} ${open ? '' : 'locked'}" data-mixin="${f.id}" ${open ? '' : 'disabled'}>
                ${open ? f.emoji : '🔒'} ${esc(f.name)}${open ? (on ? ' ✓' : '') : ` (Cl.${f.unlockClass})`}
              </button>`;
            }).join('')}
          </div>

          <div class="bs-controls-row">
            <div class="bs-ctrl-group">
              <div class="bs-sublabel">3. Station</div>
              <div class="bs-chip-row">
                ${B.STATIONS.map(st => {
                  const open = openStIds.has(st.id);
                  return `<button type="button" class="bs-chip ${cfg.stationId === st.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="main" data-station="${st.id}" ${open ? '' : 'disabled'}>${open ? st.emoji : '🔒'} ${esc(st.label)}${open ? '' : ` (Cl.${st.unlockClass})`}</button>`;
                }).join('')}
              </div>
            </div>
            <div class="bs-ctrl-group">
              <div class="bs-sublabel">4. Prep &amp; Heat</div>
              <div class="bs-chip-row" style="margin-bottom:4px">
                ${B.PREPS.filter(p => curFood.prepOptions.includes(p.id)).map(p =>
                  `<button type="button" class="bs-chip ${cfg.prepId === p.id ? 'sel' : ''}" data-slot="main" data-prep="${p.id}">${p.emoji} ${esc(p.label)}</button>`
                ).join('')}
              </div>
              ${curSt.usesHeat ? `
                <div class="bs-chip-row">
                  ${B.HEATS.map(h => `<button type="button" class="bs-chip bs-heat-${h.id} ${cfg.heatId === h.id ? 'sel' : ''}" data-slot="main" data-heat="${h.id}">${h.emoji} ${esc(h.label)}</button>`).join('')}
                </div>
              ` : `<div class="bs-cold-note">❄️ Cold station — stove stays OFF!</div>`}
            </div>
          </div>

          <div class="bs-controls-row">
            <div class="bs-ctrl-group">
              <div class="bs-sublabel">5. Science Helper</div>
              <div class="bs-chip-row">
                ${B.HELPERS.map(h => {
                  const open = openHIds.has(h.id);
                  return `<button type="button" class="bs-chip ${cfg.helperId === h.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="main" data-helper="${h.id}" ${open ? '' : 'disabled'}>${open ? h.emoji : '🔒'} ${esc(h.label)}</button>`;
                }).join('')}
              </div>
            </div>
            <div class="bs-ctrl-group">
              <div class="bs-sublabel">6. Time: <strong>${esc(curTime.label)}</strong></div>
              <input type="range" class="bs-time-slider" min="0" max="${B.TIMES.length - 1}" step="1" value="${timeIdx}" data-slot="main" data-time-slider>
              <div class="bs-time-ticks">
                ${B.TIMES.map(t => `<button type="button" class="bs-tick ${cfg.timeId === t.id ? 'sel' : ''}" data-slot="main" data-time="${t.id}">${esc(t.label)}</button>`).join('')}
              </div>
            </div>
          </div>

          <div class="bs-card-bench-bar">
            <button type="button" class="btn bs-bench-launch" data-bench-slot="main">🎮 ${curSt.id === 'oven' ? 'Open Oven & Bake!' : curSt.id === 'bowl' ? 'Use Mixer Bowl!' : curSt.id === 'board' ? 'Chop on Board!' : curSt.id === 'pot' ? 'Simmer in Pot!' : curSt.id === 'pan' ? 'Cook in Frying Pan!' : 'Prep on Counter!'}</button>
            ${curHelper.id !== 'none' ? `<span class="bs-helper-mini">${curHelper.emoji} ${esc(curHelper.label)}</span>` : ''}
          </div>
        </div>
      `;
    }

    function renderSideCard(unlocked) {
      const cfg = state.side;
      const openFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const openStIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const openHIds = new Set(unlocked.unlockedHelpers.map(h => h.id));
      const curFood = B.getFood(cfg.foodId);
      const curSt = B.getStation(cfg.stationId);
      const curTime = B.getTime(cfg.timeId);
      const sim = B.simulatePiece(cfg);
      const sideSprite = (cfg.foodId === 'potato' && sim.stage === 'cooked') ? 'bistro-side-chips' : (cfg.foodId === 'bread' && sim.stage === 'cooked') ? 'bistro-dish-toast-butter' : curFood.sprites[sim.stage];

      return `
        <div class="bs-piece-card bs-side-card">
          <div class="bs-piece-head">
            <h3>🥗 Side Dish</h3>
            <span class="bs-diet-pill ${DIET_META[curFood.diet].cls}">${DIET_META[curFood.diet].emoji} ${DIET_META[curFood.diet].label}</span>
          </div>
          <div class="bs-compact-preview">
            <img src="${art(sideSprite)}" alt="${esc(curFood.name)}">
            <div>
              <div class="bs-food-title">${esc(B.DISH_LABELS[cfg.foodId] || curFood.name)}</div>
              <p class="bs-food-tag">${esc(curFood.tagline)}</p>
            </div>
          </div>
          <div class="bs-food-grid bs-grid-4">
            ${B.SIDE_IDS.map(id => {
              const f = B.getFood(id);
              const open = openFoodIds.has(f.id);
              const sel = f.id === cfg.foodId;
              const imgKey = f.id === 'potato' ? 'bistro-side-chips' : f.id === 'bread' ? 'bistro-dish-toast-butter' : f.sprites.raw;
              return `<button type="button" class="bs-food-btn ${sel ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="side" data-food="${f.id}" ${open ? '' : 'disabled'}>
                <img src="${art(imgKey)}" alt="">
                <span class="bs-fb-name">${esc(f.id === 'potato' ? 'Chips / Potato' : f.id === 'bread' ? 'Side Toast' : f.name)}</span>
                <span class="bs-fb-meta">${open ? DIET_META[f.diet].emoji : `🔒 Cl.${f.unlockClass}`}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="bs-chip-row">
            ${B.STATIONS.filter(s => ['board','air','pan','pot','oven'].includes(s.id)).map(st => {
              const open = openStIds.has(st.id);
              return `<button type="button" class="bs-chip ${cfg.stationId === st.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="side" data-station="${st.id}" ${open ? '' : 'disabled'}>${open ? st.emoji : '🔒'} ${esc(st.label)}</button>`;
            }).join('')}
          </div>
          <div class="bs-chip-row">
            ${B.PREPS.filter(p => curFood.prepOptions.includes(p.id)).map(p =>
              `<button type="button" class="bs-chip ${cfg.prepId === p.id ? 'sel' : ''}" data-slot="side" data-prep="${p.id}">${p.emoji} ${esc(p.label)}</button>`
            ).join('')}
            ${curSt.usesHeat ? B.HEATS.slice(1).map(h =>
              `<button type="button" class="bs-chip bs-heat-${h.id} ${cfg.heatId === h.id ? 'sel' : ''}" data-slot="side" data-heat="${h.id}">${h.emoji} ${esc(h.label)}</button>`
            ).join('') : `<span class="bs-cold-pill">❄️ Cold</span>`}
          </div>
          <div class="bs-chip-row">
            ${B.HELPERS.filter(h => ['none','oil','salt','lemon'].includes(h.id)).map(h => {
              const open = openHIds.has(h.id);
              return `<button type="button" class="bs-chip ${cfg.helperId === h.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="side" data-helper="${h.id}" ${open ? '' : 'disabled'}>${open ? h.emoji : '🔒'} ${esc(h.label)}</button>`;
            }).join('')}
            <select class="bs-inline-sel" data-slot="side" data-time-sel aria-label="Side cooking time">
              ${B.TIMES.map(t => `<option value="${t.id}" ${cfg.timeId === t.id ? 'selected' : ''}>⏱ ${esc(t.label)}</option>`).join('')}
            </select>
          </div>
          <button type="button" class="btn mini bs-bench-launch" data-bench-slot="side">🎮 Interactive Side Station (${esc(curSt.label)})</button>
        </div>
      `;
    }

    function renderDrinkCard(unlocked) {
      const cfg = state.drink || defaultDrink();
      const openFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const openStIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const openHIds = new Set(unlocked.unlockedHelpers.map(h => h.id));
      const curFood = B.getFood(cfg.foodId);
      const curSt = B.getStation(cfg.stationId);
      const drinkImg = cfg.foodId === 'fizzcup' ? 'bistro-drink-lemonade' : cfg.foodId === 'berryice' ? 'bistro-drink-berryslush' : 'bistro-drink-hotchoc';

      return `
        <div class="bs-piece-card bs-drink-card ${state.hasDrink ? '' : 'is-skipped'}">
          <div class="bs-piece-head">
            <h3>🥤 Drink / Frozen Treat <span class="bs-role-sub">Optional</span></h3>
            <button type="button" class="bs-chip ${state.hasDrink ? 'sel' : ''}" id="bsToggleDrink">${state.hasDrink ? '✓ Included' : '+ Add Drink'}</button>
          </div>
          ${state.hasDrink ? `
            <div class="bs-compact-preview">
              <img src="${art(drinkImg)}" alt="${esc(curFood.name)}">
              <div>
                <div class="bs-food-title">${esc(B.DISH_LABELS[cfg.foodId] || curFood.name)}</div>
                <p class="bs-food-tag">${esc(curFood.tagline)}</p>
              </div>
            </div>
            <div class="bs-food-grid bs-grid-3">
              ${B.DRINK_IDS.map(id => {
                const f = B.getFood(id);
                const open = openFoodIds.has(f.id);
                const sel = f.id === cfg.foodId;
                const dImg = f.id === 'fizzcup' ? 'bistro-drink-lemonade' : f.id === 'berryice' ? 'bistro-drink-berryslush' : 'bistro-drink-hotchoc';
                return `<button type="button" class="bs-food-btn ${sel ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="drink" data-food="${f.id}" ${open ? '' : 'disabled'}>
                  <img src="${art(dImg)}" alt="">
                  <span class="bs-fb-name">${esc(B.DISH_LABELS[f.id] || f.name)}</span>
                  <span class="bs-fb-meta">${open ? '🌱 Vegan' : `🔒 Cl.${f.unlockClass}`}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="bs-chip-row">
              ${B.STATIONS.filter(s => ['air','bowl','pot'].includes(s.id)).map(st => {
                const open = openStIds.has(st.id);
                return `<button type="button" class="bs-chip ${cfg.stationId === st.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="drink" data-station="${st.id}" ${open ? '' : 'disabled'}>${open ? st.emoji : '🔒'} ${esc(st.label)}</button>`;
              }).join('')}
              ${B.HELPERS.filter(h => ['none','water','lemon','soda','powder'].includes(h.id)).map(h => {
                const open = openHIds.has(h.id);
                return `<button type="button" class="bs-chip ${cfg.helperId === h.id ? 'sel' : ''} ${open ? '' : 'locked'}" data-slot="drink" data-helper="${h.id}" ${open ? '' : 'disabled'}>${open ? h.emoji : '🔒'} ${esc(h.label)}</button>`;
              }).join('')}
            </div>
            <button type="button" class="btn mini bs-bench-launch" data-bench-slot="drink">🎮 Interactive Drink Station (${esc(curSt.label)})</button>
          ` : `<p class="bs-muted" style="margin:6px 0 0">Tap <strong>+ Add Drink</strong> to pair Fizzy Lemonade, Berry Ice Slush, or Hot Chocolate with your meal!</p>`}
        </div>
      `;
    }

    function openDiscoveryBook(initialTab) {
      const earned = new Set(getDiscoveries());
      const history = getHistory();
      let tab = initialTab || 'discoveries';
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';

      function paintBook() {
        modal.innerHTML = `
          <div class="bs-book-card">
            <div class="bs-book-head">
              <div>
                <h2 style="margin:0">📖 Bistro Recipe &amp; Discovery Book</h2>
                <p class="bs-muted" style="margin:2px 0 0">${earned.size} of ${B.DISCOVERIES.length} kitchen discoveries found · ${history.length} meals saved</p>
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
              ${history.length === 0 ? `<div class="bs-empty-log">No meals cooked yet — hit <strong>Cook &amp; Reveal My Meal!</strong> to start your log.</div>` : `
                <div class="bs-log-list">
                  ${history.map((item, idx) => `
                    <div class="bs-log-row">
                      <img src="${art(item.heroSprite || item.mainSprite)}" alt="" class="bs-log-hero-img">
                      <div class="bs-log-info">
                        <div class="bs-log-name">${esc(item.dishName)}</div>
                        <div class="bs-log-meta">
                          ${esc(item.aimTitle)} · ${esc(item.mainChange)} + ${esc(item.sideChange)} · Aim ${renderStars(item.stars.aim)}
                          ${item.pitch && item.pitch.result ? ` · <span class="bs-log-stamp">${item.pitch.result.stampEmoji} ${esc(item.pitch.result.stamp)} (${item.pitch.result.score}/${item.pitch.result.maxScore})</span>` : ''}
                        </div>
                      </div>
                      <div class="bs-log-actions">
                        <button type="button" class="btn mini" data-log-pitch="${idx}">${item.pitch ? '✏️ Pitch' : '🎤 Pitch'}</button>
                        <button type="button" class="btn mini" data-log-pdf="${idx}">📄 PDF</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            `}
          </div>
        `;
        modal.querySelector('#bsBookClose').addEventListener('click', () => modal.remove());
        modal.querySelectorAll('[data-btab]').forEach(btn => btn.addEventListener('click', () => { tab = btn.dataset.btab; paintBook(); }));
        modal.querySelectorAll('[data-log-pitch]').forEach(btn => btn.addEventListener('click', () => {
          const item = history[Number(btn.dataset.logPitch)];
          if (!item) return;
          modal.remove();
          openPitchModal(item, { store, identity, onDone: paint });
        }));
        modal.querySelectorAll('[data-log-pdf]').forEach(btn => btn.addEventListener('click', () => {
          const item = history[Number(btn.dataset.logPdf)];
          if (!item) return;
          modal.remove();
          openTastingCard('student', { store, identity }, item);
        }));
      }
      paintBook();
      modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }

    function openRevealModal(plate) {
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
        heroSprite: plate.heroSprite,
        mainSprite: plate.main.spriteKey,
        sideSprite: plate.sideHeroSprite || plate.side.spriteKey,
        mainChange: plate.main.changeType,
        sideChange: plate.side.changeType,
        mainCfg: Object.assign({}, state.main, { mixIns: [...(state.main.mixIns || [])] }),
        sideCfg: Object.assign({}, state.side),
        drinkCfg: state.hasDrink ? Object.assign({}, state.drink) : null,
        undoTested: false,
        xrayUsed: false,
        pitch: null
      };
      store.set('bistro.lastPlate', histEntry);
      store.set('bistro.history', [histEntry, ...getHistory()].slice(0, 20));

      function syncEntryFlags() {
        store.set('bistro.lastPlate', histEntry);
        const curHist = getHistory().map(h => h && h.at === histEntry.at ? Object.assign({}, h, { undoTested: histEntry.undoTested, xrayUsed: histEntry.xrayUsed }) : h);
        store.set('bistro.history', curHist);
      }

      const mainSt = B.getStation(state.main.stationId);
      sfx && sfx.play(mainSt.sfx || 'sizzle');

      let showUndo = false;
      let showXray = false;
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg bs-reveal-bg';
      document.body.appendChild(modal);

      modal.innerHTML = `
        <div class="bs-suspense-card">
          <div class="bs-suspense-icon">
            <img src="${art(mainSt.liveSprite || 'bistro-app-pan-top')}" alt="">
          </div>
          <div class="bs-suspense-text">Plating your meal…</div>
          <div class="bs-suspense-sub">${esc(plate.recipe.title)}</div>
        </div>
      `;

      function paintReveal() {
        const fxList = [...new Set(plate.allParts.flatMap(p => p.fxKeys))].slice(0, 3);
        const newDiscObjs = newDiscIds.map(id => B.DISCOVERIES.find(d => d.id === id)).filter(Boolean);
        modal.innerHTML = `
          <div class="bs-reveal-card ${plate.dubious ? 'is-dubious' : 'is-tasty'}">
            <button type="button" class="bs-x-close" id="bsRevClose" aria-label="Close reveal">✕</button>

            <div class="bs-reveal-banner">
              <div class="bs-reveal-kicker">${plate.dubious ? '💨 OH NO… A DUBIOUS / MYSTERY DISH!' : plate.recipe.isCombo ? '✨ SIGNATURE BISTRO MEAL!' : '✨ MEAL COMPLETE!'}</div>
              <h2 class="bs-dish-name">${esc(plate.dishName)}</h2>
            </div>

            <div class="bs-reveal-stage">
              <div class="bs-sunburst-wrap ${plate.dubious ? 'dubious-spin' : ''}">
                <img class="bs-sunburst" src="${art(plate.dubious ? 'bistro-fx-dubious' : 'bistro-sunburst')}" alt="">
              </div>
              <div class="bs-hero-meal-comp">
                <img class="bs-hm-main" src="${art(plate.heroSprite || plate.main.spriteKey)}" alt="${esc(plate.recipe.title)}">
                ${plate.side ? `<img class="bs-hm-side" src="${art(plate.sideHeroSprite || plate.side.spriteKey)}" alt="${esc(plate.side.food.name)}">` : ''}
                ${plate.drink ? `<img class="bs-hm-drink" src="${art(plate.drinkHeroSprite || plate.drink.spriteKey)}" alt="${esc(plate.drink.food.name)}">` : ''}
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
                ${plate.allParts.slice(0, 4).map(part => `
                  <div class="bs-sci-card ${part.reversible ? 'rev-yes' : 'rev-no'}">
                    <div class="bs-sci-head">${part.reversible ? '↩️ Can Undo!' : '🔒 Cannot Undo'} · ${esc(part.food.name)}</div>
                    <p>${esc(part.undoMsg)}</p>
                    <div class="bs-mass-note">⚖️ Mass: ${part.massBeforeG} g → ${part.massAfterG} g</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${showXray ? `
              <div class="bs-science-cards">
                ${plate.allParts.slice(0, 4).map(part => `
                  <div class="bs-sci-card bs-xray-card">
                    <div class="bs-sci-head">🥽 Particle View · ${esc(part.food.name)} (${esc(part.changeType)})</div>
                    <p><strong>Before:</strong> ${esc(part.particles.before)}<br><strong>After:</strong> ${esc(part.particles.after)}</p>
                    <div class="bs-rule-note">💡 ${esc(part.particles.rule)}</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="bs-reveal-actions">
              <button type="button" class="btn primary" id="bsPitchBtn">🎤 Pitch to Chef Pat!</button>
              <button type="button" class="btn" id="bsRevBookBtn">📖 Discovery Book</button>
              <button type="button" class="btn" id="bsCookAgainBtn">🔄 Cook Another Meal</button>
            </div>
          </div>
        `;

        modal.querySelector('#bsRevClose').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsCookAgainBtn').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsRevBookBtn').addEventListener('click', () => openDiscoveryBook('discoveries'));
        modal.querySelector('#bsUndoBtn').addEventListener('click', () => {
          showUndo = !showUndo;
          if (showUndo) { histEntry.undoTested = true; syncEntryFlags(); sfx && sfx.play('tick'); }
          paintReveal();
        });
        modal.querySelector('#bsXrayBtn').addEventListener('click', () => {
          showXray = !showXray;
          if (showXray) { histEntry.xrayUsed = true; syncEntryFlags(); sfx && sfx.play('tick'); }
          paintReveal();
        });
        modal.querySelector('#bsPitchBtn').addEventListener('click', () => {
          modal.remove();
          openPitchModal(histEntry, { store, identity, onDone: paint });
        });
      }

      activeRevealTimer = setTimeout(() => {
        if (destroyed || !modal.isConnected) return;
        sfx && sfx.play(plate.dubious ? 'dubious' : 'reveal');
        paintReveal();
        paint();
      }, 600);
    }

    function bindEvents(unlocked) {
      host.querySelector('#bsSfxToggle')?.addEventListener('click', () => { if (sfx) { sfx.toggle(); paint(); } });
      host.querySelector('#bsBookBtn')?.addEventListener('click', () => openDiscoveryBook('discoveries'));
      host.querySelector('#bsPitchLatestBtn')?.addEventListener('click', () => {
        const last = getLastPlate();
        if (last) openPitchModal(last, { store, identity, onDone: paint });
      });
      host.querySelector('#bsTastingCardBtn')?.addEventListener('click', () => openTastingCard('student', { store, identity }));
      host.querySelector('#bsOpenAnywayBtn')?.addEventListener('click', () => { state.openedAnyway = true; saveState(); paint(); });
      host.querySelector('#bsGoClass1Btn')?.addEventListener('click', () => onOpenClass('class1_pantry'));
      host.querySelector('#bsTeacherUnlockBtn')?.addEventListener('click', () => {
        const next = !store.get('bistro.unlockAll', false);
        store.set('bistro.unlockAll', next);
        toast(next ? 'All 16 Bistro foods, stations, and helpers unlocked!' : 'Reset to normal Class 1–6 progression.', 'info');
        paint();
      });

      host.querySelector('#bsToggleDrink')?.addEventListener('click', () => {
        state.hasDrink = !state.hasDrink;
        sfx && sfx.play('tick');
        saveState(); paint();
      });

      host.querySelectorAll('[data-aim]').forEach(btn => btn.addEventListener('click', () => {
        state.aimId = btn.dataset.aim; sfx && sfx.play('tick'); saveState(); paint();
      }));
      host.querySelectorAll('[data-slot-tab]').forEach(btn => btn.addEventListener('click', () => {
        state.activeSlot = btn.dataset.slotTab; saveState(); paint();
      }));

      host.querySelectorAll('[data-food]').forEach(btn => btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        const food = B.getFood(btn.dataset.food);
        state[slot].foodId = food.id;
        if (slot === 'main') state.main.mixIns = (state.main.mixIns || []).filter(id => id !== food.id);
        if (!food.prepOptions.includes(state[slot].prepId)) state[slot].prepId = food.prepOptions[0];
        sfx && sfx.play('tick'); saveState(); paint();
      }));

      host.querySelectorAll('[data-mixin]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.dataset.mixin;
        const cur = Array.isArray(state.main.mixIns) ? [...state.main.mixIns] : [];
        if (cur.includes(id)) {
          state.main.mixIns = cur.filter(x => x !== id);
        } else {
          if (cur.length >= 2) cur.shift();
          cur.push(id);
          state.main.mixIns = cur;
        }
        sfx && sfx.play('tick'); saveState(); paint();
      }));

      host.querySelectorAll('[data-prep]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].prepId = btn.dataset.prep;
        sfx && sfx.play(btn.dataset.prep === 'chopped' ? 'chop' : 'tick');
        saveState(); paint();
      }));

      host.querySelectorAll('[data-station]').forEach(btn => btn.addEventListener('click', () => {
        const slot = btn.dataset.slot;
        const st = B.getStation(btn.dataset.station);
        state[slot].stationId = st.id;
        if (!st.usesHeat) state[slot].heatId = 'off';
        else if (state[slot].heatId === 'off') state[slot].heatId = 'medium';
        sfx && sfx.play('tick'); saveState(); paint();
      }));

      host.querySelectorAll('[data-helper]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].helperId = btn.dataset.helper;
        sfx && sfx.play('tick'); saveState(); paint();
      }));

      host.querySelectorAll('[data-heat]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].heatId = btn.dataset.heat;
        sfx && sfx.play('tick'); saveState(); paint();
      }));

      host.querySelectorAll('[data-time]').forEach(btn => btn.addEventListener('click', () => {
        state[btn.dataset.slot].timeId = btn.dataset.time;
        sfx && sfx.play('tick'); saveState(); paint();
      }));

      host.querySelectorAll('[data-time-sel]').forEach(sel => sel.addEventListener('change', () => {
        state[sel.dataset.slot].timeId = sel.value;
        saveState(); paint();
      }));

      host.querySelectorAll('[data-time-slider]').forEach(slider => slider.addEventListener('input', () => {
        const t = B.TIMES[Number(slider.value)] || B.TIMES[2];
        state[slider.dataset.slot].timeId = t.id;
        saveState(); paint();
      }));

      host.querySelectorAll('[data-bench-slot]').forEach(btn => btn.addEventListener('click', () => {
        const slot = btn.dataset.benchSlot;
        const label = slot === 'main' ? 'Main Dish' : slot === 'side' ? 'Side Dish' : 'Drink / Treat';
        openCookBench({
          cfg: state[slot],
          slotLabel: label,
          onFinish: (updatedCfg) => {
            state[slot] = Object.assign({}, state[slot], updatedCfg);
            saveState();
            paint();
            if (slot === 'main') {
              const plate = B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null);
              openRevealModal(plate);
            } else {
              toast(`${label} ready on the pass! Cook your Main or tap Cook & Reveal!`, 'good');
            }
          }
        });
      }));

      host.querySelector('#bsCookBtn')?.addEventListener('click', () => {
        const plate = B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null);
        openRevealModal(plate);
      });

      host.querySelector('#bsSurpriseBtn')?.addEventListener('click', () => {
        const openFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
        const pick = arr => arr[Math.floor(Math.random() * arr.length)];
        const bases = B.MAIN_BASE_IDS.filter(id => openFoodIds.has(id));
        const baseId = pick(bases);
        const mixPool = B.MIXIN_IDS.filter(id => openFoodIds.has(id) && id !== baseId);
        const chosenMix = mixPool.length ? [pick(mixPool)] : [];
        const sts = unlocked.unlockedStations;
        const mSt = pick(sts);
        const sides = B.SIDE_IDS.filter(id => openFoodIds.has(id));
        const sSt = pick(sts.filter(s => s.id !== 'bowl'));
        state.main = {
          foodId: baseId, role: 'main', mixIns: chosenMix, stationId: mSt.id,
          prepId: pick(B.getFood(baseId).prepOptions), helperId: pick(unlocked.unlockedHelpers).id,
          heatId: mSt.usesHeat ? pick(B.HEATS.slice(1)).id : 'off', timeId: pick(B.TIMES.slice(1, 4)).id
        };
        const sId = pick(sides);
        state.side = {
          foodId: sId, role: 'side', stationId: sSt.id,
          prepId: pick(B.getFood(sId).prepOptions), helperId: 'none',
          heatId: sSt.usesHeat ? pick(B.HEATS.slice(1)).id : 'off', timeId: pick(B.TIMES.slice(1, 4)).id
        };
        const drinks = B.DRINK_IDS.filter(id => openFoodIds.has(id));
        state.hasDrink = true;
        state.drink = { foodId: pick(drinks), role: 'side', stationId: 'air', prepId: 'whole', helperId: 'none', heatId: 'off', timeId: '60' };
        sfx && sfx.play('unlock'); saveState(); paint();
        toast('Chef Pat rolled a surprise diner combo!', 'info');
      });
    }

    function paint() {
      if (destroyed) return;
      const { user, unlocked } = getProgress();
      ensureUnlockedSelection(unlocked);
      const discs = getDiscoveries();
      const lastPlate = getLastPlate();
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
                  <p>Finish <strong>Class 1: The Pantry</strong> to unlock the Bistro — and unlock more bases, mix-ins, stations, and helpers after every class!</p>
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

      const mainPreview = B.simulatePiece(state.main);
      const mixPreview = (state.main.mixIns || []).filter(id => id !== state.main.foodId).map(id => B.simulatePiece(Object.assign({}, state.main, { foodId: id })));
      const recipePreview = B.resolveMainRecipe(mainPreview, mixPreview);
      const soundMuted = sfx ? sfx.isMuted() : true;
      const lastPitchRes = lastPlate && lastPlate.pitch ? lastPlate.pitch.result : null;

      host.innerHTML = `
        <div class="bs-shell">
          <div class="bs-hero-banner" style="background-image:url('${art('bistro-backdrop')}')">
            <div class="bs-hero-scrim">
              <div class="bs-hero-top">
                <div class="bs-hero-title-wrap">
                  <img class="bs-hero-pat" src="${art('bistro-pat-kiss')}" alt="Chef Pat">
                  <div>
                    <div class="bs-kicker">Open-Ended Diner Kitchen · Build, Cook &amp; Explain!</div>
                    <h1>Chef Pat’s Secret Bistro</h1>
                  </div>
                </div>
                <div class="bs-hero-actions">
                  <span class="bs-stat-pill">🧺 ${unlocked.unlockedFoods.length}/${B.FOODS.length} Foods</span>
                  <button type="button" class="btn mini" id="bsBookBtn">📖 Discoveries (${discs.length}/${B.DISCOVERIES.length})</button>
                  ${lastPlate ? `<button type="button" class="btn mini bs-quick-pitch" id="bsPitchLatestBtn">🎤 ${lastPitchRes ? `Verdict (${lastPitchRes.score}/6)` : 'Pitch Latest Plate'}</button>` : ''}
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
              <h2>Step 2 · Build Your Meal (Base + Mix-Ins + Side + Drink)</h2>
              <button type="button" class="btn mini" id="bsSurpriseBtn">🎲 Surprise Meal</button>
            </div>
            <div class="bs-mobile-slot-tabs">
              <button type="button" class="bs-chip ${state.activeSlot === 'main' ? 'sel' : ''}" data-slot-tab="main">🍽️ Main</button>
              <button type="button" class="bs-chip ${state.activeSlot === 'side' ? 'sel' : ''}" data-slot-tab="side">🥗 Side</button>
              <button type="button" class="bs-chip ${state.activeSlot === 'drink' ? 'sel' : ''}" data-slot-tab="drink">🥤 Drink</button>
            </div>
            <div class="bs-diner-layout" data-active-slot="${state.activeSlot}">
              <div class="bs-diner-main-col">${renderMainCard(unlocked)}</div>
              <div class="bs-diner-side-col">
                ${renderSideCard(unlocked)}
                ${renderDrinkCard(unlocked)}
              </div>
            </div>
          </section>

          <div class="bs-cook-bar">
            <div class="bs-cook-summary">
              <img class="bs-bar-hero-img" src="${art(recipePreview.heroSprite || mainPreview.spriteKey)}" alt="">
              <div>
                <div class="bs-cs-title">${esc(recipePreview.title)}</div>
                <div class="bs-cs-sub">${curAim.emoji} ${esc(curAim.title)} · ${esc(B.DISH_LABELS[state.side.foodId] || B.getFood(state.side.foodId).name)}${state.hasDrink ? ` + ${esc(B.DISH_LABELS[state.drink.foodId] || B.getFood(state.drink.foodId).name)}` : ''}</div>
              </div>
            </div>
            <div class="bs-cook-btns">
              ${lastPlate ? `<button type="button" class="btn bs-card-btn" id="bsTastingCardBtn">📄 Tasting Card</button>` : ''}
              <button type="button" class="btn primary bs-cook-btn" id="bsCookBtn">🍽️ Cook &amp; Reveal My Meal!</button>
            </div>
          </div>
        </div>
      `;

      bindEvents(unlocked);
      if (newCrate) setTimeout(() => { if (!destroyed) showCrateModal(newCrate); }, 180);
    }

    paint();

    const api = {
      refresh: paint,
      getState: () => state,
      openDiscoveryBook,
      openCookBench: (slot) => {
        const s = slot || 'main';
        return openCookBench({
          cfg: state[s],
          slotLabel: s === 'main' ? 'Main Dish' : s === 'side' ? 'Side Dish' : 'Drink / Treat',
          onFinish: (u) => { state[s] = Object.assign({}, state[s], u); saveState(); paint(); }
        });
      },
      openPitchLatest: () => {
        const last = getLastPlate();
        if (last) return openPitchModal(last, { store, identity, onDone: paint });
        return null;
      },
      openTastingCard: (mode, rec) => openTastingCard(mode || 'student', { store, identity }, rec),
      cookNow: () => openRevealModal(B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null)),
      destroy: () => { destroyed = true; if (activeRevealTimer) clearTimeout(activeRevealTimer); }
    };
    global.__bistro = api;
    return api;
  }

  SC.bistro = { render, openCookBench, openPitchModal, openTastingCard, getTeacherTask };
})(window);
