/* ==========================================================================
   Science Chef Academy — Class 1 · The Pantry: What Is Matter Made Of?
   approx. 25 min · Stage 1 Full Particle Scaffolding (Pull-lines, Speed
   Trails, Empty-Space Tap Probe, and Squish Plunger ON).
   Flow: 1. Learn (4 hands-on cards) -> 2. Challenge (Pack the Pantry) -> 3. Check
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  SC.classes = SC.classes || {};

  /* ---- Pantry Items for Card 1 (Shape & Volume Explorer) ---- */
  const PANTRY_ITEMS = [
    {
      id: 'ice', name: 'Ice Cubes', img: 'prop-ice-glass', state: 'Solid',
      shape: 'Fixed shape', volume: 'Fixed volume',
      pourResult: 'You tipped the ice cubes into a wide bowl. Each cube kept its exact square shape and size!'
    },
    {
      id: 'butter', name: 'Stick of Butter', img: 'prop-butter-solid', state: 'Solid',
      shape: 'Fixed shape', volume: 'Fixed volume',
      pourResult: 'You moved the cold butter onto a round plate. It stayed a neat rectangle and took up the same space!'
    },
    {
      id: 'melted_butter', name: 'Melted Butter', img: 'prop-butter-melted', state: 'Liquid',
      shape: 'Unfixed shape (flows)', volume: 'Fixed volume',
      pourResult: 'You poured 50 mL of warm butter into a wide dish. It spread to fit the dish, and still measured 50 mL!'
    },
    {
      id: 'vinegar', name: 'Bottle of Vinegar', img: 'prop-lemon-vinegar', state: 'Liquid',
      shape: 'Unfixed shape (flows)', volume: 'Fixed volume',
      pourResult: 'You poured 100 mL of vinegar into a tall cup. Its shape changed to match the cup, and its volume stayed 100 mL!'
    },
    {
      id: 'steam', name: 'Pot Steam', img: 'prop-boiling-pot', state: 'Gas',
      shape: 'Unfixed shape', volume: 'Unfixed volume (spreads)',
      pourResult: 'You lifted the lid on the steaming pot. The steam spread out fast to fill the whole kitchen!'
    },
    {
      id: 'air', name: 'Air in a Kitchen Bag', img: 'prop-air-bag', state: 'Gas',
      shape: 'Unfixed shape', volume: 'Unfixed volume (squishes!)',
      pourResult: 'You squeezed the sealed air bag with both hands. It squished smaller easily, then filled the whole bag again!'
    }
  ];

  /* ---- Challenge Missions ("Pack Chef Pat's Pantry!") ---- */
  const CHALLENGE_ROUNDS = [
    {
      id: 'r1', food: 'Cold Stick of Butter', img: 'prop-butter-solid',
      clue: 'Keeps its rectangle shape on any plate and cannot be squished.',
      stateOpts: ['Solid', 'Liquid', 'Gas'], stateAns: 0,
      ruleOpts: [
        'Particles wiggle in neat rows with strong pull between them',
        'Particles slide past each other with medium pull',
        'Particles zoom far apart with huge empty spaces'
      ], ruleAns: 0,
      why: 'Cold butter is a solid: strong attraction holds its particles in neat wiggling rows, so its shape stays fixed.'
    },
    {
      id: 'r2', food: 'Warm Melted Butter', img: 'prop-butter-melted',
      clue: 'Pours smoothly into a mixing bowl, but 50 mL is still 50 mL.',
      stateOpts: ['Solid', 'Liquid', 'Gas'], stateAns: 1,
      ruleOpts: [
        'Particles are locked in fixed rows and cannot slide',
        'Particles stay close together and slide past each other',
        'Particles break free and spread across the whole room'
      ], ruleAns: 1,
      why: 'Melted butter is a liquid: its particles stay packed close (fixed volume) but slide past each other (unfixed shape).'
    },
    {
      id: 'r3', food: 'Steam Above a Soup Pot', img: 'prop-boiling-pot',
      clue: 'Spreads all the way across the kitchen and can be squished inside a plunger.',
      stateOpts: ['Solid', 'Liquid', 'Gas'], stateAns: 2,
      ruleOpts: [
        'Particles are locked tightly with strong magnet pull',
        'Particles slide gently at the bottom of the bowl',
        'Particles zoom fast with lots of empty space between them'
      ], ruleAns: 2,
      why: 'Steam is a gas: fast-moving particles with huge empty spaces spread out to fill any container.'
    },
    {
      id: 'r4', food: 'Bowl of Sugar Cubes', img: 'prop-sugar-bowl',
      clue: 'Each little cube keeps its sharp edges and does not flow like water.',
      stateOpts: ['Solid', 'Liquid', 'Gas'], stateAns: 0,
      ruleOpts: [
        'Each cube has tightly packed particles that still wiggle gently',
        'Particles inside the frozen sugar cubes are completely dead still',
        'Particles float around with big gaps between them'
      ], ruleAns: 0,
      why: 'Sugar cubes are solids: their particles sit in tight rows and NEVER stop wiggling in place.'
    }
  ];

  /* ---- Check Questions (6 types, <=2 mcq, no consecutive repeats, Two-Way paired, MYP Y1) ---- */
  const CHECK_QUESTIONS = [
    {
      id: 'c1_q1_sort',
      type: 'sort',
      dir: 'scenario-to-model',
      obj: ['Ai'],
      prompt: 'Sort each kitchen item into <strong>Solid</strong>, <strong>Liquid</strong>, or <strong>Gas</strong>.',
      groups: ['Solid', 'Liquid', 'Gas'],
      items: [
        { text: 'Cold stick of butter', group: 0 },
        { text: 'Ice cube from the freezer', group: 0 },
        { text: 'Olive oil in a spoon', group: 1 },
        { text: 'Fresh lemon juice', group: 1 },
        { text: 'Steam rising from pasta water', group: 2 },
        { text: 'Air sealed inside a bread bag', group: 2 }
      ],
      model: 'Solids: cold butter, ice cube. Liquids: olive oil, lemon juice. Gases: steam, air in a bread bag.',
      feedback: 'Solids keep their own shape. Liquids pour to fit a bowl. Gases spread out to fill all the space.'
    },
    {
      id: 'c1_q2_reason',
      type: 'reason',
      dir: 'model-to-scenario',
      obj: ['Aii', 'Aiii'],
      sure: true,
      prompt: '<strong>Who is right?</strong> Three trainee chefs put on X-Ray Goggles to look at a sealed bag of air. What is in the dark gaps <em>between</em> the air particles?',
      voices: [
        { name: 'Mia', say: 'There is tiny extra air filling up the spaces between the air particles.' },
        { name: 'Pip', say: 'There is nothing at all between the particles — just empty space.' },
        { name: 'Leo', say: 'There is invisible water sitting in the gaps between the air particles.' }
      ],
      answers: ['Mia is right', 'Pip is right', 'Leo is right'],
      answerIdx: 1,
      reasons: [
        'Air always fills every tiny corner between particles so nothing is empty',
        'Particle theory says there is truly empty space between particles, which is why gases can be squished',
        'Water vapour is always needed to hold gas particles apart from each other'
      ],
      reasonIdx: 1,
      model: 'Pip is right because there is only empty space (nothing at all) between particles, which lets a gas squish smaller.',
      feedback: 'Nothing fills the gap between particles — not air, not water! That empty space is why you can squish a gas.'
    },
    {
      id: 'c1_q3_pick',
      type: 'pick',
      dir: 'scenario-to-model',
      obj: ['Ai', 'Aii'],
      prompt: 'Choose the best word for each kitchen particle rule:',
      text: '1. Even inside a frozen ice cube, water particles are {0}. 2. A solid keeps a fixed shape because the pull between its particles is {1}. 3. When you pour milk into a wide bowl, its shape changes, so its volume {2}.',
      picks: [
        { options: ['always wiggling in place', 'completely frozen still', 'zooming across the room'], answer: 0 },
        { options: ['strong', 'broken', 'zero'], answer: 0 },
        { options: ['stays the same', 'doubles in size', 'shrinks to half'], answer: 0 }
      ],
      model: '1. always wiggling in place; 2. strong; 3. stays the same.',
      feedback: 'Particles never stop moving — ice particles wiggle in place! Strong attraction holds solids in shape, and liquids keep a fixed volume.'
    },
    {
      id: 'c1_q4_gap',
      type: 'gap',
      dir: 'model-to-scenario',
      obj: ['Ai'],
      prompt: 'Fill in the two missing words from the 5 Rules of Particle Theory (synonyms accepted):',
      text: 'When you warm up a pan of soup, adding heat makes the particles move {0}. Between every pair of particles there is only {1} space.',
      gaps: [
        { accept: ['faster', 'quicker', 'more quickly', 'speedier'] },
        { accept: ['empty', 'nothing', 'blank'] }
      ],
      model: 'faster; empty.',
      feedback: 'Heat always makes particles move faster, and the space between particles is truly empty space.'
    },
    {
      id: 'c1_q5_mcq',
      type: 'mcq',
      dir: 'model-to-scenario',
      obj: ['Aii', 'Aiii'],
      prompt: 'Chef Pat tested three mystery kitchen jars with the Sealed Syringe (Squish Plunger). Look at the table. Which jar contains a <strong>gas</strong>?',
      dataTable: {
        title: 'Mystery Kitchen Jar Tests',
        cols: ['Jar', 'Keeps its own shape?', 'Keeps the same volume?', 'Squishes with syringe?'],
        rows: [
          ['Jar 1', 'Yes (fixed)', 'Yes (fixed)', 'No'],
          ['Jar 2', 'No (pours to fit)', 'Yes (fixed)', 'No'],
          ['Jar 3', 'No (fills whole jar)', 'No (spreads out)', 'Yes — squishes easily']
        ]
      },
      options: [
        'Jar 1, because its particles keep a fixed shape and cannot be squished',
        'Jar 2, because its particles slide to fit the jar and keep a fixed volume',
        'Jar 3, because its particles spread out and squish into the empty spaces',
        'Both Jar 2 and Jar 3, because neither jar keeps a fixed solid shape'
      ],
      answer: 2,
      model: 'Jar 3 is a gas because it has an unfixed shape, an unfixed volume, and squishes easily into the empty spaces between its particles.',
      feedback: 'Jar 1 is a solid, Jar 2 is a liquid, and Jar 3 is a gas — only a gas has huge empty spaces that let the syringe squish it!'
    },
    {
      id: 'c1_q6_explain',
      type: 'explain',
      dir: 'scenario-to-model',
      obj: ['Aii', 'Aiii'],
      prompt: 'You can easily squish a sealed plastic bag full of air with your hands, but you <strong>cannot</strong> squish a solid block of ice. Use <strong>particle theory</strong> to explain why.',
      words: ['particles', 'empty space', 'packed close', 'squish'],
      starters: [
        'In the bag of air (a gas), the particles have…',
        'In the block of ice (a solid), the particles are…',
        'So you can squish air, but not ice, because…'
      ],
      minWords: 12,
      model: 'In the bag of air, gas particles are spread far apart with lots of empty space between them, so your hands can push the particles closer together. In a solid ice block, the particles are already packed close together with almost no empty space, so you cannot squish them.',
      checklist: [
        'Says air (gas) particles have lots of empty space between them',
        'Says ice (solid) particles are already packed close together',
        'Explains that squishing pushes gas particles into the empty space'
      ]
    }
  ];

  /* ---- Class 1 Renderer ---- */
  function renderClass1(host, ctx) {
    const { store, journal, scaffold, onBadgeEarned, onProgressChange, onOpenWorksheet } = ctx;
    const { esc, clamp } = WAB.core;
    const art = SC.art;

    const stateKey = 'c1.state';
    const st = Object.assign({
      stage: 'learn',   // 'learn' | 'challenge' | 'check'
      cardIdx: 0,
      testedItems: [],
      seenZoom: false,
      zoomLevel: 'eye',
      temp: -10,
      squishPredict: '',
      squishedGas: false,
      squishedSolid: false,
      tappedEmpty: false,
      pullToggled: false,
      challengeIdx: 0,
      challengeDone: {},
      badgeShown: false
    }, store.get(stateKey, {}));

    let activeCleanup = [];
    function cleanup() {
      activeCleanup.forEach(fn => { try { fn(); } catch (_) {} });
      activeCleanup = [];
    }
    function save() {
      store.set(stateKey, st);
      if (onProgressChange) onProgressChange();
    }

    function cardDone(idx) {
      if (idx === 0) return st.testedItems.length >= 3 && !!store.get('keyidea.c1_k1', {}).done;
      if (idx === 1) return st.seenZoom && !!store.get('keyidea.c1_k2', {}).done;
      if (idx === 2) return !!st.squishPredict && st.squishedGas && st.tappedEmpty && !!store.get('keyidea.c1_k3', {}).done;
      if (idx === 3) return st.pullToggled && !!store.get('keyidea.c1_k4', {}).done;
      return false;
    }
    function learnAllDone() { return [0, 1, 2, 3].every(cardDone); }
    function challengeAllDone() { return CHALLENGE_ROUNDS.every(r => st.challengeDone[r.id]); }
    function checkAllDone() { return CHECK_QUESTIONS.every(q => !!store.get(`c1q.${q.id}.locked`, false)); }

    function maybeAwardBadge() {
      if (learnAllDone() && !store.get('badges.class1_pantry', false)) {
        store.set('badges.class1_pantry', true);
        if (onBadgeEarned) onBadgeEarned(SC.CLASSES_META[0], { openedExplore: true });
      }
    }

    function render() {
      cleanup();
      host.innerHTML = `
        <div class="sc-card" style="padding:14px 18px;margin-bottom:12px">
          <div class="sc-stage-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${art('badge-pantry')}" alt="" style="width:46px;height:46px;object-fit:contain">
              <div>
                <h2 style="margin:0;font-size:1.25rem">Class 1 · The Pantry: What Is Matter Made Of?</h2>
                <div style="font-size:.86rem;color:var(--muted)">approx. 25 min · Stage 1 Scaffolding (Pull-lines &amp; Empty-Space Probe ON)</div>
              </div>
            </div>
            <div class="sc-stage-tabs">
              <button type="button" class="sc-stage-btn ${st.stage === 'learn' ? 'active' : ''}" data-st="learn">1. Learn ${learnAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'challenge' ? 'active' : ''}" data-st="challenge">2. Challenge ${challengeAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'check' ? 'active' : ''}" data-st="check">3. Check &amp; PDF ${checkAllDone() ? '✓' : ''}</button>
            </div>
          </div>
          <div id="c1ProgBar"></div>
        </div>
        <div id="c1StageBody"></div>
      `;

      host.querySelectorAll('[data-st]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.st;
          if (target === 'check' && !learnAllDone() && !ctx.identity.getUser().teacher) {
            WAB.flow.warnUnfinished({
              title: 'Unfinished Learn steps',
              message: 'Finishing the Learn steps first makes the Check much easier! Want to continue anyway?',
              missing: [0, 1, 2, 3].filter(i => !cardDone(i)).map(i => ({ label: ['Shape & Volume', 'X-Ray Goggles', 'Empty Space!', 'Magnet Pull-Lines'][i] })),
              onContinue: () => { st.stage = target; save(); render(); }
            });
            return;
          }
          st.stage = target;
          save();
          render();
        });
      });

      const body = host.querySelector('#c1StageBody');
      if (st.stage === 'learn') renderLearn(body);
      else if (st.stage === 'challenge') renderChallenge(body);
      else renderCheck(body);
    }

    /* ---------------- STAGE 1: LEARN (4 Interactive Steps) ---------------- */
    function renderLearn(body) {
      const labels = ['Shape & Volume', 'X-Ray Goggles', 'Empty Space!', 'Magnet Pull-Lines'];
      SC.ui.renderStepProgress(host.querySelector('#c1ProgBar'), labels.map((l, i) => ({
        label: l, done: cardDone(i)
      })), 'Learn progress');

      body.innerHTML = `
        <div class="sc-step-pills" role="tablist" aria-label="Learn steps">
          <span class="sc-step-label">Steps:</span>
          ${labels.map((l, i) => `<button type="button" class="sc-step-pill ${st.cardIdx === i ? 'active' : ''} ${cardDone(i) ? 'done' : ''}" data-ci="${i}">${cardDone(i) ? '✓ ' : ''}${l}</button>`).join('')}
        </div>
        <div id="c1CardHost"></div>
      `;
      body.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => {
        st.cardIdx = Number(b.dataset.ci);
        save();
        render();
      }));

      const cardHost = body.querySelector('#c1CardHost');
      if (st.cardIdx === 0) renderCard1ShapeVolume(cardHost);
      else if (st.cardIdx === 1) renderCard2XRay(cardHost);
      else if (st.cardIdx === 2) renderCard3EmptySpace(cardHost);
      else renderCard4Attractions(cardHost);
    }

    function cardFooter(cardHost, idx) {
      const done = cardDone(idx);
      const wrap = document.createElement('div');
      wrap.className = 'sc-footer-nav';
      wrap.innerHTML = `
        <div>${idx > 0 ? `<button type="button" class="btn" id="c1PrevCard">← Previous step</button>` : ''}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Step complete!' : 'Complete the Do This + Key Idea above'}</span>
          <button type="button" class="btn primary" id="c1NextCard">${idx < 3 ? 'Next step →' : 'Go to 2. Challenge →'}</button>
        </div>
      `;
      cardHost.appendChild(wrap);
      wrap.querySelector('#c1PrevCard')?.addEventListener('click', () => { st.cardIdx = idx - 1; save(); render(); });
      wrap.querySelector('#c1NextCard')?.addEventListener('click', () => {
        const go = () => {
          maybeAwardBadge();
          if (idx < 3) { st.cardIdx = idx + 1; save(); render(); }
          else { st.stage = 'challenge'; save(); render(); }
        };
        if (!cardDone(idx) && !ctx.identity.getUser().teacher) {
          WAB.flow.warnUnfinished({
            title: 'Step not finished yet',
            message: 'Try the Do This activity and Key Idea check first, or continue anyway:',
            missing: [{ label: `${['Shape & Volume', 'X-Ray Goggles', 'Empty Space!', 'Magnet Pull-Lines'][idx]} activity & Key Idea` }],
            onContinue: go
          });
        } else go();
      });
    }

    /* Card 1: Pantry Shape & Volume Tester (with Interactive Visual Test Diagram) */
    function renderCard1ShapeVolume(cardHost) {
      const activeId = st.activePantry || 'ice';
      const item = PANTRY_ITEMS.find(p => p.id === activeId) || PANTRY_ITEMS[0];
      const actionLabel = item.id === 'air' ? '👐 Squeeze Bag Again'
        : item.id === 'steam' ? '🍲 Lift Lid Again'
        : item.state === 'Liquid' ? '🫗 Pour Into Wide Bowl Again'
        : '🍽️ Move to Plate Again';

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Welcome to <strong>Science Chef Academy</strong>! Before we cook, let’s test 6 pantry items. Tap at least <span class="sc-kw">3 items</span> to move, pour, or squeeze them and watch their <span class="sc-kw">shape</span> and <span class="sc-kw">volume</span>.')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 8px;font-weight:800">1. Tap pantry items to test (${st.testedItems.length} of 6 tested — test at least 3):</p>
              <div class="sc-prop-grid">
                ${PANTRY_ITEMS.map(p => {
                  const tested = st.testedItems.includes(p.id);
                  return `<button type="button" class="sc-prop-btn ${p.id === activeId ? 'active' : ''} ${tested ? 'tested' : ''}" data-pid="${p.id}">
                    <img src="${art(p.img)}" alt="${esc(p.name)}">
                    <span>${tested ? '✓ ' : ''}${esc(p.name)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="sc-chalkboard">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">
                <h3 style="margin:0">🔬 Kitchen Test: ${esc(item.name)}</h3>
                <button type="button" class="btn mini" id="c1ReplayTest" style="background:#fef0b3;color:#241c15;border:2px solid #241c15">${actionLabel}</button>
              </div>
              <canvas id="c1PantryDemoCv" class="sc-canvas" width="440" height="190" style="background:#fffdf5;cursor:pointer;margin-bottom:10px"></canvas>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:.9rem">
                <span style="background:rgba(254,240,179,.22);border:1.5px solid #fef0b3;border-radius:999px;padding:3px 10px;font-weight:800;color:#fef0b3">State: ${esc(item.state)}</span>
                <span style="background:rgba(255,255,255,.14);border-radius:999px;padding:3px 10px">Shape: <strong>${esc(item.shape)}</strong></span>
                <span style="background:rgba(255,255,255,.14);border-radius:999px;padding:3px 10px">Volume: <strong>${esc(item.volume)}</strong></span>
              </div>
              <p style="margin:0;background:rgba(255,255,255,.12);padding:9px 11px;border-radius:10px;line-height:1.45;font-size:.92rem">${esc(item.pourResult)}</p>
            </div>
          </div>
          <div id="c1K1Host"></div>
        </div>
      `;

      /* Interactive animated Shape & Volume test canvas */
      const demoCv = cardHost.querySelector('#c1PantryDemoCv');
      let animStart = performance.now();
      let rafId = null;
      const DURATION = 1350;

      function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

      function drawDemo(now) {
        if (!demoCv) return;
        const c = demoCv.getContext('2d');
        const W = demoCv.width, H = demoCv.height;
        const rawT = Math.min(1, (now - animStart) / DURATION);
        const t = ease(rawT);

        // Warm kitchen counter backdrop
        c.fillStyle = '#fffdf5';
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#efe2c6';
        c.fillRect(0, H - 30, W, 30);
        c.strokeStyle = '#241c15';
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, H - 30); c.lineTo(W, H - 30); c.stroke();

        // Helper for neat labels
        function tag(txt, x, y, bg, fg) {
          c.font = 'bold 11.5px system-ui, sans-serif';
          const tw = c.measureText(txt).width + 14;
          c.fillStyle = bg;
          c.strokeStyle = '#241c15';
          c.lineWidth = 1.5;
          c.beginPath(); c.roundRect(x - tw / 2, y - 11, tw, 22, 8); c.fill(); c.stroke();
          c.fillStyle = fg;
          c.textAlign = 'center';
          c.fillText(txt, x, y + 4);
        }

        if (item.id === 'ice' || item.id === 'butter') {
          // Tall cup (left) -> Wide plate (right); solid moves across keeping exact shape & size!
          // Cup
          c.strokeStyle = '#241c15'; c.lineWidth = 2.5;
          c.fillStyle = 'rgba(219, 234, 254, 0.35)';
          c.fillRect(58, 72, 74, 88); c.strokeRect(58, 72, 74, 88);
          // Wide bowl/plate
          c.fillStyle = '#f8fafc';
          c.beginPath(); c.roundRect(245, 134, 152, 26, [6, 6, 16, 16]); c.fill(); c.stroke();

          // Arrow between containers
          c.strokeStyle = '#266047'; c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(150, 108); c.lineTo(228, 108); c.stroke();
          c.beginPath(); c.moveTo(220, 101); c.lineTo(230, 108); c.lineTo(220, 115); c.stroke();

          // Moving solid block (exact same size!)
          const sx = 95 + (320 - 95) * t;
          const sy = 138 - Math.sin(t * Math.PI) * 52 + (120 - 138) * t;
          if (item.id === 'ice') {
            c.fillStyle = '#bae6fd'; c.strokeStyle = '#0369a1'; c.lineWidth = 2.5;
            c.beginPath(); c.roundRect(sx - 20, sy - 20, 40, 40, 6); c.fill(); c.stroke();
            c.strokeStyle = '#fff'; c.lineWidth = 2;
            c.beginPath(); c.moveTo(sx - 11, sy - 10); c.lineTo(sx - 3, sy - 10); c.stroke();
          } else {
            c.fillStyle = '#fde047'; c.strokeStyle = '#854d0e'; c.lineWidth = 2.5;
            c.beginPath(); c.roundRect(sx - 34, sy - 14, 68, 28, 4); c.fill(); c.stroke();
          }
          tag('Tall Cup', 95, 44, '#f3f4f6', '#241c15');
          tag('Wide Plate', 321, 44, '#f3f4f6', '#241c15');
          if (rawT > 0.85) tag('Same Shape & Same Size!', 321, 80, '#e6f6ed', '#1f7a4c');
        } else if (item.id === 'melted_butter' || item.id === 'vinegar') {
          // Tall graduated cylinder (left) pouring into wide shallow bowl (right) -> same mL!
          const liqCol = item.id === 'melted_butter' ? '#facc15' : '#f59e0b';
          const volTxt = item.id === 'melted_butter' ? '50 mL' : '100 mL';
          const leftH = 74 * (1 - t);
          const rightH = 26 * t;

          // Tall cup
          c.fillStyle = liqCol;
          if (leftH > 1) c.fillRect(68, 160 - leftH, 54, leftH);
          c.strokeStyle = '#241c15'; c.lineWidth = 2.5;
          c.strokeRect(68, 72, 54, 88);
          // Tick marks on tall cup
          for (let y = 90; y <= 145; y += 18) { c.beginPath(); c.moveTo(68, y); c.lineTo(78, y); c.stroke(); }

          // Pour stream while animating
          if (rawT > 0.05 && rawT < 0.92) {
            c.strokeStyle = liqCol; c.lineWidth = 6;
            c.beginPath(); c.moveTo(124, 86); c.quadraticCurveTo(210, 62, 295, 134); c.stroke();
          }

          // Wide bowl
          c.fillStyle = liqCol;
          if (rightH > 1) {
            c.beginPath(); c.roundRect(245, 158 - rightH, 152, rightH, [2, 2, 14, 14]); c.fill();
          }
          c.strokeStyle = '#241c15'; c.lineWidth = 2.5;
          c.beginPath(); c.roundRect(243, 114, 156, 46, [4, 4, 16, 16]); c.stroke();

          tag(`Tall Cup (${volTxt})`, 95, 44, '#f3f4f6', '#241c15');
          tag(`Wide Bowl (${rawT > 0.85 ? volTxt : '...'})`, 321, 44, '#f3f4f6', '#241c15');
          if (rawT > 0.85) tag(`New Shape · Still ${volTxt}!`, 321, 86, '#fef0b3', '#241c15');
        } else if (item.id === 'steam') {
          // Pot with lid lifting and steam spreading everywhere across the kitchen
          c.fillStyle = '#94a3b8'; c.strokeStyle = '#241c15'; c.lineWidth = 2.5;
          c.beginPath(); c.roundRect(160, 112, 120, 48, [4, 4, 14, 14]); c.fill(); c.stroke();
          // Lifting lid
          const lidY = 108 - 38 * t;
          c.fillStyle = '#cbd5e1';
          c.beginPath(); c.roundRect(154, lidY, 132, 10, 5); c.fill(); c.stroke();
          // Spreading steam puffs
          const puffs = [
            [-120, -68], [-65, -82], [0, -88], [68, -76], [125, -62],
            [-95, -35], [95, -38], [-35, -52], [38, -48]
          ];
          puffs.forEach(([dx, dy]) => {
            const px = 220 + dx * t;
            const py = 112 + dy * t;
            const rad = 10 + 16 * t;
            c.fillStyle = `rgba(186, 230, 253, ${0.55 - 0.15 * t})`;
            c.beginPath(); c.arc(px, py, rad, 0, Math.PI * 2); c.fill();
            c.strokeStyle = `rgba(56, 189, 248, ${0.7 - 0.2 * t})`; c.lineWidth = 1.5; c.stroke();
          });
          tag(rawT > 0.75 ? 'Spreads Out to Fill the Whole Room!' : 'Lifting Lid...', 220, 24, '#e0f2fe', '#0369a1');
        } else {
          // Sealed air bag being squeezed smaller by two side push arrows, then bouncing back!
          const squish = Math.sin(t * Math.PI); // 0 -> 1 -> 0
          const bw = 134 - 58 * squish;
          const bh = 104 + 10 * squish;
          const bx = 220 - bw / 2;
          const by = 152 - bh;

          // Puffy bag
          c.fillStyle = 'rgba(186, 230, 253, 0.55)';
          c.strokeStyle = '#0369a1'; c.lineWidth = 2.5;
          c.beginPath(); c.roundRect(bx, by, bw, bh, 14); c.fill(); c.stroke();
          // Zip top stripe
          c.fillStyle = '#fde047';
          c.fillRect(bx + 4, by + 10, bw - 8, 6);
          c.strokeStyle = '#0284c7'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(bx + 3, by + 10); c.lineTo(bx + bw - 3, by + 10); c.stroke();

          // Air swirl inside bag
          c.strokeStyle = '#0284c7'; c.lineWidth = 2;
          c.beginPath(); c.arc(220, by + bh * 0.58, 12 * (1 - 0.3 * squish), 0, Math.PI * 1.4); c.stroke();

          // Left & right squeeze arrows pushing inward
          const pushShift = 30 * squish;
          c.fillStyle = '#d94e34'; c.strokeStyle = '#241c15'; c.lineWidth = 2;
          // Left arrow
          c.beginPath();
          c.moveTo(78 + pushShift, 96); c.lineTo(116 + pushShift, 96); c.lineTo(116 + pushShift, 86);
          c.lineTo(136 + pushShift, 104); c.lineTo(116 + pushShift, 122); c.lineTo(116 + pushShift, 112);
          c.lineTo(78 + pushShift, 112); c.closePath(); c.fill(); c.stroke();
          // Right arrow
          c.beginPath();
          c.moveTo(362 - pushShift, 96); c.lineTo(324 - pushShift, 96); c.lineTo(324 - pushShift, 86);
          c.lineTo(304 - pushShift, 104); c.lineTo(324 - pushShift, 122); c.lineTo(324 - pushShift, 112);
          c.lineTo(362 - pushShift, 112); c.closePath(); c.fill(); c.stroke();

          tag(squish > 0.35 ? 'Squishes Smaller Easily!' : 'Sealed Bag Full of Air', 220, 24, '#fdece8', '#9a2413');
        }

        if (rawT < 1) {
          rafId = requestAnimationFrame(drawDemo);
        }
      }
      function startDemo() {
        if (rafId) cancelAnimationFrame(rafId);
        animStart = performance.now();
        rafId = requestAnimationFrame(drawDemo);
      }
      startDemo();
      activeCleanup.push(() => { if (rafId) cancelAnimationFrame(rafId); });

      cardHost.querySelector('#c1ReplayTest')?.addEventListener('click', startDemo);
      demoCv?.addEventListener('click', startDemo);

      cardHost.querySelectorAll('[data-pid]').forEach(btn => {
        btn.addEventListener('click', () => {
          const pid = btn.dataset.pid;
          st.activePantry = pid;
          if (!st.testedItems.includes(pid)) {
            st.testedItems.push(pid);
          }
          save();
          render();
        });
      });

      SC.ui.renderTapSentence(cardHost.querySelector('#c1K1Host'), {
        id: 'c1_k1',
        prompt: 'Tap the sentence that correctly compares solids, liquids, and gases:',
        sentences: [
          'A liquid pours to match its bowl (unfixed shape), but keeps the exact same volume (fixed volume).',
          'A solid spreads out to fill any room and changes both its shape and its volume.',
          'A liquid shrinks in volume every time you pour it from a jug into a wide bowl.',
          'A gas always keeps a fixed cube shape no matter which kitchen jar you put it in.'
        ],
        answer: 0,
        hint: 'Test Melted Butter or Vinegar above! Did its 50 mL or 100 mL volume change when poured?',
        why: 'Spot on! Solids have fixed shape & volume; liquids have unfixed shape & fixed volume; gases have unfixed shape & volume.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 0);
    }

    /* Step 2: Pip's X-Ray Goggles (Live Eye View / Close-Up / Particles!) */
    function renderCard2XRay(cardHost) {
      function getZoomCaption(zm, T) {
        const stateWord = T < 0 ? 'ice' : T >= 100 ? 'steam (gas)' : 'liquid water';
        if (zm === 'eye') {
          if (T < 0) return '1× Eye View: Frozen ice looks completely still and solid to our eyes.';
          if (T >= 100) return '1× Eye View: Boiling steam looks like a swirling misty cloud spreading into the air — no tiny particles visible.';
          return '1× Eye View: Liquid water looks smooth and clear to our eyes — we cannot see any separate particles.';
        }
        if (zm === 'macro') {
          if (T < 0) return '1,000× Close-Up: You can see tiny frost crystals on the ice, but individual water particles are STILL far too small to see!';
          if (T >= 100) return '1,000× Close-Up: Zooming into steam shows faint wispy mist, yet individual gas particles are STILL way too small to see!';
          return '1,000× Close-Up: Zooming into liquid water shows smooth shimmering water — particles are STILL far too small to see!';
        }
        return `10,000,000× X-Ray Goggles: Now you can see the tiny moving particles inside ${stateWord}!`;
      }

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Compare what water looks like with your <span class="sc-kw">eyes (1×)</span> vs. my <span class="sc-kw">X-Ray Particle Goggles (10,000,000×)</span>! Slide the temperature from <span class="sc-kw">−10 °C (ice)</span> up to <span class="sc-kw">110 °C (steam)</span>. Watch closely — do ice particles ever stop moving?')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. Tap Pip’s X-Ray Zoom:</p>
              <div class="sc-toggle-row">
                <button type="button" class="sc-toggle ${st.zoomLevel === 'eye' ? 'on' : ''}" data-zm="eye">👀 1× Eye View</button>
                <button type="button" class="sc-toggle ${st.zoomLevel === 'macro' ? 'on' : ''}" data-zm="macro">🔎 1,000× Close-Up</button>
                <button type="button" class="sc-toggle ${st.zoomLevel === 'particles' ? 'on' : ''}" data-zm="particles">🥽 10,000,000× Particles</button>
              </div>
              <div class="q-fb info" id="c1ZoomCaption" style="margin:8px 0">${esc(getZoomCaption(st.zoomLevel, st.temp))}</div>

              <p style="margin:12px 0 4px;font-weight:800">2. Set Water Temperature (°C) — slider OR type a number:</p>
              <div class="sc-slider-row">
                <input type="range" id="c1TempRange" min="-15" max="120" value="${st.temp}">
                <input type="number" class="sc-num-input" id="c1TempNum" min="-15" max="120" value="${st.temp}">
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn mini" data-tpreset="-10">🧊 Ice (−10 °C)</button>
                <button type="button" class="btn mini" data-tpreset="22">💧 Water (22 °C)</button>
                <button type="button" class="btn mini" data-tpreset="110">💨 Steam (110 °C)</button>
              </div>
              <div id="c1XrayReadout" class="q-fb good" style="margin-top:8px"></div>
            </div>
            <div>
              <canvas id="c1MacroCanvas" class="sc-canvas" width="460" height="290" ${st.zoomLevel === 'particles' ? 'hidden' : ''}></canvas>
              <canvas id="c1XrayCanvas" class="sc-canvas" width="460" height="290" ${st.zoomLevel !== 'particles' ? 'hidden' : ''}></canvas>
              <div id="c1ViewHint" style="font-size:.82rem;color:var(--muted);margin-top:6px">
                ${st.zoomLevel === 'particles'
                  ? 'Yellow brackets on ice = tiny wiggles! White trails = speed!'
                  : 'Tap <strong>🥽 10,000,000× Particles</strong> on the left to put on Pip’s X-Ray Goggles!'}
              </div>
            </div>
          </div>
          <div id="c1K2Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c1XrayCanvas'), {
        substance: 'water',
        temp: st.temp,
        showSpeedTrails: true,
        showAttractions: false,
        hideZoomToggle: true
      });
      activeCleanup.push(() => engine && engine.destroy());

      // Live animated 1x Eye View & 1,000x Close-Up canvas that responds to live temperature!
      const macroCv = cardHost.querySelector('#c1MacroCanvas');
      let macroRaf = null;
      function drawMacro(now) {
        if (!macroCv || st.zoomLevel === 'particles') return;
        const c = macroCv.getContext('2d');
        const W = macroCv.width, H = macroCv.height;
        const t = now * 0.002;
        const T = st.temp;
        const isIce = T < 0;
        const isGas = T >= 100;
        const isClose = st.zoomLevel === 'macro';

        // Background
        c.fillStyle = isClose ? '#0f2537' : '#fffdf5';
        c.fillRect(0, 0, W, H);

        // Top HUD bar matching particle lens
        c.fillStyle = '#1b384c';
        c.fillRect(0, 0, W, 42);
        c.fillStyle = '#fef0b3';
        c.font = 'bold 14px system-ui, sans-serif';
        c.textAlign = 'left';
        const stateTitle = isIce ? 'Solid Ice' : isGas ? 'Steam (Gas)' : 'Liquid Water';
        c.fillText(`${isClose ? '🔎 1,000× Close-Up' : '👀 1× Eye View'} · ${stateTitle}`, 16, 26);
        c.textAlign = 'right';
        c.fillStyle = '#7dd3fc';
        c.fillText(`${T} °C`, W - 16, 26);

        if (!isClose) {
          // 1x Eye View — clear cartoon kitchen scene of Ice / Liquid Water / Boiling Steam
          c.fillStyle = '#efe2c6';
          c.fillRect(0, H - 36, W, 36);
          c.strokeStyle = '#241c15'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(0, H - 36); c.lineTo(W, H - 36); c.stroke();

          if (isIce) {
            // Glass bowl with crisp solid ice cubes
            c.fillStyle = 'rgba(219, 234, 254, 0.35)';
            c.strokeStyle = '#241c15'; c.lineWidth = 2.5;
            c.beginPath(); c.roundRect(140, 128, 180, 124, [8, 8, 22, 22]); c.fill(); c.stroke();
            [[168, 190], [220, 192], [268, 188], [194, 150], [244, 152]].forEach(([x, y]) => {
              c.fillStyle = '#bae6fd'; c.strokeStyle = '#0284c7'; c.lineWidth = 2.5;
              c.beginPath(); c.roundRect(x - 22, y - 20, 44, 40, 7); c.fill(); c.stroke();
              c.strokeStyle = '#fff'; c.lineWidth = 2;
              c.beginPath(); c.moveTo(x - 12, y - 10); c.lineTo(x - 2, y - 10); c.stroke();
            });
          } else if (!isGas) {
            // Clear beaker with smooth gently rippling liquid water
            const wave = Math.sin(t * 2) * 3;
            c.fillStyle = '#38bdf8';
            c.beginPath();
            c.moveTo(148, 146 + wave);
            c.quadraticCurveTo(230, 138 - wave, 312, 146 + wave);
            c.lineTo(312, 248); c.lineTo(148, 248); c.closePath(); c.fill();
            // Gently warm wisps if hot (>70 C)
            if (T >= 70) {
              c.strokeStyle = 'rgba(148, 163, 184, 0.65)'; c.lineWidth = 3;
              for (let i = 0; i < 4; i++) {
                const wx = 175 + i * 36;
                const wy = 128 - ((t * 22 + i * 18) % 55);
                c.beginPath(); c.arc(wx + Math.sin(t + i) * 5, wy, 10, 0, Math.PI * 2); c.stroke();
              }
            }
            c.strokeStyle = '#241c15'; c.lineWidth = 3;
            c.beginPath(); c.roundRect(146, 100, 168, 150, [6, 6, 18, 18]); c.stroke();
          } else {
            // Boiling pot with rising swirling steam clouds!
            c.fillStyle = '#64748b'; c.strokeStyle = '#241c15'; c.lineWidth = 3;
            c.beginPath(); c.roundRect(145, 174, 170, 78, [6, 6, 18, 18]); c.fill(); c.stroke();
            c.fillStyle = '#38bdf8';
            c.fillRect(150, 180, 160, 18);
            // Rising steam puffs
            for (let i = 0; i < 9; i++) {
              const prog = (t * 0.55 + i * 0.17) % 1;
              const px = 165 + (i % 5) * 32 + Math.sin(t * 2 + i) * 14;
              const py = 170 - prog * 112;
              const rad = 12 + prog * 18;
              c.fillStyle = `rgba(203, 213, 225, ${0.72 * (1 - prog * 0.5)})`;
              c.beginPath(); c.arc(px, py, rad, 0, Math.PI * 2); c.fill();
              c.strokeStyle = `rgba(100, 116, 139, ${0.5 * (1 - prog * 0.5)})`; c.lineWidth = 1.5; c.stroke();
            }
            // Orange burner glow under pot
            c.fillStyle = '#f97316';
            c.fillRect(170, 254, 120, 7);
          }

          // Bottom caption pill
          c.fillStyle = '#241c15';
          c.font = 'bold 12.5px system-ui, sans-serif';
          c.textAlign = 'center';
          c.fillText(isIce ? 'Looks totally still & solid to our eyes!' : isGas ? 'Looks like rising steam clouds — no particles visible!' : 'Looks completely smooth — no particles visible!', W / 2, H - 14);
        } else {
          // 1,000x Close-Up microscope circle
          const cx = W / 2, cy = 164, rad = 98;
          c.save();
          c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.clip();
          if (isIce) {
            c.fillStyle = '#bae6fd'; c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
            c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2;
            for (let i = -3; i <= 3; i++) {
              c.beginPath(); c.moveTo(cx + i * 32, cy - rad); c.lineTo(cx + i * 32 + 40, cy + rad); c.stroke();
              c.beginPath(); c.moveTo(cx - rad, cy + i * 28); c.lineTo(cx + rad, cy + i * 28 - 25); c.stroke();
            }
          } else if (!isGas) {
            c.fillStyle = '#0284c7'; c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
            c.strokeStyle = 'rgba(186, 230, 253, 0.45)'; c.lineWidth = 4;
            for (let i = -3; i <= 3; i++) {
              const ry = cy + i * 26 + Math.sin(t * 2 + i) * 5;
              c.beginPath(); c.moveTo(cx - rad, ry); c.quadraticCurveTo(cx, ry - 10, cx + rad, ry); c.stroke();
            }
          } else {
            c.fillStyle = '#1e293b'; c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
            for (let i = 0; i < 12; i++) {
              const mx = cx + Math.sin(t + i * 1.3) * 68;
              const my = cy + Math.cos(t * 0.9 + i * 1.1) * 62;
              c.fillStyle = 'rgba(226, 232, 240, 0.22)';
              c.beginPath(); c.arc(mx, my, 24, 0, Math.PI * 2); c.fill();
            }
          }
          c.restore();
          c.strokeStyle = '#fef0b3'; c.lineWidth = 5;
          c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.stroke();
          c.fillStyle = '#fef0b3';
          c.font = 'bold 12px system-ui, sans-serif';
          c.textAlign = 'center';
          c.fillText('Still way too small to see individual particles! Try 10,000,000×!', W / 2, H - 10);
        }

        macroRaf = requestAnimationFrame(drawMacro);
      }
      if (st.zoomLevel !== 'particles') {
        macroRaf = requestAnimationFrame(drawMacro);
      }
      activeCleanup.push(() => { if (macroRaf) cancelAnimationFrame(macroRaf); });

      const readout = cardHost.querySelector('#c1XrayReadout');
      const zoomCapEl = cardHost.querySelector('#c1ZoomCaption');
      function syncTemp(val) {
        st.temp = clamp(Number(val), -15, 120);
        engine.setTemp(st.temp);
        const r = cardHost.querySelector('#c1TempRange');
        const n = cardHost.querySelector('#c1TempNum');
        if (r) r.value = st.temp;
        if (n) n.value = st.temp;
        const desc = engine.getState().description;
        if (readout) readout.innerHTML = `<strong>${esc(desc.phase)}:</strong> ${esc(desc.note)}`;
        if (zoomCapEl) zoomCapEl.textContent = getZoomCaption(st.zoomLevel, st.temp);
        if (st.zoomLevel === 'particles' && !st.seenZoom) {
          st.seenZoom = true;
          save();
        }
      }
      syncTemp(st.temp);

      cardHost.querySelectorAll('[data-zm]').forEach(b => b.addEventListener('click', () => {
        st.zoomLevel = b.dataset.zm;
        if (st.zoomLevel === 'particles') {
          st.seenZoom = true;
          journal && journal.addRun({
            title: 'X-Ray Goggles: Water particles',
            sentence: `You zoomed into water at ${st.temp} °C with speed trails ON and watched the particles moving.`,
            chips: [`${st.temp} °C`, 'Particles always move']
          });
        }
        save();
        render();
      }));

      cardHost.querySelector('#c1TempRange')?.addEventListener('input', e => { syncTemp(e.target.value); save(); });
      const numInp = cardHost.querySelector('#c1TempNum');
      numInp?.addEventListener('change', e => { syncTemp(e.target.value); save(); });
      cardHost.querySelectorAll('[data-tpreset]').forEach(b => b.addEventListener('click', () => {
        syncTemp(b.dataset.tpreset);
        save();
      }));

      SC.ui.renderKeyIdeaPopout(cardHost.querySelector('#c1K2Host'), {
        id: 'c1_k2',
        title: 'Particles Never Stop Moving (And Never Melt!)',
        ruleHTML: 'Even in frozen ice, particles <span class="sc-kw">wiggle in place</span>. Adding heat makes them move <span class="sc-kw">faster</span> — the individual particles do NOT melt or grow bigger!',
        question: 'What happens to a single water particle when ice warms up into liquid water?',
        options: [
          'The particle itself melts into a soft puddle',
          'The particle stays the exact same size and starts moving faster',
          'The particle wakes up from being completely dead still',
          'The particle swells up to twice its size to fill the glass'
        ],
        answer: 1,
        hint: 'Look at one blue dot on the canvas as you switch from −10 °C to 22 °C. Did the dot change size, or only how it moves?',
        why: 'Awesome! Individual particles never melt or swell — only their speed and spacing change.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 1);
    }

    /* Card 3: Empty Space Challenge (Predict -> Squish Plunger -> Tap Empty Space) */
    function renderCard3EmptySpace(cardHost) {
      const sub = st.squishSub || 'air_gas';
      const subTemp = sub === 'air_gas' ? 22 : sub === 'ice_box' ? -10 : 22;
      const engineSub = sub === 'ice_box' ? 'water' : sub === 'water_box' ? 'water' : 'air_gas';
      const plungerVal = st.plungerVal || 0;

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('patThink', 'Here is a tricky puzzle! Most people think there is <em>air</em> or <em>water</em> between particles. Let’s test it using a <span class="sc-kw">Sealed Syringe</span> (a closed tube with a push-down handle and rubber stopper) plus our <span class="sc-kw">Empty-Space Tap Probe</span>!')}
          <div class="sc-predict-box">
            <strong>1. Predict BEFORE testing:</strong> Which sealed syringe will squish smaller when you push the handle down?
            <div class="sc-toggle-row" style="margin-top:8px">
              ${['Ice (Solid)', 'Water (Liquid)', 'Air (Gas)'].map(opt => `
                <button type="button" class="sc-toggle ${st.squishPredict === opt ? 'on' : ''}" data-spred="${opt}">${opt}</button>
              `).join('')}
            </div>
            ${st.squishPredict ? `<div style="font-size:.88rem;color:#1e3a8a">✓ Prediction locked: <strong>${esc(st.squishPredict)}</strong>. Now push the syringe handle down below to test it!</div>` : ''}
          </div>

          <div class="sc-bench" style="margin-top:12px">
            <div>
              <p style="margin:0 0 6px;font-weight:800">2. Fill the Sealed Syringe &amp; push the handle down:</p>
              <div class="sc-toggle-row">
                <button type="button" class="sc-toggle ${sub === 'ice_box' ? 'on' : ''}" data-ssub="ice_box">🧊 Solid Ice</button>
                <button type="button" class="sc-toggle ${sub === 'water_box' ? 'on' : ''}" data-ssub="water_box">💧 Liquid Water</button>
                <button type="button" class="sc-toggle ${sub === 'air_gas' ? 'on' : ''}" data-ssub="air_gas">💨 Air (Gas)</button>
              </div>

              <label style="display:block;margin-top:10px;font-weight:800">Push Syringe Handle Down (0% to 100%):</label>
              <div class="sc-slider-row">
                <input type="range" id="c1PlungeRange" min="0" max="100" value="${Math.round(plungerVal * 100)}" ${!st.squishPredict ? 'disabled' : ''}>
                <input type="number" class="sc-num-input" id="c1PlungeNum" min="0" max="100" value="${Math.round(plungerVal * 100)}" ${!st.squishPredict ? 'disabled' : ''}>
                <span style="font-weight:800">%</span>
              </div>
              ${!st.squishPredict ? '<div class="q-fb info">Lock in your prediction in Step 1 first to unlock the syringe handle!</div>' : ''}

              <div class="q-fb ${st.tappedEmpty ? 'good' : 'info'}" style="margin-top:10px" id="c1ProbeStatus">
                ${st.tappedEmpty
                  ? '✓ Empty-Space Probe checked! You found pure empty space — NOTHING is between the particles!'
                  : '<strong>3. Now tap the dark gap BETWEEN two particles</strong> on the X-Ray canvas to see what is in there!'}
              </div>
              <ul style="margin:10px 0 0;padding-left:18px;font-size:.9rem">
                <li>${st.squishPredict ? '✓' : '☐'} Prediction locked</li>
                <li>${st.squishedGas ? '✓' : '☐'} Squished Air (Gas) in the sealed syringe</li>
                <li>${st.tappedEmpty ? '✓' : '☐'} Tapped the empty space between particles</li>
              </ul>
            </div>
            <div>
              <canvas id="c1PlungeCanvas" class="sc-canvas" width="460" height="295"></canvas>
            </div>
          </div>
          <div id="c1K3Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c1PlungeCanvas'), {
        substance: engineSub,
        temp: subTemp,
        syringeMode: true,
        plunger: plungerVal,
        emptySpaceProbe: true,
        showSpeedTrails: true,
        onProbeTap: info => {
          if (info.isEmpty && !st.tappedEmpty) {
            st.tappedEmpty = true;
            journal && journal.addRun({
              title: 'Empty-Space Tap Probe',
              sentence: 'You tapped the gap between particles and saw there is nothing there — just empty space!',
              chips: ['Empty space', 'Not air or water']
            });
            save();
            const ps = cardHost.querySelector('#c1ProbeStatus');
            if (ps) {
              ps.className = 'q-fb good';
              ps.textContent = '✓ Empty-Space Probe checked! You found pure empty space — NOTHING is between the particles!';
            }
            maybeAwardBadge();
          }
        }
      });
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      cardHost.querySelectorAll('[data-spred]').forEach(b => b.addEventListener('click', () => {
        st.squishPredict = b.dataset.spred;
        save();
        render();
      }));
      cardHost.querySelectorAll('[data-ssub]').forEach(b => b.addEventListener('click', () => {
        st.squishSub = b.dataset.ssub;
        st.plungerVal = 0;
        save();
        render();
      }));

      function applyPlunge(pct) {
        const clamped = clamp(Number(pct) || 0, 0, 100);
        st.plungerVal = clamped / 100;
        engine.setPlunger(st.plungerVal);
        const r = cardHost.querySelector('#c1PlungeRange');
        const n = cardHost.querySelector('#c1PlungeNum');
        if (r) r.value = clamped;
        if (n) n.value = clamped;
        if (clamped >= 40) {
          if (sub === 'air_gas' && !st.squishedGas) {
            st.squishedGas = true;
            journal && journal.addRun({
              title: 'Squish Plunger: Air (Gas)',
              sentence: 'The plunger squished the air easily by pushing the gas particles into the empty spaces between them.',
              chips: ['Gas', 'Squishes easily', 'Big empty spaces']
            });
            save();
          } else if (sub !== 'air_gas' && !st.squishedSolid) {
            st.squishedSolid = true;
            save();
          }
        }
      }
      cardHost.querySelector('#c1PlungeRange')?.addEventListener('input', e => applyPlunge(e.target.value));
      cardHost.querySelector('#c1PlungeNum')?.addEventListener('change', e => applyPlunge(e.target.value));

      SC.ui.renderKeyIdeaPopout(cardHost.querySelector('#c1K3Host'), {
        id: 'c1_k3',
        title: 'There Is ONLY Empty Space Between Particles',
        ruleHTML: 'Between particles there is <span class="sc-kw">nothing at all</span> — not air, not water, just <span class="sc-kw">empty space</span>! Gases have huge empty spaces, so they squish easily.',
        question: 'Why did the plunger squish the jar of air easily, but could NOT squish the ice?',
        options: [
          'Air particles are soft and squishy like tiny sponges',
          'Air particles have huge empty spaces between them that they can be pushed into',
          'Ice particles are glued to the glass walls so they cannot move',
          'Air particles disappear when you push the plunger down'
        ],
        answer: 1,
        hint: 'Remember: particles themselves are never soft or destroyed — look at the gaps between them!',
        why: 'Nailed it! Gases squish because their particles have huge empty spaces between them.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 2);
    }

    /* Card 4: Attraction Pull-Lines ("Magnet Pull") + 5 Rules Summary */
    function renderCard4Attractions(cardHost) {
      const aTemp = st.attrTemp != null ? st.attrTemp : 18;
      const pullOn = st.pullOn !== false; // Stage 1 default ON!

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Wait a second — if particles are always wiggling, why doesn’t a stick of butter just fall apart into dust? Turn on <span class="sc-kw">Magnet Pull-Lines</span> and warm up the butter to find out!')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. Toggle Attraction Pull-Lines:</p>
              <div class="sc-toggle-row">
                <button type="button" class="sc-toggle ${pullOn ? 'on' : ''}" id="c1PullBtn">🧲 Magnet Pull-Lines: ${pullOn ? 'ON' : 'OFF'}</button>
              </div>
              <p style="margin:12px 0 4px;font-weight:800">2. Warm up or cool down the Butter (°C):</p>
              <div class="sc-slider-row">
                <input type="range" id="c1ButterRange" min="5" max="80" value="${aTemp}">
                <input type="number" class="sc-num-input" id="c1ButterNum" min="5" max="80" value="${aTemp}">
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn mini" data-btemp="15">🧈 Cold Solid (15 °C)</button>
                <button type="button" class="btn mini" data-btemp="55">🫠 Melted Liquid (55 °C)</button>
              </div>
              <div class="sc-chalkboard" style="margin-top:12px">
                <h3>⭐ The 5 Rules of Particle Theory</h3>
                <ol style="margin:6px 0 0;padding-left:20px;line-height:1.5;font-size:.93rem">
                  ${SC.PARTICLE_RULES.map(r => `<li>${esc(r)}</li>`).join('')}
                </ol>
              </div>
            </div>
            <div>
              <canvas id="c1AttrCanvas" class="sc-canvas" width="460" height="295"></canvas>
              <div style="font-size:.82rem;color:var(--muted);margin-top:6px">Bright gold dashed lines = strong pull (solid). Thin blue lines = medium pull (liquid).</div>
            </div>
          </div>
          <div id="c1K4Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c1AttrCanvas'), {
        substance: 'butter',
        temp: aTemp,
        showAttractions: pullOn,
        showSpeedTrails: true
      });
      activeCleanup.push(() => engine && engine.destroy());

      cardHost.querySelector('#c1PullBtn')?.addEventListener('click', () => {
        st.pullOn = !pullOn;
        st.pullToggled = true;
        save();
        render();
      });

      function setBTemp(v) {
        st.attrTemp = clamp(Number(v), 5, 80);
        st.pullToggled = true;
        engine.setTemp(st.attrTemp);
        const r = cardHost.querySelector('#c1ButterRange');
        const n = cardHost.querySelector('#c1ButterNum');
        if (r) r.value = st.attrTemp;
        if (n) n.value = st.attrTemp;
        save();
      }
      cardHost.querySelector('#c1ButterRange')?.addEventListener('input', e => setBTemp(e.target.value));
      cardHost.querySelector('#c1ButterNum')?.addEventListener('change', e => setBTemp(e.target.value));
      cardHost.querySelectorAll('[data-btemp]').forEach(b => b.addEventListener('click', () => {
        setBTemp(b.dataset.btemp);
        journal && journal.addRun({
          title: `Butter Attraction Test (${st.attrTemp} °C)`,
          sentence: st.attrTemp < 35
            ? 'Cold butter stayed solid because strong pull-lines held the wiggling particles in neat rows.'
            : 'Warm butter melted because faster particles slipped past the medium pull-lines.',
          chips: [`${st.attrTemp} °C`, 'Attraction pull']
        });
        render();
      }));

      SC.ui.renderKeyWordGap(cardHost.querySelector('#c1K4Host'), {
        id: 'c1_k4',
        text: 'Solid particles stay in neat rows because they {0} on each other strongly. When you add heat, particles move {1} and start sliding past each other.',
        gaps: [
          { accept: ['pull', 'attract', 'hold'] },
          { accept: ['faster', 'quicker', 'more quickly'] }
        ],
        hint: 'Check Rule 4 and Rule 5 on the green chalkboard above! (Words like "pull" or "attract", and "faster".)',
        why: 'Brilliant! You just unlocked all 5 Rules of Particle Theory!'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 3);
    }

    /* ---------------- STAGE 2: CHALLENGE (Pack Chef Pat's Pantry!) ---------------- */
    function renderChallenge(body) {
      SC.ui.renderStepProgress(host.querySelector('#c1ProgBar'), CHALLENGE_ROUNDS.map((r, i) => ({
        label: r.food, done: !!(st.challengeDone[r.id] && st.challengeDone[r.id].done !== false)
      })), 'Challenge progress');

      const rIdx = clamp(st.challengeIdx, 0, CHALLENGE_ROUNDS.length - 1);
      const round = CHALLENGE_ROUNDS[rIdx];
      const rec = st.challengeDone[round.id] || null;
      const isItemDone = r => !!(st.challengeDone[r.id] && st.challengeDone[r.id].done !== false);
      const doneCount = CHALLENGE_ROUNDS.filter(isItemDone).length;

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Time for your Pantry Challenge! Match each kitchen item to its <span class="sc-kw">state of matter</span> AND the <span class="sc-kw">particle rule</span> that explains how it behaves.')}
          <div class="sc-step-pills" role="tablist">
            <span class="sc-step-label">Items:</span>
            ${CHALLENGE_ROUNDS.map((r, i) => `<button type="button" class="sc-step-pill ${i === rIdx ? 'active' : ''} ${isItemDone(r) ? 'done' : ''}" data-ri="${i}">${isItemDone(r) ? '✓ ' : ''}${esc(r.food)}</button>`).join('')}
          </div>
          <div class="sc-bench">
            <div class="sc-chalkboard" style="text-align:center">
              <img src="${art(round.img)}" alt="${esc(round.food)}" style="width:115px;height:115px;object-fit:contain;background:#fffdf5;border-radius:16px;padding:8px;border:2.5px solid #241c15">
              <h3 style="margin-top:10px">${esc(round.food)}</h3>
              <p style="margin:6px 0 0;font-size:.96rem">${esc(round.clue)}</p>
            </div>
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. Which state of matter is it?</p>
              <div class="sc-toggle-row" id="c1ChStates">
                ${round.stateOpts.map((o, i) => `<button type="button" class="sc-toggle" data-cs="${i}" ${rec ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
              </div>
              <p style="margin:12px 0 6px;font-weight:800">2. Which particle rule explains it?</p>
              <div style="display:grid;gap:7px" id="c1ChRules">
                ${round.ruleOpts.map((o, i) => `<button type="button" class="q-opt ${rec ? (i === round.ruleAns ? 'right' : rec.r === i ? 'wrong' : '') : ''}" data-cr="${i}" ${rec ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
              </div>
              <div style="margin-top:12px">
                ${!rec ? `<button type="button" class="btn primary" id="c1ChSubmit">Check this item</button>` : ''}
                ${rec && rec.done === false ? `<div class="q-fb info" style="margin-top:8px"><strong>Not quite — the right answer is ${esc(round.stateOpts[round.stateAns])}!</strong> ${esc(round.why)}<div style="margin-top:8px"><button type="button" class="btn primary mini" id="c1ChGotIt">👍 I've got it!</button></div></div>` : ''}
                ${rec && rec.done !== false ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(round.why)}</div>` : ''}
              </div>
            </div>
          </div>
          <div class="sc-footer-nav">
            <button type="button" class="btn" id="c1BackLearn">← Back to Learn</button>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="sh-pill ${doneCount === CHALLENGE_ROUNDS.length ? 'done' : 'todo'}">${doneCount} of ${CHALLENGE_ROUNDS.length} packed</span>
              ${rIdx < CHALLENGE_ROUNDS.length - 1
                ? `<button type="button" class="btn primary" id="c1NextRound">Next item →</button>`
                : `<button type="button" class="btn primary" id="c1ToCheck">Go to 3. Check &amp; Worksheet →</button>`}
            </div>
          </div>
        </div>
      `;

      let pickS = rec ? rec.s : -1;
      let pickR = rec ? rec.r : -1;
      function paintPicks() {
        body.querySelectorAll('[data-cs]').forEach(b => b.classList.toggle('on', Number(b.dataset.cs) === pickS));
        body.querySelectorAll('[data-cr]').forEach(b => b.classList.toggle('selected', Number(b.dataset.cr) === pickR));
      }
      paintPicks();

      body.querySelectorAll('[data-ri]').forEach(b => b.addEventListener('click', () => { st.challengeIdx = Number(b.dataset.ri); save(); render(); }));
      body.querySelectorAll('[data-cs]').forEach(b => b.addEventListener('click', () => { pickS = Number(b.dataset.cs); paintPicks(); }));
      body.querySelectorAll('[data-cr]').forEach(b => b.addEventListener('click', () => { pickR = Number(b.dataset.cr); paintPicks(); }));
      body.querySelector('#c1ChSubmit')?.addEventListener('click', () => {
        if (pickS < 0 || pickR < 0) { WAB.core.toast('Pick both a state and a particle rule first!', 'warn'); return; }
        const ok = pickS === round.stateAns && pickR === round.ruleAns;
        st.challengeDone[round.id] = { s: pickS, r: pickR, ok, done: ok };
        save();
        render();
      });
      body.querySelector('#c1ChGotIt')?.addEventListener('click', () => {
        if (st.challengeDone[round.id]) st.challengeDone[round.id].done = true;
        save();
        render();
      });
      body.querySelector('#c1BackLearn')?.addEventListener('click', () => { st.stage = 'learn'; save(); render(); });
      body.querySelector('#c1NextRound')?.addEventListener('click', () => { st.challengeIdx = rIdx + 1; save(); render(); });
      body.querySelector('#c1ToCheck')?.addEventListener('click', () => { st.stage = 'check'; save(); render(); });
    }

    /* ---------------- STAGE 3: CHECK & WORKSHEET ---------------- */
    function renderCheck(body) {
      let earned = 0, avail = 0, doneCount = 0;
      CHECK_QUESTIONS.forEach(q => {
        const m = WAB.questions.qMarks(q);
        avail += m;
        const qst = store.get(`c1q.${q.id}`, {});
        if (qst.locked) { earned += (qst.earned || 0); doneCount++; }
      });
      const allDone = doneCount === CHECK_QUESTIONS.length;

      WAB.flow.renderProgressBar(host.querySelector('#c1ProgBar'), CHECK_QUESTIONS.map((q, i) => ({
        label: `Q${i + 1}`,
        targetId: `qcard-${q.id}`,
        done: !!store.get(`c1q.${q.id}.locked`, false)
      })));

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', `Time for your <strong>Class 1 Check</strong>! You get one go per question, so read carefully before you press Check. When you finish, press <strong>Make my worksheet</strong> at the bottom to save your PDF for Toddle.`)}
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:10px 0">
            <div style="font-weight:800;font-size:1.02rem">Points so far: <span style="color:var(--accent)">${earned} of ${avail}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" id="c1MakeWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn" id="c1BlankWsBtn">🖨️ Blank copy</button>
            </div>
          </div>
          <div id="c1LevelSlot"></div>
        </div>
        <div id="c1QList"></div>
      `;

      scaffold.renderPicker(body.querySelector('#c1LevelSlot'), {
        title: 'Choose your Challenge Level (optional for writing help)',
        subtitle: 'Pick how much writing support you want on the Explain question below. Higher levels unlock higher Grade 6 bands!',
        allowChange: true
      });

      const qList = body.querySelector('#c1QList');
      CHECK_QUESTIONS.forEach(q => {
        qList.appendChild(WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'c1q',
          scaffold,
          onUpdate: () => {
            save();
            renderCheck(body);
          }
        }));
      });

      const onMakePdf = () => SC.ui.handleMakeWorksheetClick(CHECK_QUESTIONS, store, 'c1q', ctx.identity, onOpenWorksheet);
      const onBlank = () => onOpenWorksheet('blank');
      body.querySelector('#c1MakeWsBtn')?.addEventListener('click', onMakePdf);
      body.querySelector('#c1BlankWsBtn')?.addEventListener('click', onBlank);
      SC.ui.renderCheckBottomBar(body, {
        allDone, doneCount, totalCount: CHECK_QUESTIONS.length, earned, avail, onMakePdf, onBlank
      });
    }

    render();
    return {
      destroy: cleanup,
      getStepsForWorksheet() {
        return [
          { label: 'Pantry Shape & Volume', done: cardDone(0) },
          { label: 'X-Ray Goggles & Motion', done: cardDone(1) },
          { label: 'Empty Space & Sealed Syringe', done: cardDone(2) },
          { label: 'Magnet Pull-Lines', done: cardDone(3) },
          { label: 'Challenge: Pack the Pantry', done: challengeAllDone() }
        ];
      }
    };
  }

  SC.classes.class1_pantry = {
    meta: SC.CLASSES_META[0],
    questions: CHECK_QUESTIONS,
    render: renderClass1,
    qPrefix: 'c1q',
    stateKey: 'c1.state'
  };
})(window);
