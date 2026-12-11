/* ==========================================================================
   Stranded — Sandbox Mode ("Survive the Island") & Camp Chemistry Open Builder
   1. Survive the Island: 3-minute day cycle, progressive tides/loot,
      Water/Food/Energy meters, science choices, fail-forward recovery, undo.
   2. Camp Chemistry Workbench: free particle & apparatus builder + 3 Build Tasks
      with live checks, results table, Build Sheet PDF (Student/Blank/Key).
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  /* ---- Science Survival Decisions for Washed-Up Items ---- */
  const TIDE_ITEMS = {
    seawater_jug: {
      name: 'Seawater Jug',
      sprite: 'seawater_jug',
      minCh: 1,
      prompt: 'How should Maya get clean drinking water from this seawater jug?',
      choices: [
        { label: 'Heat gently in the Solar Still (90–100 °C) so water evaporates and condenses on the cool lid.', ok: true, dW: 28, dF: 0, dE: -8, msg: 'Fresh water separated! Pure water evaporated and condensed while salt stayed behind.' },
        { label: 'Drink the salty seawater straight from the jug to save time.', ok: false, dW: -16, dF: 0, dE: -5, msg: 'Warning: high salt pulls water out of your body cells. Always separate salt first!' },
        { label: 'Put the sealed plastic jug straight into 240 °C campfire flames.', ok: false, dW: -5, dF: 0, dE: -10, msg: 'Overheating plastic melts the bottle and spills the water!' }
      ]
    },
    chocolate: {
      name: 'Emergency Chocolate Bar',
      sprite: 'chocolate',
      minCh: 1,
      prompt: 'It is 38 °C on the beach sand! What should Maya do with this chocolate?',
      choices: [
        { label: 'Store it inside the 20 °C shaded shelter so it stays solid and snack on half.', ok: true, dW: 0, dF: 18, dE: 16, msg: 'Smart! Keeping chocolate below its 34 °C melting point keeps it solid and tasty.' },
        { label: 'Leave it on the hot sand and try to burn the melted puddle at 220 °C.', ok: false, dW: 0, dF: -5, dE: -8, msg: 'Overheating turns sugar and cocoa into bitter black char (irreversible chemical change)!' }
      ]
    },
    bottle: {
      name: 'Wax & Driftwood Bottle',
      sprite: 'bottle',
      minCh: 1,
      prompt: 'You found scrap candle wax and dry sticks. How can you make a rainproof camp lantern?',
      choices: [
        { label: 'Melt wax at 60 °C and pour into a hollow mould to solidify around a wick (reversible physical change).', ok: true, dW: 0, dF: 0, dE: 22, msg: 'Warm lantern glow restored! Melting and cooling wax is a reversible physical change.' },
        { label: 'Submerge the dry sticks in ocean water so they cool down.', ok: false, dW: 0, dF: 0, dE: -10, msg: 'Wet wood cannot catch a spark easily — keep fuel dry!' }
      ]
    },
    citrus: {
      name: 'Island Lime',
      sprite: 'citrus',
      minCh: 1,
      prompt: 'Fresh sour lime juice washed up by the cove. How does it help at camp?',
      choices: [
        { label: 'Save the juice to react with baking soda (making CO₂ bubbles) or drink diluted with fresh water.', ok: true, dW: 12, dF: 10, dE: 12, msg: 'Refreshing vitamin C + acid ready for island bread reactions!' },
        { label: 'Pour lime acid over your iron knife and leave it in the wet sun.', ok: false, dW: 0, dF: 0, dE: -10, msg: 'Acid + wet air speeds up corrosion/rust on iron tools!' }
      ]
    },
    raw_fish: {
      name: 'Fresh Reef Fish',
      sprite: 'raw_fish',
      minCh: 4,
      prompt: 'Unlocked by Fire Pit! How should Maya prepare this raw fish safely?',
      choices: [
        { label: 'Cook over the Stone Fire Pit until proteins turn firm and white (chemical change).', ok: true, dW: -4, dF: 32, dE: 18, msg: 'Delicious cooked fish! Cooking irreversibly links protein particles safely.' },
        { label: 'Leave it sitting raw on a sunny rock all afternoon.', ok: false, dW: -6, dF: -12, dE: -10, msg: 'Raw spoiled fish makes Maya ill! Cooking kills germs and changes proteins safely.' }
      ]
    },
    egg: {
      name: 'Sea-Cliff Egg',
      sprite: 'egg',
      minCh: 4,
      prompt: 'Unlocked by Fire Pit! Cook this egg cleanly without burning it.',
      choices: [
        { label: 'Warm steadily around 80 °C until egg proteins set into a solid white-and-gold mesh.', ok: true, dW: 0, dF: 26, dE: 16, msg: 'Perfect cooked egg! An irreversible chemical change with firm proteins.' },
        { label: 'Freeze the egg in ice, expecting it to cook when thawed.', ok: false, dW: 0, dF: 0, dE: -8, msg: 'Freezing is a reversible physical change — thawing leaves the egg still raw!' }
      ]
    },
    rusty_knife: {
      name: 'Iron Utility Knife',
      sprite: 'rusty_knife',
      minCh: 4,
      prompt: 'Saltwater splashed onto your iron blade. Stop chemical rusting!',
      choices: [
        { label: 'Wipe completely dry and store inside the shelter away from seawater and oxygen moisture.', ok: true, dW: 0, dF: 5, dE: 18, msg: 'Blade saved! Blocking water keeps iron from reacting into orange rust.' },
        { label: 'Leave the wet blade buried in damp ocean sand overnight.', ok: false, dW: 0, dF: 0, dE: -12, msg: 'Wet salt + oxygen turned the edge into flaky orange rust (iron oxide)!' }
      ]
    },
    flour_soda: {
      name: 'Flour & Baking Soda Can',
      sprite: 'flour_soda',
      minCh: 5,
      prompt: 'Unlocked by Clay Oven! Make light, fluffy island bread.',
      choices: [
        { label: 'Mix flour + baking soda + lime juice so CO₂ gas lifts the dough, then bake in the Clay Oven.', ok: true, dW: -5, dF: 36, dE: 20, msg: 'Warm rising loaf baked! Carbon dioxide bubbles expanded inside the dough.' },
        { label: 'Skip both baking soda and oven heat, and eat raw dry powder.', ok: false, dW: -10, dF: 2, dE: -6, msg: 'Dry flour without a CO₂ reaction or baking heat is dusty and indigestible!' }
      ]
    }
  };

  function generateTideLoot(isUnlocked) {
    const base = ['seawater_jug', 'chocolate', 'bottle', 'citrus'];
    if (isUnlocked(4)) base.push('raw_fish', 'egg', 'rusty_knife');
    if (isUnlocked(5)) base.push('flour_soda');
    const unique = [...new Set(base)];
    for (let i = unique.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unique[i], unique[j]] = [unique[j], unique[i]];
    }
    return unique.slice(0, 4).map((id, i) => ({
      uid: 'loot_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 999),
      itemId: id,
      done: false
    }));
  }

  /* ---- 1. Sandbox Mode: Survive the Island ---- */
  function renderSurvival(host, ctx) {
    const { clamp, esc, toast } = WAB.core;
    const { store, journal, isUnlocked, onCleanup, onBack } = ctx;

    const st = store.get('sandbox.v1', {
      day: 1,
      timeSec: 0, // 0..180 s (3-min day cycle)
      speed: 1,
      paused: false,
      water: 75,
      food: 75,
      energy: 80,
      faints: 0,
      score: 0,
      tide: null,
      undoStack: []
    });
    if (!Array.isArray(st.tide) || !st.tide.length) st.tide = generateTideLoot(isUnlocked);

    let selectedUid = st.tide.find(x => !x.done)?.uid || st.tide[0]?.uid || null;
    let lastFeedback = 'Tap any washed-up item on the shore below and pick the smart science move!';
    let camp = null;
    let restartConfirm = false;

    function save() { store.set('sandbox.v1', st); }

    function lightingForSec(s) {
      if (s < 35) return 'dawn';
      if (s < 115) return 'day';
      if (s < 155) return 'dusk';
      return 'night';
    }

    function pushUndo() {
      st.undoStack.push({
        day: st.day, water: st.water, food: st.food, energy: st.energy, score: st.score,
        tide: JSON.parse(JSON.stringify(st.tide))
      });
      if (st.undoStack.length > 10) st.undoStack.shift();
    }

    function checkFailForward() {
      if (st.water <= 0 || st.food <= 0 || st.energy <= 0) {
        st.faints++;
        st.day++;
        st.timeSec = 10;
        st.water = Math.max(45, st.water);
        st.food = Math.max(45, st.food);
        st.energy = 50;
        st.tide = generateTideLoot(isUnlocked);
        selectedUid = st.tide[0]?.uid || null;
        lastFeedback = '🌅 Maya fainted from low supplies and woke up the next morning (fail-forward!). Tip: purify seawater early and store food in cool shade.';
        journal.addNote(`Day ${st.day} Survival Tip`, lastFeedback);
        toast('Morning recovery! Supplies partially restored.', 'bad');
      }
    }

    function draw() {
      const unlockedMap = {};
      for (let i = 1; i <= 7; i++) unlockedMap[i] = isUnlocked(i);
      const lt = lightingForSec(st.timeSec);
      const selLoot = st.tide.find(x => x.uid === selectedUid);
      const selSpec = selLoot ? TIDE_ITEMS[selLoot.itemId] : null;
      const pctDay = Math.min(100, Math.round((st.timeSec / 180) * 100));

      host.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <button type="button" class="btn mini" id="sbBackHome">← Island Map</button>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="sh-pill info">Day ${st.day} (${lt.toUpperCase()} · ${pctDay}%)</span>
            <span class="sh-pill done">⭐ Science Score: ${st.score}</span>
          </div>
        </div>

        <div class="meter-row">
          <div class="meter-box"><strong>💧 Water: ${st.water}%</strong><div class="meter-track"><div class="meter-fill" style="width:${st.water}%;background:#2b8cbe"></div></div></div>
          <div class="meter-box"><strong>🍞 Food: ${st.food}%</strong><div class="meter-track"><div class="meter-fill" style="width:${st.food}%;background:#d97706"></div></div></div>
          <div class="meter-box"><strong>⚡ Energy: ${st.energy}%</strong><div class="meter-track"><div class="meter-fill" style="width:${st.energy}%;background:#217a47"></div></div></div>
        </div>

        <div class="wood-panel">
          <div class="wood-head">
            <span>🏕️ Survive the Island (3-min Day Cycle)</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn mini" id="sbPauseBtn">${st.paused ? '▶ Play' : '⏸ Pause'}</button>
              <button type="button" class="btn mini" id="sbSpeedBtn">${st.speed === 2 ? '⏩ 2× Speed' : '▶ 1× Speed'}</button>
              <button type="button" class="btn mini" id="sbNextTideBtn">🌊 Next Tide (+Day)</button>
              <button type="button" class="btn mini" id="sbUndoBtn" ${st.undoStack.length ? '' : 'disabled'}>↩ Undo</button>
              <button type="button" class="btn mini danger" id="sbResetBtn">${restartConfirm ? 'Tap again to confirm!' : '🔄 Restart'}</button>
            </div>
          </div>
          <div class="wood-body">
            <div class="bench-grid">
              <div class="camp-canvas-wrap">
                <canvas id="sbCampCanvas" class="camp-canvas px-art" width="640" height="360"></canvas>
                <div class="camp-bar">
                  <span>Story builds unlocked boost your shore loot!</span>
                  <span>Faints: ${st.faints} (never Game Over!)</span>
                </div>
              </div>
              <div>
                <h3 style="margin-top:0">🐚 Washed Up This Tide</h3>
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
                  ${st.tide.map(l => {
                    const sp = TIDE_ITEMS[l.itemId];
                    return `<button type="button" class="btn mini ${selectedUid === l.uid ? 'primary' : ''} ${l.done ? 'good' : ''}" data-sbloot="${l.uid}" ${l.done ? 'disabled' : ''}>${STR.sprites.imgHTML(sp.sprite, '', 2)} ${esc(sp.name)} ${l.done ? '✓' : ''}</button>`;
                  }).join('')}
                </div>
                ${selLoot && !selLoot.done && selSpec ? (() => {
                  const seed = selLoot.itemId.split('').reduce((a, c) => a + c.charCodeAt(0), st.day * 17);
                  const order = WAB.core.shuffled(selSpec.choices.map((ch, ci) => ({ ch, ci })), seed);
                  return `
                  <div class="sh-card" style="margin:0 0 10px">
                    <strong>${esc(selSpec.name)}</strong>
                    <p style="margin:4px 0 8px">${esc(selSpec.prompt)}</p>
                    <div class="q-opts" style="margin:0">
                      ${order.map(({ ch, ci }) => `<button type="button" class="q-opt" data-sbch="${ci}">${esc(ch.label)}</button>`).join('')}
                    </div>
                  </div>`;
                })() : `<div class="sh-banner good"><span>✓ Tide cleared! Press <strong>🌊 Next Tide (+Day)</strong> for fresh washed-up items.</span></div>`}
                <div class="q-fb info">${esc(lastFeedback)}</div>
              </div>
            </div>
          </div>
        </div>`;

      const cv = host.querySelector('#sbCampCanvas');
      if (cv) {
        camp = STR.camp.create(cv, {
          unlocked: unlockedMap,
          lighting: lt,
          rescued: isUnlocked(7),
          washItems: st.tide.filter(x => !x.done).map(x => TIDE_ITEMS[x.itemId].sprite)
        });
      }

      const timer = setInterval(() => {
        if (st.paused) return;
        st.timeSec += st.speed;
        if (st.timeSec >= 180) {
          st.timeSec = 0;
          st.day++;
          st.water = clamp(st.water - 12, 0, 100);
          st.food = clamp(st.food - 10, 0, 100);
          st.energy = clamp(st.energy - 8, 0, 100);
          st.tide = generateTideLoot(isUnlocked);
          selectedUid = st.tide[0]?.uid || null;
          lastFeedback = `🌅 Day ${st.day} dawned! A new tide washed 4 items ashore.`;
          checkFailForward();
          save();
          draw();
        } else {
          camp?.setState({ lighting: lightingForSec(st.timeSec) });
        }
      }, 1000);

      onCleanup && onCleanup(() => { clearInterval(timer); camp && camp.destroy(); });

      host.querySelector('#sbBackHome').addEventListener('click', onBack);
      host.querySelector('#sbPauseBtn').addEventListener('click', () => { st.paused = !st.paused; save(); draw(); });
      host.querySelector('#sbSpeedBtn').addEventListener('click', () => { st.speed = st.speed === 1 ? 2 : 1; save(); draw(); });
      host.querySelector('#sbUndoBtn').addEventListener('click', () => {
        const prev = st.undoStack.pop();
        if (!prev) return;
        Object.assign(st, prev);
        selectedUid = st.tide.find(x => !x.done)?.uid || null;
        lastFeedback = 'Undid your last survival action.';
        save(); draw();
      });
      host.querySelector('#sbNextTideBtn').addEventListener('click', () => {
        pushUndo();
        st.day++; st.timeSec = 0;
        st.water = clamp(st.water - 10, 0, 100);
        st.food = clamp(st.food - 8, 0, 100);
        st.energy = clamp(st.energy - 6, 0, 100);
        st.tide = generateTideLoot(isUnlocked);
        selectedUid = st.tide[0]?.uid || null;
        lastFeedback = `🌊 Day ${st.day} high tide washed ashore!`;
        checkFailForward();
        save(); draw();
      });
      host.querySelector('#sbResetBtn').addEventListener('click', () => {
        if (!restartConfirm) { restartConfirm = true; draw(); setTimeout(() => { restartConfirm = false; }, 3500); return; }
        restartConfirm = false;
        Object.assign(st, { day: 1, timeSec: 0, speed: 1, paused: false, water: 75, food: 75, energy: 80, faints: 0, score: 0, undoStack: [], tide: generateTideLoot(isUnlocked) });
        selectedUid = st.tide[0]?.uid || null;
        lastFeedback = 'Fresh island survival run started!';
        save(); draw();
      });

      host.querySelectorAll('[data-sbloot]').forEach(b => b.addEventListener('click', () => {
        selectedUid = b.dataset.sbloot; draw();
      }));
      host.querySelectorAll('[data-sbch]').forEach(b => b.addEventListener('click', () => {
        if (!selLoot || !selSpec) return;
        pushUndo();
        const ch = selSpec.choices[Number(b.dataset.sbch)];
        selLoot.done = true;
        st.water = clamp(st.water + ch.dW, 0, 100);
        st.food = clamp(st.food + ch.dF, 0, 100);
        st.energy = clamp(st.energy + ch.dE, 0, 100);
        if (ch.ok) st.score += 10;
        lastFeedback = ch.msg;
        journal.addRun(`Survival Day ${st.day}: ${selSpec.name}`, ch.msg, [ch.ok ? '+10 Science' : 'Caution', `Water ${st.water}% · Food ${st.food}%`]);
        selectedUid = st.tide.find(x => !x.done)?.uid || null;
        checkFailForward();
        save(); draw();
      }));
    }
    draw();
  }

  /* ---- 2. Open Builder: Camp Chemistry Workbench & Build Tasks ---- */
  const BUILD_TASKS = [
    {
      id: 'wb_still',
      title: 'Design a High-Yield Solar Still',
      minutes: 15,
      goal: 'Use particle controls and apparatus settings to separate pure water from seawater quickly.',
      brief: 'Set substance to Seawater, turn Cool Condenser Lid ON, heat between 85 °C and 110 °C, and press Run until at least 3 fresh water drops condense.',
      vocab: ['evaporate', 'condense', 'solar still', 'salt'],
      rubric: [['Apparatus enables evaporation + condensation', 2], ['Explains why salt stays behind', 2]],
      modelBuild: 'Seawater + Wide Dark Pan + Cool Condenser Lid ON + Heat 95 °C → water evaporates and condenses cleanly while salt remains.',
      exampleResults: 'Temp 95 °C · Condenser ON · Fresh drops collected: 6 · Salt crystals retained.',
      questions: [
        {
          id: 'wb_still_q1',
          type: 'explain',
          obj: ['Aii', 'Di'],
          prompt: 'Explain why your Solar Still build makes fresh drinking water while leaving salt crystals behind.',
          words: ['evaporate', 'condense', 'salt particles', 'cool lid'],
          minWords: 10,
          model: 'Heating makes water particles evaporate into gas while heavier salt particles stay behind; cooling on the lid condenses pure water droplets.',
          checklist: ['Mentions water evaporates', 'Mentions salt stays behind', 'Mentions condensation on cool lid']
        }
      ],
      checkFn(cfg, st) {
        return [
          { label: 'Substance is Seawater', ok: cfg.sub === 'seawater' },
          { label: 'Condenser Lid ON', ok: !!cfg.condenser },
          { label: 'Temperature in evaporation zone (85–110 °C)', ok: cfg.temp >= 85 && cfg.temp <= 110 },
          { label: 'At least 3 fresh drops condensed', ok: (st.freshDrops || 0) >= 3 }
        ];
      }
    },
    {
      id: 'wb_rust',
      title: 'Build a Rust-Free Tool Rack',
      minutes: 12,
      goal: 'Protect iron camp tools from reacting with saltwater and oxygen.',
      brief: 'Choose Iron Knife in Air, turn Dry Shelter Shield ON, and press Run until zero iron particles turn into orange rust.',
      vocab: ['rust', 'iron', 'oxygen', 'chemical change'],
      rubric: [['Protects iron from water/salt', 2], ['Explains rusting as chemical reaction', 2]],
      modelBuild: 'Iron Knife in Air + Dry Shelter Shield ON + Run → 0 rusted particles.',
      exampleResults: 'Dry Shelter Shield ON · Rust count: 0 after running simulation.',
      questions: [
        {
          id: 'wb_rust_q1',
          type: 'explain',
          obj: ['Aii', 'Ai'],
          prompt: 'Explain how your tool rack prevents a chemical change on the iron knife.',
          words: ['iron', 'oxygen', 'water', 'rust', 'chemical change'],
          minWords: 10,
          model: 'Keeping the iron knife dry stops water and salt from helping oxygen react chemically with iron to form new flaky orange rust.',
          checklist: ['Names iron, water, and oxygen', 'States rusting is a chemical change prevented by staying dry']
        }
      ],
      checkFn(cfg, st) {
        return [
          { label: 'Inspecting Iron Knife in Air', ok: cfg.sub === 'iron_rust' },
          { label: 'Dry Shelter Shield ON', ok: !!cfg.dry },
          { label: 'Zero rust particles after running', ok: !!st.hasRun && (st.rustCount || 0) === 0 }
        ];
      }
    },
    {
      id: 'wb_bread',
      title: 'Make High-Rising Island Bread Mix',
      minutes: 15,
      goal: 'Trigger a room-temperature gas reaction between baking soda and lime juice.',
      brief: 'Load Baking Soda + Lime Juice, set temperature between 20–35 °C, press Run & Mix / React, and observe CO₂ gas bubbles lifting the mixture.',
      vocab: ['carbon dioxide', 'chemical reaction', 'gas', 'irreversible'],
      rubric: [['Triggers CO₂ gas reaction cleanly', 2], ['Explains why bubbles are not boiling', 2]],
      modelBuild: 'Baking Soda + Lime Juice + Run & Mix / React at room temperature (20–35 °C) → steady CO₂ gas bubbles without boiling.',
      exampleResults: 'Temp 24 °C · Reaction triggered: Yes · CO₂ bubbles rising.',
      questions: [
        {
          id: 'wb_bread_q1',
          type: 'explain',
          obj: ['Aii', 'Aiii'],
          prompt: 'Explain how you know the bubbles in your bowl come from a chemical reaction rather than boiling.',
          words: ['carbon dioxide', 'chemical reaction', 'room temperature', 'boiling'],
          minWords: 10,
          model: 'The mixture is only at room temperature (far below boiling), so the bubbles are brand-new carbon dioxide gas produced by a chemical reaction.',
          checklist: ['Notes low room temperature below boiling', 'Identifies CO₂ gas from chemical reaction']
        }
      ],
      checkFn(cfg, st) {
        return [
          { label: 'Substance is Baking Soda + Lime Juice', ok: cfg.sub === 'baking_soda_acid' },
          { label: 'Mixed / reaction triggered', ok: !!st.reacted },
          { label: 'Temperature in room range (20–35 °C)', ok: cfg.temp >= 20 && cfg.temp <= 35 }
        ];
      }
    }
  ];

  function getBuildSections() {
    const { esc } = WAB.core;
    return BUILD_TASKS.map(t => {
      const checks = t.checkFn({}, {});
      return {
        id: t.id,
        title: `Open Build Task: ${t.title}`,
        minutes: t.minutes,
        goal: t.goal,
        vocab: t.vocab,
        steps: ['Build apparatus', 'Pass live checks', 'Answer build question'],
        questions: t.questions,
        extraBlocks: [{
          title: `Build Task Snapshot & Live Checks (${t.title})`,
          studentHTML: `<p>${esc(t.brief)}</p><ul>${checks.map(c => `<li>☐ ${esc(c.label)}</li>`).join('')}</ul>`,
          blankHTML: `<p>${esc(t.brief)}</p><div style="height:140px;border:1.5px dashed #889;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#666">Draw or paste your particle build screenshot here</div><ul>${checks.map(c => `<li>☐ ${esc(c.label)}</li>`).join('')}</ul>`,
          keyHTML: `<div style="color:var(--good)"><strong>Model Build:</strong> ${esc(t.modelBuild)}<br><strong>Example Results:</strong> ${esc(t.exampleResults)}</div>`
        }]
      };
    });
  }

  function renderWorkbench(host, ctx) {
    const { clamp, esc, toast } = WAB.core;
    const { store, identity, onCleanup, onBack } = ctx;
    let taskIdx = 0;
    const wbCfg = store.get('workbench.cfg', { sub: 'seawater', temp: 95, condenser: true, dry: true });
    let engine = null;

    function openBuildSheet(task, mode = 'student') {
      const user = identity.getUser();
      const st = engine ? engine.getState() : {};
      const checks = task.checkFn(wbCfg, st);
      const snap = engine ? engine.toDataURL() : '';
      const extraBlocks = [{
        title: `Build Task Snapshot & Live Checks (${task.title})`,
        studentHTML: `${snap ? `<img src="${snap}" alt="Workbench particle build" style="max-width:340px;border:2px solid #b8862d;border-radius:8px;margin-bottom:8px">` : ''}
          <ul>${checks.map(c => `<li class="ws-blue">${c.ok ? '☑' : '☐'} ${esc(c.label)}</li>`).join('')}</ul>`,
        blankHTML: `<div style="height:140px;border:1.5px dashed #889;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#666">Draw or paste your particle build screenshot here</div>
          <ul>${checks.map(c => `<li>☐ ${esc(c.label)}</li>`).join('')}</ul>`,
        keyHTML: `<div style="color:var(--good)"><strong>Model Build:</strong> ${esc(task.modelBuild)}<br><strong>Example Results:</strong> ${esc(task.exampleResults)}</div>`
      }];
      WAB.worksheet.openWorksheet({
        mode,
        user,
        appTitle: 'Stranded — Camp Chemistry Workbench',
        sectionTitle: `${task.title} - Build sheet`,
        steps: checks.map(c => ({ label: c.label, done: c.ok })),
        questions: task.questions,
        extraBlocks,
        store,
        qPrefix: 'q'
      });
    }

    function draw() {
      const task = BUILD_TASKS[taskIdx];
      const sp = WAB.particles.SUBSTANCES[wbCfg.sub] || WAB.particles.SUBSTANCES.seawater;
      const subs = Object.keys(WAB.particles.SUBSTANCES).filter(k => k !== 'dye_diffusion');

      host.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <button type="button" class="btn mini" id="wbBackBtn">← Island Map</button>
          <strong>⚗️ Camp Chemistry Workbench (Open Builder)</strong>
        </div>

        <div class="wood-panel">
          <div class="wood-head">
            <span>Build Challenges</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${BUILD_TASKS.map((t, i) => `<button type="button" class="btn mini ${taskIdx === i ? 'primary' : ''}" data-wbt="${i}">${esc(t.title)}</button>`).join('')}
            </div>
          </div>
          <div class="wood-body">
            <p><strong>Your Challenge:</strong> ${esc(task.brief)}</p>
            <div class="bench-grid">
              <div>
                <label style="display:block;margin-bottom:8px"><strong>Substance:</strong>
                  <select id="wbSubSel" style="width:100%;padding:7px;border:1.5px solid var(--line);border-radius:8px;margin-top:4px">
                    ${subs.map(id => `<option value="${id}" ${wbCfg.sub === id ? 'selected' : ''}>${esc(WAB.particles.SUBSTANCES[id].name)}</option>`).join('')}
                  </select>
                </label>
                <label style="display:block;margin-bottom:8px"><strong>Temperature (°C):</strong>
                  <div style="display:flex;gap:8px;align-items:center;margin-top:4px">
                    <input type="range" id="wbTRange" min="${sp.minTemp}" max="${sp.maxTemp}" value="${clamp(wbCfg.temp, sp.minTemp, sp.maxTemp)}" style="flex:1">
                    <input type="number" id="wbTNum" min="${sp.minTemp}" max="${sp.maxTemp}" value="${clamp(wbCfg.temp, sp.minTemp, sp.maxTemp)}" style="width:74px;padding:4px 7px;border:1.5px solid var(--line);border-radius:7px">
                  </div>
                </label>
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0">
                  <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="wbCondChk" ${wbCfg.condenser ? 'checked' : ''}> Cool Condenser Lid</label>
                  <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" id="wbDryChk" ${wbCfg.dry ? 'checked' : ''}> Dry Shelter Shield</label>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
                  <button type="button" class="btn primary mini" id="wbRunStep">▶ Run & Mix / React</button>
                  <button type="button" class="btn mini" id="wbResetBtn">↻ Reset</button>
                  <button type="button" class="btn mini soft" id="wbSheetBtn">📄 Make my build sheet</button>
                </div>
                <div id="wbChecksHost" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"></div>
              </div>
              <div>
                <canvas id="wbCanvas" class="bench-canvas" width="440" height="280"></canvas>
              </div>
            </div>
            <div id="wbQHost" style="margin-top:14px"></div>
          </div>
        </div>`;

      if (engine) engine.destroy();
      engine = WAB.particles.create(host.querySelector('#wbCanvas'), {
        substance: wbCfg.sub,
        temp: clamp(wbCfg.temp, sp.minTemp, sp.maxTemp),
        condenser: wbCfg.condenser,
        dry: wbCfg.dry,
        theme: 'bench',
        onChange: updateLiveChecks
      });
      onCleanup && onCleanup(() => engine && engine.destroy());

      let hasRun = false;
      function updateLiveChecks() {
        const st = engine ? { ...engine.getState(), hasRun } : { hasRun };
        const checks = task.checkFn(wbCfg, st);
        const h = host.querySelector('#wbChecksHost');
        if (h) h.innerHTML = checks.map(c => `<span class="sh-pill ${c.ok ? 'done' : 'todo'}">${c.ok ? '✓' : '○'} ${esc(c.label)}</span>`).join('');
      }
      updateLiveChecks();

      const qHost = host.querySelector('#wbQHost');
      task.questions.forEach(q => qHost.appendChild(WAB.questions.renderQuestionCard(q, { store, storePrefix: 'q' })));

      host.querySelector('#wbBackBtn').addEventListener('click', onBack);
      host.querySelectorAll('[data-wbt]').forEach(b => b.addEventListener('click', () => { taskIdx = Number(b.dataset.wbt); draw(); }));
      host.querySelector('#wbSubSel').addEventListener('change', e => {
        wbCfg.sub = e.target.value;
        wbCfg.temp = WAB.particles.SUBSTANCES[wbCfg.sub].defaultTemp;
        store.set('workbench.cfg', wbCfg); draw();
      });
      const rEl = host.querySelector('#wbTRange'), nEl = host.querySelector('#wbTNum');
      rEl.addEventListener('input', () => { wbCfg.temp = Number(rEl.value); nEl.value = wbCfg.temp; store.set('workbench.cfg', wbCfg); engine.setTemp(wbCfg.temp); updateLiveChecks(); });
      nEl.addEventListener('change', () => { wbCfg.temp = clamp(Number(nEl.value) || 0, sp.minTemp, sp.maxTemp); nEl.value = wbCfg.temp; rEl.value = wbCfg.temp; store.set('workbench.cfg', wbCfg); engine.setTemp(wbCfg.temp); updateLiveChecks(); });
      host.querySelector('#wbCondChk').addEventListener('change', e => { wbCfg.condenser = e.target.checked; store.set('workbench.cfg', wbCfg); engine.setCondenser(wbCfg.condenser); updateLiveChecks(); });
      host.querySelector('#wbDryChk').addEventListener('change', e => { wbCfg.dry = e.target.checked; store.set('workbench.cfg', wbCfg); engine.setDry(wbCfg.dry); updateLiveChecks(); });
      host.querySelector('#wbRunStep').addEventListener('click', () => {
        hasRun = true;
        if (wbCfg.sub === 'baking_soda_acid') engine.triggerReaction();
        for (let i = 0; i < 140; i++) engine.step(0.05);
        updateLiveChecks();
        toast('Workbench run updated!', 'good');
      });
      host.querySelector('#wbResetBtn').addEventListener('click', () => { hasRun = false; engine.reset(); updateLiveChecks(); });
      host.querySelector('#wbSheetBtn').addEventListener('click', () => openBuildSheet(task, 'student'));
    }
    draw();
  }

  STR.sandbox = { TIDE_ITEMS, BUILD_TASKS, getBuildSections, renderSurvival, renderWorkbench };
})(window);
