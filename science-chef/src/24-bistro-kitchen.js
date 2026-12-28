/* ==========================================================================
   Science Chef Academy — Chef Pat's Secret Bistro UI (v3: Interactive Kitchen)
   - Walk-around Cartoon Kitchen Hub with clickable Fridge, Pantry, Board,
     Stand Mixer (cutaway glass bowl), Frying Pan, Boiling Pot (cross-cut!),
     and Oven (open/close door) — inline scenes, NOT cramped popups!
   - Persistent Prep Tray below every view holding Main (Base + up to 2
     Mix-Ins), Science Helper, Real Side, and optional Drink/Treat.
   - Real wet-heat visuals: Boiling Pot cross-cut shows bread soaking &
     breaking apart into crumbs (NEVER charcoal!) and cheese melting gooey!
   - Keeps BoTW Reveal, Undo Test, X-Ray Goggles, 4-Round Comic Pitch +
     Verdict Stamp, 2-page Tasting Card PDF, & Teacher Page (code CHEF).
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
  function wordCount(str) { return String(str || '').trim().split(/\s+/).filter(Boolean).length; }
  function matchedWordsFor(plate, text) {
    const low = String(text || '').toLowerCase();
    return plate.wordsToUse.filter(w => low.includes(w.toLowerCase().split(' ')[0]));
  }
  function capChange(t) {
    if (t === 'both') return 'Physical + Chemical';
    return t ? t[0].toUpperCase() + t.slice(1) : '—';
  }
  function getStampTone(score, dubious) {
    if (score >= 5) return 'stamp-gold';
    if (score >= 3) return 'stamp-green';
    if (dubious) return 'stamp-purple';
    return 'stamp-amber';
  }

  function detectRound2Traps(plate, ans) {
    const traps = [];
    const chosenClues = Array.isArray(ans.r2Clues) ? ans.r2Clues : [];
    const allTraps = (plate.allParts || [plate.main, plate.side]).flatMap(p => p.traps || []);
    if ((plate.side.traps.includes('boiling_not_chem') || (plate.drink && plate.drink.traps.includes('boiling_not_chem'))) && ans.r2SideType === 'chemical' && chosenClues.includes('boiling_bubbles')) {
      traps.push({ who: 'Chef Pat', mood: 'bistro-pat-skeptic', msg: 'Wait a second! Boiling water bubbles are just STEAM (liquid water turning to gas) — that is a physical change!' });
    } else if ((plate.main.traps.includes('heat_not_always_chem') && ans.r2MainType === 'chemical') || (plate.side.traps.includes('heat_not_always_chem') && ans.r2SideType === 'chemical')) {
      traps.push({ who: 'Chef Pat', mood: 'bistro-pat-skeptic', msg: 'Heat trap! Just because the stove was ON does not prove it was chemical — try picturing the Cool Back Down test!' });
    }
    if (allTraps.includes('butter_time_flip') && plate.side.outcome === 'burnt' && ans.r2SideType === 'physical') {
      traps.push({ who: 'Chef Pat', mood: 'bistro-pat-skeptic', msg: 'Butter flipped! Gentle heat melts it (physical), but high dry heat turned it brown and nutty (chemical).' });
    }
    if (allTraps.includes('sugar_dissolve_vs_caramel') && plate.side.outcome === 'dissolved' && ans.r2SideType === 'chemical') {
      traps.push({ who: 'Sous-Chef Pip', mood: 'bistro-pip-judge', msg: 'Psst! Dissolving sugar just spreads it into empty spaces between water particles — it is still sugar!' });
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
        return Object.assign({}, item, { pitch, undoTested: !!(item.undoTested || record.undoTested), xrayUsed: !!(item.xrayUsed || record.xrayUsed) });
      }
      return item;
    });
    if (touched) store.set('bistro.history', nextHist);
    return pitch;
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
      goal: 'Explore the interactive Bistro Kitchen (open Fridge & Pantry, drag ingredients into Pan/Oven/Cross-Cut Boiling Pot/Mixer/Board), explain the particle science to Chef Pat in a 4-round pitch, and save a 2-page Bistro Tasting Card PDF.',
      brief: '1. Open Chef Pat’s Secret Bistro and pick an Aim ticket.\n2. Open the Fridge and Pantry to grab a Main Base, up to 2 Mix-Ins, a real Side, and an optional Drink.\n3. Cut to any appliance (Pan, Oven, Boiling Pot, Mixer Bowl, or Board) to drag ingredients in and watch the live Doneness/Soak Bar.\n4. Run Undo Test + X-Ray Goggles, finish the 4-round Pitch, and save your Tasting Card PDF.',
      modelBuild: `Sample meal: "${samplePlate.dishName}" (Aim: ${samplePlate.aim.title}). Bread toasts in the pan (chemical) while Cheese melts inside (physical). Side: Crispy Chips (oven). Drink: Fizzy Lemonade (cold fizz).`,
      resultsColumns: ['Part', 'Station', 'Heat / Time', 'Change Type', 'Mass'],
      exampleResults: [
        [`${samplePlate.main.food.name} (+ Cheese)`, samplePlate.main.station.label, `${samplePlate.main.heat.label} · ${samplePlate.main.time.label}`, samplePlate.main.changeType, `${samplePlate.main.massBeforeG} g → ${samplePlate.main.massAfterG} g`],
        [samplePlate.side.food.name, samplePlate.side.station.label, `${samplePlate.side.heat.label} · ${samplePlate.side.time.label}`, samplePlate.side.changeType, `${samplePlate.side.massBeforeG} g → ${samplePlate.side.massAfterG} g`]
      ],
      questions: [
        { id: 'bt_r1', type: 'explain', obj: ['Ai', 'Aiii'], prompt: 'Round 1 · Aim Check: Did you hit your aim, and what did you actually see on the plate?', checklist: ['Honest Yes/Partly/No match to the Aim check', '4+ word observation describing visible changes on the meal'], model: KEY_SAMPLE_RECORD.pitch.answers.r1Note },
        { id: 'bt_r2', type: 'sort', obj: ['Ai', 'Aii'], prompt: 'Round 2 · Change Detective: Classify both Main base and Side correctly as Physical, Chemical, or No real change.', groups: ['Physical', 'Chemical', 'No change'], items: [{ text: 'Main piece (1 pt)', group: 1 }, { text: 'Side piece (1 pt)', group: 1 }], model: '1 mark for Main piece matching the sim outcome + 1 mark for Side piece matching the sim outcome. Watch for boiling-steam, wet-heat-no-char, and dissolving sugar traps.' },
        { id: 'bt_r3', type: 'explain', obj: ['Aii', 'Diii'], prompt: 'Round 3 · Particle "Why?": Explain why an ingredient changed using particle ideas and dynamic Words to use chips.', words: ['particles', 'heat', 'physical change', 'chemical change'], checklist: ['Writes 8+ clear words explaining how particles behaved', 'Uses at least 2 science words from the dynamic Words to use chips'], model: KEY_SAMPLE_RECORD.pitch.answers.r3Why },
        { id: 'bt_r4', type: 'explain', obj: ['Aii', 'Aiii'], prompt: 'Round 4 · What-If Twist: Predict what would change under a different condition and explain why.', checklist: ['Predicts a plausible outcome AND explains why in 6+ words'], model: KEY_SAMPLE_RECORD.pitch.answers.r4WhatIf }
      ],
      rubric: [
        ['Round 1 · Aim Check & honest visible observation (4+ words)', 1, ['Ai', 'Aiii']],
        ['Round 2 · Main & Side classified correctly (1 pt each)', 2, ['Ai', 'Aii']],
        ['Round 3 · Particle "Why?" explanation (8+ words, 2+ science words)', 2, ['Aii', 'Diii']],
        ['Round 4 · What-If prediction and reason (6+ words)', 1, ['Aii', 'Aiii']]
      ]
    };
  }

  /* ---- Realistic Stage Sprite Helper (shows soggy bread, melted cheese & fritters LIVE!) ---- */
  function liveFoodSprite(foodId, stationId, p, idealStart, idealEnd, extra) {
    const B = SC.bistroData;
    const food = B.getFood(foodId);
    if (extra && extra.isFritter && (stationId === 'pan' || stationId === 'oven')) {
      if (p < idealStart * 0.5) return 'bistro-dish-fritter-raw';
      if (p <= idealEnd + 0.14) return stationId === 'oven' ? 'bistro-dish-fritter-oven' : 'bistro-dish-fritter-pan';
      return food.sprites.burnt;
    }
    if (extra && extra.isMixedBatter) {
      if (stationId === 'bowl') return p >= 0.45 ? (extra.isFritter ? 'bistro-dish-fritter-raw' : 'bistro-mix-batter') : food.sprites.raw;
      if (p < idealStart * 0.5) return 'bistro-mix-batter';
      if (p <= idealEnd + 0.14) return food.sprites.cooked;
      return food.sprites.burnt;
    }
    if (stationId === 'pot') {
      if (foodId === 'bread' && p >= 0.2) return 'bistro-bread-soggy';
      if (foodId === 'cheese' && p >= 0.22) return 'bistro-cheese-melted';
      if (p >= idealStart) return food.sprites.cooked;
      return food.sprites.raw;
    }
    if (stationId === 'pan' || stationId === 'oven') {
      if (foodId === 'cheese' && p >= idealStart * 0.6 && p <= idealEnd + 0.14) return 'bistro-cheese-melted';
      if (p < idealStart * 0.55) return food.sprites.raw;
      if (p <= idealEnd + 0.12) return food.sprites.cooked;
      return food.sprites.burnt;
    }
    if (stationId === 'board') return p >= 0.5 ? food.sprites.prepped : food.sprites.raw;
    if (stationId === 'bowl') return p >= 0.45 ? food.sprites.prepped : food.sprites.raw;
    return food.sprites.raw;
  }

  function zoneInfoFor(stationId, usesHeat, p, idealStart, idealEnd, choppedCount, running) {
    if (stationId === 'board') return choppedCount >= 3 ? { txt: 'Chopped & Ready!', cls: 'zone-good' } : { txt: `Tap to chop (${choppedCount}/3)`, cls: 'zone-warm' };
    if (stationId === 'bowl') return p >= 0.95 ? { txt: 'Mixed Smoothly!', cls: 'zone-good' } : running ? { txt: 'Mixing…', cls: 'zone-warm' } : { txt: 'Ready to Mix', cls: 'zone-raw' };
    if (!usesHeat) return p >= 0.5 ? { txt: 'Rested!', cls: 'zone-good' } : { txt: 'Room Temp', cls: 'zone-raw' };
    if (stationId === 'pot') {
      if (p < 0.18) return { txt: 'Cold Water', cls: 'zone-raw' };
      if (p < idealStart) return { txt: 'Heating Water…', cls: 'zone-warm' };
      if (p <= idealEnd) return { txt: '♨️ Simmering (100 °C max)', cls: 'zone-good' };
      return { txt: '💧 Soggy / Over-Boiled', cls: 'zone-over' };
    }
    if (p < idealStart * 0.45) return { txt: 'Raw / Cold', cls: 'zone-raw' };
    if (p < idealStart) return { txt: 'Warming Up…', cls: 'zone-warm' };
    if (p <= idealEnd) return { txt: '✨ Golden / Just Right!', cls: 'zone-good' };
    if (p <= Math.min(0.95, idealEnd + 0.14)) return { txt: '⚠️ Getting Overdone!', cls: 'zone-over' };
    return { txt: '💨 Burnt / Charcoal!', cls: 'zone-burnt' };
  }

  /* ---- Reusable Interactive Station Engine (mounts INLINE or in a Modal!) ---- */
  function mountStationBench(container, opts) {
    const B = SC.bistroData;
    const sfx = SC.bistroSfx;
    const cfg = opts.cfg;
    const slotLabel = opts.slotLabel || 'Main Dish';
    const stationId = opts.stationId || cfg.stationId || 'pan';
    const st = B.getStation(stationId);
    const isOven = st.id === 'oven';
    const isPan = st.id === 'pan';
    const isPot = st.id === 'pot';
    const isMixer = st.id === 'bowl';
    const isBoard = st.id === 'board';
    const usesHeat = st.usesHeat;
    const onFinish = opts.onFinish || (() => {});
    const onChainStation = opts.onChainStation || null;
    const onSlotChange = opts.onSlotChange || null;
    const onBack = opts.onBack || null;
    const currentSlot = opts.currentSlot || 'main';
    const slotCooked = opts.slotCooked || {};
    const isLastCourse = opts.isLastCourse !== false;
    const openStationIds = opts.openStationIds || new Set(['board', 'pan', 'pot', 'bowl', 'oven']);

    const food = B.getFood(cfg.foodId);
    const mixFoods = (currentSlot === 'main' && Array.isArray(cfg.mixIns) ? cfg.mixIns : []).filter(id => id && id !== cfg.foodId).map(id => B.getFood(id));
    const helper = B.getHelper(cfg.helperId);
    const comboIds = new Set([food.id, ...mixFoods.map(f => f.id)]);
    const isFritter = B.isFritterCombo(comboIds);
    const isMixedBatter = (cfg.prepId === 'mixed' || cfg.chainedFrom === 'bowl') && mixFoods.length > 0;
    const flavorTag = B.helperFlavorBadge(helper.id, stationId);
    const sprExtra = { isFritter, isMixedBatter };

    const trayItems = (isMixedBatter && (isPan || isOven))
      ? [
          {
            id: food.id, foodId: food.id,
            label: isFritter ? `${B.fritterDishName(food.id, mixFoods.map(f => f.id)).replace(/s$/, '')} Mix` : `Mixed ${food.name} Batter`,
            sprite: isFritter ? 'bistro-dish-fritter-raw' : 'bistro-mix-batter',
            kind: 'base'
          },
          ...(helper.id !== 'none' ? [{ id: `h_${helper.id}`, foodId: null, label: flavorTag || helper.label, badgeText: flavorTag || helper.label, kind: 'helper' }] : [])
        ]
      : [
          { id: food.id, foodId: food.id, label: food.name, sprite: food.sprites.raw, kind: 'base' },
          ...mixFoods.map(f => ({ id: f.id, foodId: f.id, label: f.name, sprite: f.sprites.raw, kind: 'mixin' })),
          ...(helper.id !== 'none' ? [{ id: `h_${helper.id}`, foodId: null, label: flavorTag || helper.label, badgeText: flavorTag || helper.label, kind: 'helper' }] : [])
        ];

    const onSyncJob = opts.onSyncJob || null;
    const initJob = (opts.initialJob && opts.initialJob.slot === currentSlot && opts.initialJob.foodId === food.id) ? opts.initialJob : null;
    let loadedIds = new Set(initJob ? initJob.loadedIds : (opts.autoLoad ? trayItems.map(t => t.id) : []));
    let ovenOpen = initJob ? !!initJob.ovenOpen : isOven;
    let running = initJob ? !!initJob.running : false;
    let choppedCount = initJob ? (initJob.choppedCount || 0) : 0;
    let speedMult = initJob ? (initJob.speedMult || 1) : 1;
    let heatId = initJob && usesHeat ? (initJob.heatId || 'medium') : (usesHeat ? (cfg.heatId === 'off' ? 'medium' : cfg.heatId) : 'off');
    let progress = initJob ? (initJob.progress || 0) : 0;
    let rafId = null;
    let lastTs = 0;
    let ghostEl = null;
    let soundTick = 0;
    let alive = true;
    let skipSyncOnDestroy = false;

    const doneness0 = B.computeDoneness(Object.assign({}, cfg, { stationId, heatId, timeId: '300' }));
    const idealStart = doneness0.idealStart;
    const idealEnd = doneness0.idealEnd;
    const maxScale = (food.cookRange ? food.cookRange[1] : 1.9) * 1.45;

    function syncJobSnapshot(clearIt) {
      if (!onSyncJob) return;
      if (clearIt || loadedIds.size === 0) { onSyncJob(stationId, null); return; }
      onSyncJob(stationId, {
        slot: currentSlot, foodId: food.id, label: food.name,
        loadedIds: [...loadedIds], ovenOpen, running, choppedCount,
        speedMult, heatId, progress, idealStart, idealEnd,
        isPot, isMixer, usesHeat
      });
    }

    function progressToTimeId(p) {
      if (!usesHeat) return cfg.timeId || '60';
      const heatMult = B.getHeat(heatId).mult || 1;
      const prepMult = B.getPrep(cfg.prepId).speedMult || 1;
      const stMult = isPot ? 0.9 : isOven ? 0.95 : 1.05;
      const targetMinMult = (p * maxScale) / Math.max(0.1, heatMult * prepMult * stMult);
      let best = B.TIMES[0], bestDiff = Infinity;
      for (const t of B.TIMES) {
        const d = Math.abs(t.minMult - targetMinMult);
        if (d < bestDiff) { bestDiff = d; best = t; }
      }
      return best.id;
    }

    function destroy() {
      if (!alive) return;
      if (!skipSyncOnDestroy && loadedIds.size > 0) syncJobSnapshot(false);
      alive = false;
      running = false;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (ghostEl) { ghostEl.remove(); ghostEl = null; }
    }

    function loadItem(id) {
      if (!loadedIds.has(id)) {
        if (isOven && !ovenOpen) { ovenOpen = true; toast('Oven door opened — sliding food onto the rack!', 'info'); }
        loadedIds.add(id);
        sfx && sfx.play(isBoard ? 'chop' : 'tick');
        syncJobSnapshot(false);
        paint();
      }
    }

    function finishAndServe() {
      skipSyncOnDestroy = true;
      syncJobSnapshot(true);
      destroy();
      const nextCfg = Object.assign({}, cfg, {
        stationId,
        heatId: usesHeat ? heatId : 'off',
        timeId: usesHeat ? progressToTimeId(Math.max(0.1, progress)) : (cfg.timeId || '60'),
        prepId: isBoard && choppedCount >= 2 ? 'chopped' : (isMixer && progress >= 0.45 && food.prepOptions.includes('mixed') ? 'mixed' : cfg.prepId)
      });
      onFinish(nextCfg);
    }

    function updateLiveVisuals() {
      const fill = container.querySelector('#bsDoneFill');
      const marker = container.querySelector('#bsDoneMarker');
      const zBadge = container.querySelector('#bsDoneLabel');
      if (fill) fill.style.width = `${Math.round(progress * 100)}%`;
      if (marker) marker.style.left = `${Math.round(progress * 100)}%`;
      if (zBadge) {
        const zl = zoneInfoFor(stationId, usesHeat, progress, idealStart, idealEnd, choppedCount, running);
        zBadge.textContent = zl.txt;
        zBadge.className = `bs-done-badge ${zl.cls}`;
      }
      // Update EVERY food sprite inside the station live (so Cheese melts, Bread gets soggy & Fritters crisp up!)
      container.querySelectorAll('[data-live-food]').forEach(img => {
        const fid = img.dataset.liveFood;
        const spr = liveFoodSprite(fid, stationId, isBoard ? choppedCount / 3 : progress, idealStart, idealEnd, sprExtra);
        if (img.dataset.curSpr !== spr) {
          img.dataset.curSpr = spr;
          img.src = art(spr);
        }
        img.classList.toggle('is-soaking', isPot && fid === 'bread' && progress >= 0.25);
        img.classList.toggle('is-melting', (isPot || isPan || isOven) && fid === 'cheese' && progress >= 0.22);
      });
      const crumbLayer = container.querySelector('#bsCrumbLayer');
      if (crumbLayer) {
        crumbLayer.classList.toggle('show', isPot && progress >= 0.3 && trayItems.some(t => t.foodId === 'bread'));
      }
    }

    function tick(ts) {
      if (!alive || !running) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      const hMult = usesHeat ? (B.getHeat(heatId).mult || 0.6) : 1.0;
      const rate = (isMixer ? 0.085 : isPot ? 0.026 * hMult : 0.022 * hMult) * speedMult;
      progress = Math.min(1, progress + dt * rate);

      soundTick += dt;
      if (soundTick > 1.45) {
        soundTick = 0;
        sfx && sfx.play(isPot ? 'boil' : isPan ? 'sizzle' : isMixer ? 'fizz' : 'tick');
      }
      updateLiveVisuals();

      if (progress >= 1) {
        running = false;
        sfx && sfx.play(isPot || isMixer ? 'oven' : 'dubious');
        syncJobSnapshot(false);
        paint();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function toggleRun() {
      if (loadedIds.size === 0) { toast(`Drop ${food.name} into the ${st.label} first!`, 'info'); return; }
      if (isOven && ovenOpen) ovenOpen = false;
      if (running) {
        running = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        sfx && sfx.play(isOven ? 'oven' : 'tick');
        syncJobSnapshot(false);
        paint();
      } else {
        running = true; lastTs = 0; soundTick = 0;
        sfx && sfx.play(st.sfx || 'sizzle');
        syncJobSnapshot(false);
        paint();
        rafId = requestAnimationFrame(tick);
      }
    }

    function attachPointerDrag() {
      container.querySelectorAll('[data-drag-item]').forEach(el => {
        el.addEventListener('pointerdown', (e) => {
          if (e.button && e.button !== 0) return;
          const id = el.dataset.dragItem;
          if (loadedIds.has(id)) return;
          const sx = e.clientX, sy = e.clientY;
          let moved = false;
          const rect = el.getBoundingClientRect();
          const onMove = (me) => {
            if (!moved && Math.hypot(me.clientX - sx, me.clientY - sy) > 6) {
              moved = true;
              ghostEl = el.cloneNode(true);
              ghostEl.className = 'bs-drag-ghost';
              ghostEl.style.width = `${rect.width}px`;
              document.body.appendChild(ghostEl);
            }
            if (ghostEl) {
              ghostEl.style.left = `${me.clientX - rect.width / 2}px`;
              ghostEl.style.top = `${me.clientY - rect.height / 2}px`;
              const drop = container.querySelector('#bsDropZone');
              if (drop) {
                const dr = drop.getBoundingClientRect();
                drop.classList.toggle('drag-over', me.clientX >= dr.left && me.clientX <= dr.right && me.clientY >= dr.top && me.clientY <= dr.bottom);
              }
            }
          };
          const onUp = (ue) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            const drop = container.querySelector('#bsDropZone');
            if (drop) drop.classList.remove('drag-over');
            if (ghostEl) { ghostEl.remove(); ghostEl = null; }
            if (!moved) loadItem(id);
            else if (drop) {
              const dr = drop.getBoundingClientRect();
              if (ue.clientX >= dr.left && ue.clientX <= dr.right && ue.clientY >= dr.top && ue.clientY <= dr.bottom) loadItem(id);
            }
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      });
    }

    function paint() {
      if (!alive) return;
      const allLoaded = trayItems.every(it => loadedIds.has(it.id));
      const appSprite = isOven ? (ovenOpen ? 'bistro-app-oven-open' : 'bistro-st-oven') : (isPot ? 'bistro-pot-cutaway' : isMixer ? 'bistro-mixer-cutaway' : (st.liveSprite || 'bistro-plate'));
      const zl = zoneInfoFor(stationId, usesHeat, progress, idealStart, idealEnd, choppedCount, running);
      const showFizz = (isMixer || st.id === 'air') && (helper.id === 'soda' || helper.id === 'powder' || food.id === 'fizzcup') && loadedIds.size > 0;
      const inItems = trayItems.filter(it => loadedIds.has(it.id));
      const hasBreadInPot = isPot && inItems.some(it => it.foodId === 'bread') && progress >= 0.3;

      container.innerHTML = `
        <div class="bs-station-stage">
          <div class="bs-st-head">
            <div>
              <div class="bs-kicker" style="color:#c75a1a">${isPot ? 'CROSS-CUT WET HEAT · 100 °C MAX' : isMixer ? 'CUTAWAY GLASS MIXER · STOVE OFF' : `INTERACTIVE STATION · ${esc(slotLabel.toUpperCase())}`}</div>
              <h2>${st.emoji} ${esc(st.label)}: ${esc(food.name)}${mixFoods.length ? ` + ${mixFoods.map(f => esc(f.name)).join(' + ')}` : ''}</h2>
            </div>
            <div class="bs-st-head-right">
              ${onSlotChange ? `
                <div class="bs-chip-row">
                  <button type="button" class="bs-chip ${currentSlot === 'main' ? 'sel' : ''} ${slotCooked.main ? 'is-cooked' : ''}" data-st-slot="main">${slotCooked.main ? '✓ ' : '🍽️ '}Main</button>
                  <button type="button" class="bs-chip ${currentSlot === 'side' ? 'sel' : ''} ${slotCooked.side ? 'is-cooked' : ''}" data-st-slot="side">${slotCooked.side ? '✓ ' : '🥗 '}Side</button>
                  <button type="button" class="bs-chip ${currentSlot === 'drink' ? 'sel' : ''} ${slotCooked.drink ? 'is-cooked' : ''}" data-st-slot="drink">${slotCooked.drink ? '✓ ' : '🥤 '}Drink</button>
                </div>
              ` : ''}
              ${onBack ? `<button type="button" class="btn mini" id="bsStBackBtn">← Kitchen Hub</button>` : ''}
            </div>
          </div>

          <div class="bs-bench-grid">
            <div class="bs-tray-panel">
              <div class="bs-sublabel">1. Drag or Tap Into ${esc(st.label)}</div>
              <div class="bs-tray-list">
                ${trayItems.map(it => {
                  const done = loadedIds.has(it.id);
                  return `<button type="button" class="bs-tray-item ${done ? 'loaded' : ''} ${it.kind === 'helper' ? 'is-helper-card' : ''}" data-drag-item="${esc(it.id)}" ${done ? 'disabled' : ''}>
                    ${it.sprite ? `<img src="${art(it.sprite)}" alt="" draggable="false"><span>${esc(it.label)}</span>` : `<span class="bs-tray-tag">${esc(it.badgeText || it.label)}</span>`}
                    <small>${done ? '✓ Added!' : 'Drag / Tap →'}</small>
                  </button>`;
                }).join('')}
              </div>
              ${!allLoaded ? `<button type="button" class="btn mini" id="bsLoadAllBtn" style="margin-top:8px;width:100%">⚡ Drop All In</button>` : `<div class="bs-all-in-pill">✅ Everything is inside!</div>`}
            </div>

            <div class="bs-stage-panel">
              <div class="bs-drop-zone ${isPot ? 'is-pot-cut' : ''} ${isMixer ? 'is-mixer-cut' : ''} ${running ? 'is-running' : ''} ${isOven && !ovenOpen ? 'oven-closed' : ''} ${loadedIds.size > 0 ? 'has-food' : ''}" id="bsDropZone">
                <img class="bs-app-img ${isMixer && running ? 'is-mixing' : ''} ${isPan && running ? 'is-sizzling' : ''} ${isPot ? 'bs-pot-cut-img' : ''}" src="${art(appSprite)}" alt="${esc(st.label)}" draggable="false">
                ${isPot ? `<div class="bs-pot-bubbles ${running ? 'on' : ''}"><span></span><span></span><span></span><span></span><span></span><span></span></div>` : ''}
                <div class="bs-inside-items ${isOven && !ovenOpen ? 'behind-glass' : ''} ${isBoard ? 'on-board' : ''} ${isMixer ? 'in-mixer-cut' : isPan ? 'in-pan' : isPot ? 'in-pot-cut' : isOven ? 'in-oven' : ''} ${inItems.filter(x => x.sprite).length === 0 ? 'is-empty' : ''}">
                  ${inItems.filter(x => x.sprite).length === 0 ? `<div class="bs-drop-hint">Drop food here!</div>` : inItems.filter(x => x.sprite).map(it => {
                    const spr = it.foodId ? liveFoodSprite(it.foodId, stationId, isBoard ? choppedCount / 3 : progress, idealStart, idealEnd, sprExtra) : it.sprite;
                    return `<img data-live-food="${esc(it.foodId)}" data-cur-spr="${esc(spr)}" class="bs-inside-food ${running ? 'bob' : ''} ${isPot && it.foodId === 'bread' && progress >= 0.25 ? 'is-soaking' : ''} ${(isPot || isPan || isOven) && it.foodId === 'cheese' && progress >= 0.22 ? 'is-melting' : ''}" src="${art(spr)}" alt="${esc(it.label)}" draggable="false">`;
                  }).join('')}
                </div>
                ${inItems.some(x => x.kind === 'helper') ? `<div class="bs-flavor-pill" id="bsFlavorPill">${esc(flavorTag || helper.label)}</div>` : ''}
                ${isPot ? `<div id="bsCrumbLayer" class="bs-crumb-layer ${hasBreadInPot ? 'show' : ''}"><i></i><i></i><i></i><i></i><i></i><i></i></div>` : ''}
                ${isPot ? `<div class="bs-pot-water-glass"></div>` : ''}
                ${running && (isPan || isPot) ? `<img class="bs-stage-fx bs-fx-steam" src="${art('bistro-fx-steam')}" alt="">` : ''}
                ${showFizz && (running || progress > 0.1) ? `<img class="bs-stage-fx bs-fx-fizz" src="${art('bistro-fx-fizz')}" alt="">` : ''}
                ${isOven && !ovenOpen && running ? `<div class="bs-oven-glow"></div>` : ''}
                ${isBoard && loadedIds.size > 0 ? `<button type="button" class="bs-chop-overlay" id="bsChopBtn">🔪 Tap to Chop! (${choppedCount}/3)</button>` : ''}
              </div>

              ${usesHeat || isMixer ? `
                <div class="bs-doneness-wrap">
                  <div class="bs-done-head">
                    <span>${isMixer ? 'Mix Progress' : isPot ? 'Soak / Boil Bar (100 °C max)' : 'Doneness Bar (Dry Heat)'}</span>
                    <span id="bsDoneLabel" class="bs-done-badge ${zl.cls}">${zl.txt}</span>
                  </div>
                  <div class="bs-done-track ${isMixer ? 'is-mix' : isPot ? 'is-pot' : ''}">
                    ${!isMixer ? `<div class="bs-done-sweet" style="left:${Math.round(idealStart*100)}%;width:${Math.round((idealEnd-idealStart)*100)}%"></div>` : ''}
                    <div class="bs-done-fill" id="bsDoneFill" style="width:${Math.round(progress*100)}%"></div>
                    <div class="bs-done-marker" id="bsDoneMarker" style="left:${Math.round(progress*100)}%"></div>
                  </div>
                  ${!isMixer ? `<div class="bs-done-ticks">${isPot ? '<span>Cold</span><span>Simmer</span><span>Soft / Melted</span><span>Soggy / Mushy</span>' : '<span>Raw</span><span>Warming</span><span>Golden!</span><span>Burnt</span>'}</div>` : ''}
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
                ${isBoard ? `<button type="button" class="btn primary" id="bsBoardDoneBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>${isLastCourse ? '🍽️ Finish &amp; Reveal Meal!' : `✓ Done with ${esc(slotLabel)} → Next`}</button>`
                : isMixer ? `
                  <button type="button" class="btn ${running ? 'bs-stop-btn' : 'primary'}" id="bsStartStopBtn">${running ? '⏹ Stop!' : '▶ Start Mixer'}</button>
                  ${onChainStation ? `
                    <button type="button" class="btn bs-chain-btn" data-chain="pan" ${loadedIds.size === 0 ? 'disabled' : ''}>🍳 Next: Fry in Pan →</button>
                    <button type="button" class="btn bs-chain-btn" data-chain="oven" ${loadedIds.size === 0 || !openStationIds.has('oven') ? 'disabled' : ''}>${openStationIds.has('oven') ? '🔥 Next: Bake in Oven →' : '🔒 Oven (Cl.4)'}</button>` : ''}
                  <button type="button" class="btn" id="bsServeBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>${isLastCourse ? '🍽️ Finish &amp; Reveal!' : `✓ Done (${esc(slotLabel)})`}</button>`
                : usesHeat ? `
                  <button type="button" class="btn ${running ? 'bs-stop-btn' : 'primary'}" id="bsStartStopBtn">${running ? '⏹ Stop!' : (isOven ? '▶ Start Baking' : isPot ? '▶ Start Boiling' : '▶ Start Cooking')}</button>
                  <button type="button" class="btn primary" id="bsServeBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>${isLastCourse ? '🍽️ Take Off &amp; Reveal Meal!' : `✓ Finish ${esc(slotLabel)} → Next`}</button>`
                : `<button type="button" class="btn primary" id="bsServeBtn" ${loadedIds.size === 0 ? 'disabled' : ''}>${isLastCourse ? '🍽️ Serve &amp; Reveal Meal!' : `✓ Finish ${esc(slotLabel)} → Next`}</button>`}
                <button type="button" class="btn mini" id="bsResetBenchBtn">↺ Reset Timer</button>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-chain]').forEach(btn => btn.addEventListener('click', () => {
        const nextSt = btn.dataset.chain;
        skipSyncOnDestroy = true;
        syncJobSnapshot(true);
        destroy();
        const nextCfg = Object.assign({}, cfg, {
          prepId: 'mixed',
          chainedFrom: 'bowl',
          stationId: nextSt,
          heatId: 'medium'
        });
        sfx && sfx.play('tick');
        toast(`Mixed batch carried straight to the ${B.getStation(nextSt).label}!`, 'good');
        onChainStation(nextSt, nextCfg);
      }));
      container.querySelector('#bsStBackBtn')?.addEventListener('click', () => { destroy(); onBack(); });
      container.querySelectorAll('[data-st-slot]').forEach(btn => btn.addEventListener('click', () => { destroy(); onSlotChange(btn.dataset.stSlot); }));
      container.querySelector('#bsLoadAllBtn')?.addEventListener('click', () => {
        if (isOven && !ovenOpen) ovenOpen = true;
        trayItems.forEach(it => loadedIds.add(it.id));
        sfx && sfx.play('tick');
        syncJobSnapshot(false);
        paint();
      });
      container.querySelector('#bsOvenDoorBtn')?.addEventListener('click', () => { ovenOpen = !ovenOpen; sfx && sfx.play('tick'); syncJobSnapshot(false); paint(); });
      container.querySelector('#bsChopBtn')?.addEventListener('click', () => { choppedCount = Math.min(3, choppedCount + 1); sfx && sfx.play('chop'); syncJobSnapshot(false); paint(); });
      container.querySelector('#bsSpeedBtn')?.addEventListener('click', () => { speedMult = speedMult === 1 ? 2 : 1; syncJobSnapshot(false); paint(); });
      container.querySelectorAll('[data-bheat]').forEach(btn => btn.addEventListener('click', () => { heatId = btn.dataset.bheat; sfx && sfx.play('tick'); syncJobSnapshot(false); paint(); }));
      container.querySelector('#bsStartStopBtn')?.addEventListener('click', toggleRun);
      container.querySelector('#bsServeBtn')?.addEventListener('click', finishAndServe);
      container.querySelector('#bsBoardDoneBtn')?.addEventListener('click', finishAndServe);
      container.querySelector('#bsResetBenchBtn')?.addEventListener('click', () => {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        running = false; loadedIds = new Set(); progress = 0; choppedCount = 0; ovenOpen = isOven;
        syncJobSnapshot(true);
        paint();
      });
      attachPointerDrag();
    }

    paint();
    if (running) { lastTs = 0; rafId = requestAnimationFrame(tick); }
    return { destroy };
  }

  /* Popup wrapper preserved for backward compatibility */
  function openCookBench(opts) {
    const modal = document.createElement('div');
    modal.className = 'bs-modal-bg bs-bench-bg';
    const card = document.createElement('div');
    card.className = 'bs-bench-card';
    card.innerHTML = `<button type="button" class="bs-x-close" id="bsModalBenchX" aria-label="Close">✕</button><div id="bsModalBenchHost"></div>`;
    modal.appendChild(card);
    document.body.appendChild(modal);
    const ctrl = mountStationBench(card.querySelector('#bsModalBenchHost'), Object.assign({}, opts, {
      onFinish: (cfg) => { modal.remove(); opts.onFinish && opts.onFinish(cfg); }
    }));
    const close = () => { ctrl.destroy(); modal.remove(); opts.onCancel && opts.onCancel(); };
    card.querySelector('#bsModalBenchX').addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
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

    const record = mode === 'key' ? KEY_SAMPLE_RECORD : mode === 'blank' ? null : (recordOverride || store.get('bistro.lastPlate', null));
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
      if (mode === 'blank') return `<tr><td><strong>${label}</strong></td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>`;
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
        <div class="bt-blank-plate-box"><span>Draw or paste your plated meal here</span><img src="${art('bistro-plate')}" alt="" style="width:110px;opacity:.35;margin-top:4px"></div>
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
          <div class="bt-tag-detail"><strong>Main:</strong> ${esc(plate.main.particles.rule)}<br><strong>Side:</strong> ${esc(plate.side.particles.rule)}</div>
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

    const r1Block = `<div class="bt-round"><div class="bt-r-head"><span>Round 1 · Aim Check</span><span class="bt-pts">1 mark</span></div><div class="bt-r-prompt">${esc(r1Prompt)}</div>${mode === 'blank' ? `<div class="bt-r-choices">Hit my aim? &nbsp; ☐ Yes &nbsp; ☐ Partly &nbsp; ☐ Not quite</div><div class="ws-blank-lines"></div>` : mode === 'key' ? `<div class="bt-key-text"><strong>Model:</strong> ${esc(ans.r1Note)}</div><div class="bt-look-for">Look for: honest match to aim result + 4+ word visible observation.</div>` : `<div class="bt-r-choices">Hit my aim? &nbsp; ${ans.r1Hit ? stuBlue(ans.r1Hit === 'yes' ? '☑ Yes' : ans.r1Hit === 'partly' ? '☑ Partly' : '☑ Not quite') : '<span style="color:#777">(Not pitched yet)</span>'}</div><div class="bt-ans-box ws-blue">${esc(ans.r1Note || '(No Round 1 note saved yet — click Pitch to Chef Pat!)')}</div>`}</div>`;

    const r2Block = `<div class="bt-round"><div class="bt-r-head"><span>Round 2 · Change Detective (Main, Side &amp; Clues)</span><span class="bt-pts">2 marks</span></div>${mode === 'blank' ? `<div class="bt-r2-grid"><div class="bt-r2-cell"><strong>Main:</strong> ☐ Physical &nbsp; ☐ Chemical &nbsp; ☐ No change</div><div class="bt-r2-cell"><strong>Side:</strong> ☐ Physical &nbsp; ☐ Chemical &nbsp; ☐ No change</div></div><div class="bt-clue-grid">${B.CLUE_CHIPS.map(c => `<span>☐ ${esc(c.label)}</span>`).join('')}</div>` : mode === 'key' ? `<div class="bt-r2-grid"><div class="bt-r2-cell"><strong>Main (${esc(plate.main.food.name)}):</strong> <span class="bt-key-text">${fmtChange(plate.interview.round2MainExpected)}</span></div><div class="bt-r2-cell"><strong>Side (${esc(plate.side.food.name)}):</strong> <span class="bt-key-text">${fmtChange(plate.interview.round2SideExpected)}</span></div></div><div class="bt-look-for">Look for: 1 mark Main + 1 mark Side. Watch for boiling-steam, wet-heat-no-char, and dissolving sugar traps.</div>` : `<div class="bt-r2-grid"><div class="bt-r2-cell"><strong>Main (${esc(plate.main.food.name)}):</strong> ${ans.r2MainType ? stuBlue(fmtChange(ans.r2MainType)) : '<span style="color:#777">(Not chosen)</span>'}</div><div class="bt-r2-cell"><strong>Side (${esc(plate.side.food.name)}):</strong> ${ans.r2SideType ? stuBlue(fmtChange(ans.r2SideType)) : '<span style="color:#777">(Not chosen)</span>'}</div></div><div class="bt-clue-grid">${B.CLUE_CHIPS.map(c => { const on = cluesSet.has(c.id); return `<span class="${on ? 'picked' : ''}">${on ? '<span class="ws-blue">☑</span>' : '☐'} <span class="${on ? 'ws-blue' : ''}">${esc(c.label)}</span></span>`; }).join('')}</div>`}</div>`;

    const r3Block = `<div class="bt-round"><div class="bt-r-head"><span>Round 3 · Particle “Why?”</span><span class="bt-pts">2 marks</span></div><div class="bt-r-prompt">${esc(r3Prompt)}</div><div class="bt-word-bank"><strong>Words to use:</strong> ${wordsToShow.map(w => { const used = mode === 'student' && matchedKw.includes(w); return `<span class="bt-wb-chip ${used ? 'used' : ''}">${used ? '✓ ' : ''}${esc(w)}</span>`; }).join('')}</div>${mode === 'blank' ? `<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>` : mode === 'key' ? `<div class="bt-key-text"><strong>Model:</strong> ${esc(ans.r3Why)}</div><div class="bt-look-for">Look for: 8+ clear words explaining particle behaviour + at least 2 words from the dynamic Words to use list.</div>` : `<div class="bt-ans-box ws-blue">${esc(ans.r3Why || '(No Round 3 explanation saved yet)')}</div>`}</div>`;

    const r4Block = `<div class="bt-round"><div class="bt-r-head"><span>Round 4 · What-If Twist</span><span class="bt-pts">1 mark</span></div><div class="bt-r-prompt">${esc(r4Prompt)}</div>${mode === 'blank' ? `<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>` : mode === 'key' ? `<div class="bt-key-text"><strong>Model:</strong> ${esc(ans.r4WhatIf)}</div><div class="bt-look-for">Look for: clear prediction of what changes AND scientific reason why (6+ words).</div>` : `<div class="bt-ans-box ws-blue">${esc(ans.r4WhatIf || '(No Round 4 answer saved yet)')}</div>`}</div>`;

    const verdictSection = mode === 'blank' ? `<div class="bt-verdict-box bt-verdict-blank"><img src="${art('bistro-pat-kiss')}" alt="Chef Pat"><div><div class="bt-v-kicker">CHEF PAT’S VERDICT STAMP</div><div style="font-size:.82rem;color:#555;margin-top:2px">Pitch score: ____ / 6 &nbsp;·&nbsp; Stamp: _______________________</div></div><div class="bt-stamp-outline">VERDICT<br>____ / 6</div></div>` : `<div class="bt-verdict-box"><img src="${art(evalRes ? evalRes.patMood : 'bistro-pat-skeptic')}" alt="Chef Pat"><div class="bt-v-info"><div class="bt-v-kicker">${mode === 'key' ? 'SAMPLE VERDICT (6-MARK RUBRIC)' : 'CHEF PAT’S VERDICT &amp; ROUND CHECK'}</div>${evalRes ? `<ul class="bt-fb-list">${evalRes.feedback.map(f => `<li><strong>R${f.round}:</strong> ${f.ok ? '✓' : '→'} ${esc(f.msg)}</li>`).join('')}</ul>${evalRes.trapsCaught && evalRes.trapsCaught.length ? `<div class="bt-trap-print">⚠ <strong>Trap note:</strong> ${esc(evalRes.trapsCaught.join(' '))}</div>` : ''}` : `<div style="font-size:.8rem;color:#666">Open <strong>Pitch to Chef Pat</strong> in the Secret Bistro to earn your Verdict Stamp and score out of 6!</div>`}</div><div class="bt-stamp-print ${evalRes ? getStampTone(evalRes.score, plate.dubious) : 'stamp-pending'}"><div class="bt-sp-emoji">${evalRes ? evalRes.stampEmoji : '📝'}</div><div class="bt-sp-title">${evalRes ? esc(evalRes.stamp) : 'Unpitched'}</div><div class="bt-sp-score">${evalRes ? `${evalRes.score} / ${evalRes.maxScore}` : '— / 6'}</div></div></div>`;

    const rubricKey = mode === 'key' ? `<div class="bt-key-rubric"><strong>Marking Rubric (6 marks · MYP Year 1: Ai, Aii, Aiii, Diii)</strong> — R1 Aim Check &amp; observation (1m) · R2 Main &amp; Side classification (2m) · R3 Particle “Why?” (2m) · R4 What-If twist (1m). <em>Accept any correct scientific wording; feedback in Toddle uses STATED bullet points.</em></div>` : '';

    const overlay = document.createElement('div');
    overlay.className = 'ws-overlay';
    overlay.innerHTML = `
      <div class="ws-bar no-print"><div><strong>${esc(fileTitle)}</strong></div><div style="display:flex;gap:8px"><button type="button" class="btn primary mini" id="wsPrintBtn">🖨️ Print or Save as PDF</button><button type="button" class="btn mini" id="wsCloseBtn" style="background:#fff;color:#111">Close ✕</button></div></div>
      <div class="ws-sheet bt-sheet" id="wsSheetInner">
        <div class="bt-page-1">
          <div class="bt-header"><div><div class="bt-brand">Science Chef Academy · Chef Pat’s Secret Bistro</div><h1>Bistro Tasting Card ${mode === 'blank' ? '(Blank Template)' : mode === 'key' ? '(Answer Key — Teacher Only)' : ''}</h1></div><div class="bt-id-box"><div>Name: ${mode === 'student' ? stuBlue(user.name) : '_________________'}</div><div>Class: ${mode === 'student' ? stuBlue(user.cls) : '_______'} · Date: ${new Date().toLocaleDateString('en-GB')}</div></div></div>
          ${mode === 'student' ? `<p class="bt-blue-note"><em>Everything printed in <span class="ws-blue">blue</span> was added by the student in the sim.</em></p>` : ''}
          ${heroSection}
          <div class="bt-section-title">Cooking Steps Log</div>
          <table class="bt-table"><thead><tr><th>Slot</th><th>Food / Mix-Ins</th><th>Prep</th><th>Station</th><th>Helper</th><th>Heat</th><th>Time</th><th>Change</th><th>Mass</th></tr></thead><tbody>${pieceRowHTML('Main', plate ? plate.main : null, plate ? plate.mixIns : [])}${pieceRowHTML('Side', plate ? plate.side : null)}${plate && plate.drink ? pieceRowHTML('Drink', plate.drink) : ''}${mode === 'blank' ? pieceRowHTML('Drink', null) : ''}</tbody></table>
          ${undoXraySection}
          ${r1Block}
        </div>
        <div class="bt-page-2 ws-page-break">
          <div class="bt-mini-banner"><strong>Chef Pat’s 4-Round Pitch</strong><span>${mode === 'student' && plate ? esc(plate.dishName) : mode === 'key' && plate ? `Sample: ${esc(plate.dishName)}` : 'Tasting Card · Page 2'}</span></div>
          ${r2Block}${r3Block}${r4Block}${verdictSection}${rubricKey}
        </div>
      </div>`;
    document.body.dataset.ws = '1';
    document.body.appendChild(overlay);
    const sheet = overlay.querySelector('#wsSheetInner');
    if (sheet) {
      let z = 1;
      while (sheet.scrollHeight * z > 2040 && z > 0.72) z = Math.round((z - 0.03) * 100) / 100;
      sheet.style.setProperty('--ws-zoom', String(z));
    }
    overlay.querySelector('#wsCloseBtn').addEventListener('click', () => { delete document.body.dataset.ws; overlay.remove(); });
    overlay.querySelector('#wsPrintBtn').addEventListener('click', () => {
      const old = document.title; document.title = fileTitle;
      const restore = () => { document.title = old; window.removeEventListener('afterprint', restore); };
      window.addEventListener('afterprint', restore); window.print(); setTimeout(restore, 1500);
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
    if (!plate) { toast('Cook a dish first before pitching to Chef Pat!', 'info'); return null; }

    const existing = (record.pitch && record.pitch.answers) ? record.pitch.answers : {};
    const draft = {
      r1Hit: existing.r1Hit || '', r1Note: existing.r1Note || '',
      r2MainType: existing.r2MainType || '', r2SideType: existing.r2SideType || '',
      r2Clues: Array.isArray(existing.r2Clues) ? [...existing.r2Clues] : [],
      r3Why: existing.r3Why || '', r4WhatIf: existing.r4WhatIf || ''
    };
    let step = (record.pitch && record.pitch.result && opts.startAtVerdict) ? 5 : 1;
    let verdict = (record.pitch && record.pitch.result) ? record.pitch.result : null;
    let trapNotice = [];
    const modal = document.createElement('div');
    modal.className = 'bs-modal-bg bs-pitch-bg';
    document.body.appendChild(modal);

    const closeModal = () => { modal.remove(); onDone(); };
    const updateDraft = () => {
      const n1 = modal.querySelector('#bsR1Note'); if (n1) draft.r1Note = n1.value;
      const n3 = modal.querySelector('#bsR3Why'); if (n3) draft.r3Why = n3.value;
      const n4 = modal.querySelector('#bsR4WhatIf'); if (n4) draft.r4WhatIf = n4.value;
    };
    const refreshR3 = () => {
      const m = new Set(matchedWordsFor(plate, draft.r3Why));
      modal.querySelectorAll('[data-wchip]').forEach(el => el.classList.toggle('used', m.has(el.dataset.wchip)));
      const ce = modal.querySelector('#bsR3Meta');
      if (ce) ce.textContent = `${wordCount(draft.r3Why)} words · ${m.size} of ${plate.wordsToUse.length} science words used (aim for 8+ words & 2+ words from the chips)`;
    };

    function bodyHTML() {
      if (step === 1) return `<div class="bs-comic-bubble"><img src="${art('bistro-pat-skeptic')}" alt="Chef Pat"><div class="bs-bubble-text"><div class="bs-bubble-who">CHEF PAT · ROUND 1</div><p>${esc(plate.interview.round1Prompt)}</p></div></div><div class="bs-sublabel">Did your meal hit the aim “${esc(plate.aim.title)}”?</div><div class="bs-chip-row bs-pitch-choices"><button type="button" class="bs-chip bs-pchoice ${draft.r1Hit === 'yes' ? 'sel' : ''}" data-r1hit="yes">✅ Yes, nailed it!</button><button type="button" class="bs-chip bs-pchoice ${draft.r1Hit === 'partly' ? 'sel' : ''}" data-r1hit="partly">🤏 Partly</button><button type="button" class="bs-chip bs-pchoice ${draft.r1Hit === 'no' ? 'sel' : ''}" data-r1hit="no">❌ Not quite</button></div><label class="bs-sublabel" for="bsR1Note" style="display:block;margin-top:10px">What happened to the food that you could actually see?</label><textarea id="bsR1Note" class="bs-pitch-ta" rows="3" placeholder="e.g. The bread soaked soggy in water while the cheese melted gooey...">${esc(draft.r1Note)}</textarea><div class="bs-pitch-meta" id="bsR1Meta">${wordCount(draft.r1Note)} words (aim for 4+ words)</div>`;
      if (step === 2) {
        const clueSet = new Set(draft.r2Clues);
        const liveTraps = trapNotice.length ? trapNotice : detectRound2Traps(plate, draft);
        return `<div class="bs-comic-bubble"><img src="${art('bistro-pat-skeptic')}" alt="Chef Pat"><div class="bs-bubble-text"><div class="bs-bubble-who">CHEF PAT · ROUND 2</div><p>Be the Change Detective! What happened to your <strong>${esc(plate.main.food.name)}</strong> and <strong>${esc(plate.side.food.name)}</strong> — and which clues prove it?</p></div></div><div class="bs-r2-pick-grid"><div class="bs-r2-box"><div class="bs-r2-item"><img src="${art(plate.main.spriteKey)}" alt=""><div><strong>Main:</strong> ${esc(plate.main.food.name)}</div></div><div class="bs-r2-opts">${CHANGE_OPTIONS.map(o => `<button type="button" class="bs-r2-btn ${draft.r2MainType === o.id ? 'sel' : ''}" data-r2main="${o.id}"><span>${o.emoji} ${esc(o.label)}</span><small>${esc(o.sub)}</small></button>`).join('')}</div></div><div class="bs-r2-box"><div class="bs-r2-item"><img src="${art(plate.sideHeroSprite || plate.side.spriteKey)}" alt=""><div><strong>Side:</strong> ${esc(plate.side.food.name)}</div></div><div class="bs-r2-opts">${CHANGE_OPTIONS.map(o => `<button type="button" class="bs-r2-btn ${draft.r2SideType === o.id ? 'sel' : ''}" data-r2side="${o.id}"><span>${o.emoji} ${esc(o.label)}</span><small>${esc(o.sub)}</small></button>`).join('')}</div></div></div><div class="bs-sublabel" style="margin-top:9px">Tap any clues you observed on your meal:</div><div class="bs-chip-row bs-clue-picker">${B.CLUE_CHIPS.map(c => `<button type="button" class="bs-chip bs-clue-chip ${clueSet.has(c.id) ? 'sel' : ''}" data-clue="${c.id}">${clueSet.has(c.id) ? '✓ ' : ''}${esc(c.label)}</button>`).join('')}</div>${liveTraps.map(t => `<div class="bs-trap-callout"><img src="${art(t.mood)}" alt=""><div><strong>${esc(t.who)} trap check!</strong> ${esc(t.msg)}</div></div>`).join('')}`;
      }
      if (step === 3) {
        const m = new Set(matchedWordsFor(plate, draft.r3Why));
        return `<div class="bs-comic-bubble bs-bubble-pip"><img src="${art('bistro-pip-judge')}" alt="Sous-Chef Pip"><div class="bs-bubble-text"><div class="bs-bubble-who">SOUS-CHEF PIP · ROUND 3</div><p>${esc(plate.interview.round3Prompt)}</p></div></div><div class="bs-sublabel">Words to use <span class="bs-hint">(tap a chip to drop it into your answer!)</span></div><div class="bs-word-chips">${plate.wordsToUse.map(w => `<button type="button" class="bs-wchip ${m.has(w) ? 'used' : ''}" data-wchip="${esc(w)}">+ ${esc(w)}</button>`).join('')}</div><textarea id="bsR3Why" class="bs-pitch-ta" rows="4" placeholder="Talk about particles, heat, empty space, or new substances...">${esc(draft.r3Why)}</textarea><div class="bs-pitch-meta" id="bsR3Meta">${wordCount(draft.r3Why)} words · ${m.size} of ${plate.wordsToUse.length} science words used (aim for 8+ words &amp; 2+ words from the chips)</div>`;
      }
      if (step === 4) return `<div class="bs-comic-bubble"><img src="${art('bistro-pat-laugh')}" alt="Chef Pat"><div class="bs-bubble-text"><div class="bs-bubble-who">CHEF PAT · ROUND 4 (FINAL TWIST!)</div><p>${esc(plate.interview.round4Prompt)}</p></div></div><label class="bs-sublabel" for="bsR4WhatIf" style="display:block;margin-top:6px">Tell Chef Pat what would happen AND why:</label><textarea id="bsR4WhatIf" class="bs-pitch-ta" rows="4" placeholder="If I changed that, then... because...">${esc(draft.r4WhatIf)}</textarea><div class="bs-pitch-meta" id="bsR4Meta">${wordCount(draft.r4WhatIf)} words (aim for 6+ words)</div>`;
      const res = verdict || B.evaluateInterview(plate, draft);
      return `<div class="bs-verdict-hero"><img class="bs-verdict-pat" src="${art(res.patMood)}" alt="Chef Pat"><div class="bs-verdict-center"><div class="bs-v-sub">Chef Pat’s Verdict on</div><h3>${esc(plate.dishName)}</h3><div class="bs-v-stars">Aim ${renderStars(plate.stars.aim)} · Science ${renderStars(plate.stars.science)} · Creativity ${renderStars(plate.stars.creativity)}</div></div><div class="bs-verdict-stamp ${getStampTone(res.score, plate.dubious)}" id="bsVerdictStamp"><div class="bs-vs-emoji">${res.stampEmoji}</div><div class="bs-vs-title">${esc(res.stamp)}</div><div class="bs-vs-score">${res.score} / ${res.maxScore}</div></div></div>${res.trapsCaught && res.trapsCaught.length ? `<div class="bs-verdict-traps">${res.trapsCaught.map((msg, i) => `<div class="bs-trap-callout"><img src="${art(msg.startsWith('Pip') ? 'bistro-pip-judge' : 'bistro-pat-skeptic')}" alt=""><div><strong>${i === 0 ? 'Chef’s Trap Callout!' : 'Another Catch!'}</strong> ${esc(msg)}</div></div>`).join('')}</div>` : ''}<div class="bs-verdict-fb">${res.feedback.map(f => `<div class="bs-vfb-row ${f.ok ? 'ok' : 'tip'}"><span class="bs-vfb-badge">R${f.round}</span><span>${f.ok ? '✅' : '💡'} ${esc(f.msg)}</span></div>`).join('')}</div><div class="bs-verdict-actions"><button type="button" class="btn primary" id="bsVerdictPdfBtn">📄 Make Tasting Card PDF</button><button type="button" class="btn" id="bsRevisePitchBtn">✏️ Revise Pitch</button><button type="button" class="btn" id="bsVerdictBookBtn">📖 Discovery Book</button><button type="button" class="btn" id="bsVerdictDoneBtn">🔄 Back to Kitchen</button></div>`;
    }

    function paintModal() {
      const steps = [{ n: 1, lbl: 'R1 · Aim' }, { n: 2, lbl: 'R2 · Clues' }, { n: 3, lbl: 'R3 · Why?' }, { n: 4, lbl: 'R4 · What If' }, { n: 5, lbl: 'Stamp!' }];
      modal.innerHTML = `<div class="bs-pitch-card"><button type="button" class="bs-x-close" id="bsPitchClose" aria-label="Close pitch">✕</button><div class="bs-pitch-head"><img class="bs-pitch-hero-thumb" src="${art(plate.heroSprite || plate.main.spriteKey)}" alt=""><div><div class="bs-pitch-kicker">🎤 Chef Pat’s 4-Round Comic Pitch</div><h2 class="bs-pitch-title">${esc(plate.dishName)}</h2></div></div><div class="bs-pitch-steps">${steps.map(s => `<button type="button" class="bs-pstep ${step === s.n ? 'cur' : ''} ${(s.n < step || (s.n === 5 && verdict)) ? 'done' : ''}" data-pstep="${s.n}" ${s.n === 5 && !verdict ? 'disabled' : ''}>${s.lbl}</button>`).join('')}</div><div class="bs-pitch-body">${bodyHTML()}</div>${step < 5 ? `<div class="bs-pitch-nav"><button type="button" class="btn" id="bsPitchBack" ${step === 1 ? 'style="visibility:hidden"' : ''}>← Back</button><span class="bs-muted">Round ${step} of 4</span>${step < 4 ? `<button type="button" class="btn primary" id="bsPitchNext">Next Round →</button>` : `<button type="button" class="btn primary" id="bsPitchSubmit">🥁 Get Chef Pat’s Verdict!</button>`}</div>` : ''}</div>`;
      modal.querySelector('#bsPitchClose').addEventListener('click', closeModal);
      modal.querySelectorAll('[data-pstep]').forEach(btn => btn.addEventListener('click', () => { updateDraft(); step = Number(btn.dataset.pstep); trapNotice = []; paintModal(); }));
      modal.querySelectorAll('[data-r1hit]').forEach(btn => btn.addEventListener('click', () => { updateDraft(); draft.r1Hit = btn.dataset.r1hit; sfx && sfx.play('tick'); paintModal(); }));
      modal.querySelector('#bsR1Note')?.addEventListener('input', e => { draft.r1Note = e.target.value; const m = modal.querySelector('#bsR1Meta'); if (m) m.textContent = `${wordCount(draft.r1Note)} words (aim for 4+ words)`; });
      modal.querySelectorAll('[data-r2main]').forEach(btn => btn.addEventListener('click', () => { draft.r2MainType = btn.dataset.r2main; trapNotice = detectRound2Traps(plate, draft); sfx && sfx.play('tick'); paintModal(); }));
      modal.querySelectorAll('[data-r2side]').forEach(btn => btn.addEventListener('click', () => { draft.r2SideType = btn.dataset.r2side; trapNotice = detectRound2Traps(plate, draft); sfx && sfx.play('tick'); paintModal(); }));
      modal.querySelectorAll('[data-clue]').forEach(btn => btn.addEventListener('click', () => { const cid = btn.dataset.clue; draft.r2Clues = draft.r2Clues.includes(cid) ? draft.r2Clues.filter(x => x !== cid) : [...draft.r2Clues, cid]; trapNotice = detectRound2Traps(plate, draft); sfx && sfx.play('tick'); paintModal(); }));
      modal.querySelectorAll('[data-wchip]').forEach(btn => btn.addEventListener('click', () => { const ta = modal.querySelector('#bsR3Why'); const w = btn.dataset.wchip; if (ta) { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + w + ' '; draft.r3Why = ta.value; ta.focus(); } sfx && sfx.play('tick'); refreshR3(); }));
      modal.querySelector('#bsR3Why')?.addEventListener('input', e => { draft.r3Why = e.target.value; refreshR3(); });
      modal.querySelector('#bsR4WhatIf')?.addEventListener('input', e => { draft.r4WhatIf = e.target.value; const m = modal.querySelector('#bsR4Meta'); if (m) m.textContent = `${wordCount(draft.r4WhatIf)} words (aim for 6+ words)`; });
      modal.querySelector('#bsPitchBack')?.addEventListener('click', () => { updateDraft(); step = Math.max(1, step - 1); trapNotice = []; paintModal(); });
      modal.querySelector('#bsPitchNext')?.addEventListener('click', () => { updateDraft(); step = Math.min(4, step + 1); trapNotice = []; sfx && sfx.play('tick'); paintModal(); });
      modal.querySelector('#bsPitchSubmit')?.addEventListener('click', () => { updateDraft(); verdict = B.evaluateInterview(plate, draft); savePitchToStore(store, record, draft, verdict); step = 5; sfx && sfx.play('stamp'); paintModal(); });
      modal.querySelector('#bsRevisePitchBtn')?.addEventListener('click', () => { step = 1; trapNotice = []; paintModal(); });
      modal.querySelector('#bsVerdictPdfBtn')?.addEventListener('click', () => { closeModal(); openTastingCard('student', { store, identity }, record); });
      modal.querySelector('#bsVerdictBookBtn')?.addEventListener('click', () => { if (global.__bistro?.openDiscoveryBook) global.__bistro.openDiscoveryBook('log'); });
      modal.querySelector('#bsVerdictDoneBtn')?.addEventListener('click', closeModal);
    }

    paintModal();
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    return modal;
  }

  /* ---- Main Bistro Kitchen Controller (v3: Walk-Around Interactive Kitchen!) ---- */
  function render(host, opts) {
    const B = SC.bistroData;
    const sfx = SC.bistroSfx;
    const store = opts.store;
    const identity = opts.identity;
    const onOpenClass = opts.onOpenClass || (() => {});

    let destroyed = false;
    let activeRevealTimer = null;
    let activeStationCtrl = null;
    let scene = 'hub'; // 'hub' | 'fridge' | 'pantry' | 'station'
    let stationId = 'pan';
    let stationSlot = 'main'; // 'main' | 'side' | 'drink'
    let pickTarget = 'main';  // where Fridge/Pantry picks go: 'main' | 'mixin' | 'side' | 'drink' | 'helper'

    /* ---- Live Background Appliances (multi-dish parallel timers!) ---- */
    const bgJobs = {}; // keyed by stationId: { slot, foodId, label, loadedIds, ovenOpen, running, choppedCount, speedMult, heatId, progress, idealStart, idealEnd, isPot, isMixer, usesHeat, pausedGolden }

    /* ---- Open the Bistro! Timed Service Shift State ---- */
    const shift = {
      active: false,
      modeId: 'lunch',
      pace: 'relaxed', // 'relaxed' | 'rush'
      durationSec: 180,
      closeAtSec: 60,
      spawnEverySec: 32,
      timeLeftSec: 0,
      kitchenClosed: false,
      nextSpawnIn: 0,
      ticketCounter: 0,
      openTickets: [],
      activeTicketUid: null,
      served: [],
      usedTemplateIds: [],
      lastServedCount: 0,
      endedEarly: false
    };

    const formatClock = (s) => {
      const sec = Math.max(0, Math.floor(s));
      const m = Math.floor(sec / 60);
      const r = sec % 60;
      return `${m}:${r < 10 ? '0' : ''}${r}`;
    };

    function getActiveTicket() {
      if (!shift.active || !shift.openTickets.length) return null;
      return shift.openTickets.find(t => t.uid === shift.activeTicketUid) || shift.openTickets[0];
    }

    function jobBadgeInfo(job) {
      if (!job) return null;
      const pct = Math.round((job.progress || 0) * 100);
      if (job.isMixer) {
        if (job.progress >= 0.85) return { txt: '✓ Mixed!', cls: 'is-good' };
        return { txt: job.running ? `🥣 ${pct}%` : `⏸ ${pct}%`, cls: 'is-work' };
      }
      if (!job.usesHeat) return { txt: 'Loaded', cls: 'is-work' };
      if (job.progress >= job.idealEnd - 0.02) {
        return { txt: job.isPot ? '💧 Soggy!' : '⚠ Burn!', cls: 'is-warn' };
      }
      if (job.progress >= job.idealStart) {
        return { txt: '✓ Golden!', cls: 'is-good' };
      }
      return { txt: job.running ? `${pct}%` : `⏸ ${pct}%`, cls: 'is-work' };
    }

    function updateLiveBadges() {
      host.querySelectorAll('[data-live-badge]').forEach(el => {
        const sid = el.dataset.liveBadge;
        const job = bgJobs[sid];
        const info = jobBadgeInfo(job);
        if (!info) {
          el.textContent = '';
          el.className = 'bs-live-badge is-empty';
        } else {
          el.textContent = info.txt;
          el.className = `bs-live-badge ${info.cls}`;
        }
      });
    }

    const bgTicker = setInterval(() => {
      if (destroyed) return;
      const dt = 0.2;
      const pace = shift.active ? shift.pace : 'relaxed';
      let changed = false;
      Object.keys(bgJobs).forEach(sid => {
        if (scene === 'station' && sid === stationId) return; // active station runs via RAF
        const job = bgJobs[sid];
        if (!job || !job.running) return;
        const hMult = job.usesHeat ? (B.getHeat(job.heatId).mult || 0.6) : 1.0;
        const rate = (job.isMixer ? 0.085 : job.isPot ? 0.026 * hMult : 0.022 * hMult) * (job.speedMult || 1);
        job.progress = Math.min(1, (job.progress || 0) + dt * rate);
        changed = true;
        const goldenTarget = job.isMixer ? 0.88 : (job.idealStart + job.idealEnd) * 0.5;
        if (pace === 'relaxed' && job.progress >= goldenTarget) {
          job.progress = goldenTarget;
          job.running = false;
          sfx && sfx.play('oven');
          toast(`✓ ${B.getStation(sid).label}: ${job.label} is ready & holding at Golden!`, 'good');
        } else if (job.progress >= 1) {
          job.running = false;
          sfx && sfx.play(job.isPot || job.isMixer ? 'oven' : 'dubious');
          toast(job.isPot ? `💧 ${job.label} got soggy in the Pot!` : job.isMixer ? `✓ ${job.label} finished mixing!` : `⚠ Check the ${B.getStation(sid).label}! ${job.label} is burning!`, 'info');
        }
      });
      if (changed) updateLiveBadges();
    }, 200);

    let shiftTicker = null;
    function stopShiftTicker() {
      if (shiftTicker) { clearInterval(shiftTicker); shiftTicker = null; }
    }

    function updateShiftClockDOM() {
      const clk = host.querySelector('#bsShiftClock');
      if (!clk) return;
      clk.textContent = formatClock(shift.timeLeftSec);
      clk.classList.toggle('is-closed', shift.kitchenClosed);
      clk.classList.toggle('is-urgent', shift.timeLeftSec <= 20);
      const st = host.querySelector('#bsShiftStatusPill');
      if (st) {
        st.textContent = shift.kitchenClosed ? '🔔 KITCHEN CLOSED — Finish open orders!' : '🟢 OPEN · Orders rolling in';
        st.classList.toggle('is-closed', shift.kitchenClosed);
      }
    }

    function startShift(modeId, pace) {
      const { unlocked } = getProgress();
      const mode = B.SHIFT_MODES.find(m => m.id === modeId) || B.SHIFT_MODES[1];
      document.getElementById('wabCoach-bistro_hub')?.remove();
      stopShiftTicker();
      Object.keys(bgJobs).forEach(k => delete bgJobs[k]);
      shift.active = true;
      shift.modeId = mode.id;
      shift.pace = pace || 'relaxed';
      shift.durationSec = mode.durationSec;
      shift.closeAtSec = mode.closeAtSec;
      shift.spawnEverySec = mode.spawnEverySec;
      shift.timeLeftSec = mode.durationSec;
      shift.kitchenClosed = false;
      shift.nextSpawnIn = mode.spawnEverySec;
      shift.ticketCounter = 1;
      shift.served = [];
      shift.usedTemplateIds = [];
      shift.endedEarly = false;
      const first = B.generateOrderTicket(unlocked, [], shift.ticketCounter);
      shift.usedTemplateIds.push(first.templateId);
      shift.openTickets = [first];
      shift.activeTicketUid = first.uid;
      state.aimId = first.aimId || state.aimId;
      state.slotCooked = freshSlotCooked();
      state.main.mixIns = [];
      state.main.helperId = 'none';
      state.side.helperId = 'none';
      state.hasDrink = false;
      scene = 'hub';
      stationSlot = 'main';
      saveState();
      sfx && sfx.play('unlock');

      shiftTicker = setInterval(() => {
        if (destroyed || !shift.active) { stopShiftTicker(); return; }
        shift.timeLeftSec = Math.max(0, shift.timeLeftSec - 1);
        if (!shift.kitchenClosed && shift.timeLeftSec <= shift.closeAtSec) {
          shift.kitchenClosed = true;
          sfx && sfx.play('oven');
          toast('🔔 Kitchen is now CLOSED! No more new orders — finish your remaining tickets!', 'info');
          paint();
          return;
        }
        if (!shift.kitchenClosed) {
          shift.nextSpawnIn -= 1;
          if (shift.nextSpawnIn <= 0 && shift.openTickets.length < 3) {
            const { unlocked: u } = getProgress();
            shift.ticketCounter += 1;
            const nt = B.generateOrderTicket(u, shift.usedTemplateIds, shift.ticketCounter);
            shift.usedTemplateIds.push(nt.templateId);
            shift.openTickets.push(nt);
            shift.nextSpawnIn = shift.spawnEverySec;
            sfx && sfx.play('tick');
            toast(`🛎️ New order from ${nt.customer.name}: ${nt.shortTitle}!`, 'info');
            paint();
            return;
          }
        }
        if (shift.timeLeftSec <= 0) {
          endShiftAndShowScorecard(false);
          return;
        }
        updateShiftClockDOM();
      }, 1000);

      paint();
      toast(`Service started (${mode.label} · ${shift.pace === 'rush' ? 'Rush' : 'Relaxed'})!`, 'good');
    }

    function openShiftSetupModal() {
      let selMode = shift.modeId || 'lunch';
      let selPace = shift.pace || 'relaxed';
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';
      const drawSetup = () => {
        modal.innerHTML = `
          <div class="bs-shift-modal">
            <button type="button" class="bs-x-close" id="bsShiftSetupX" aria-label="Close">✕</button>
            <div class="bs-kicker" style="color:#c75a1a">SERVICE MODE · TIMED FLUENCY RUN</div>
            <h2 style="margin:2px 0 6px">🔔 Open the Bistro!</h2>
            <p class="bs-muted" style="margin:0 0 12px">Customers pop up with unlock-safe requests (specific dishes, diets &amp; science clues). With <strong>1:00 left</strong>, the kitchen closes — no new orders! Power through the rest, then inspect your full scorecard &amp; pick any dish to <strong>Pitch to Chef Pat</strong>.</p>
            <div class="bs-sublabel" style="margin-bottom:6px">1. Choose Shift Length:</div>
            <div class="bs-shift-grid">
              ${B.SHIFT_MODES.map(m => `
                <button type="button" class="bs-shift-opt ${selMode === m.id ? 'sel' : ''}" data-smode="${m.id}">
                  <strong>${m.id === 'quick' ? '⚡ ' : m.id === 'lunch' ? '🥪 ' : '🔥 '}${esc(m.label)}</strong>
                  <span class="bs-so-time">${m.minutes}:00</span>
                  <small>${esc(m.desc)}</small>
                </button>
              `).join('')}
            </div>
            <div class="bs-sublabel" style="margin:12px 0 6px">2. Choose Kitchen Pace (Multi-Dish Appliances):</div>
            <div class="bs-pace-grid">
              <button type="button" class="bs-shift-opt ${selPace === 'relaxed' ? 'sel' : ''}" data-space="relaxed">
                <strong>😌 Relaxed</strong>
                <small>Background Pan/Oven/Pot pause gently at Golden so you never burn food while shopping.</small>
              </button>
              <button type="button" class="bs-shift-opt ${selPace === 'rush' ? 'sel' : ''}" data-space="rush">
                <strong>🏃 Rush</strong>
                <small>Background appliances keep cooking — prep another dish, then hurry back before food burns!</small>
              </button>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
              <button type="button" class="btn" id="bsShiftCancel">Cancel</button>
              <button type="button" class="btn primary" id="bsShiftGoBtn">🚀 Open Doors &amp; Start Clock!</button>
            </div>
          </div>`;
        modal.querySelector('#bsShiftSetupX').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsShiftCancel').addEventListener('click', () => modal.remove());
        modal.querySelectorAll('[data-smode]').forEach(b => b.addEventListener('click', () => { selMode = b.dataset.smode; drawSetup(); }));
        modal.querySelectorAll('[data-space]').forEach(b => b.addEventListener('click', () => { selPace = b.dataset.space; drawSetup(); }));
        modal.querySelector('#bsShiftGoBtn').addEventListener('click', () => { modal.remove(); startShift(selMode, selPace); });
      };
      drawSetup();
      modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }

    function openCustomerReactionModal(ticket, plate, score, onNext) {
      const moodCls = score.stars === 3 ? 'is-great' : score.stars >= 2 ? 'is-good' : 'is-meh';
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';
      modal.innerHTML = `
        <div class="bs-cust-react-card ${moodCls}">
          <div class="bs-cr-top">
            <img class="bs-cr-avatar" src="${art(ticket.customer.img)}" alt="${esc(ticket.customer.name)}">
            <div>
              <div class="bs-kicker" style="color:#c75a1a">${esc(ticket.customer.name)} · ${esc(ticket.customer.role)}</div>
              <h2 style="margin:2px 0">${renderStars(score.stars)} <small style="font-size:.9rem;color:#6a5744">(${score.stars}/3)</small></h2>
              <p style="margin:4px 0 0;font-weight:700">${esc(score.quote)}</p>
            </div>
          </div>
          <div class="bs-cr-dish">
            <img src="${art(plate.heroSprite || plate.main.spriteKey)}" alt="">
            <div>
              <strong>${esc(plate.dishName)}</strong>
              <small style="display:block;color:#5f4e3c">Order: ${esc(ticket.requestText)}</small>
            </div>
          </div>
          <div class="bs-cr-checks">
            <div class="bs-crc ${score.req.ok ? 'ok' : 'miss'}">${score.req.ok ? '★' : '☆'} <strong>Request:</strong> ${esc(score.req.note)}</div>
            <div class="bs-crc ${score.sci.ok ? 'ok' : 'miss'}">${score.sci.ok ? '★' : '☆'} <strong>Science:</strong> ${esc(score.sci.note)}</div>
            <div class="bs-crc ${score.qual.ok ? 'ok' : 'miss'}">${score.qual.ok ? '★' : '☆'} <strong>Quality:</strong> ${esc(score.qual.note)}</div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:12px">
            <button type="button" class="btn primary" id="bsNextOrderBtn">Next Order →</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector('#bsNextOrderBtn').addEventListener('click', () => { modal.remove(); onNext && onNext(); });
    }

    function endShiftAndShowScorecard(earlyFinish) {
      stopShiftTicker();
      shift.active = false;
      shift.endedEarly = !!earlyFinish;
      const unserved = shift.openTickets.slice();
      const rank = B.rankForShift(shift.served, unserved.length);
      const avgSec = shift.served.length
        ? Math.round(shift.served.reduce((s, r) => s + r.servedInSec, 0) / shift.served.length)
        : 0;
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';
      modal.innerHTML = `
        <div class="bs-scorecard-modal">
          <button type="button" class="bs-x-close" id="bsScoreX" aria-label="Close">✕</button>
          <div class="bs-sc-hero">
            <div class="bs-sc-badge">${rank.emoji} ${earlyFinish ? 'ALL ORDERS CLEARED EARLY!' : 'CLOSING BELL · SHIFT COMPLETE!'}</div>
            <h2 style="margin:4px 0 2px">${esc(rank.title)}</h2>
            <div class="bs-sc-stats">
              <span>⭐ <strong>${rank.totalStars} / ${rank.totalPossible}</strong> stars</span>
              <span>🍽️ <strong>${shift.served.length}</strong> served</span>
              ${avgSec ? `<span>⏱ <strong>${avgSec}s</strong> avg / dish</span>` : ''}
              <span>${shift.pace === 'rush' ? '🏃 Rush' : '😌 Relaxed'}</span>
            </div>
          </div>

          <div class="bs-sublabel" style="margin:12px 0 6px">Detailed Shift Scorecard — Pick any dish to Pitch to Chef Pat!</div>
          <div class="bs-sc-list">
            ${shift.served.length === 0 ? `<div class="bs-empty-log">No dishes served this shift — try a Quick Shift (3:00) and serve your first customer!</div>` : shift.served.map((rec, i) => `
              <div class="bs-sc-row">
                <img class="bs-sc-cust" src="${art(rec.ticket.customer.img)}" alt="${esc(rec.ticket.customer.name)}">
                <img class="bs-sc-dish" src="${art(rec.plate.heroSprite || rec.plate.main.spriteKey)}" alt="">
                <div class="bs-sc-info">
                  <div class="bs-sc-top-line">
                    <strong>${esc(rec.plate.dishName)}</strong>
                    <span class="bs-sc-stars">${renderStars(rec.score.stars)} (${rec.score.stars}/3)</span>
                  </div>
                  <div class="bs-sc-sub">For <strong>${esc(rec.ticket.customer.name)}</strong>: “${esc(rec.ticket.shortTitle)}” · ${rec.servedInSec}s</div>
                  <div class="bs-sc-tags">
                    <span class="${rec.score.req.ok ? 'ok' : 'miss'}">${rec.score.req.ok ? '✓' : '✗'} Request</span>
                    <span class="${rec.score.sci.ok ? 'ok' : 'miss'}">${rec.score.sci.ok ? '✓' : '✗'} Science</span>
                    <span class="${rec.score.qual.ok ? 'ok' : 'miss'}">${rec.score.qual.ok ? '✓' : '✗'} Quality</span>
                  </div>
                </div>
                <button type="button" class="btn mini primary bs-sc-pitch-btn" data-sc-pitch="${i}">🎤 Pitch This Dish!</button>
              </div>
            `).join('')}
            ${unserved.length ? `
              <div class="bs-sc-unserved">
                <strong>Still on the pass at Closing Time (${unserved.length}):</strong>
                ${unserved.map(t => `<span>${esc(t.customer.name)} (${esc(t.shortTitle)})</span>`).join(' · ')}
              </div>
            ` : ''}
          </div>

          <div class="bs-sc-actions">
            <button type="button" class="btn" id="bsScoreFreeBtn">Back to Free Play</button>
            <button type="button" class="btn primary" id="bsScoreAgainBtn">🔔 Play Another Shift</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector('#bsScoreX').addEventListener('click', () => { modal.remove(); paint(); });
      modal.querySelector('#bsScoreFreeBtn').addEventListener('click', () => { modal.remove(); paint(); });
      modal.querySelector('#bsScoreAgainBtn').addEventListener('click', () => { modal.remove(); openShiftSetupModal(); });
      modal.querySelectorAll('[data-sc-pitch]').forEach(b => b.addEventListener('click', () => {
        const rec = shift.served[Number(b.dataset.scPitch)];
        if (!rec) return;
        modal.remove();
        openPitchModal(rec.histEntry, { store, identity, onDone: paint });
      }));
      sfx && sfx.play('reveal');
      paint();
    }

    function serveCurrentTicket(plate) {
      const ticket = getActiveTicket();
      if (!ticket) { openRevealModal(plate); return; }
      const score = B.scoreOrderTicket(ticket, plate);
      const elapsedSec = Math.max(4, Math.round((Date.now() - ticket.createdAt) / 1000));
      const histEntry = {
        at: Date.now(), dishName: plate.dishName, aimId: plate.aim.id, aimTitle: plate.aim.title,
        dubious: plate.dubious, stars: plate.stars, heroSprite: plate.heroSprite,
        mainSprite: plate.main.spriteKey, sideSprite: plate.side ? plate.side.spriteKey : null,
        drinkSprite: plate.drink ? plate.drink.spriteKey : null,
        mainChange: plate.main.changeType, sideChange: plate.side ? plate.side.changeType : 'none',
        mainCfg: Object.assign({}, state.main), sideCfg: Object.assign({}, state.side),
        drinkCfg: state.hasDrink ? Object.assign({}, state.drink) : null,
        undoTested: false, xrayUsed: false, pitch: null
      };
      store.set('bistro.lastPlate', histEntry);
      store.set('bistro.history', [histEntry, ...getHistory()].slice(0, 20));
      shift.served.push({ ticket, plate, histEntry, score, servedInSec: elapsedSec });
      shift.openTickets = shift.openTickets.filter(t => t.uid !== ticket.uid);
      Object.keys(bgJobs).forEach(k => delete bgJobs[k]);
      sfx && sfx.play(score.stars >= 2 ? 'reveal' : 'dubious');

      // Reset tray for next order
      state.main = defaultMain();
      state.main.mixIns = [];
      state.main.helperId = 'none';
      state.side = defaultSide();
      state.side.helperId = 'none';
      state.drink = defaultDrink();
      state.drink.helperId = 'none';
      state.hasDrink = false;
      state.slotCooked = freshSlotCooked();
      stationSlot = 'main';
      scene = 'hub';

      // If kitchen still open & queue empty, bring in next customer immediately!
      if (!shift.kitchenClosed && shift.openTickets.length === 0) {
        const { unlocked } = getProgress();
        shift.ticketCounter += 1;
        const nt = B.generateOrderTicket(unlocked, shift.usedTemplateIds, shift.ticketCounter);
        shift.usedTemplateIds.push(nt.templateId);
        shift.openTickets.push(nt);
        shift.nextSpawnIn = shift.spawnEverySec;
      }
      shift.activeTicketUid = shift.openTickets[0] ? shift.openTickets[0].uid : null;
      if (shift.openTickets[0]) state.aimId = shift.openTickets[0].aimId || state.aimId;
      saveState();

      openCustomerReactionModal(ticket, plate, score, () => {
        if (shift.kitchenClosed && shift.openTickets.length === 0) {
          endShiftAndShowScorecard(true);
        } else {
          paint();
        }
      });
    }

    function destroyStation() {
      if (activeStationCtrl) { try { activeStationCtrl.destroy(); } catch (_) {} activeStationCtrl = null; }
    }

    function freshSlotCooked() { return { main: false, side: false, drink: false }; }
    function loadState() {
      const saved = store.get('bistro.state_v2', null);
      if (saved && saved.main && saved.side) {
        if (!saved.slotCooked) saved.slotCooked = freshSlotCooked();
        return saved;
      }
      return { aimId: 'contrast', main: defaultMain(), side: defaultSide(), drink: defaultDrink(), hasDrink: true, activeSlot: 'main', openedAnyway: false, slotCooked: freshSlotCooked() };
    }

    let state = loadState();
    const saveState = () => store.set('bistro.state_v2', state);
    const getDiscoveries = () => store.get('bistro.discoveries', []);
    const getHistory = () => store.get('bistro.history', []);
    const getLastPlate = () => store.get('bistro.lastPlate', null);

    function activeSlots() { return state.hasDrink ? ['main', 'side', 'drink'] : ['main', 'side']; }
    function cookedCount() { return activeSlots().filter(k => !!state.slotCooked[k]).length; }
    function allCoursesReady() { return activeSlots().every(k => !!state.slotCooked[k]); }
    function nextUncookedSlot(afterSlot) {
      const list = activeSlots();
      if (!afterSlot) return list.find(s => !state.slotCooked[s]) || null;
      const start = Math.max(0, list.indexOf(afterSlot));
      for (let i = 1; i <= list.length; i++) {
        const s = list[(start + i) % list.length];
        if (!state.slotCooked[s]) return s;
      }
      return null;
    }
    function resetDish() {
      state.main = defaultMain();
      state.main.mixIns = [];
      state.main.helperId = 'none';
      state.side = defaultSide();
      state.side.helperId = 'none';
      state.drink = defaultDrink();
      state.drink.helperId = 'none';
      state.hasDrink = false;
      state.slotCooked = freshSlotCooked();
      Object.keys(bgJobs).forEach(k => delete bgJobs[k]);
      scene = 'hub';
      stationSlot = 'main';
      pickTarget = 'main';
      sfx && sfx.play('tick');
      saveState();
      paint();
      toast('Dish cleared! Pick ingredients from the Fridge or Pantry to start fresh.', 'info');
    }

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
      if (!foodIds.has(state.side.foodId)) state.side.foodId = 'apple';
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
      modal.innerHTML = `<div class="bs-crate-card"><div class="bs-crate-badge">📦 NEW PANTRY CRATE!</div><h2>Unlocked from Class ${crate.classNum}!</h2><p class="bs-muted">Chef Pat just stocked your Fridge, Pantry &amp; Stove:</p><div class="bs-crate-grid">${crate.foods.map(f => `<div class="bs-crate-item"><img src="${art(f.sprites.cooked)}" alt=""><span>${esc(f.name)}</span></div>`).join('')}${crate.stations.map(s => `<div class="bs-crate-item">${s.icon ? `<img src="${art(s.icon)}" alt="">` : `<div class="bs-big-emoji">${s.emoji}</div>`}<span>${esc(s.label)}</span></div>`).join('')}${crate.helpers.map(h => `<div class="bs-crate-item"><div class="bs-big-emoji">${h.emoji}</div><span>${esc(h.label)}</span></div>`).join('')}</div><button type="button" class="btn primary" id="bsCrateOk">Awesome, let’s cook! →</button></div>`;
      document.body.appendChild(modal);
      modal.querySelector('#bsCrateOk').addEventListener('click', () => modal.remove());
    }

    function removeFoodFromTray(id) {
      const f = B.getFood(id);
      if ((state.main.mixIns || []).includes(id)) {
        state.main.mixIns = state.main.mixIns.filter(x => x !== id);
        if (!state.main.mixIns.length) delete state.main.chainedFrom;
        state.slotCooked.main = false;
        toast(`Removed ${f.name} from Mix-Ins!`, 'info');
        return true;
      }
      if (state.hasDrink && state.drink.foodId === id) {
        state.hasDrink = false;
        state.slotCooked.drink = false;
        toast(`Removed ${B.DISH_LABELS[id] || f.name} from Drink!`, 'info');
        return true;
      }
      if (state.main.foodId === id) {
        if (state.main.mixIns && state.main.mixIns.length) {
          const nextBase = state.main.mixIns.shift();
          state.main.foodId = nextBase;
          if (!state.main.mixIns.length) delete state.main.chainedFrom;
          if (!B.getFood(nextBase).prepOptions.includes(state.main.prepId)) state.main.prepId = B.getFood(nextBase).prepOptions[0];
          state.slotCooked.main = false;
          toast(`Removed ${f.name}! ${B.getFood(nextBase).name} is now your Main Base.`, 'info');
          return true;
        }
        toast(`${f.name} is your only Main Base — pick another base to swap it!`, 'info');
        return false;
      }
      if (state.side.foodId === id) {
        const fallback = id === 'apple' ? 'potato' : 'apple';
        state.side.foodId = fallback;
        state.slotCooked.side = false;
        toast(`Swapped Side off ${B.DISH_LABELS[id] || f.name} → ${B.DISH_LABELS[fallback] || B.getFood(fallback).name}.`, 'info');
        return true;
      }
      return false;
    }

    function addIngredientToTray(kind, id) {
      if (kind === 'helper') {
        const target = pickTarget === 'drink' ? 'drink' : (pickTarget === 'side' ? 'side' : 'main');
        if (state[target].helperId === id || (pickTarget !== 'drink' && pickTarget !== 'side' && state.main.helperId === id)) {
          state[target].helperId = 'none';
          toast(`Removed ${B.getHelper(id).label}!`, 'info');
        } else {
          state[target].helperId = id;
          const tag = B.helperFlavorBadge(id, state[target].stationId);
          toast(`${B.getHelper(id).label} added (${tag})!`, 'good');
        }
        state.slotCooked[target] = false;
        sfx && sfx.play('tick');
      } else {
        const f = B.getFood(id);
        const alreadyIn =
          (pickTarget === 'mixin' && (state.main.mixIns || []).includes(id)) ||
          (pickTarget === 'drink' && state.hasDrink && state.drink.foodId === id) ||
          (pickTarget === 'main' && state.main.foodId === id) ||
          (pickTarget === 'side' && state.side.foodId === id) ||
          (pickTarget === 'helper' && (state.main.foodId === id || (state.main.mixIns || []).includes(id) || state.side.foodId === id || (state.hasDrink && state.drink.foodId === id)));

        if (alreadyIn) {
          removeFoodFromTray(id);
        } else if (pickTarget === 'main' && B.MAIN_BASE_IDS.includes(id)) {
          state.main.foodId = id;
          state.main.mixIns = (state.main.mixIns || []).filter(x => x !== id);
          delete state.main.chainedFrom;
          state.slotCooked.main = false;
          if (!f.prepOptions.includes(state.main.prepId)) state.main.prepId = f.prepOptions[0];
          toast(`${f.name} set as Main Base!`, 'good');
        } else if (pickTarget === 'side' && B.SIDE_IDS.includes(id)) {
          state.side.foodId = id;
          state.slotCooked.side = false;
          if (!f.prepOptions.includes(state.side.prepId)) state.side.prepId = f.prepOptions[0];
          toast(`${B.DISH_LABELS[id] || f.name} set as Side!`, 'good');
        } else if (pickTarget === 'drink' && B.DRINK_IDS.includes(id)) {
          state.hasDrink = true;
          state.drink.foodId = id;
          state.slotCooked.drink = false;
          toast(`${B.DISH_LABELS[id] || f.name} added as Drink!`, 'good');
        } else if (B.MIXIN_IDS.includes(id) && id !== state.main.foodId) {
          const cur = Array.isArray(state.main.mixIns) ? [...state.main.mixIns] : [];
          if (cur.includes(id)) {
            state.main.mixIns = cur.filter(x => x !== id);
            toast(`Removed ${f.name} from Mix-Ins!`, 'info');
          } else {
            if (cur.length >= 2) cur.shift();
            cur.push(id);
            state.main.mixIns = cur;
            toast(`Added ${f.name} to Main Mix-Ins!`, 'good');
          }
          state.slotCooked.main = false;
        } else if (B.DRINK_IDS.includes(id)) {
          state.hasDrink = !(state.hasDrink && state.drink.foodId === id);
          if (state.hasDrink) state.drink.foodId = id;
          state.slotCooked.drink = false;
          toast(state.hasDrink ? `${B.DISH_LABELS[id] || f.name} added as Drink!` : `Removed ${B.DISH_LABELS[id] || f.name}!`, state.hasDrink ? 'good' : 'info');
        } else if (B.MAIN_BASE_IDS.includes(id)) {
          state.main.foodId = id;
          delete state.main.chainedFrom;
          state.slotCooked.main = false;
          toast(`${f.name} set as Main Base!`, 'good');
        } else if (B.SIDE_IDS.includes(id)) {
          state.side.foodId = id;
          state.slotCooked.side = false;
          toast(`${B.DISH_LABELS[id] || f.name} set as Side!`, 'good');
        }
        sfx && sfx.play('tick');
      }
      saveState();
      paint();
    }

    function openDiscoveryBook(initialTab) {
      const earned = new Set(getDiscoveries());
      const history = getHistory();
      let tab = initialTab || 'discoveries';
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg';
      function paintBook() {
        modal.innerHTML = `<div class="bs-book-card"><div class="bs-book-head"><div><h2 style="margin:0">📖 Bistro Recipe &amp; Discovery Book</h2><p class="bs-muted" style="margin:2px 0 0">${earned.size} of ${B.DISCOVERIES.length} discoveries · ${history.length} meals saved</p></div><button type="button" class="btn mini" id="bsBookClose">✕ Close</button></div><div class="bs-book-tabs"><button type="button" class="bs-chip ${tab === 'discoveries' ? 'sel' : ''}" data-btab="discoveries">🏅 Discoveries (${earned.size}/${B.DISCOVERIES.length})</button><button type="button" class="bs-chip ${tab === 'log' ? 'sel' : ''}" data-btab="log">🍽️ Plate Log (${history.length})</button></div>${tab === 'discoveries' ? `<div class="bs-disc-grid">${B.DISCOVERIES.map(d => { const ok = earned.has(d.id); return `<div class="bs-disc-card ${ok ? 'earned' : 'hidden-disc'}"><div class="bs-disc-emoji">${ok ? d.emoji : '❓'}</div><div class="bs-disc-title">${ok ? esc(d.title) : 'Mystery Discovery'}</div><div class="bs-disc-desc">${esc(d.desc)}</div></div>`; }).join('')}</div>` : (history.length === 0 ? `<div class="bs-empty-log">No meals cooked yet!</div>` : `<div class="bs-log-list">${history.map((item, idx) => `<div class="bs-log-row"><img src="${art(item.heroSprite || item.mainSprite)}" alt="" class="bs-log-hero-img"><div class="bs-log-info"><div class="bs-log-name">${esc(item.dishName)}</div><div class="bs-log-meta">${esc(item.aimTitle)} · ${esc(item.mainChange)} + ${esc(item.sideChange)} · Aim ${renderStars(item.stars.aim)}${item.pitch && item.pitch.result ? ` · <span class="bs-log-stamp">${item.pitch.result.stampEmoji} ${esc(item.pitch.result.stamp)} (${item.pitch.result.score}/${item.pitch.result.maxScore})</span>` : ''}</div></div><div class="bs-log-actions"><button type="button" class="btn mini" data-log-pitch="${idx}">${item.pitch ? '✏️ Pitch' : '🎤 Pitch'}</button><button type="button" class="btn mini" data-log-pdf="${idx}">📄 PDF</button></div></div>`).join('')}</div>`)}</div>`;
        modal.querySelector('#bsBookClose').addEventListener('click', () => modal.remove());
        modal.querySelectorAll('[data-btab]').forEach(btn => btn.addEventListener('click', () => { tab = btn.dataset.btab; paintBook(); }));
        modal.querySelectorAll('[data-log-pitch]').forEach(btn => btn.addEventListener('click', () => { const it = history[Number(btn.dataset.logPitch)]; if (!it) return; modal.remove(); openPitchModal(it, { store, identity, onDone: paint }); }));
        modal.querySelectorAll('[data-log-pdf]').forEach(btn => btn.addEventListener('click', () => { const it = history[Number(btn.dataset.logPdf)]; if (!it) return; modal.remove(); openTastingCard('student', { store, identity }, it); }));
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
        at: Date.now(), dishName: plate.dishName, aimId: plate.aim.id, aimTitle: plate.aim.title,
        dubious: plate.dubious, stars: plate.stars, heroSprite: plate.heroSprite,
        mainSprite: plate.main.spriteKey, sideSprite: plate.sideHeroSprite || plate.side.spriteKey,
        mainChange: plate.main.changeType, sideChange: plate.side.changeType,
        mainCfg: Object.assign({}, state.main, { mixIns: [...(state.main.mixIns || [])] }),
        sideCfg: Object.assign({}, state.side),
        drinkCfg: state.hasDrink ? Object.assign({}, state.drink) : null,
        undoTested: false, xrayUsed: false, pitch: null
      };
      store.set('bistro.lastPlate', histEntry);
      store.set('bistro.history', [histEntry, ...getHistory()].slice(0, 20));
      const syncFlags = () => {
        store.set('bistro.lastPlate', histEntry);
        store.set('bistro.history', getHistory().map(h => h && h.at === histEntry.at ? Object.assign({}, h, { undoTested: histEntry.undoTested, xrayUsed: histEntry.xrayUsed }) : h));
      };

      const mainSt = B.getStation(state.main.stationId);
      sfx && sfx.play(mainSt.sfx || 'sizzle');
      let showUndo = false, showXray = false;
      const modal = document.createElement('div');
      modal.className = 'bs-modal-bg bs-reveal-bg';
      document.body.appendChild(modal);
      modal.innerHTML = `<div class="bs-suspense-card"><div class="bs-suspense-icon"><img src="${art(mainSt.liveSprite || 'bistro-app-pan-top')}" alt=""></div><div class="bs-suspense-text">Plating your meal…</div><div class="bs-suspense-sub">${esc(plate.recipe.title)}</div></div>`;

      function paintReveal() {
        const fxList = [...new Set(plate.allParts.flatMap(p => p.fxKeys))].slice(0, 3);
        const newDiscObjs = newDiscIds.map(id => B.DISCOVERIES.find(d => d.id === id)).filter(Boolean);
        modal.innerHTML = `<div class="bs-reveal-card ${plate.dubious ? 'is-dubious' : 'is-tasty'}"><button type="button" class="bs-x-close" id="bsRevClose" aria-label="Close reveal">✕</button><div class="bs-reveal-banner"><div class="bs-reveal-kicker">${plate.dubious ? '💨 OH NO… A DUBIOUS / SOGGY / MYSTERY DISH!' : plate.recipe.isCombo ? '✨ SIGNATURE BISTRO MEAL!' : '✨ MEAL COMPLETE!'}</div><h2 class="bs-dish-name">${esc(plate.dishName)}</h2></div><div class="bs-reveal-stage"><div class="bs-sunburst-wrap ${plate.dubious ? 'dubious-spin' : ''}"><img class="bs-sunburst" src="${art(plate.dubious ? 'bistro-fx-dubious' : 'bistro-sunburst')}" alt=""></div><div class="bs-hero-meal-comp"><img class="bs-hm-main" src="${art(plate.heroSprite || plate.main.spriteKey)}" alt="">${plate.side ? `<img class="bs-hm-side" src="${art(plate.sideHeroSprite || plate.side.spriteKey)}" alt="">` : ''}${plate.drink ? `<img class="bs-hm-drink" src="${art(plate.drinkHeroSprite || plate.drink.spriteKey)}" alt="">` : ''}${fxList.map((k, i) => `<img class="bs-hp-fx bs-hp-fx-${i}" src="${art(k)}" alt="">`).join('')}</div><img class="bs-chef-react" src="${art(plate.chefMood)}" alt=""></div><div class="bs-pip-strip"><img src="${art('bistro-pip-judge')}" alt=""><div><strong>Pip says:</strong> ${esc(plate.pipLine)}</div></div><div class="bs-stats-row"><div class="bs-stat-box"><span>Aim Match</span><strong>${renderStars(plate.stars.aim)}</strong></div><div class="bs-stat-box"><span>Science Mix</span><strong>${renderStars(plate.stars.science)}</strong></div><div class="bs-stat-box"><span>Creativity</span><strong>${renderStars(plate.stars.creativity)}</strong></div></div><div class="bs-aim-result ${plate.aimRes.ok ? 'good' : 'warn'}">${plate.aimRes.ok ? '✅' : '🎯'} <strong>${esc(plate.aim.title)}:</strong> ${esc(plate.aimRes.note)}</div>${newDiscObjs.length ? `<div class="bs-new-disc-bar">🎉 <strong>New Discovery!</strong>${newDiscObjs.map(d => `<span class="bs-new-disc-chip">${d.emoji} ${esc(d.title)}</span>`).join('')}</div>` : ''}<div class="bs-tool-btns"><button type="button" class="btn ${showUndo ? 'primary' : ''}" id="bsUndoBtn">❄️ Cool It Back Down (Undo Test)</button><button type="button" class="btn ${showXray ? 'primary' : ''}" id="bsXrayBtn">🥽 ${showXray ? 'Hide' : 'Peek with'} X-Ray Goggles</button></div>${showUndo ? `<div class="bs-science-cards">${plate.allParts.slice(0, 4).map(part => `<div class="bs-sci-card ${part.reversible ? 'rev-yes' : 'rev-no'}"><div class="bs-sci-head">${part.reversible ? '↩️ Can Undo!' : '🔒 Cannot Undo'} · ${esc(part.food.name)}</div><p>${esc(part.undoMsg)}</p><div class="bs-mass-note">⚖️ Mass: ${part.massBeforeG} g → ${part.massAfterG} g</div></div>`).join('')}</div>` : ''}${showXray ? `<div class="bs-science-cards">${plate.allParts.slice(0, 4).map(part => `<div class="bs-sci-card bs-xray-card"><div class="bs-sci-head">🥽 Particle View · ${esc(part.food.name)} (${esc(part.changeType)})</div><p><strong>Before:</strong> ${esc(part.particles.before)}<br><strong>After:</strong> ${esc(part.particles.after)}</p><div class="bs-rule-note">💡 ${esc(part.particles.rule)}</div></div>`).join('')}</div>` : ''}<div class="bs-reveal-actions"><button type="button" class="btn primary" id="bsPitchBtn">🎤 Pitch to Chef Pat!</button><button type="button" class="btn" id="bsRevBookBtn">📖 Discovery Book</button><button type="button" class="btn" id="bsCookAgainBtn">🔄 Back to Kitchen</button></div></div>`;
        modal.querySelector('#bsRevClose').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsCookAgainBtn').addEventListener('click', () => modal.remove());
        modal.querySelector('#bsRevBookBtn').addEventListener('click', () => openDiscoveryBook('discoveries'));
        modal.querySelector('#bsUndoBtn').addEventListener('click', () => { showUndo = !showUndo; if (showUndo) { histEntry.undoTested = true; syncFlags(); sfx && sfx.play('tick'); } paintReveal(); });
        modal.querySelector('#bsXrayBtn').addEventListener('click', () => { showXray = !showXray; if (showXray) { histEntry.xrayUsed = true; syncFlags(); sfx && sfx.play('tick'); } paintReveal(); });
        modal.querySelector('#bsPitchBtn').addEventListener('click', () => { modal.remove(); openPitchModal(histEntry, { store, identity, onDone: paint }); });
      }

      activeRevealTimer = setTimeout(() => {
        if (destroyed || !modal.isConnected) return;
        sfx && sfx.play(plate.dubious ? 'dubious' : 'reveal');
        paintReveal();
        paint();
      }, 600);
    }

    function foodImgKey(id) {
      if (id === 'fizzcup') return 'bistro-drink-lemonade';
      if (id === 'berryice') return 'bistro-drink-berryslush';
      return B.getFood(id).sprites.raw;
    }

    function renderShelfHTML(kind, unlocked) {
      const openFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
      const openHIds = new Set(unlocked.unlockedHelpers.map(h => h.id));
      const isFridge = kind === 'fridge';
      const fIds = isFridge ? B.FRIDGE_FOOD_IDS : B.PANTRY_FOOD_IDS;
      const hIds = isFridge ? B.FRIDGE_HELPER_IDS : B.PANTRY_HELPER_IDS;
      const bgKey = isFridge ? 'bistro-bg-fridge' : 'bistro-bg-pantry';

      const inTray = new Set([state.main.foodId, ...(state.main.mixIns || []), state.side.foodId, state.hasDrink ? state.drink.foodId : null]);

      return `
        <div class="bs-shelf-scene ${isFridge ? 'is-fridge' : 'is-pantry'}" style="background-image:url('${art(bgKey)}')">
          <div class="bs-shelf-overlay">
            <div class="bs-shelf-head">
              <div>
                <div class="bs-shelf-kicker">${isFridge ? 'CHILLED FRIDGE' : 'DRY PANTRY SHELVES'}</div>
                <h2>${isFridge ? '🧊 Open Fridge — Grab or Tap to Remove' : '🗄️ Pantry Shelves — Grab or Tap to Remove'}</h2>
              </div>
              <button type="button" class="btn mini" data-scene="hub">← Back to Kitchen</button>
            </div>

            <div class="bs-pick-target-bar">
              <span><strong>Put picked item in:</strong></span>
              <button type="button" class="bs-chip ${pickTarget === 'main' ? 'sel' : ''}" data-ptarget="main">🍽️ Main Base</button>
              <button type="button" class="bs-chip ${pickTarget === 'mixin' ? 'sel' : ''}" data-ptarget="mixin">➕ Mix-In (max 2)</button>
              <button type="button" class="bs-chip ${pickTarget === 'side' ? 'sel' : ''}" data-ptarget="side">🥗 Side</button>
              <button type="button" class="bs-chip ${pickTarget === 'drink' ? 'sel' : ''}" data-ptarget="drink">🥤 Drink</button>
              <button type="button" class="bs-chip ${pickTarget === 'helper' ? 'sel' : ''}" data-ptarget="helper">🧪 Helper</button>
            </div>

            <div class="bs-shelf-grid">
              ${fIds.map(id => {
                const f = B.getFood(id);
                const open = openFoodIds.has(id);
                const picked = inTray.has(id);
                const imgKey = foodImgKey(id);
                return `<button type="button" class="bs-shelf-item ${open ? '' : 'locked'} ${picked ? 'in-tray' : ''}" data-pick-food="${id}" ${open ? '' : 'disabled'} title="${esc(open ? (picked ? `Tap to remove ${f.name}` : f.tagline) : `Complete Class ${f.unlockClass} to unlock!`)}">
                  <img src="${art(imgKey)}" alt="${esc(f.name)}">
                  <span class="bs-si-name">${esc(B.DISH_LABELS[id] && ['fizzcup','berryice'].includes(id) ? B.DISH_LABELS[id] : f.name)}</span>
                  <small>${open ? (picked ? '✓ On tray ✕' : `${DIET_META[f.diet].emoji} Grab`) : `🔒 Cl.${f.unlockClass}`}</small>
                </button>`;
              }).join('')}
            </div>

            <div class="bs-shelf-sub">Helpers &amp; Mix-Ins in the ${isFridge ? 'Door' : 'Spice Rack'}:</div>
            <div class="bs-chip-row bs-helper-shelf">
              ${hIds.map(id => {
                const h = B.getHelper(id);
                const open = openHIds.has(id);
                const active = state.main.helperId === id || state.side.helperId === id || state.drink.helperId === id;
                const lbl = id === 'lemon' ? 'Lemon Juice' : h.label;
                const prefix = open ? (id === 'lemon' ? (active ? '✓ ' : '') : `${h.emoji} `) : '🔒 ';
                return `<button type="button" class="bs-chip bs-h-pill ${active ? 'sel' : ''} ${open ? '' : 'locked'}" data-pick-helper="${id}" ${open ? '' : 'disabled'} title="${esc(active ? `Tap to remove ${h.label}` : h.desc)}">${prefix}${esc(lbl)}${open ? (active ? ' ✕' : '') : ` (Cl.${h.unlockClass})`}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    function renderMealRailHTML(recipePreview, mainPreview, lastPlate) {
      const totalC = activeSlots().length;
      const doneC = cookedCount();
      const allReady = allCoursesReady();
      const mainItems = [
        { rmKind: 'food', id: state.main.foodId, label: B.getFood(state.main.foodId).name, img: foodImgKey(state.main.foodId), role: 'Base' },
        ...(state.main.mixIns || []).map(id => ({ rmKind: 'mixin', id, label: B.getFood(id).name, img: foodImgKey(id), role: 'Mix-In' }))
      ];
      const mainDone = !!state.slotCooked.main;
      const sideDone = !!state.slotCooked.side;
      const drinkDone = !!state.slotCooked.drink;
      const mainStLabel = B.getStation(state.main.stationId).label;
      const sideStLabel = B.getStation(state.side.stationId).label;
      const sideLabel = B.DISH_LABELS[state.side.foodId] || B.getFood(state.side.foodId).name;
      const drinkLabel = B.DISH_LABELS[state.drink.foodId] || B.getFood(state.drink.foodId).name;
      const activeTicket = shift.active ? getActiveTicket() : null;

      const openSlot = (stationSlot === 'drink' && !state.hasDrink) ? 'main' : stationSlot;
      const mainOpen = openSlot === 'main';
      const sideOpen = openSlot === 'side';
      const drinkOpen = state.hasDrink && openSlot === 'drink';
      const mainSummary = mainItems.map(i => i.label).join(' + ');

      return `
        <aside class="bs-picked-rail bs-meal-rail" aria-label="Your current meal and ingredients">
          ${activeTicket ? (() => {
            const kLbl = activeTicket.kind === 'critic' ? '⭐ Critic' : activeTicket.kind === 'diet' ? '🥗 Constraint' : activeTicket.kind === 'science' ? '🧪 Science Clue' : '🍽 Specific';
            return `
            <div class="bs-active-ticket ${activeTicket.kind === 'critic' ? 'is-critic' : ''}">
              <img src="${art(activeTicket.customer.img)}" alt="${esc(activeTicket.customer.name)}">
              <div class="bs-at-body">
                <div class="bs-at-kicker">ORDER #${activeTicket.ticketNum} · ${esc(activeTicket.customer.name.toUpperCase())}</div>
                <div class="bs-at-quote">“${esc(activeTicket.requestText)}”</div>
                <div class="bs-at-meta">${kLbl} · ${esc(activeTicket.shortTitle)}</div>
              </div>
            </div>`;
          })() : ''}
          <div class="bs-meal-hero">
            <img src="${art(recipePreview.heroSprite || mainPreview.spriteKey)}" alt="${esc(recipePreview.title)}">
            <div class="bs-mh-text">
              <div class="bs-pt-kicker">${mainPreview.dubious ? '💨 OVER-COOKED' : recipePreview.isWeird ? '🤪 WEIRD COMBO' : recipePreview.isCombo ? '✨ SIGNATURE DISH' : 'CURRENTLY MAKING'}</div>
              <div class="bs-pt-title">${esc(recipePreview.title)}</div>
              <div class="bs-mh-prog">${doneC} of ${totalC} ready</div>
            </div>
          </div>

          <select class="bs-aim-sel bs-rail-aim" id="bsAimSel" aria-label="Choose Bistro Aim">
            ${B.AIMS.map(a => `<option value="${a.id}" ${state.aimId === a.id ? 'selected' : ''}>${a.emoji} Aim: ${esc(a.title)}</option>`).join('')}
          </select>

          <div class="bs-course-box bs-course-acc ${mainOpen ? 'is-active is-open' : 'is-collapsed'} ${mainDone ? 'is-done' : ''}">
            <button type="button" class="bs-course-head" data-cook-slot="main" aria-expanded="${mainOpen}" title="${mainOpen ? 'Focused on Main Dish' : 'Open Main Dish ingredients'}">
              <span class="bs-acc-left">
                <span class="bs-acc-caret" aria-hidden="true">${mainOpen ? '▾' : '▸'}</span>
                ${!mainOpen ? `<img class="bs-acc-thumb" src="${art(foodImgKey(state.main.foodId))}" alt="">` : ''}
                <span class="bs-acc-title">
                  <strong>🍽️ Main Dish</strong>
                  ${!mainOpen ? `<small class="bs-acc-sum">${esc(mainSummary)}</small>` : ''}
                </span>
              </span>
              <span class="bs-course-status ${mainDone ? 'done' : 'todo'}">${mainDone ? `✓ ${esc(mainStLabel)}` : (mainOpen ? 'Focusing' : 'Open')}</span>
            </button>
            ${mainOpen ? `
              <div class="bs-acc-body">
                <div class="bs-rail-grid">
                  ${mainItems.map(it => `
                    <button type="button" class="bs-rail-item" data-rail-rm="${esc(it.rmKind)}" data-rail-id="${esc(it.id)}" title="Tap to remove ${esc(it.label)}">
                      <span class="bs-rail-x" aria-hidden="true">✕</span>
                      <img src="${art(it.img)}" alt="${esc(it.label)}">
                      <span class="bs-rail-name">${esc(it.label)}</span>
                      <small>${esc(it.role)}</small>
                    </button>
                  `).join('')}
                </div>
                ${state.main.chainedFrom === 'bowl' ? `<div class="bs-pt-chain" style="align-self:flex-start">🥣 Mixer → ${state.main.stationId === 'pan' ? 'Pan' : state.main.stationId === 'oven' ? 'Oven' : esc(mainStLabel)}</div>` : ''}
                ${state.main.helperId !== 'none' ? `<div class="bs-rail-flavors"><button type="button" class="bs-flavor-chip" data-rm-helper="main" title="Tap to remove">${esc(B.helperFlavorBadge(state.main.helperId, state.main.stationId))} ✕</button></div>` : ''}
              </div>
            ` : ''}
          </div>

          <div class="bs-course-box bs-course-acc ${sideOpen ? 'is-active is-open' : 'is-collapsed'} ${sideDone ? 'is-done' : ''}">
            <button type="button" class="bs-course-head" data-cook-slot="side" aria-expanded="${sideOpen}" title="${sideOpen ? 'Focused on Side Dish' : 'Open Side Dish ingredients'}">
              <span class="bs-acc-left">
                <span class="bs-acc-caret" aria-hidden="true">${sideOpen ? '▾' : '▸'}</span>
                ${!sideOpen ? `<img class="bs-acc-thumb" src="${art(foodImgKey(state.side.foodId))}" alt="">` : ''}
                <span class="bs-acc-title">
                  <strong>🥗 Side Dish</strong>
                  ${!sideOpen ? `<small class="bs-acc-sum">${esc(sideLabel)}</small>` : ''}
                </span>
              </span>
              <span class="bs-course-status ${sideDone ? 'done' : 'todo'}">${sideDone ? `✓ ${esc(sideStLabel)}` : (sideOpen ? 'Focusing' : 'Open')}</span>
            </button>
            ${sideOpen ? `
              <div class="bs-acc-body">
                <div class="bs-rail-single">
                  <button type="button" class="bs-rail-item" data-rail-rm="side" data-rail-id="${esc(state.side.foodId)}" title="Tap to swap ${esc(sideLabel)}">
                    <span class="bs-rail-x" aria-hidden="true">✕</span>
                    <img src="${art(foodImgKey(state.side.foodId))}" alt="${esc(sideLabel)}">
                    <span class="bs-rail-name">${esc(sideLabel)}</span>
                  </button>
                  ${state.side.helperId !== 'none' ? `<button type="button" class="bs-flavor-chip" data-rm-helper="side" title="Tap to remove">${esc(B.helperFlavorBadge(state.side.helperId, state.side.stationId))} ✕</button>` : ''}
                </div>
              </div>
            ` : ''}
          </div>

          <div class="bs-course-box bs-course-acc ${drinkOpen ? 'is-active is-open' : 'is-collapsed'} ${state.hasDrink && drinkDone ? 'is-done' : ''}">
            <div class="bs-course-head-row">
              <button type="button" class="bs-course-head is-inline" data-cook-slot="drink" aria-expanded="${drinkOpen}" ${state.hasDrink ? '' : 'disabled'}>
                <span class="bs-acc-left">
                  ${state.hasDrink ? `<span class="bs-acc-caret" aria-hidden="true">${drinkOpen ? '▾' : '▸'}</span>` : ''}
                  ${state.hasDrink && !drinkOpen ? `<img class="bs-acc-thumb" src="${art(foodImgKey(state.drink.foodId))}" alt="">` : ''}
                  <span class="bs-acc-title">
                    <strong>🥤 Drink</strong>
                    ${state.hasDrink && !drinkOpen ? `<small class="bs-acc-sum">${esc(drinkLabel)}${drinkDone ? ' · ✓ Ready' : ''}</small>` : ''}
                  </span>
                </span>
              </button>
              <button type="button" class="bs-pt-chip ${state.hasDrink ? '' : 'is-off'}" id="bsToggleDrink">${state.hasDrink ? 'Remove' : '+ Add Drink'}</button>
            </div>
            ${state.hasDrink && drinkOpen ? `
              <div class="bs-acc-body">
                <div class="bs-rail-single">
                  <button type="button" class="bs-rail-item" data-rail-rm="drink" data-rail-id="${esc(state.drink.foodId)}" title="Tap to remove ${esc(drinkLabel)}">
                    <span class="bs-rail-x" aria-hidden="true">✕</span>
                    <img src="${art(foodImgKey(state.drink.foodId))}" alt="${esc(drinkLabel)}">
                    <span class="bs-rail-name">${esc(drinkLabel)}</span>
                  </button>
                  <div class="bs-drink-side-btns">
                    <button type="button" class="btn mini ${drinkDone ? 'good' : ''}" id="bsMarkDrinkBtn">${drinkDone ? '✓ Ready!' : '✓ Pour & Ready'}</button>
                    ${state.drink.helperId !== 'none' ? `<button type="button" class="bs-flavor-chip" data-rm-helper="drink" title="Tap to remove">${esc(B.helperFlavorBadge(state.drink.helperId, state.drink.stationId))} ✕</button>` : ''}
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="bs-rail-actions">
            <button type="button" class="btn primary bs-cook-btn ${allReady ? 'bs-ready-pulse' : ''}" id="bsCookBtn">${activeTicket ? `🔔 Serve to ${esc(activeTicket.customer.name)}!` : allReady ? '🎉 Serve Full Meal!' : '🍽️ Serve Now!'}</button>
            <div class="bs-rail-sub-btns">
              <button type="button" class="btn mini" id="bsSurpriseBtn">🎲 Surprise</button>
              <button type="button" class="btn mini bs-reset-dish-btn" id="bsResetDishBtn">↺ Reset Dish</button>
            </div>
            ${lastPlate ? `<button type="button" class="btn mini bs-card-btn" id="bsTastingCardBtn" style="width:100%">📄 Tasting Card PDF</button>` : ''}
          </div>
        </aside>
      `;
    }

    function renderHubHTML(unlocked) {
      const openStIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const allReady = allCoursesReady();
      const doneC = cookedCount();
      const totalC = activeSlots().length;
      const nxt = nextUncookedSlot(null) || 'main';
      const nxtLabel = nxt === 'main' ? `Main (${B.getFood(state.main.foodId).name})` : nxt === 'side' ? `Side (${B.DISH_LABELS[state.side.foodId] || B.getFood(state.side.foodId).name})` : `Drink (${B.DISH_LABELS[state.drink.foodId] || B.getFood(state.drink.foodId).name})`;
      const stepMsg = allReady
        ? `🎉 <strong>All ${totalC} dishes ready!</strong> Press <strong>Serve Full Meal!</strong> on the right →`
        : doneC === 0
          ? `<strong>Step 1:</strong> Grab ingredients from Fridge/Pantry → <strong>cook Main, Side${state.hasDrink ? ' & Drink' : ''} one at a time!</strong>`
          : `✅ <strong>${doneC} of ${totalC} ready!</strong> Next: pick an appliance to cook your <strong>${esc(nxtLabel)}</strong>`;

      const hotspots = [
        { id: 'fridge', label: 'Fridge',  emoji: '🧊', x: 10, y: 55, open: true, scene: 'fridge' },
        { id: 'pantry', label: 'Pantry',  emoji: '🗄️', x: 28, y: 42, open: true, scene: 'pantry' },
        { id: 'bowl',   label: 'Mixer',   emoji: '🥣', x: 43, y: 44, open: openStIds.has('bowl'), st: 'bowl', cl: 3 },
        { id: 'board',  label: 'Board',   emoji: '🔪', x: 55, y: 53, open: openStIds.has('board'), st: 'board', cl: 1 },
        { id: 'pan',    label: 'Pan',     emoji: '🍳', x: 66, y: 46, open: openStIds.has('pan'), st: 'pan', cl: 1 },
        { id: 'pot',    label: 'Pot',     emoji: '🍲', x: 75, y: 41, open: openStIds.has('pot'), st: 'pot', cl: 2 },
        { id: 'oven',   label: 'Oven',    emoji: '🔥', x: 88, y: 60, open: openStIds.has('oven'), st: 'oven', cl: 4 }
      ];

      return `
        <div class="bs-hub-wrap">
          <div class="bs-hub-top-note ${allReady ? 'is-ready' : ''}">
            <span>${stepMsg}</span>
            ${!allReady ? `<span class="bs-slot-pill">Cooking now: <strong>${nxt === 'main' ? '🍽️ Main' : nxt === 'side' ? '🥗 Side' : '🥤 Drink'}</strong></span>` : ''}
          </div>
          <div class="bs-hub-scene" style="background-image:url('${art('bistro-hub-kitchen')}')">
            ${hotspots.map(h => `
              <button type="button" class="bs-hub-spot ${h.open ? '' : 'locked'}" style="left:${h.x}%;top:${h.y}%" aria-label="${esc(h.label)}" ${h.scene ? `data-scene="${h.scene}"` : `data-go-station="${h.st}"`} ${h.open ? '' : 'disabled'} title="${h.open ? `Open ${h.label}` : `Complete Class ${h.cl} to unlock!`}">
                <span class="bs-hs-emoji">${h.open ? h.emoji : '🔒'}</span>
                <span class="bs-hs-label">${esc(h.label)}${h.open ? '' : ` Cl.${h.cl}`}</span>
                ${h.st && h.open ? `<span class="bs-live-badge is-empty bs-hub-badge" data-live-badge="${h.st}"></span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    function paint() {
      if (destroyed) return;
      destroyStation();
      const { user, unlocked } = getProgress();
      ensureUnlockedSelection(unlocked);
      const discs = getDiscoveries();
      const lastPlate = getLastPlate();
      const canEnter = unlocked.bistroOpen || state.openedAnyway;
      const newCrate = canEnter ? checkNewCrate(unlocked) : null;

      if (!canEnter) {
        host.innerHTML = `<div class="bs-hero-banner" style="background-image:url('${art('bistro-hub-kitchen')}')"><div class="bs-hero-scrim"><div class="bs-lock-card"><img src="${art('bistro-pat-skeptic')}" alt="Chef Pat"><div><h2>🔒 Chef Pat’s Secret Bistro</h2><p>Finish <strong>Class 1: The Pantry</strong> to unlock the Bistro — then unlock more ingredients and stations after every class!</p><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button type="button" class="btn primary" id="bsGoClass1Btn">🚀 Start Class 1: The Pantry</button><button type="button" class="btn" id="bsOpenAnywayBtn">Open Bistro anyway</button></div></div></div></div></div>`;
        host.querySelector('#bsGoClass1Btn')?.addEventListener('click', () => onOpenClass('class1_pantry'));
        host.querySelector('#bsOpenAnywayBtn')?.addEventListener('click', () => { state.openedAnyway = true; saveState(); paint(); });
        return;
      }

      const mainPreview = B.simulatePiece(state.main);
      const mixPreview = (state.main.mixIns || []).filter(id => id !== state.main.foodId).map(id => B.simulatePiece(Object.assign({}, state.main, { foodId: id })));
      const recipePreview = B.resolveMainRecipe(mainPreview, mixPreview);
      const openStIds = new Set(unlocked.unlockedStations.map(s => s.id));
      const soundMuted = sfx ? sfx.isMuted() : true;
      const lastPitchRes = lastPlate && lastPlate.pitch ? lastPlate.pitch.result : null;

      const sceneHTML = scene === 'fridge' ? renderShelfHTML('fridge', unlocked)
        : scene === 'pantry' ? renderShelfHTML('pantry', unlocked)
        : scene === 'station' ? `<div id="bsInlineStationHost"></div>`
        : renderHubHTML(unlocked);

      host.innerHTML = `
        <div class="bs-shell">
          <div class="bs-compact-banner">
            <div class="bs-hero-title-wrap">
              <img class="bs-hero-pat" src="${art('bistro-pat-kiss')}" alt="Chef Pat" style="width:46px;height:46px">
              <div>
                <div class="bs-kicker" style="color:#ffd45e">Chef Pat’s Interactive Bistro</div>
                <h1 style="margin:0;font-size:1.25rem;color:#fffaf0">Explore, Grab, Drag &amp; Cook!</h1>
              </div>
            </div>
            <div class="bs-hero-actions">
              ${shift.active
                ? `<span class="bs-stat-pill bs-pace-pill">${shift.pace === 'rush' ? '🔥 Rush' : '🌿 Relaxed'}</span>
                   <button type="button" class="btn mini bs-end-shift-btn" id="bsEndShiftBtn">🏁 End Shift</button>`
                : `<button type="button" class="btn mini bs-shift-btn" id="bsOpenShiftBtn">🔔 Open the Bistro!</button>`}
              <span class="bs-stat-pill">🧺 ${unlocked.unlockedFoods.length}/${B.FOODS.length} Foods</span>
              <button type="button" class="btn mini" id="bsHowBtn">? How to do this</button>
              <button type="button" class="btn mini" id="bsBookBtn">📖 Discoveries (${discs.length}/${B.DISCOVERIES.length})</button>
              ${lastPlate && !shift.active ? `<button type="button" class="btn mini bs-quick-pitch" id="bsPitchLatestBtn">🎤 ${lastPitchRes ? `Verdict (${lastPitchRes.score}/6)` : 'Pitch Latest Plate'}</button>` : ''}
              <button type="button" class="btn mini ${soundMuted ? '' : 'primary'}" id="bsSfxToggle">${soundMuted ? '🔇 Sound Off' : '🔊 Sound On'}</button>
              ${user.teacher ? `<button type="button" class="btn mini" id="bsTeacherUnlockBtn">${unlocked.unlockAll ? '🔒 Normal Unlocks' : '🔓 Unlock All'}</button>` : ''}
            </div>
          </div>

          ${shift.active ? (() => {
            const totalStars = shift.served.reduce((acc, r) => acc + (r.score ? r.score.stars : 0), 0);
            const curT = getActiveTicket();
            return `
            <div class="bs-pass-bar ${shift.kitchenClosed ? 'is-closed' : ''}">
              <div class="bs-pass-left">
                <div class="bs-clock-box ${shift.kitchenClosed ? 'is-closed' : ''} ${shift.timeLeftSec <= 20 ? 'is-urgent' : ''}" id="bsShiftClock">${formatClock(shift.timeLeftSec)}</div>
                <div class="bs-pass-meta">
                  <div class="bs-status-pill ${shift.kitchenClosed ? 'is-closed' : ''}" id="bsShiftStatusPill">${shift.kitchenClosed ? '🔔 KITCHEN CLOSED — Finish open orders!' : '🟢 OPEN · Orders rolling in'}</div>
                  <div class="bs-pass-tally">Served: <strong>${shift.served.length}</strong> · Stars: <strong>⭐ ${totalStars}</strong></div>
                </div>
              </div>
              <div class="bs-pass-tickets">
                ${shift.openTickets.map(t => `
                  <button type="button" class="bs-ticket-chip ${curT && t.uid === curT.uid ? 'cur' : ''} ${t.kind === 'critic' ? 'is-critic' : ''}" data-pick-ticket="${esc(t.uid)}" title="Work on ${esc(t.customer.name)}'s order">
                    <img src="${art(t.customer.img)}" alt="${esc(t.customer.name)}">
                    <span class="bs-tc-text">
                      <strong>#${t.ticketNum} ${esc(t.customer.name)}</strong>
                      <small>${esc(t.shortTitle)}</small>
                    </span>
                  </button>
                `).join('')}
                ${!shift.openTickets.length ? `<div class="bs-pass-empty">${shift.kitchenClosed ? 'All clear! Closing up…' : 'Next customer arriving…'}</div>` : ''}
              </div>
            </div>`;
          })() : ''}

          <div class="bs-scene-nav">
            <button type="button" class="bs-snav ${scene === 'hub' ? 'cur' : ''}" data-scene="hub">🏠 Kitchen</button>
            <button type="button" class="bs-snav ${scene === 'fridge' ? 'cur' : ''}" data-scene="fridge">🧊 Fridge</button>
            <button type="button" class="bs-snav ${scene === 'pantry' ? 'cur' : ''}" data-scene="pantry">🗄️ Pantry</button>
            <button type="button" class="bs-snav ${scene === 'station' && stationId === 'board' ? 'cur' : ''}" data-go-station="board">🔪 Board <span class="bs-live-badge is-empty" data-live-badge="board"></span></button>
            <button type="button" class="bs-snav ${scene === 'station' && stationId === 'bowl' ? 'cur' : ''} ${openStIds.has('bowl') ? '' : 'locked'}" data-go-station="bowl" ${openStIds.has('bowl') ? '' : 'disabled'}>${openStIds.has('bowl') ? '🥣' : '🔒'} Mixer <span class="bs-live-badge is-empty" data-live-badge="bowl"></span></button>
            <button type="button" class="bs-snav ${scene === 'station' && stationId === 'pan' ? 'cur' : ''}" data-go-station="pan">🍳 Pan <span class="bs-live-badge is-empty" data-live-badge="pan"></span></button>
            <button type="button" class="bs-snav ${scene === 'station' && stationId === 'pot' ? 'cur' : ''} ${openStIds.has('pot') ? '' : 'locked'}" data-go-station="pot" ${openStIds.has('pot') ? '' : 'disabled'}>${openStIds.has('pot') ? '🍲' : '🔒'} Pot <span class="bs-live-badge is-empty" data-live-badge="pot"></span></button>
            <button type="button" class="bs-snav ${scene === 'station' && stationId === 'oven' ? 'cur' : ''} ${openStIds.has('oven') ? '' : 'locked'}" data-go-station="oven" ${openStIds.has('oven') ? '' : 'disabled'}>${openStIds.has('oven') ? '🔥' : '🔒'} Oven <span class="bs-live-badge is-empty" data-live-badge="oven"></span></button>
          </div>

          <div class="bs-workspace">
            <div class="bs-scene-frame">${sceneHTML}</div>
            ${renderMealRailHTML(recipePreview, mainPreview, lastPlate)}
          </div>
        </div>
      `;

      function openBistroCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'bistro_hub',
          store,
          force,
          kicker: 'WELCOME TO CHEF PAT’S SECRET BISTRO',
          title: 'How the walk-around kitchen works',
          subtitle: 'Grab real food from the Fridge or Pantry, cook each dish one at a time, then pitch your full meal!',
          initialStatus: '👆 Tap the pulsing <strong>3. Cook It</strong> card below to complete the kitchen loop!',
          renderBody: (chHost, api) => {
            let tried = false;
            const paint = () => {
              chHost.innerHTML = `
                <div class="wab-coach-demo-box">
                  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px;text-align:center">
                    <div style="border:2px solid #2b2118;border-radius:12px;padding:9px 8px;background:#eef8fc">
                      <div style="font-size:1.5rem">🧊 🗄️</div>
                      <strong style="font-size:.9rem">1. Fridge &amp; Pantry</strong>
                      <div style="font-size:.82rem;color:#334155">Grab ingredients</div>
                    </div>
                    <div style="border:2px solid #2b2118;border-radius:12px;padding:9px 8px;background:#fff4d8">
                      <div style="font-size:1.5rem">🧺</div>
                      <strong style="font-size:.9rem">2. Your Meal Rail</strong>
                      <div style="font-size:.82rem;color:#334155">Always on the right</div>
                    </div>
                    <button type="button" id="bsCoachPanBtn" style="border:2.5px solid ${tried ? '#1d7f55' : '#c2700c'};border-radius:12px;padding:9px 8px;background:${tried ? '#e3f9ec' : '#fff8e1'};cursor:pointer;font:inherit" class="${tried ? '' : 'wab-step-pulse'}">
                      <div style="font-size:1.5rem">🍳 🍲 🔥</div>
                      <strong style="font-size:.9rem">3. Cook It ${tried ? '✓' : '← Tap!'}</strong>
                      <div style="font-size:.82rem;color:#334155">One dish at a time</div>
                    </button>
                    <div style="border:2px solid #2b2118;border-radius:12px;padding:9px 8px;background:#f8effc">
                      <div style="font-size:1.5rem">🎤 📄</div>
                      <strong style="font-size:.9rem">4. Pitch &amp; PDF</strong>
                      <div style="font-size:.82rem;color:#334155">Earn Pat’s stamp</div>
                    </div>
                  </div>
                  ${tried ? '<div class="wab-demo-note good"><strong>You’re the chef!</strong> The right-hand panel always shows what you are making, each course’s status, and a <strong>↺ Reset Dish</strong> button. Cook your Main, Side, and optional Drink one at a time — once everything is ready, the full meal pops up!</div>' : ''}
                </div>`;
              chHost.querySelector('#bsCoachPanBtn')?.addEventListener('click', () => {
                tried = true;
                api.setDone(true, '✅ Kitchen loop unlocked! Finish more classes to open new crates — press <strong>Got it — start!</strong>');
                paint();
              });
            };
            paint();
          }
        });
      }

      // Bind global controls
      host.querySelector('#bsHowBtn')?.addEventListener('click', () => openBistroCoach(true));
      host.querySelector('#bsSfxToggle')?.addEventListener('click', () => { sfx && sfx.toggle(); paint(); });
      if (canEnter && !newCrate && !shift.active && scene === 'hub' && host.isConnected && !document.querySelector('.bs-scorecard-modal, .bs-pitch-bg, .bs-shift-modal')) {
        setTimeout(() => { if (!destroyed && !shift.active && scene === 'hub' && host.isConnected && !document.querySelector('.bs-scorecard-modal, .bs-pitch-bg, .bs-shift-modal')) openBistroCoach(false); }, 160);
      }
      host.querySelector('#bsBookBtn')?.addEventListener('click', () => openDiscoveryBook('discoveries'));
      host.querySelector('#bsPitchLatestBtn')?.addEventListener('click', () => { const l = getLastPlate(); if (l) openPitchModal(l, { store, identity, onDone: paint }); });
      host.querySelector('#bsTastingCardBtn')?.addEventListener('click', () => openTastingCard('student', { store, identity }));
      host.querySelector('#bsTeacherUnlockBtn')?.addEventListener('click', () => {
        const next = !store.get('bistro.unlockAll', false);
        store.set('bistro.unlockAll', next);
        toast(next ? 'All 16 foods & all stations unlocked!' : 'Reset to normal Class 1–6 unlocks.', 'info');
        paint();
      });
      host.querySelector('#bsAimSel')?.addEventListener('change', e => { state.aimId = e.target.value; saveState(); paint(); });
      host.querySelector('#bsToggleDrink')?.addEventListener('click', () => {
        state.hasDrink = !state.hasDrink;
        if (state.hasDrink) {
          stationSlot = 'drink';
        } else {
          state.slotCooked.drink = false;
          if (stationSlot === 'drink') stationSlot = 'main';
        }
        sfx && sfx.play('tick'); saveState(); paint();
      });
      host.querySelector('#bsMarkDrinkBtn')?.addEventListener('click', () => {
        state.slotCooked.drink = !state.slotCooked.drink;
        sfx && sfx.play(state.slotCooked.drink ? 'unlock' : 'tick');
        saveState();
        if (state.slotCooked.drink && allCoursesReady()) {
          openRevealModal(B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null));
          return;
        }
        if (state.slotCooked.drink) {
          toast('Drink poured & ready! Finish your remaining dish(es) to serve.', 'good');
          const nxt = nextUncookedSlot('drink');
          if (nxt) stationSlot = nxt;
        }
        paint();
      });
      host.querySelectorAll('[data-cook-slot]').forEach(b => b.addEventListener('click', () => {
        const targetSlot = b.dataset.cookSlot;
        if (targetSlot === 'drink' && !state.hasDrink) return;
        stationSlot = targetSlot;
        sfx && sfx.play('tick');
        paint();
      }));
      host.querySelector('#bsResetDishBtn')?.addEventListener('click', resetDish);
      host.querySelectorAll('[data-rm-mixin]').forEach(b => b.addEventListener('click', () => {
        state.main.mixIns = (state.main.mixIns || []).filter(x => x !== b.dataset.rmMixin);
        if (!state.main.mixIns.length) delete state.main.chainedFrom;
        state.slotCooked.main = false;
        sfx && sfx.play('tick');
        saveState(); paint();
      }));
      host.querySelectorAll('[data-rm-helper]').forEach(b => b.addEventListener('click', () => {
        const sl = b.dataset.rmHelper;
        state[sl].helperId = 'none';
        state.slotCooked[sl] = false;
        sfx && sfx.play('tick');
        saveState(); paint();
      }));
      host.querySelectorAll('[data-rail-rm]').forEach(b => b.addEventListener('click', () => {
        const rk = b.dataset.railRm;
        const rid = b.dataset.railId;
        if (rk === 'mixin') {
          state.main.mixIns = (state.main.mixIns || []).filter(x => x !== rid);
          if (!state.main.mixIns.length) delete state.main.chainedFrom;
          state.slotCooked.main = false;
          toast(`Removed ${B.getFood(rid).name} from Mix-Ins!`, 'info');
        } else if (rk === 'drink') {
          state.hasDrink = false;
          state.slotCooked.drink = false;
          toast(`Removed ${B.DISH_LABELS[rid] || B.getFood(rid).name} from Drink!`, 'info');
        } else if (rk === 'side') {
          const fallback = rid === 'apple' ? 'potato' : 'apple';
          state.side.foodId = fallback;
          state.slotCooked.side = false;
          toast(`Swapped Side off ${B.DISH_LABELS[rid] || B.getFood(rid).name} → ${B.DISH_LABELS[fallback] || B.getFood(fallback).name}.`, 'info');
        } else {
          removeFoodFromTray(rid);
        }
        sfx && sfx.play('tick');
        saveState(); paint();
      }));

      host.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => {
        scene = b.dataset.scene; sfx && sfx.play('tick'); paint();
      }));
      host.querySelectorAll('[data-go-station]').forEach(b => b.addEventListener('click', () => {
        stationId = b.dataset.goStation; scene = 'station'; sfx && sfx.play('tick'); paint();
      }));
      host.querySelectorAll('[data-ptarget]').forEach(b => b.addEventListener('click', () => {
        pickTarget = b.dataset.ptarget;
        if (pickTarget === 'side') stationSlot = 'side';
        else if (pickTarget === 'drink' && state.hasDrink) stationSlot = 'drink';
        else if (pickTarget === 'main' || pickTarget === 'mixin') stationSlot = 'main';
        paint();
      }));
      host.querySelectorAll('[data-pick-food]').forEach(b => b.addEventListener('click', () => addIngredientToTray('food', b.dataset.pickFood)));
      host.querySelectorAll('[data-pick-helper]').forEach(b => b.addEventListener('click', () => addIngredientToTray('helper', b.dataset.pickHelper)));

      host.querySelector('#bsOpenShiftBtn')?.addEventListener('click', () => openShiftSetupModal());
      host.querySelector('#bsEndShiftBtn')?.addEventListener('click', () => endShiftAndShowScorecard(false));
      host.querySelectorAll('[data-pick-ticket]').forEach(b => b.addEventListener('click', () => {
        shift.activeTicketUid = b.dataset.pickTicket;
        sfx && sfx.play('tick');
        paint();
      }));

      host.querySelector('#bsCookBtn')?.addEventListener('click', () => {
        const plate = B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null);
        if (shift.active) serveCurrentTicket(plate);
        else openRevealModal(plate);
      });
      host.querySelector('#bsSurpriseBtn')?.addEventListener('click', () => {
        const openIds = new Set(unlocked.unlockedFoods.map(f => f.id));
        const pick = arr => arr[Math.floor(Math.random() * arr.length)];
        const baseId = pick(B.MAIN_BASE_IDS.filter(id => openIds.has(id)));
        const mPool = B.MIXIN_IDS.filter(id => openIds.has(id) && id !== baseId);
        const mSt = pick(unlocked.unlockedStations);
        state.main = { foodId: baseId, role: 'main', mixIns: mPool.length ? [pick(mPool)] : [], stationId: mSt.id, prepId: pick(B.getFood(baseId).prepOptions), helperId: pick(unlocked.unlockedHelpers).id, heatId: mSt.usesHeat ? 'medium' : 'off', timeId: '300' };
        const sId = pick(B.SIDE_IDS.filter(id => openIds.has(id)));
        state.side = { foodId: sId, role: 'side', stationId: 'pan', prepId: 'chopped', helperId: 'none', heatId: 'medium', timeId: '300' };
        state.hasDrink = true;
        state.drink = { foodId: pick(B.DRINK_IDS.filter(id => openIds.has(id))), role: 'side', stationId: 'air', prepId: 'whole', helperId: 'none', heatId: 'off', timeId: '60' };
        state.slotCooked = freshSlotCooked();
        Object.keys(bgJobs).forEach(k => delete bgJobs[k]);
        stationSlot = 'main';
        sfx && sfx.play('unlock'); saveState(); paint();
        toast('Chef Pat loaded a surprise meal! Cook each course one at a time.', 'info');
      });

      // Mount inline interactive appliance scene!
      if (scene === 'station') {
        const stHost = host.querySelector('#bsInlineStationHost');
        if (stHost) {
          const slotLabel = stationSlot === 'main' ? 'Main Dish' : stationSlot === 'side' ? 'Side Dish' : 'Drink';
          const remaining = activeSlots().filter(k => k !== stationSlot && !state.slotCooked[k]);
          activeStationCtrl = mountStationBench(stHost, {
            cfg: state[stationSlot],
            stationId,
            currentSlot: stationSlot,
            slotLabel,
            slotCooked: state.slotCooked,
            isLastCourse: remaining.length === 0,
            openStationIds: openStIds,
            initialJob: bgJobs[stationId] || null,
            onSyncJob: (sid, snap) => {
              if (snap) bgJobs[sid] = snap;
              else delete bgJobs[sid];
              updateLiveBadges();
            },
            onSlotChange: (nextSlot) => { stationSlot = nextSlot; paint(); },
            onBack: () => { scene = 'hub'; paint(); },
            onChainStation: (nextSt, nextCfg) => {
              state[stationSlot] = Object.assign({}, state[stationSlot], nextCfg);
              state.slotCooked[stationSlot] = false;
              stationId = nextSt;
              scene = 'station';
              saveState();
              paint();
            },
            onFinish: (updated) => {
              state[stationSlot] = Object.assign({}, state[stationSlot], updated);
              state.slotCooked[stationSlot] = true;
              delete bgJobs[stationId];
              saveState();
              if (allCoursesReady()) {
                const plate = B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null);
                if (shift.active) serveCurrentTicket(plate);
                else openRevealModal(plate);
              } else {
                const doneName = slotLabel;
                const nxt = nextUncookedSlot(stationSlot);
                if (nxt) stationSlot = nxt;
                const nxtName = nxt === 'main' ? 'Main Dish' : nxt === 'side' ? 'Side Dish' : 'Drink';
                toast(`✓ ${doneName} ready! Next up: ${nxtName}.`, 'good');
                scene = 'hub';
                paint();
              }
            }
          });
        }
      }

      updateLiveBadges();
      if (newCrate) setTimeout(() => { if (!destroyed) showCrateModal(newCrate); }, 180);
    }

    paint();

    const api = {
      refresh: paint,
      getState: () => state,
      setScene: (sc, st) => { scene = sc; if (st) stationId = st; paint(); },
      openDiscoveryBook,
      openCookBench: (slot) => openCookBench({ cfg: state[slot || 'main'], stationId: state[slot || 'main'].stationId, onFinish: u => { state[slot || 'main'] = Object.assign({}, state[slot || 'main'], u); saveState(); paint(); } }),
      openPitchLatest: () => { const l = getLastPlate(); return l ? openPitchModal(l, { store, identity, onDone: paint }) : null; },
      openTastingCard: (mode, rec) => openTastingCard(mode || 'student', { store, identity }, rec),
      cookNow: () => openRevealModal(B.simulatePlate(state.main, state.side, state.aimId, state.hasDrink ? state.drink : null)),
      openShiftSetup: openShiftSetupModal,
      startShift,
      getShift: () => shift,
      endShift: () => endShiftAndShowScorecard(false),
      getBgJobs: () => bgJobs,
      destroy: () => { destroyed = true; clearInterval(bgTicker); stopShiftTicker(); destroyStation(); if (activeRevealTimer) clearTimeout(activeRevealTimer); }
    };
    global.__bistro = api;
    return api;
  }

  SC.bistro = { render, openCookBench, mountStationBench, openPitchModal, openTastingCard, getTeacherTask };
})(window);
