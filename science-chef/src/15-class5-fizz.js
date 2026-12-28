/* ==========================================================================
   Science Chef Academy — Class 5 · The Fizz Lab: Baking Soda, Baking Powder
   & Cold Reactions (+ Optional Yeast Dough Stretch)
   approx. 25 min · Stage 3 Student-Built Particle Models:
   - Cold-bowl Baking Soda vs. Baking Powder tests (stove OFF, 22 °C)
   - Student-Built Before/After Particle Card Arranger vs. X-Ray Lens
   - Optional Yeast Dough Stretch (Cold / Warm / Too-Hot)
   - Variable-Tagging Challenge (IV / DV / CV) + 6-question WAB Check
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  SC.classes = SC.classes || {};

  /* ---- 3 Cold-Bowl Cup Setups (Card 1 — Stove OFF!) ---- */
  const FIZZ_CUPS = [
    {
      id: 'bs_water', engineSub: 'baking_soda_water',
      name: 'Cup 1: Baking Soda + Plain Water', img: 'prop-baking-powders',
      pour: { emoji: '🥄', name: 'Baking Soda Scoop', jar: 'Plain Water', btn: 'Pour Baking Soda In' },
      temp: 22, foamCm: '0.0 cm',
      result: 'No fizz! Baking soda just dissolved into plain water (physical change). It needs a sour partner to react!'
    },
    {
      id: 'bs_sour', engineSub: 'baking_soda_sour',
      name: 'Cup 2: Baking Soda + Sour Lemon Juice', img: 'prop-lemon-vinegar',
      pour: { emoji: '🍋', name: 'Sour Lemon Juice Jug', jar: 'Baking Soda Pile', btn: 'Pour Lemon Juice In' },
      temp: 22, foamCm: '7.4 cm',
      result: 'BIG cold fizz! White soda + yellow sour particles bump and rearrange into cyan CO₂ gas bubbles + green dissolved salt — stove OFF!'
    },
    {
      id: 'bp_water', engineSub: 'baking_powder_water',
      name: 'Cup 3: Baking Powder + Plain Water', img: 'prop-baking-powders',
      pour: { emoji: '💧', name: 'Plain Water Beaker', jar: 'Dry Baking Powder', btn: 'Pour Plain Water In' },
      temp: 22, foamCm: '4.8 cm',
      result: 'Instant fizz in plain water! Baking powder already carries a dry sour partner inside — water lets both move, bump, and rearrange into CO₂ + new salt!'
    }
  ];

  /* ---- Stage 3 Particle Model Cards (Card 2 — Shuffled, NO '(Trap!)' giveaways) ---- */
  const MODEL_TOKENS = [
    { id: 'bs', label: '⚪ White Baking Soda particles', slot: 'before' },
    { id: 'dry_sour', label: '🟡 Yellow Dry Sour Partner particles', slot: 'before' },
    { id: 'water', label: '🔵 Blue Plain Water particles', slot: 'before' },
    { id: 'co2', label: '🫧 Rising Carbon Dioxide (CO₂) gas bubbles', slot: 'after' },
    { id: 'new_mix', label: '🟢 New dissolved product particles', slot: 'after' },
    { id: 'trap_steam', label: '🔥 Boiling steam at 100 °C', slot: 'trap' },
    { id: 'trap_melted', label: '🫠 Melted powder puddles', slot: 'trap' }
  ];
  const BEFORE_ORDER = ['water', 'trap_steam', 'co2', 'bs', 'trap_melted', 'new_mix', 'dry_sour'];
  const AFTER_ORDER  = ['trap_melted', 'dry_sour', 'new_mix', 'water', 'trap_steam', 'bs', 'co2'];
  const tokenById = (id) => MODEL_TOKENS.find(t => t.id === id);

  /* ---- Challenge: Variable-Tagging Mini-Lab (mixed order) ---- */
  const VAR_CARDS = [
    { id: 'v3', text: 'Amount of plain water in every cup (50 mL)', ans: 'cv', why: 'Keeping the water amount identical makes it a fair test — a Control Variable!' },
    { id: 'v2', text: 'How high the foam bubbles rise (measured in cm)', ans: 'dv', why: 'This is what you measure to see what happened — the Dependent Variable!' },
    { id: 'v4', text: 'Amount of dry powder in every cup (1 level teaspoon)', ans: 'cv', why: 'Using the exact same scoop size keeps the test fair — a Control Variable!' },
    { id: 'v1', text: 'Which powder you test (Baking Soda vs. Baking Powder)', ans: 'iv', why: 'This is the ONE thing you choose to change — the Independent Variable!' },
    { id: 'v5', text: 'Starting water temperature (22 °C — stove OFF)', ans: 'cv', why: 'Same temperature in every cup ensures only the powder caused the difference — a Control Variable!' },
    { id: 'v6', text: 'Size and shape of the testing cup', ans: 'cv', why: 'A narrow cup would make foam look taller than a wide bowl — keep it the same (Control Variable)!' }
  ];

  /* ---- Check Questions (6 types, 0 mcq, no repeats, Two-Way paired, MYP Y1) ---- */
  const CHECK_QUESTIONS = [
    {
      id: 'c5_q1_pick',
      type: 'pick',
      dir: 'question-to-method',
      obj: ['Bi', 'Bii'],
      prompt: 'Chef Pat wants to test whether <strong>baking soda</strong> or <strong>baking powder</strong> makes taller fizz foam in plain water. Choose the best words to plan a fair test:',
      text: '1. The ONE thing Chef Pat should change between Cup 1 and Cup 2 is the {0}. 2. To keep the test fair, the water temperature and scoop size must {1}. 3. If the dry baking powder already carries a sour partner inside, it will {2} when plain water is added.',
      picks: [
        { options: ['height of the foam', 'type of white powder', 'size of the cup and water amount'], answer: 1 },
        { options: ['change in every cup', 'heat up to 100 °C', 'stay the exact same'], answer: 2 },
        { options: ['stay completely flat with zero bubbles', 'fizz right away in plain water', 'freeze the cup into solid ice'], answer: 1 }
      ],
      model: '1. type of white powder; 2. stay the exact same; 3. fizz right away in plain water.',
      feedback: 'In a fair test, change only ONE thing (the type of powder), keep everything else the same, and predict using what you know about baking powder’s built-in sour partner!'
    },
    {
      id: 'c5_q2_reason',
      type: 'reason',
      dir: 'evidence-to-claim',
      obj: ['Aii', 'Aiii'],
      sure: true,
      prompt: '<strong>Who is right?</strong> Sous-Chef Pip stirs baking soda into cold lemon juice at 22 °C with the stove completely OFF. Foam bubbles shoot up right away! Was that a chemical change?',
      voices: [
        { name: 'Kai', say: 'No! Chemical changes only happen when you cook or burn food with heat.' },
        { name: 'Pip', say: 'Yes! Particles reacted without any heat to make brand-new carbon dioxide gas.' },
        { name: 'Nora', say: 'No! The cold lemon juice just started boiling and turning into water steam.' }
      ],
      answers: ['Kai is right', 'Pip is right', 'Nora is right'],
      answerIdx: 1,
      reasons: [
        'Stove heat or fire is always required before starting particles can form new products',
        'Chemical changes do not always need heat — mixing the right partners makes new CO₂ gas even at 22 °C',
        'Any liquid with rising bubbles must have reached 100 °C and started boiling into steam'
      ],
      reasonIdx: 1,
      model: 'Pip is right because chemical changes do not always need heat — baking soda and sour lemon juice react at 22 °C to make brand-new carbon dioxide gas.',
      feedback: 'Big misconception busted! Chemical changes do NOT need heat or fire — mixing the right reaction partners triggers a cold chemical change!'
    },
    {
      id: 'c5_q3_fix',
      type: 'fix',
      dir: 'claim-to-evidence',
      obj: ['Aii', 'Aiii'],
      prompt: 'A trainee chef watched baking powder fizz in a cold 21 °C cup of water and wrote three notes, but <strong>one line has a mistake</strong>. Tap the wrong line and fix it!',
      lines: [
        'Dry baking powder holds both baking soda and a dry sour partner inside the same jar.',
        'The fizzing bubbles at 21 °C prove the plain water reached 100 °C and started boiling.',
        'Adding plain water lets the two dry powders dissolve, move around, bump together, and make CO₂ gas.'
      ],
      wrongLine: 1,
      acceptFix: ['carbon dioxide', 'co2', 'new gas', 'chemical', 'not boiling', '21', 'react'],
      model: 'Line 2 is wrong. At 21 °C the water is nowhere near boiling (100 °C) — the bubbles are brand-new carbon dioxide gas from a chemical change!',
      feedback: 'Not all bubbles mean boiling! Water only boils at 100 °C — bubbles in a cool 21 °C cup prove a new gas (carbon dioxide) was made!'
    },
    {
      id: 'c5_q4_sort',
      type: 'sort',
      dir: 'method-to-variables',
      obj: ['Bi', 'Bii'],
      prompt: 'Look at Pip’s Fizz Test setup table below. Sort each part of Pip’s method into <strong>Change (Independent)</strong>, <strong>Measure (Dependent)</strong>, or <strong>Keep the Same (Control)</strong>.',
      dataTable: {
        title: 'Pip’s Cold-Bowl Fizz Test Recipe',
        cols: ['Cup', 'Powder Tested (1 tsp)', 'Liquid Added (50 mL, 22 °C)', 'Foam Height Measured (cm)'],
        rows: [
          ['Cup 1', 'Baking soda', 'Plain water', '0.0'],
          ['Cup 2', 'Baking powder', 'Plain water', '4.8']
        ]
      },
      groups: ['Change (Independent)', 'Measure (Dependent)', 'Keep the Same (Control)'],
      items: [
        { text: 'Baking soda vs. baking powder', group: 0 },
        { text: 'Foam height in cm', group: 1 },
        { text: '50 mL of plain water in each cup', group: 2 },
        { text: '22 °C starting water temperature', group: 2 },
        { text: '1 level teaspoon of powder in each cup', group: 2 }
      ],
      model: 'Independent: baking soda vs. baking powder. Dependent: foam height (cm). Controls: 50 mL water, 22 °C temperature, 1 tsp scoop.',
      feedback: 'Change 1 thing (powder type), measure 1 result (foam height), and keep all other recipe parts the exact same!'
    },
    {
      id: 'c5_q5_num',
      type: 'num',
      dir: 'evidence-to-claim',
      obj: ['Aii', 'Aiii'],
      prompt: 'Look at the Fizz Lab results table below. How many <strong>cm higher</strong> did the foam rise in <strong>Cup 2 (Baking Soda + Lemon Juice)</strong> than in <strong>Cup 3 (Baking Powder + Water)</strong>? Type the number and <strong>pick the correct unit</strong>!',
      dataTable: {
        title: 'Cold-Bowl Fizz Height Results (Stove OFF, 22 °C)',
        cols: ['Cup', 'Ingredients Mixed', 'Foam Height (cm)'],
        rows: [
          ['Cup 1', 'Baking soda + plain water', '0.0'],
          ['Cup 2', 'Baking soda + sour lemon juice', '7.4'],
          ['Cup 3', 'Baking powder + plain water', '4.8']
        ]
      },
      answer: 2.6,
      tol: 0.05,
      units: ['cm', '°C', 'g'],
      answerUnit: 'cm',
      clue: 'Subtract Cup 3’s foam height (4.8) from Cup 2’s foam height (7.4). You can open the Calculator button in the bottom-right corner!',
      model: '7.4 − 4.8 = 2.6 cm.',
      feedback: '7.4 cm − 4.8 cm = 2.6 cm higher foam! Direct sour lemon juice + baking soda made a big burst of carbon dioxide bubbles.'
    },
    {
      id: 'c5_q6_explain',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Ai', 'Aii'],
      prompt: 'Why does <strong>baking powder</strong> fizz right away when you stir it into plain water, while <strong>baking soda</strong> does NOT fizz in plain water?',
      words: ['baking soda', 'dry sour partner', 'water', 'carbon dioxide'],
      starters: [
        'Baking soda does not fizz in plain water because it is missing…',
        'Baking powder fizzes right away in plain water because inside the jar it already has…',
        'Adding water lets the particles move and bump together to make…'
      ],
      minWords: 12,
      model: 'Baking soda needs a sour partner to react, so in plain water it only dissolves with no fizz. Baking powder already has both baking soda and a dry sour partner packed together in the jar. When you add plain water, the particles dissolve, move around, bump into each other, and react to make carbon dioxide gas bubbles!',
      checklist: [
        'Says baking soda has no sour partner in plain water (so it only dissolves)',
        'Says baking powder already has a dry sour partner packed inside with the baking soda',
        'Explains that water lets the particles move and bump together to make carbon dioxide gas'
      ]
    }
  ];

  /* ---- Class 5 Renderer ---- */
  function renderClass5(host, ctx) {
    const { store, journal, scaffold, onBadgeEarned, onProgressChange, onOpenWorksheet } = ctx;
    const { esc, clamp } = WAB.core;
    const art = SC.art;

    const stateKey = 'c5.state';
    const st = Object.assign({
      stage: 'learn',
      cardIdx: 0,
      fizzPredict: '',
      activeCup: 'bs_water',
      testedCups: [],
      // Stage 3 Student-Built Particle Model
      beforePicked: [],
      afterPicked: [],
      modelChecked: false,
      modelScore: 0,
      showCompareLens: false,
      // Optional Yeast Stretch
      yeastTemp: 35,
      yeastWoken: false,
      yeastTestedHot: false,
      // Challenge: Variable Tagging
      varTags: {},
      varChecked: false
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
      if (idx === 0) return !!st.fizzPredict && st.testedCups.length >= 3 && !!store.get('keyidea.c5_k1', {}).done;
      if (idx === 1) return st.modelChecked && st.showCompareLens;
      if (idx === 2) return st.yeastWoken && !!store.get('keyidea.c5_k3', {}).done;
      return false;
    }
    function learnAllDone() { return [0, 1, 2].every(cardDone); }
    function challengeAllDone() { return !!st.varChecked; }
    function checkAllDone() { return CHECK_QUESTIONS.every(q => !!store.get(`c5q.${q.id}.locked`, false)); }

    function maybeAwardBadge() {
      if (learnAllDone() && !store.get('badges.class5_fizz', false)) {
        store.set('badges.class5_fizz', true);
        if (onBadgeEarned) onBadgeEarned(SC.CLASSES_META[4], {});
      }
    }

    function render() {
      cleanup();
      host.innerHTML = `
        <div class="sc-card" style="padding:14px 18px;margin-bottom:12px">
          <div class="sc-stage-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${art('badge-fizz')}" alt="" style="width:46px;height:46px;object-fit:contain">
              <div>
                <h2 style="margin:0;font-size:1.25rem">Class 5 · The Fizz Lab: Baking Soda, Baking Powder &amp; Cold Reactions</h2>
                <div style="font-size:.86rem;color:var(--muted)">approx. 25 min · Stage 3 Student-Built Particle Models (+ Yeast Dough Stretch)</div>
              </div>
            </div>
            <div class="sc-stage-tabs">
              <button type="button" class="sc-stage-btn ${st.stage === 'learn' ? 'active' : ''}" data-st="learn">1. Learn ${learnAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'challenge' ? 'active' : ''}" data-st="challenge">2. Variable Challenge ${challengeAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'check' ? 'active' : ''}" data-st="check">3. Check &amp; PDF ${checkAllDone() ? '✓' : ''}</button>
            </div>
          </div>
          <div id="c5ProgBar"></div>
        </div>
        <div id="c5StageBody"></div>
      `;

      host.querySelectorAll('[data-st]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.st;
          if (target === 'check' && !learnAllDone() && !ctx.identity.getUser().teacher) {
            WAB.flow.warnUnfinished({
              title: 'Unfinished Learn steps',
              message: 'Finish the Fizz Lab steps first so the Check is easy! Want to continue anyway?',
              missing: [0, 1, 2].filter(i => !cardDone(i)).map(i => ({ label: ['Baking Soda vs. Powder (Stove OFF)', 'Build Your Own Particle Model', 'Stretch: Living Yeast Dough'][i] })),
              onContinue: () => { st.stage = target; save(); render(); }
            });
            return;
          }
          st.stage = target;
          save();
          render();
        });
      });

      const body = host.querySelector('#c5StageBody');
      if (st.stage === 'learn') renderLearn(body);
      else if (st.stage === 'challenge') renderChallenge(body);
      else renderCheck(body);
    }

    /* ---------------- STAGE 1: LEARN ---------------- */
    function renderLearn(body) {
      const labels = ['Baking Soda vs. Powder (Stove OFF)', 'Build Your Own Particle Model', 'Stretch: Living Yeast Dough'];
      SC.ui.renderStepProgress(host.querySelector('#c5ProgBar'), labels.map((l, i) => ({
        label: l, done: cardDone(i)
      })), 'Learn progress');

      body.innerHTML = `
        <div class="sc-step-pills" role="tablist" aria-label="Learn steps">
          <span class="sc-step-label">Steps:</span>
          ${labels.map((l, i) => `<button type="button" class="sc-step-pill ${st.cardIdx === i ? 'active' : ''} ${cardDone(i) ? 'done' : ''}" data-ci="${i}">${cardDone(i) ? '✓ ' : ''}${l}</button>`).join('')}
        </div>
        <div id="c5CardHost"></div>
      `;
      body.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => { st.cardIdx = Number(b.dataset.ci); save(); render(); }));

      const ch = body.querySelector('#c5CardHost');
      if (st.cardIdx === 0) renderCard1ColdFizz(ch);
      else if (st.cardIdx === 1) renderCard2StudentModel(ch);
      else renderCard3YeastStretch(ch);
    }

    function cardFooter(cardHost, idx) {
      const done = cardDone(idx);
      const stepTitles = ['Baking Soda vs. Powder (Stove OFF)', 'Build Your Own Particle Model', 'Stretch: Living Yeast Dough'];
      const wrap = document.createElement('div');
      wrap.className = 'sc-footer-nav';
      wrap.innerHTML = `
        <div>${idx > 0 ? `<button type="button" class="btn" id="c5PrevCard">← Previous step</button>` : ''}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Step complete!' : 'Complete the activity above'}</span>
          <button type="button" class="btn primary" id="c5NextCard">${idx < 2 ? 'Next step →' : 'Go to 2. Variable Challenge →'}</button>
        </div>
      `;
      cardHost.appendChild(wrap);
      wrap.querySelector('#c5PrevCard')?.addEventListener('click', () => { st.cardIdx = idx - 1; save(); render(); });
      wrap.querySelector('#c5NextCard')?.addEventListener('click', () => {
        const go = () => {
          maybeAwardBadge();
          if (idx < 2) { st.cardIdx = idx + 1; save(); render(); }
          else { st.stage = 'challenge'; save(); render(); }
        };
        if (!cardDone(idx) && !ctx.identity.getUser().teacher) {
          WAB.flow.warnUnfinished({
            title: 'Step not finished yet',
            message: 'Complete this Fizz Lab step first, or continue anyway:',
            missing: [{ label: stepTitles[idx] }],
            onContinue: go
          });
        } else go();
      });
    }

    /* Card 1: Baking Soda vs. Baking Powder (Stove OFF at 22 °C) */
    function renderCard1ColdFizz(cardHost) {
      const cup = FIZZ_CUPS.find(c => c.id === st.activeCup) || FIZZ_CUPS[0];
      const mixed = st.testedCups.includes(cup.id);

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Turn the stove completely <span class="sc-kw">OFF (22 °C)</span>! Baking soda and baking powder look like identical white powders — let’s test ALL 3 cold cups to uncover their secret!')}
          <div class="sc-predict-box">
            <strong>1. Predict BEFORE mixing:</strong> With the stove OFF (22 °C), what happens when you add <em>plain water</em> to baking soda vs. baking powder?
            <div class="sc-toggle-row" style="margin-top:8px">
              ${['Both fizz in plain water', 'Only baking powder fizzes in plain water', 'Neither fizzes without stove heat'].map(opt => `
                <button type="button" class="sc-toggle ${st.fizzPredict === opt ? 'on' : ''}" data-fpred="${opt}">${opt}</button>
              `).join('')}
            </div>
            ${st.fizzPredict ? `<div style="font-size:.88rem;color:#1e3a8a">✓ Prediction locked: <strong>${esc(st.fizzPredict)}</strong>. Test all 3 cups below!</div>` : ''}
          </div>

          <div class="sc-bench" style="margin-top:12px">
            <div>
              <p style="margin:0 0 6px;font-weight:800">2. Select a cup (${st.testedCups.length} of 3 tested) · Stove OFF (22 °C):</p>
              <div class="sc-prop-grid" style="margin-bottom:10px">
                ${FIZZ_CUPS.map(c => {
                  const done = st.testedCups.includes(c.id);
                  return `<button type="button" class="sc-prop-btn ${c.id === cup.id ? 'active' : ''} ${done ? 'tested' : ''}" data-fcup="${c.id}">
                    <img src="${art(c.img)}" alt="${esc(c.name)}">
                    <span>${done ? '✓ ' : ''}${esc(c.name.replace(/^Cup \d: /, ''))}</span>
                  </button>`;
                }).join('')}
              </div>

              <div class="sc-chalkboard">
                <h3>🧪 ${esc(cup.name)}</h3>
                <div style="font-size:.9rem;margin:4px 0;color:#fef0b3">Temperature: <strong>${cup.temp} °C (Stove OFF)</strong> · Foam Height: <strong>${mixed ? cup.foamCm : 'Pour to test!'}</strong></div>
                <p style="margin:6px 0 10px;font-size:.92rem">${mixed ? esc(cup.result) : `Drag or tap the <strong>${esc(cup.pour.name)}</strong> above the cup (or press the button below) to pour it into <strong>${esc(cup.pour.jar)}</strong>!`}</p>
                <div style="display:flex;flex-wrap:wrap;gap:8px">
                  <button type="button" class="btn primary" id="c5MixCupBtn" ${!st.fizzPredict || mixed ? 'disabled' : ''}>${mixed ? '✓ Poured In!' : `🫗 ${esc(cup.pour.btn)}`}</button>
                  ${mixed ? `<button type="button" class="btn mini" id="c5ReplayPourBtn">↺ Replay Pour</button>` : ''}
                </div>
              </div>
            </div>
            <div>
              <div class="sc-pour-strip ${mixed ? 'is-poured' : ''}">
                <button type="button" class="sc-pour-source ${mixed ? 'tipped' : ''}" id="c5PourSourceBtn" ${!st.fizzPredict || mixed ? 'disabled' : ''}>
                  <span class="sc-ps-emoji">${cup.pour.emoji}</span>
                  <span>
                    <strong>${mixed ? '✓ Poured In!' : esc(cup.pour.name)}</strong>
                    <small>${mixed ? 'Watch particles bump & rearrange below!' : (!st.fizzPredict ? 'Lock a prediction in step 1 first!' : `Drag down or tap to pour into ${esc(cup.pour.jar)} ↓`)}</small>
                  </span>
                </button>
                ${mixed ? `<span class="sc-pour-badge">✓ Mixed!</span>` : `<span class="sc-pour-arrow">⤵</span>`}
              </div>
              <div class="sc-canvas-drop" id="c5DropWrap">
                <canvas id="c5FizzCv" class="sc-canvas" width="460" height="295"></canvas>
              </div>
              <div id="c5FizzNote" class="q-fb info" style="margin-top:8px"></div>
            </div>
          </div>
          <div id="c5K1Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c5FizzCv'), {
        substance: cup.engineSub,
        temp: 22,
        separatedStart: true,
        showSpeedTrails: true
      });
      if (mixed) engine.triggerReaction();
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const d = engine.getState().description;
      const nEl = cardHost.querySelector('#c5FizzNote');
      if (nEl) nEl.innerHTML = mixed ? `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}` : `<strong>Waiting to pour (${esc(cup.pour.jar)} inside):</strong> Drag or tap <strong>${esc(cup.pour.name)}</strong> above to start!`;

      function doPourCup() {
        if (!st.fizzPredict) return;
        SC.bistroSfx && SC.bistroSfx.play(cup.id === 'bs_water' ? 'boil' : 'fizz');
        if (!st.testedCups.includes(cup.id)) {
          st.testedCups.push(cup.id);
          journal && journal.addRun({
            title: `Fizz Lab: ${cup.name}`,
            sentence: `${cup.result} (Foam: ${cup.foamCm}, Stove OFF at 22 °C)`,
            chips: ['22 °C Stove OFF', `Foam: ${cup.foamCm}`]
          });
          save();
          maybeAwardBadge();
        }
        engine.triggerReaction();
        render();
      }

      cardHost.querySelectorAll('[data-fpred]').forEach(b => b.addEventListener('click', () => { st.fizzPredict = b.dataset.fpred; save(); render(); }));
      cardHost.querySelectorAll('[data-fcup]').forEach(b => b.addEventListener('click', () => { st.activeCup = b.dataset.fcup; save(); render(); }));
      cardHost.querySelector('#c5MixCupBtn')?.addEventListener('click', doPourCup);
      cardHost.querySelector('#c5ReplayPourBtn')?.addEventListener('click', () => {
        st.testedCups = st.testedCups.filter(id => id !== cup.id);
        save();
        render();
      });

      const pourBtn = cardHost.querySelector('#c5PourSourceBtn');
      const dropWrap = cardHost.querySelector('#c5DropWrap');
      if (pourBtn && st.fizzPredict && !mixed) {
        let dragY = null;
        pourBtn.addEventListener('pointerdown', (e) => {
          if (e.button && e.button !== 0) return;
          dragY = e.clientY;
          pourBtn.setPointerCapture && pourBtn.setPointerCapture(e.pointerId);
          dropWrap && dropWrap.classList.add('is-over');
        });
        pourBtn.addEventListener('pointermove', (e) => {
          if (dragY == null) return;
          const dy = Math.max(0, Math.min(80, e.clientY - dragY));
          pourBtn.style.transform = `translateY(${dy}px) rotate(${dy * 0.45}deg)`;
        });
        const finishDrag = (e) => {
          if (dragY == null) return;
          pourBtn.style.transform = '';
          dropWrap && dropWrap.classList.remove('is-over');
          const dRect = dropWrap ? dropWrap.getBoundingClientRect() : null;
          const moved = Math.abs(e.clientY - dragY);
          dragY = null;
          if (moved < 10 || (dRect && e.clientY >= dRect.top - 24)) doPourCup();
        };
        pourBtn.addEventListener('pointerup', finishDrag);
        pourBtn.addEventListener('pointercancel', finishDrag);
      }

      SC.ui.renderKeyWordGap(cardHost.querySelector('#c5K1Host'), {
        id: 'c5_k1',
        text: 'Chemical changes do NOT always need heat! Baking powder fizzes in plain water because it already carries a dry {0} partner inside, making brand-new {1} gas bubbles.',
        gaps: [
          { accept: ['sour', 'lemon', 'vinegar', 'tart'] },
          { accept: ['carbon dioxide', 'co2'] }
        ],
        hint: 'Check Cup 3 on the chalkboard! Baking powder packs a dry ___ partner inside, and the bubbles are ___ gas (or CO2).',
        why: 'Nailed it! Water lets the baking soda and dry sour partner dissolve, bump together, and snap into carbon dioxide gas!'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 0);
    }

    /* Card 2: Stage 3 — Student-Built Before & After Particle Model */
    function renderCard2StudentModel(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Stage 3 training — now YOU build the particle model! Tap the right particle cards to show what is inside the cup <span class="sc-kw">BEFORE</span> and <span class="sc-kw">AFTER</span> adding plain water to <strong>Baking Powder</strong>, then compare your model to the X-Ray Lens!')}
          <div class="sc-grid-2" style="margin:12px 0">
            <div style="border:2.5px solid #241c15;border-radius:14px;padding:12px;background:#fffdf5">
              <h3 style="margin:0 0 6px">1. BEFORE Reacting (Starting Reactants)</h3>
              <p style="font-size:.85rem;color:var(--muted);margin:0 0 8px">Tap the 3 cards that go in the cup at the start:</p>
              <div style="display:grid;gap:6px">
                ${BEFORE_ORDER.map(id => tokenById(id)).map(tk => {
                  const on = st.beforePicked.includes(tk.id);
                  const cls = st.modelChecked
                    ? (on && tk.slot === 'before' ? 'right' : on && tk.slot !== 'before' ? 'wrong' : !on && tk.slot === 'before' ? 'reveal-right' : '')
                    : (on ? 'selected' : '');
                  return `<button type="button" class="q-opt ${cls}" data-mbef="${tk.id}">${on ? '☑ ' : '☐ '}${esc(tk.label)}</button>`;
                }).join('')}
              </div>
            </div>

            <div style="border:2.5px solid #241c15;border-radius:14px;padding:12px;background:#fffdf5">
              <h3 style="margin:0 0 6px">2. AFTER Reacting (New Products!)</h3>
              <p style="font-size:.85rem;color:var(--muted);margin:0 0 8px">Tap the 2 brand-new things made after water mixes them:</p>
              <div style="display:grid;gap:6px">
                ${AFTER_ORDER.map(id => tokenById(id)).map(tk => {
                  const on = st.afterPicked.includes(tk.id);
                  const cls = st.modelChecked
                    ? (on && tk.slot === 'after' ? 'right' : on && tk.slot !== 'after' ? 'wrong' : !on && tk.slot === 'after' ? 'reveal-right' : '')
                    : (on ? 'selected' : '');
                  return `<button type="button" class="q-opt ${cls}" data-maft="${tk.id}">${on ? '☑ ' : '☐ '}${esc(tk.label)}</button>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <button type="button" class="btn primary" id="c5CheckModelBtn">✓ Check My Particle Model</button>
            <button type="button" class="btn" id="c5CompareLensBtn" ${!st.modelChecked ? 'disabled' : ''}>🥽 Compare to X-Ray Lens</button>
            <button type="button" class="btn soft mini lit-help-btn" id="c5ModelHowBtn">? How to do this</button>
          </div>

          ${st.modelChecked ? `<div class="q-fb ${st.modelScore >= 4 ? 'good' : 'info'}" style="margin-top:10px">
            <strong>Model Match: ${st.modelScore} of 5 key particles!</strong> Before reacting: white baking soda + yellow dry sour partner + blue water. After mixing: they break apart and snap into rising CO₂ gas bubbles + new dissolved products — NO boiling steam!
          </div>` : ''}

          ${st.showCompareLens ? `
            <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center">
              <canvas id="c5CompareCv" class="sc-canvas" width="440" height="245"></canvas>
              <div class="sc-chalkboard">
                <h3>🥽 Live X-Ray Comparison</h3>
                <p style="font-size:.92rem;margin:6px 0">Watch the white baking soda dots and yellow dry sour dots collide in water and rearrange into rising cyan <strong>CO₂ bubbles</strong> + green <strong>dissolved salt</strong>!</p>
                <p style="font-size:.88rem;margin:6px 0;color:#fef0b3">Notice the temperature stays 22 °C — bubbles without boiling!</p>
              </div>
            </div>` : ''}
        </div>
      `;

      function openParticleModelCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'c5_particle_model',
          store,
          force,
          kicker: 'QUICK TRY-IT · PARTICLE MODEL BUILDER',
          title: 'How to sort BEFORE vs. AFTER particles',
          subtitle: 'Watch out for trap cards! Pick the real new product made when Baking Powder meets cold water.',
          initialStatus: '👆 Tap which card belongs in <strong>2. AFTER Reacting (New Products!)</strong>:',
          renderBody: (chHost, api) => {
            let solved = false;
            const paint = () => {
              chHost.innerHTML = `
                <div class="wab-coach-demo-box">
                  <p style="margin:0 0 10px;font-weight:800;font-size:.98rem;color:#1e293b">Cold Baking Powder + Plain Water (22 °C) makes fizz bubbles — which card is a real <strong>NEW product</strong>?</p>
                  <div style="display:grid;gap:8px">
                    <button type="button" class="q-opt" data-pmpick="steam">🔥 Boiling steam at 100 °C</button>
                    <button type="button" class="q-opt ${solved ? 'right' : 'wab-step-pulse'}" data-pmpick="co2">🫧 Rising Carbon Dioxide (CO₂) gas bubbles</button>
                    <button type="button" class="q-opt" data-pmpick="water">🔵 Blue Plain Water particles</button>
                  </div>
                  ${solved ? '<div class="wab-demo-note good"><strong>Sharp detective work!</strong> Plain water is a starting card (<strong>BEFORE</strong>), and 100 °C steam is a trap — cold fizz makes brand-new <strong>CO₂ bubbles</strong> (<strong>AFTER</strong>)!</div>' : ''}
                </div>`;
              chHost.querySelectorAll('[data-pmpick]').forEach(b => b.addEventListener('click', () => {
                if (b.dataset.pmpick === 'steam') {
                  api.setStatus('💡 Trap card! The bowl stays cold (22 °C), so it is NOT boiling steam — try again!');
                  return;
                }
                if (b.dataset.pmpick === 'water') {
                  api.setStatus('💡 Water was already there at the start (<strong>BEFORE</strong>) — pick the brand-new gas made!');
                  return;
                }
                solved = true;
                api.setDone(true, '✅ Nailed it! Now sort all 5 cards — press <strong>Got it — start!</strong>');
                paint();
              }));
            };
            paint();
          }
        });
      }
      cardHost.querySelector('#c5ModelHowBtn')?.addEventListener('click', () => openParticleModelCoach(true));
      if (!st.modelChecked && cardHost.isConnected) setTimeout(() => { if (cardHost.isConnected) openParticleModelCoach(false); }, 120);

      if (st.showCompareLens) {
        const eng = WAB.particles.create(cardHost.querySelector('#c5CompareCv'), { substance: 'baking_powder_water', temp: 22, showSpeedTrails: true });
        eng.triggerReaction();
        activeCleanup.push(() => eng && eng.destroy());
        SC._activeEngine = eng;
      }

      cardHost.querySelectorAll('[data-mbef]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.mbef;
        const set = new Set(st.beforePicked);
        if (set.has(id)) set.delete(id); else set.add(id);
        st.beforePicked = [...set];
        st.modelChecked = false;
        save();
        render();
      }));
      cardHost.querySelectorAll('[data-maft]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.maft;
        const set = new Set(st.afterPicked);
        if (set.has(id)) set.delete(id); else set.add(id);
        st.afterPicked = [...set];
        st.modelChecked = false;
        save();
        render();
      }));
      cardHost.querySelector('#c5CheckModelBtn')?.addEventListener('click', () => {
        const wantB = ['bs', 'dry_sour', 'water'];
        const wantA = ['co2', 'new_mix'];
        let sc = 0;
        wantB.forEach(k => { if (st.beforePicked.includes(k)) sc++; });
        wantA.forEach(k => { if (st.afterPicked.includes(k)) sc++; });
        // Deduct if trap picked
        if (st.beforePicked.includes('trap_steam') || st.afterPicked.includes('trap_steam')) sc = Math.max(0, sc - 1);
        if (st.beforePicked.includes('trap_melted') || st.afterPicked.includes('trap_melted')) sc = Math.max(0, sc - 1);
        st.modelScore = sc;
        st.modelChecked = true;
        save();
        render();
      });
      cardHost.querySelector('#c5CompareLensBtn')?.addEventListener('click', () => {
        st.showCompareLens = true;
        journal && journal.addRun({
          title: 'Stage 3 Model: Baking Powder + Water',
          sentence: `Built before-and-after particle model (${st.modelScore}/5 match) and compared it to the live X-Ray Lens.`,
          chips: ['Stage 3 Model', 'CO₂ bubbles']
        });
        save();
        maybeAwardBadge();
        render();
      });

      cardFooter(cardHost, 1);
    }

    /* Card 3: Optional Stretch — Living Yeast Helpers in Pizza Dough! */
    function renderCard3YeastStretch(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Bonus Kitchen Stretch! Baking powder fizzes in seconds — what about puffy pizza dough? Test <span class="sc-kw">yeast</span> (tiny living helpers!) in cold (6 °C), warm (35 °C), and boiling-hot (75 °C) sugar water!')}
          <div class="sc-bench">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
                <img src="${art('prop-yeast-dough')}" alt="Yeast dough" style="width:68px;height:68px;object-fit:contain">
                <div>
                  <div style="font-weight:800">Yeast + Sugar Water Dough Lab</div>
                  <div style="font-size:.86rem;color:var(--muted)">Try Warm (35 °C) to wake the yeast, then test Too Hot (75 °C)!</div>
                </div>
              </div>
              <label style="font-weight:800">Water Temperature (4 °C to 80 °C):</label>
              <div class="sc-slider-row">
                <input type="range" id="c5YTempR" min="4" max="80" value="${st.yeastTemp}">
                <input type="number" class="sc-num-input" id="c5YTempN" min="4" max="80" value="${st.yeastTemp}">
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn mini" data-yt="6">❄️ Cold (6 °C)</button>
                <button type="button" class="btn mini primary" data-yt="35">🍕 Warm (35 °C)</button>
                <button type="button" class="btn mini" data-yt="75">🔥 Boiling-Hot (75 °C)</button>
                <button type="button" class="btn primary mini" id="c5WakeYeastBtn">⚡ Mix Yeast &amp; Sugar</button>
              </div>
              <div id="c5YeastNote" class="q-fb info" style="margin-top:10px"></div>
            </div>
            <div>
              <canvas id="c5YeastCv" class="sc-canvas" width="460" height="275"></canvas>
            </div>
          </div>
          <div id="c5K3Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c5YeastCv'), {
        substance: 'yeast_dough',
        temp: st.yeastTemp,
        showSpeedTrails: true
      });
      if (st.yeastWoken) engine.triggerReaction();
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const nEl = cardHost.querySelector('#c5YeastNote');
      function updateY(v, rerender) {
        st.yeastTemp = clamp(Number(v), 4, 80);
        engine.setTemp(st.yeastTemp);
        const r = cardHost.querySelector('#c5YTempR');
        const n = cardHost.querySelector('#c5YTempN');
        if (r) r.value = st.yeastTemp;
        if (n) n.value = st.yeastTemp;
        const d = engine.getState().description;
        if (nEl) nEl.innerHTML = `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}`;
        if (st.yeastTemp >= 65) st.yeastTestedHot = true;
        save();
        if (rerender) render();
      }
      updateY(st.yeastTemp, false);

      cardHost.querySelector('#c5YTempR')?.addEventListener('input', e => updateY(e.target.value, false));
      cardHost.querySelector('#c5YTempN')?.addEventListener('change', e => updateY(e.target.value, true));
      cardHost.querySelectorAll('[data-yt]').forEach(b => b.addEventListener('click', () => updateY(b.dataset.yt, true)));
      cardHost.querySelector('#c5WakeYeastBtn')?.addEventListener('click', () => {
        st.yeastWoken = true;
        engine.triggerReaction();
        journal && journal.addRun({
          title: `Yeast Stretch (${st.yeastTemp} °C)`,
          sentence: engine.getState().description.note,
          chips: [`${st.yeastTemp} °C`, 'Yeast stretch', 'CO₂ gas']
        });
        save();
        maybeAwardBadge();
        render();
      });

      SC.ui.renderTapSentence(cardHost.querySelector('#c5K3Host'), {
        id: 'c5_k3',
        prompt: 'Tap the sentence that correctly compares Baking Powder and Yeast:',
        sentences: [
          'Yeast works fastest in boiling 100 °C water because living yeast helpers love boiling heat.',
          'Baking powder is made of tiny living bugs while yeast is a dry rock powder.',
          'Both make carbon dioxide gas bubbles to puff up food, but baking powder fizzes instantly while living yeast works slowly in warm sugar water.',
          'Neither baking powder nor yeast makes any gas bubbles when mixed into kitchen recipes.'
        ],
        answer: 2,
        hint: 'Test 35 °C vs 75 °C above! What happened to the yeast at 75 °C?',
        why: 'Awesome! Both make CO₂ gas — baking powder is a fast powder reaction, while yeast is a living helper that loves warm (not boiling!) water.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 2);
    }

    /* ---------------- STAGE 2: CHALLENGE (Variable-Tagging Mini-Lab) ---------------- */
    function renderChallenge(body) {
      const taggedCount = VAR_CARDS.filter(v => st.varTags[v.id]).length;
      SC.ui.renderStepProgress(host.querySelector('#c5ProgBar'), [
        { label: `Tag variables (${taggedCount}/${VAR_CARDS.length})`, done: st.varChecked }
      ], 'Challenge progress');

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Variable Challenge! Before next class’s big Cook-Off, tag each part of our Baking Soda vs. Baking Powder test as <span class="sc-kw">Change (IV)</span>, <span class="sc-kw">Measure (DV)</span>, or <span class="sc-kw">Keep Same (CV)</span>!')}
          <div style="display:grid;gap:8px;margin:12px 0">
            ${VAR_CARDS.map(v => {
              const pick = st.varTags[v.id] || '';
              const ok = st.varChecked && pick === v.ans;
              const bad = st.varChecked && pick !== v.ans;
              return `<div style="border:2px solid ${ok ? 'var(--good)' : bad ? 'var(--bad)' : '#241c15'};border-radius:12px;padding:10px 12px;background:${ok ? 'var(--good-soft)' : bad ? 'var(--bad-soft)' : '#fffdf5'}">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">
                  <strong>${esc(v.text)}</strong>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${[['iv', 'Change (IV)'], ['dv', 'Measure (DV)'], ['cv', 'Keep Same (CV)']].map(([code, lbl]) => `
                      <button type="button" class="btn mini ${pick === code ? 'primary' : ''}" data-vt="${v.id}" data-vc="${code}" ${st.varChecked ? 'disabled' : ''}>${lbl}</button>
                    `).join('')}
                  </div>
                </div>
                ${st.varChecked ? `<div style="font-size:.86rem;margin-top:6px;color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '✓ Right! ' : `→ Should be ${v.ans.toUpperCase()}. `}${esc(v.why)}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            ${!st.varChecked ? `<button type="button" class="btn primary" id="c5VarCheckBtn">✓ Check My Variable Tags</button>` : `<button type="button" class="btn" id="c5VarRetryBtn">↺ Try Tagging Again</button>`}
            <button type="button" class="btn soft mini lit-help-btn" id="c5VarHowBtn">? How to do this</button>
          </div>
          <div class="sc-footer-nav">
            <button type="button" class="btn" id="c5BackLearn">← Back to Learn</button>
            <button type="button" class="btn primary" id="c5ToCheck">Go to 3. Check &amp; Worksheet →</button>
          </div>
        </div>
      `;

      function openVarTagCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'c5_var_tagging',
          store,
          force,
          kicker: 'QUICK TRY-IT · FAIR-TEST VARIABLES',
          title: 'How to tag Change, Measure & Keep Same',
          subtitle: 'Before tagging all 6 items, try sorting one quick example!',
          initialStatus: '👆 In a fizz test, what kind of variable is <strong>“Height of the foam (cm)”</strong>?',
          renderBody: (chHost, api) => {
            let solved = false;
            const paint = () => {
              chHost.innerHTML = `
                <div class="wab-coach-demo-box">
                  <div style="font-size:1rem;font-weight:800;color:#1e293b;margin-bottom:10px">Sample card: <strong>“Height of the foam (cm)”</strong></div>
                  <div style="display:flex;flex-wrap:wrap;gap:8px">
                    <button type="button" class="btn" data-vt-demo="iv">Change (IV)</button>
                    <button type="button" class="btn ${solved ? 'good' : 'wab-step-pulse'}" data-vt-demo="dv">Measure (DV)</button>
                    <button type="button" class="btn" data-vt-demo="cv">Keep Same (CV)</button>
                  </div>
                  ${solved ? '<div class="wab-demo-note good"><strong>Yes!</strong> You measure the foam height with a ruler, so it’s the <strong>Measure (DV)</strong> result!<br>Remember: <strong>Change</strong> 1 thing (IV) · <strong>Measure</strong> 1 result (DV) · <strong>Keep Same</strong> everything else (CV).</div>' : ''}
                </div>`;
              chHost.querySelectorAll('[data-vt-demo]').forEach(b => b.addEventListener('click', () => {
                if (b.dataset.vtDemo !== 'dv') {
                  api.setStatus('💡 Think: do you pick foam height at the start, keep it fixed, or <strong>measure it with a ruler</strong>?');
                  return;
                }
                solved = true;
                api.setDone(true, '✅ Fair-test pro! Now tag all 6 cards — press <strong>Got it — start!</strong>');
                paint();
              }));
            };
            paint();
          }
        });
      }
      body.querySelector('#c5VarHowBtn')?.addEventListener('click', () => openVarTagCoach(true));
      if (!st.varChecked && body.isConnected) setTimeout(() => { if (body.isConnected) openVarTagCoach(false); }, 120);

      body.querySelectorAll('[data-vt]').forEach(b => b.addEventListener('click', () => {
        st.varTags[b.dataset.vt] = b.dataset.vc;
        save();
        render();
      }));
      body.querySelector('#c5VarCheckBtn')?.addEventListener('click', () => {
        if (VAR_CARDS.some(v => !st.varTags[v.id])) {
          WAB.core.toast('Tag all 6 items first!', 'warn');
          return;
        }
        st.varChecked = true;
        save();
        render();
      });
      body.querySelector('#c5VarRetryBtn')?.addEventListener('click', () => {
        st.varTags = {};
        st.varChecked = false;
        save();
        render();
      });
      body.querySelector('#c5BackLearn')?.addEventListener('click', () => { st.stage = 'learn'; save(); render(); });
      body.querySelector('#c5ToCheck')?.addEventListener('click', () => { st.stage = 'check'; save(); render(); });
    }

    /* ---------------- STAGE 3: CHECK ---------------- */
    function renderCheck(body) {
      let earned = 0, avail = 0, doneCount = 0;
      CHECK_QUESTIONS.forEach(q => {
        avail += WAB.questions.qMarks(q);
        const qst = store.get(`c5q.${q.id}`, {});
        if (qst.locked) { earned += (qst.earned || 0); doneCount++; }
      });
      const allDone = doneCount === CHECK_QUESTIONS.length;

      WAB.flow.renderProgressBar(host.querySelector('#c5ProgBar'), CHECK_QUESTIONS.map((q, i) => ({
        label: `Q${i + 1}`,
        targetId: `qcard-${q.id}`,
        done: !!store.get(`c5q.${q.id}.locked`, false)
      })));

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Time for your <strong>Class 5 Check</strong>! Need maths help on Q5? Tap the <strong>Calculator</strong> button in the bottom-right corner anytime.')}
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:10px 0">
            <div style="font-weight:800;font-size:1.02rem">Points so far: <span style="color:var(--accent)">${earned} of ${avail}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" id="c5MakeWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn" id="c5BlankWsBtn">🖨️ Blank copy</button>
            </div>
          </div>
          <div id="c5LevelSlot"></div>
        </div>
        <div id="c5QList"></div>
      `;

      scaffold.renderPicker(body.querySelector('#c5LevelSlot'), {
        title: 'Choose your Challenge Level (optional for writing help)',
        subtitle: 'Pick how much writing support you want on the Explain question below.',
        allowChange: true
      });

      const qList = body.querySelector('#c5QList');
      CHECK_QUESTIONS.forEach(q => {
        qList.appendChild(WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'c5q',
          scaffold,
          onUpdate: () => { save(); renderCheck(body); }
        }));
      });

      const onMakePdf = () => SC.ui.handleMakeWorksheetClick(CHECK_QUESTIONS, store, 'c5q', ctx.identity, onOpenWorksheet);
      const onBlank = () => onOpenWorksheet('blank');
      body.querySelector('#c5MakeWsBtn')?.addEventListener('click', onMakePdf);
      body.querySelector('#c5BlankWsBtn')?.addEventListener('click', onBlank);
      SC.ui.renderCheckBottomBar(body, {
        allDone, doneCount, totalCount: CHECK_QUESTIONS.length, earned, avail, onMakePdf, onBlank
      });
    }

    render();
    return {
      destroy: cleanup,
      getStepsForWorksheet() {
        return [
          { label: 'Baking Soda vs. Baking Powder (Stove OFF)', done: cardDone(0) },
          { label: 'Student-Built Particle Model', done: cardDone(1) },
          { label: 'Living Yeast Dough Stretch', done: cardDone(2) },
          { label: 'Challenge: Variable-Tagging Mini-Lab', done: challengeAllDone() }
        ];
      }
    };
  }

  SC.classes.class5_fizz = {
    meta: SC.CLASSES_META[4],
    questions: CHECK_QUESTIONS,
    render: renderClass5,
    qPrefix: 'c5q',
    stateKey: 'c5.state'
  };
})(window);
