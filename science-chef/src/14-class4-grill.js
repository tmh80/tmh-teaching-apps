/* ==========================================================================
   Science Chef Academy — Class 4 · The Grill & Oven: What Makes a Chemical Change?
   approx. 25 min · Stage 2 Guided Fading: Side-by-side Physical vs. Chemical
   X-Ray Lens (butter vs. egg; food dye vs. toast), Air trigger (cut apple),
   In-App Food-Waste Mini-Article + Scaffolded CER via WAB.literacy.
   Flow: 1. Learn (3 hands-on cards + Mini-Article) -> 2. Challenge (CER Builder) -> 3. Check
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  SC.classes = SC.classes || {};

  /* ---- In-App Kitchen Food-Waste Mini-Article (Criterion D · SDG 12) ---- */
  const ARTICLE_CONFIG = {
    id: 'c4_apple_waste',
    title: 'Stopping Brown Apples to Cut Kitchen Food Waste',
    subtitle: 'Read the short kitchen report and tag how science helps — plus its good sides and trade-offs.',
    sdgs: [12],
    focusQuestion: 'How does blocking air stop cut apples from turning brown, and what are the pros and cons of different kitchen wraps?',
    obj: ['Di', 'Dii', 'Diii'],
    sentences: [
      { text: 'When you slice an apple, oxygen gas from the air bumps into the cut fruit and makes a new brown substance.', factor: 'science' },
      { text: 'Coating apple slices with lemon juice or sealing them in an airtight box blocks air so they stay crisp all day.', factor: 'science' },
      { text: 'Many school cafeterias throw away trays of brown apples every week, even though the fruit is still safe to eat.', factor: 'society' },
      { text: 'Keeping cut fruit fresh helps students eat healthier snacks and wastes less good food.', factor: 'society' },
      { text: 'However, single-use plastic cling wrap creates extra trash that pollutes parks and oceans.', factor: 'environment' },
      { text: 'Reusable sealed lunchboxes cost a bit more money at first, yet they save families money all year long.', factor: 'economy' },
      { text: 'Stopping food waste at school supports UN Goal 12: Responsible Consumption and Production.', factor: 'sdg' }
    ],
    paragraphs: [[0, 1], [2, 3], [4, 5, 6]],
    source: 'Science Chef Academy Kitchen Report (Grade 6)',
    writePrompt: 'Using evidence from the report, how can our school kitchen support SDG 12 by keeping cut apples fresh? Explain the science, at least one benefit (for people, food waste, or the environment), and one drawback or trade-off.',
    words: ['oxygen', 'chemical change', 'reusable', 'plastic trash', 'SDG 12'],
    starters: [
      'Air makes cut apples turn brown because oxygen causes a…',
      'One good way to support SDG 12 is…',
      'A drawback of plastic wrap is…, whereas a reusable box…',
      'This helps the environment and cuts waste because…'
    ],
    minWords: 16,
    model: 'Oxygen in the air causes a chemical change that turns cut apples brown. Storing apple slices in sealed reusable boxes or adding a little lemon juice blocks the oxygen so students waste less healthy food and cut plastic pollution, which supports SDG 12. Although reusable boxes cost a little more at first, they avoid the single-use plastic trash that harms parks and oceans.',
    checklist: [
      'Explains how blocking oxygen stops the browning chemical change',
      'Uses evidence from the report to give a benefit for people, food waste, or the environment (less plastic pollution / SDG 12)',
      'Mentions a drawback or trade-off (single-use plastic trash or upfront box cost)'
    ]
  };

  /* ---- Scaffolded CER Builder (Challenge Stage) ---- */
  const CER_CONFIG = {
    id: 'c4_heat_trap_cer',
    title: 'Heat Trap Detective: Egg vs. Butter CER',
    obj: ['Aii', 'Aiii', 'Diii'],
    markTitle: '1. Take apart Chef Pat’s sample CER paragraph',
    markInstruction: 'Pick a colour label, then tap each sentence to show whether it is the Claim, Evidence, or Reasoning.',
    sentences: [
      { text: 'Toasting bread in an oven is a chemical change, not a physical change.', role: 'claim', why: 'This directly answers the question — it is the Claim.' },
      { text: 'When heated to 160 °C, the soft white bread turned crunchy brown, made a new toasty smell, and stayed brown after cooling to 22 °C.', role: 'evidence', why: 'These are specific kitchen observations and temperatures from the test — Evidence.' },
      { text: 'Because cooling did not turn the toast back into soft white bread, the bread particles must have broken apart and snapped into brand-new substances.', role: 'reasoning', why: 'This uses particle theory to connect the evidence to the claim — Reasoning.' }
    ],
    keyIdeaAfter: 'Claim = your answer. Evidence = what you saw or measured. Reasoning = the particle rule that explains WHY!',
    critique: {
      prompt: 'Which paragraph is a stronger Grade 6 CER answer for frying an egg?',
      paragraphs: [
        'Frying an egg is chemical because it got really hot in the pan and changed.',
        'Frying an egg is a chemical change. At 80 °C the runny clear egg turned into a firm white solid and stayed solid even after cooling to 20 °C. This proves the heat made the egg particles snap into a brand-new, irreversible substance.'
      ],
      strongIdx: 1,
      why: 'Paragraph B gives specific observations (80 °C, firm white solid, stayed solid at 20 °C) and explains WHY using particles and new substances!'
    },
    writePrompt: 'Chef Pat heated cold butter to 80 °C and heated a raw egg to 80 °C, then cooled both back to 20 °C. Write a short CER paragraph explaining which one was a chemical change and which one was a physical change.',
    words: ['physical change', 'chemical change', 'particles', 'new substance', 'reversible', 'irreversible'],
    starters: [
      'Claim: Frying the egg is a chemical change, while melting butter is a…',
      'Evidence: When both cooled back to 20 °C, the butter…, whereas the egg…',
      'Reasoning: This happens because in the egg the particles…, while in the butter…'
    ],
    reminder: 'Remember: heat alone does NOT prove a chemical change! Mention what happened when you cooled both foods back down.',
    evidenceHTML: `
      <table class="sh-data-table" style="width:100%;font-size:.84rem">
        <thead><tr><th>Food</th><th>At 80 °C</th><th>Cooled to 20 °C</th></tr></thead>
        <tbody>
          <tr><td>Butter</td><td>Yellow liquid</td><td>Solid stick again!</td></tr>
          <tr><td>Raw Egg</td><td>Firm white solid</td><td>Still firm white solid</td></tr>
        </tbody>
      </table>
    `,
    minWords: 16,
    model: 'Frying the egg is a chemical change, while melting butter is a physical change. After heating to 80 °C and cooling back to 20 °C, the melted butter turned back into a solid stick, whereas the cooked egg stayed a firm white solid. This proves the butter particles stayed the same (reversible), while the egg particles snapped into a brand-new, irreversible substance.',
    checklist: [
      'Clear Claim naming egg = chemical change and butter = physical change',
      'Evidence comparing what both foods looked like after cooling back to 20 °C',
      'Reasoning using particles (same particles vs. brand-new substance)'
    ]
  };

  /* ---- Check Questions (6 types, 1 mcq, no repeats, Two-Way paired, MYP Y1) ---- */
  const CHECK_QUESTIONS = [
    {
      id: 'c4_q1_sort',
      type: 'sort',
      dir: 'evidence-to-claim',
      obj: ['Ai', 'Aiii'],
      prompt: 'Sort each kitchen event into <strong>Physical Change (Same Particles)</strong> or <strong>Chemical Change (New Substance Made)</strong>. Watch out for heat and colour traps!',
      groups: ['Physical Change (Same Particles)', 'Chemical Change (New Substance)'],
      items: [
        { text: 'Melting a stick of butter in a warm pan', group: 0 },
        { text: 'Stirring bright red food dye into clear water', group: 0 },
        { text: 'Boiling pasta water into rising steam', group: 0 },
        { text: 'Frying a runny raw egg until it turns firm and white', group: 1 },
        { text: 'Toasting soft white bread into crunchy brown toast', group: 1 },
        { text: 'A cut apple slice turning brown after sitting in open air', group: 1 }
      ],
      model: 'Physical: melting butter, red food dye in water, boiling water. Chemical: frying egg, toasting bread, cut apple browning in air.',
      feedback: 'Melting butter, boiling water, and food dye keep the same particles (physical). Frying, toasting, and browning apples make brand-new substances (chemical)!'
    },
    {
      id: 'c4_q2_reason',
      type: 'reason',
      dir: 'claim-to-evidence',
      obj: ['Aii', 'Aiii'],
      sure: true,
      prompt: '<strong>Who is right?</strong> Chef Pat puts cold butter in Pan 1 and a raw egg in Pan 2. Both pans heat up to 80 °C. Are BOTH changes chemical changes?',
      voices: [
        { name: 'Liam', say: 'Yes! Anything changed by a hot stove must be a chemical change.' },
        { name: 'Maya', say: 'No — only the egg had a chemical change; the butter only melted.' },
        { name: 'Owen', say: 'Neither is chemical because both foods stayed inside the kitchen pans.' }
      ],
      answers: ['Liam is right', 'Maya is right', 'Owen is right'],
      answerIdx: 1,
      reasons: [
        'Heat from a stove always breaks food particles into new substances every time',
        'Cooling turns melted butter back into solid butter (same particles), but cooked egg stays solid forever (new substance)',
        'Chemical changes only happen when food catches fire and turns completely into black ash'
      ],
      reasonIdx: 1,
      model: 'Maya is right because butter can be cooled right back into solid butter (same particles, physical), whereas the cooked egg made a brand-new solid substance that cannot be uncooked (chemical).',
      feedback: 'Heat alone is a classic trap! Heat causes BOTH physical changes (melting butter) and chemical changes (frying an egg).'
    },
    {
      id: 'c4_q3_fix',
      type: 'fix',
      dir: 'article-to-factors',
      obj: ['Di', 'Dii'],
      prompt: 'A trainee chef took three notes from the <strong>Stopping Brown Apples</strong> report, but <strong>one line has a mistake</strong>. Tap the wrong line and fix it!',
      lines: [
        'Oxygen gas from the air reacts with a cut apple to make a brand-new brown substance.',
        'Putting apple slices in a sealed reusable box stops browning by freezing the apple solid.',
        'Using reusable boxes instead of single-use plastic wrap helps cut both food waste and plastic trash.'
      ],
      wrongLine: 1,
      acceptFix: ['air', 'oxygen', 'block', 'keeps air out', 'keeps oxygen away', 'seal'],
      model: 'Line 2 is wrong. A sealed reusable box stops browning by blocking oxygen in the air from touching the apple — not by freezing it.',
      feedback: 'A sealed lunchbox does not freeze the apple — it keeps oxygen gas in the air away from the cut surface!'
    },
    {
      id: 'c4_q4_mcq',
      type: 'mcq',
      dir: 'claim-to-factors',
      obj: ['Di', 'Dii', 'Aiii'],
      prompt: 'A school kitchen tested 3 ways to pack sliced apples for 200 students. Look at the table. Which option best cuts BOTH <strong>food waste</strong> and <strong>plastic trash</strong>?',
      dataTable: {
        title: 'School Cafeteria Apple-Packing Test',
        cols: ['Method', 'Time Before Turning Brown', 'Extra Single-Use Plastic', 'Yearly Cost'],
        rows: [
          ['Open tray in air', '25 minutes', 'None', 'Low (lots of thrown-out apples)'],
          ['Single-use plastic wrap', '6 hours', '200 plastic sheets/day', 'Medium (buying wrap weekly)'],
          ['Sealed reusable tubs + lemon', '6 hours', 'None', 'Low after buying tubs once']
        ]
      },
      options: [
        'Open tray in air, because it uses no plastic and keeps apples crisp for six hours',
        'Single-use plastic wrap, because it prevents browning without making any daily trash',
        'Sealed reusable tubs + lemon, because they block oxygen with zero single-use plastic',
        'Open tray in air, because brown apples stay unreactive and never touch oxygen gas'
      ],
      answer: 2,
      model: 'Sealed reusable tubs + lemon keep apples fresh for 6 hours (cutting food waste) while creating zero single-use plastic trash.',
      feedback: 'The data show sealed reusable tubs + lemon keep apples fresh for 6 hours with zero single-use plastic waste!'
    },
    {
      id: 'c4_q5_gap',
      type: 'gap',
      dir: 'evidence-to-claim',
      obj: ['Ai'],
      prompt: 'Fill in the two science words for before and after a chemical change:',
      text: 'During a chemical change, the starting ingredients — called {0} — break apart and snap together into brand-new substances called {1}.',
      gaps: [
        { accept: ['reactants', 'reactant'] },
        { accept: ['products', 'product'] }
      ],
      model: 'reactants; products.',
      feedback: 'Starting ingredients are called reactants, and the brand-new substances made are called products!'
    },
    {
      id: 'c4_q6_explain',
      type: 'explain',
      dir: 'claim-to-evidence',
      obj: ['Aii', 'Diii'],
      prompt: 'Explain why <strong>toasting bread</strong> is a chemical change, while <strong>melting butter</strong> is a physical change — even though both happen when you add heat.',
      words: ['particles', 'new substance', 'reversible', 'irreversible'],
      starters: [
        'Melting butter is a physical change because when you cool it down…',
        'Toasting bread is a chemical change because heat makes the bread particles…'
      ],
      minWords: 12,
      model: 'Melting butter is a physical change because the butter particles stay the same — cooling it turns it right back into solid butter (reversible). Toasting bread is a chemical change because heat makes the bread particles break apart and snap into crunchy brown new substances with a new smell that cannot be turned back into soft white bread (irreversible).',
      checklist: [
        'Explains butter keeps the same particles and is reversible when cooled',
        'Explains toast particles rearrange into a brand-new substance (permanent colour/smell)',
        'Uses irreversible (cannot be turned back into white bread) as evidence'
      ]
    }
  ];

  /* ---- Class 4 Renderer ---- */
  function renderClass4(host, ctx) {
    const { store, journal, scaffold, onBadgeEarned, onProgressChange, onOpenWorksheet } = ctx;
    const { esc, clamp } = WAB.core;
    const art = SC.art;

    const stateKey = 'c4.state';
    const st = Object.assign({
      stage: 'learn',
      cardIdx: 0,
      panPredict: '',
      panTemp: 22,
      heatedBoth: false,
      cooledBoth: false,
      toastTemp: 24,
      toastedBread: false,
      appleProtected: false,
      testedAppleOpen: false,
      testedAppleWrap: false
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

    function articleDone() {
      const a = store.get(`literacy.article.${ARTICLE_CONFIG.id}`, {});
      return !!a.checked && !!a.writeLocked;
    }
    function cerDone() {
      const c = store.get(`literacy.cer.${CER_CONFIG.id}`, {});
      return !!c.markLocked && !!c.critLocked && !!c.writeLocked;
    }
    function cardDone(idx) {
      if (idx === 0) return !!st.panPredict && st.heatedBoth && st.cooledBoth && !!store.get('keyidea.c4_k1', {}).done;
      if (idx === 1) return st.toastedBread && !!store.get('keyidea.c4_k2', {}).done;
      if (idx === 2) return st.testedAppleOpen && st.testedAppleWrap && articleDone();
      return false;
    }
    function learnAllDone() { return [0, 1, 2].every(cardDone); }
    function challengeAllDone() { return cerDone(); }
    function checkAllDone() { return CHECK_QUESTIONS.every(q => !!store.get(`c4q.${q.id}.locked`, false)); }

    function maybeAwardBadge() {
      if (learnAllDone() && !store.get('badges.class4_grill', false)) {
        store.set('badges.class4_grill', true);
        if (onBadgeEarned) onBadgeEarned(SC.CLASSES_META[3], {});
      }
    }

    function render() {
      cleanup();
      host.innerHTML = `
        <div class="sc-card" style="padding:14px 18px;margin-bottom:12px">
          <div class="sc-stage-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${art('badge-grill')}" alt="" style="width:46px;height:46px;object-fit:contain">
              <div>
                <h2 style="margin:0;font-size:1.25rem">Class 4 · The Grill &amp; Oven: What Makes a Chemical Change?</h2>
                <div style="font-size:.86rem;color:var(--muted)">approx. 25 min · Stage 2 Guided Fading (Side-by-side Physical vs. Chemical Lens)</div>
              </div>
            </div>
            <div class="sc-stage-tabs">
              <button type="button" class="sc-stage-btn ${st.stage === 'learn' ? 'active' : ''}" data-st="learn">1. Learn ${learnAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'challenge' ? 'active' : ''}" data-st="challenge">2. CER Challenge ${challengeAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'check' ? 'active' : ''}" data-st="check">3. Check &amp; PDF ${checkAllDone() ? '✓' : ''}</button>
            </div>
          </div>
          <div id="c4ProgBar"></div>
        </div>
        <div id="c4StageBody"></div>
      `;

      host.querySelectorAll('[data-st]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.st;
          if (target === 'check' && !learnAllDone() && !ctx.identity.getUser().teacher) {
            WAB.flow.warnUnfinished({
              title: 'Unfinished Learn steps',
              message: 'Finish the Grill & Oven steps first so the Check is easy! Want to continue anyway?',
              missing: [0, 1, 2].filter(i => !cardDone(i)).map(i => ({ label: ['Butter vs. Egg Showdown', 'Toast & Clues vs. Traps', 'Air Trigger & Food-Waste Report'][i] })),
              onContinue: () => { st.stage = target; save(); render(); }
            });
            return;
          }
          st.stage = target;
          save();
          render();
        });
      });

      const body = host.querySelector('#c4StageBody');
      if (st.stage === 'learn') renderLearn(body);
      else if (st.stage === 'challenge') renderChallenge(body);
      else renderCheck(body);
    }

    /* ---------------- STAGE 1: LEARN (3 Steps) ---------------- */
    function renderLearn(body) {
      const labels = ['Butter vs. Egg Showdown', 'Toast & Clues vs. Traps', 'Air Trigger & Food-Waste Report'];
      SC.ui.renderStepProgress(host.querySelector('#c4ProgBar'), labels.map((l, i) => ({
        label: l, done: cardDone(i)
      })), 'Learn progress');

      body.innerHTML = `
        <div class="sc-step-pills" role="tablist" aria-label="Learn steps">
          <span class="sc-step-label">Steps:</span>
          ${labels.map((l, i) => `<button type="button" class="sc-step-pill ${st.cardIdx === i ? 'active' : ''} ${cardDone(i) ? 'done' : ''}" data-ci="${i}">${cardDone(i) ? '✓ ' : ''}${l}</button>`).join('')}
        </div>
        <div id="c4CardHost"></div>
      `;
      body.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => { st.cardIdx = Number(b.dataset.ci); save(); render(); }));

      const ch = body.querySelector('#c4CardHost');
      if (st.cardIdx === 0) renderCard1ButterVsEgg(ch);
      else if (st.cardIdx === 1) renderCard2ToastClues(ch);
      else renderCard3AppleArticle(ch);
    }

    function cardFooter(cardHost, idx) {
      const done = cardDone(idx);
      const stepTitles = ['Butter vs. Egg Showdown', 'Toast & Clues vs. Traps', 'Air Trigger & Food-Waste Report'];
      const wrap = document.createElement('div');
      wrap.className = 'sc-footer-nav';
      wrap.innerHTML = `
        <div>${idx > 0 ? `<button type="button" class="btn" id="c4PrevCard">← Previous step</button>` : ''}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Step complete!' : 'Finish the activity & check above'}</span>
          <button type="button" class="btn primary" id="c4NextCard">${idx < 2 ? 'Next step →' : 'Go to 2. CER Challenge →'}</button>
        </div>
      `;
      cardHost.appendChild(wrap);
      wrap.querySelector('#c4PrevCard')?.addEventListener('click', () => { st.cardIdx = idx - 1; save(); render(); });
      wrap.querySelector('#c4NextCard')?.addEventListener('click', () => {
        const go = () => {
          maybeAwardBadge();
          if (idx < 2) { st.cardIdx = idx + 1; save(); render(); }
          else { st.stage = 'challenge'; save(); render(); }
        };
        if (!cardDone(idx) && !ctx.identity.getUser().teacher) {
          WAB.flow.warnUnfinished({
            title: 'Step not finished yet',
            message: 'Complete this Grill & Oven step first, or continue anyway:',
            missing: [{ label: stepTitles[idx] }],
            onContinue: go
          });
        } else go();
      });
    }

    /* Card 1: Side-by-Side Butter vs. Raw Egg (Heat to 80 °C, then Cool back to 20 °C!) */
    function renderCard1ButterVsEgg(cardHost) {
      const butterMelted = st.panTemp >= 35;
      const eggCooked = st.heatedBoth || st.panTemp >= 65;

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Step up to the grill! Both pans get the exact same heat: <span class="sc-kw">80 °C</span>. First predict what happens when we <span class="sc-kw">cool BOTH pans back down to 20 °C</span>!')}
          <div class="sc-predict-box">
            <strong>1. Predict BEFORE cooking:</strong> After heating both pans to 80 °C and then cooling them back to 20 °C, which food will go back to how it started?
            <div class="sc-toggle-row" style="margin-top:8px">
              ${['Both butter and egg go back', 'Only the butter goes back solid', 'Neither food can ever go back'].map(opt => `
                <button type="button" class="sc-toggle ${st.panPredict === opt ? 'on' : ''}" data-ppred="${opt}">${opt}</button>
              `).join('')}
            </div>
            ${st.panPredict ? `<div style="font-size:.88rem;color:#1e3a8a">✓ Prediction locked: <strong>${esc(st.panPredict)}</strong>. Now heat both pans, then cool them back!</div>` : ''}
          </div>

          <div style="margin:12px 0;padding:10px 14px;background:#fffdf5;border:2px solid #241c15;border-radius:14px">
            <label style="font-weight:800">2. Twin Grill Dial (15 °C to 95 °C):</label>
            <div class="sc-slider-row">
              <input type="range" id="c4PanR" min="15" max="95" value="${st.panTemp}" ${!st.panPredict ? 'disabled' : ''}>
              <input type="number" class="sc-num-input" id="c4PanN" min="15" max="95" value="${st.panTemp}" ${!st.panPredict ? 'disabled' : ''}>
              <span style="font-weight:800">°C</span>
              <button type="button" class="btn primary mini" id="c4HeatBoth" ${!st.panPredict ? 'disabled' : ''}>🔥 Heat Both to 80 °C</button>
              <button type="button" class="btn mini" id="c4CoolBoth" ${!st.heatedBoth ? 'disabled' : ''}>❄️ Cool Both to 20 °C</button>
            </div>
            <div class="sc-reactant-banner" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px;padding:7px 10px;border-radius:10px;background:#eef6ff;border:1.5px solid #93c5fd;font-size:.9rem">
              <strong style="color:#1e3a8a">New Science Words:</strong>
              <span><strong>Reactant</strong> = starting ingredient (before)</span>
              <span>→</span>
              <span><strong>Product</strong> = brand-new substance made (after)</span>
            </div>
            <div style="font-size:.9rem;margin-top:6px;display:flex;flex-wrap:wrap;gap:6px 12px;font-weight:700">
              <span style="color:${st.panPredict ? 'var(--good)' : '#475569'}">${st.panPredict ? '✓' : '☐'} 1. Prediction picked</span>
              <span style="color:${st.heatedBoth ? 'var(--good)' : '#475569'}">${st.heatedBoth ? '✓' : '☐'} 2. Heated both to 80 °C</span>
              <span style="color:${st.cooledBoth ? 'var(--good)' : '#475569'}">${st.cooledBoth ? '✓' : '☐'} 3. Cooled both to 20 °C</span>
              <span style="color:${store.get('keyidea.c4_k1', {}).done ? 'var(--good)' : '#475569'}">${store.get('keyidea.c4_k1', {}).done ? '✓' : '☐'} 4. Key Idea check below</span>
            </div>
          </div>

          <div class="sc-grid-2">
            <div style="border:2px solid #241c15;border-radius:14px;padding:10px;background:#fff">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <img src="${art(butterMelted ? 'prop-butter-melted' : 'prop-butter-solid')}" alt="Butter" style="width:48px;height:48px;object-fit:contain">
                <div><strong>Pan 1 · Butter</strong><div style="font-size:.86rem;color:#334155">${butterMelted ? 'Melted Liquid (Physical · NO new product!)' : 'Solid Butter (Reversible!)'}</div></div>
              </div>
              <canvas id="c4ButterCv" class="sc-canvas" width="420" height="230"></canvas>
            </div>
            <div style="border:2px solid #241c15;border-radius:14px;padding:10px;background:#fff">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <img src="${art(eggCooked ? 'prop-egg-cooked' : 'prop-egg-raw')}" alt="Egg" style="width:48px;height:48px;object-fit:contain">
                <div><strong>Pan 2 · Raw Egg</strong><div style="font-size:.86rem;color:#334155">${eggCooked ? '<strong>Product:</strong> Cooked Solid (Chemical · Irreversible!)' : '<strong>Reactant:</strong> Runny Raw Egg'}</div></div>
              </div>
              <canvas id="c4EggCv" class="sc-canvas" width="420" height="230"></canvas>
            </div>
          </div>

          <div id="c4K1Host"></div>
        </div>
      `;

      const engB = WAB.particles.create(cardHost.querySelector('#c4ButterCv'), { substance: 'butter', temp: st.panTemp, showSpeedTrails: true });
      const engE = WAB.particles.create(cardHost.querySelector('#c4EggCv'), { substance: 'cooking_egg', temp: st.heatedBoth ? Math.max(st.panTemp, 80) : st.panTemp, showSpeedTrails: true });
      if (st.heatedBoth && st.panTemp < 65) {
        // Trigger cooked state first, then cool so particle-engine keeps burned=true!
        engE.setTemp(80);
        engE.setTemp(st.panTemp);
      }
      activeCleanup.push(() => { engB && engB.destroy(); engE && engE.destroy(); });
      SC._activeEngine = engE;

      function setPan(v, rerender) {
        st.panTemp = clamp(Number(v), 15, 95);
        engB.setTemp(st.panTemp);
        engE.setTemp(st.panTemp);
        const r = cardHost.querySelector('#c4PanR');
        const n = cardHost.querySelector('#c4PanN');
        if (r) r.value = st.panTemp;
        if (n) n.value = st.panTemp;
        let ch = false;
        if (st.panTemp >= 70 && !st.heatedBoth) {
          st.heatedBoth = true; ch = true;
          journal && journal.addRun({
            title: 'Grill Showdown: Heated Butter & Egg to 80 °C',
            sentence: 'Butter melted into liquid yellow butter, while the egg cooked into a firm white solid.',
            chips: ['80 °C', 'Heat trigger']
          });
        }
        if (st.heatedBoth && st.panTemp <= 25 && !st.cooledBoth) {
          st.cooledBoth = true; ch = true;
          journal && journal.addRun({
            title: 'Grill Showdown: Cooled Both Back to 20 °C',
            sentence: 'Butter froze back into solid butter (physical!), but the egg stayed cooked forever (chemical!).',
            chips: ['Butter = Reversible', 'Egg = Irreversible']
          });
        }
        save();
        if (ch || rerender) { maybeAwardBadge(); render(); }
      }

      cardHost.querySelectorAll('[data-ppred]').forEach(b => b.addEventListener('click', () => { st.panPredict = b.dataset.ppred; save(); render(); }));
      cardHost.querySelector('#c4PanR')?.addEventListener('input', e => setPan(e.target.value, false));
      cardHost.querySelector('#c4PanN')?.addEventListener('change', e => setPan(e.target.value, true));
      cardHost.querySelector('#c4HeatBoth')?.addEventListener('click', () => setPan(80, true));
      cardHost.querySelector('#c4CoolBoth')?.addEventListener('click', () => setPan(20, true));

      SC.ui.renderKeyIdeaPopout(cardHost.querySelector('#c4K1Host'), {
        id: 'c4_k1',
        title: 'What a Chemical Change REALLY Is',
        ruleHTML: 'In a <span class="sc-kw">chemical change</span>, starting particles (<span class="sc-kw">reactants</span>) break apart and snap together into <span class="sc-kw">brand-new particles</span> (<span class="sc-kw">products</span>). That is why cooling a fried egg cannot uncook it!',
        question: 'Both butter and egg were heated to 80 °C. What proved only the egg had a chemical change?',
        options: [
          'The butter changed colour from dark yellow to bright blue on the pan',
          'Cooling turned butter back into solid butter, while the egg stayed a new firm substance',
          'Only the egg pan was placed on top of the warm stove burner',
          'Butter particles disappeared into empty space while egg particles grew bigger'
        ],
        answer: 1,
        hint: 'Look at what happened when you pressed "Cool Both to 20 °C"!',
        why: 'Spot on! Making a brand-new substance that cannot easily turn back is the true test of a chemical change.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 0);
    }

    /* Card 2: Toasting Bread & Real Clues vs. Traps */
    function renderCard2ToastClues(cardHost) {
      const isToasted = st.toastedBread || st.toastTemp >= 140;
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Now pop bread in the toaster! Turn the toaster past <span class="sc-kw">140 °C</span> to watch soft white bread particles snap into crunchy brown <span class="sc-kw">toast</span> — a permanent colour and smell change!')}
          <div class="sc-bench">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
                <img src="${art('prop-toast')}" alt="Toast" style="width:68px;height:68px;object-fit:contain">
                <div>
                  <div style="font-weight:800">${isToasted ? '🍞 Golden Crunchy Toast (Chemical!)' : '🍞 Soft White Bread'}</div>
                  <div style="font-size:.86rem;color:var(--muted)">Turn the oven dial to 160 °C to toast it, then try cooling it back!</div>
                </div>
              </div>
              <div class="sc-slider-row">
                <input type="range" id="c4ToastR" min="20" max="195" value="${st.toastTemp}">
                <input type="number" class="sc-num-input" id="c4ToastN" min="20" max="195" value="${st.toastTemp}">
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn primary mini" data-tt="165">🔥 Toast at 165 °C</button>
                <button type="button" class="btn mini" data-tt="24">❄️ Cool to 24 °C</button>
              </div>
              <div class="sc-chalkboard" style="margin-top:10px">
                <h3>🕵️ Real Chemical Clues vs. Physical Traps</h3>
                <p style="margin:4px 0;font-size:.9rem">✅ <strong>Real Clue:</strong> Permanent new colour &amp; smell (toast, brown apple, burnt sugar).</p>
                <p style="margin:4px 0;font-size:.9rem">⚠️ <strong>Trap:</strong> Food dye in water (just mixing colour — physical!).</p>
                <p style="margin:4px 0;font-size:.9rem">✅ <strong>Real Clue:</strong> New gas bubbles in a COLD bowl (next class!).</p>
                <p style="margin:4px 0;font-size:.9rem">⚠️ <strong>Trap:</strong> Boiling water bubbles at 100 °C (still water — physical!).</p>
                <p style="margin:6px 0 0;padding-top:6px;border-top:1px dashed rgba(254,240,179,.45);font-size:.9rem"><strong>Reactant → Product:</strong> Soft white bread (<strong>reactant</strong>) → Crunchy brown toast (<strong>product</strong>)</p>
              </div>
              <div style="font-size:.9rem;margin-top:8px;display:flex;flex-wrap:wrap;gap:6px 12px;font-weight:700">
                <span style="color:${st.toastedBread ? 'var(--good)' : '#475569'}">${st.toastedBread ? '✓' : '☐'} 1. Toasted bread past 140 °C</span>
                <span style="color:${store.get('keyidea.c4_k2', {}).done ? 'var(--good)' : '#475569'}">${store.get('keyidea.c4_k2', {}).done ? '✓' : '☐'} 2. Answered sentence check below</span>
              </div>
            </div>
            <div>
              <canvas id="c4ToastCv" class="sc-canvas" width="460" height="285"></canvas>
              <div id="c4ToastNote" class="q-fb info" style="margin-top:8px"></div>
            </div>
          </div>
          <div id="c4K2Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c4ToastCv'), {
        substance: 'bread_toast',
        temp: st.toastedBread ? Math.max(st.toastTemp, 165) : st.toastTemp,
        showSpeedTrails: true
      });
      if (st.toastedBread && st.toastTemp < 140) {
        engine.setTemp(165);
        engine.setTemp(st.toastTemp);
      }
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const noteEl = cardHost.querySelector('#c4ToastNote');
      function setT(v, rerender) {
        st.toastTemp = clamp(Number(v), 20, 195);
        engine.setTemp(st.toastTemp);
        const r = cardHost.querySelector('#c4ToastR');
        const n = cardHost.querySelector('#c4ToastN');
        if (r) r.value = st.toastTemp;
        if (n) n.value = st.toastTemp;
        const d = engine.getState().description;
        if (noteEl) noteEl.innerHTML = `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}`;
        if (st.toastTemp >= 140 && !st.toastedBread) {
          st.toastedBread = true;
          journal && journal.addRun({
            title: 'Oven Test: Toasted Bread',
            sentence: `At ${st.toastTemp} °C, bread particles broke apart and snapped into brand-new crunchy brown toast particles!`,
            chips: [`${st.toastTemp} °C`, 'Chemical change', 'Irreversible']
          });
          save();
          maybeAwardBadge();
          render();
          return;
        }
        save();
        if (rerender) render();
      }
      setT(st.toastTemp, false);

      cardHost.querySelector('#c4ToastR')?.addEventListener('input', e => setT(e.target.value, false));
      cardHost.querySelector('#c4ToastN')?.addEventListener('change', e => setT(e.target.value, true));
      cardHost.querySelectorAll('[data-tt]').forEach(b => b.addEventListener('click', () => setT(b.dataset.tt, true)));

      SC.ui.renderTapSentence(cardHost.querySelector('#c4K2Host'), {
        id: 'c4_k2',
        prompt: 'Tap the sentence that correctly tells a REAL chemical-change clue from a physical trap:',
        sentences: [
          'Toasting bread makes a permanent new brown crust and smell that cannot be un-toasted, while food dye just mixes colour.',
          'Any colour change in the kitchen — including mixing red food dye into clear water — proves a chemical change.',
          'All bubbles in any kitchen pot or bowl prove a brand-new gas was made by a chemical change.',
          'Toasting bread is a physical change because cooling toast back to 24 °C turns it soft and white again.'
        ],
        answer: 0,
        hint: 'Check the chalkboard above! How is toasting bread different from stirring food dye into water?',
        why: 'Awesome! Always ask: did particles snap into a brand-new, hard-to-undo substance?'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 1);
    }

    /* Card 3: Air Trigger (Cut Apple) + In-App Food-Waste Mini-Article (Criterion D) */
    function renderCard3AppleArticle(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Wait — does a chemical change only happen with oven heat? Test a <span class="sc-kw">cut apple slice</span> in open air vs. wrapped up! Then read the short Kitchen Food-Waste Report below.')}
          <div class="sc-bench" style="margin-bottom:14px">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
                <img src="${art('prop-apple-halves')}" alt="Apple halves" style="width:68px;height:68px;object-fit:contain">
                <div>
                  <div style="font-weight:800">Air (Oxygen) Trigger Test · Stove OFF (22 °C)</div>
                  <div style="font-size:.88rem;color:var(--muted)">Try BOTH buttons below to compare open air vs. wrapped/lemon-coated!</div>
                </div>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn ${!st.appleProtected ? 'primary' : ''}" id="c4AppOpen">🍎 Leave Open in Air</button>
                <button type="button" class="btn ${st.appleProtected ? 'primary' : ''}" id="c4AppWrap">🍋 Seal Box / Add Lemon</button>
              </div>
              <ul style="margin:10px 0 0;padding-left:18px;font-size:.9rem">
                <li>${st.testedAppleOpen ? '✓' : '☐'} Tested cut apple in open air (oxygen reacts!)</li>
                <li>${st.testedAppleWrap ? '✓' : '☐'} Tested sealed / lemon-coated apple (oxygen blocked!)</li>
              </ul>
              <div style="margin-top:8px;padding:7px 10px;border-radius:10px;background:#eef6ff;border:1.5px solid #93c5fd;font-size:.9rem">
                <strong>Reactants → Product:</strong> Fresh apple + oxygen gas (<strong>reactants</strong>) → Brown apple (<strong>product</strong>)
              </div>
            </div>
            <div>
              <canvas id="c4AppleCv" class="sc-canvas" width="460" height="250"></canvas>
              <div id="c4AppleNote" class="q-fb info" style="margin-top:8px"></div>
            </div>
          </div>
          <div id="c4ArticleHost"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c4AppleCv'), {
        substance: 'apple_air',
        temp: 22,
        dry: st.appleProtected,
        onChange: s => {
          const el = cardHost.querySelector('#c4AppleNote');
          if (el) el.innerHTML = `<strong>${esc(s.description.phase)}:</strong> ${esc(s.description.note)}`;
        }
      });
      const initD = engine.getState().description;
      const nEl = cardHost.querySelector('#c4AppleNote');
      if (nEl) nEl.innerHTML = `<strong>${esc(initD.phase)}:</strong> ${esc(initD.note)}`;
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      if (!st.appleProtected && !st.testedAppleOpen) { st.testedAppleOpen = true; save(); }

      cardHost.querySelector('#c4AppOpen')?.addEventListener('click', () => {
        st.appleProtected = false;
        st.testedAppleOpen = true;
        journal && journal.addRun({
          title: 'Air Trigger: Cut Apple in Open Air',
          sentence: 'Oxygen particles in the air reacted with the cut apple surface and made a new brown substance — with no heat!',
          chips: ['Oxygen in air', 'Chemical change']
        });
        save();
        maybeAwardBadge();
        render();
      });
      cardHost.querySelector('#c4AppWrap')?.addEventListener('click', () => {
        st.appleProtected = true;
        st.testedAppleWrap = true;
        journal && journal.addRun({
          title: 'Air Trigger: Protected Apple Slice',
          sentence: 'Sealing the apple or coating it with lemon juice blocked oxygen from reaching the surface, keeping it crisp!',
          chips: ['Oxygen blocked', 'No browning']
        });
        save();
        maybeAwardBadge();
        render();
      });

      WAB.literacy.renderArticleReader(cardHost.querySelector('#c4ArticleHost'), ARTICLE_CONFIG, {
        store,
        scaffold,
        onUpdate: () => { save(); maybeAwardBadge(); }
      });

      cardFooter(cardHost, 2);
    }

    /* ---------------- STAGE 2: CHALLENGE (Scaffolded CER Builder) ---------------- */
    function renderChallenge(body) {
      const cst = store.get(`literacy.cer.${CER_CONFIG.id}`, {});
      SC.ui.renderStepProgress(host.querySelector('#c4ProgBar'), [
        { label: 'Mark CER', done: !!cst.markLocked },
        { label: 'Weak vs Strong', done: !!cst.critLocked },
        { label: 'Write your CER', done: !!cst.writeLocked }
      ], 'Challenge progress');

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Grill Challenge! Great Science Chefs back up every claim with evidence. Walk through the 3 mini-steps below to build a winning <span class="sc-kw">CER paragraph</span>!')}
          <div id="c4CerLevelSlot" style="margin-bottom:10px"></div>
          <div id="c4CerHost"></div>
          <div class="sc-footer-nav">
            <button type="button" class="btn" id="c4BackLearn">← Back to Learn</button>
            <button type="button" class="btn primary" id="c4ToCheck">Go to 3. Check &amp; Worksheet →</button>
          </div>
        </div>
      `;

      scaffold.renderPicker(body.querySelector('#c4CerLevelSlot'), {
        title: 'Choose your Challenge Level for CER writing help',
        subtitle: 'Pick Developing for full sentence starters, or push yourself to Mastering / Einstein!',
        allowChange: true
      });

      WAB.literacy.renderCERBuilder(body.querySelector('#c4CerHost'), CER_CONFIG, {
        store,
        scaffold,
        onUpdate: () => { save(); }
      });

      body.querySelector('#c4BackLearn')?.addEventListener('click', () => { st.stage = 'learn'; save(); render(); });
      body.querySelector('#c4ToCheck')?.addEventListener('click', () => { st.stage = 'check'; save(); render(); });
    }

    /* ---------------- STAGE 3: CHECK ---------------- */
    function renderCheck(body) {
      let earned = 0, avail = 0, doneCount = 0;
      CHECK_QUESTIONS.forEach(q => {
        avail += WAB.questions.qMarks(q);
        const qst = store.get(`c4q.${q.id}`, {});
        if (qst.locked) { earned += (qst.earned || 0); doneCount++; }
      });
      const allDone = doneCount === CHECK_QUESTIONS.length;

      WAB.flow.renderProgressBar(host.querySelector('#c4ProgBar'), CHECK_QUESTIONS.map((q, i) => ({
        label: `Q${i + 1}`,
        targetId: `qcard-${q.id}`,
        done: !!store.get(`c4q.${q.id}.locked`, false)
      })));

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Time for your <strong>Class 4 Check</strong>! Your Food-Waste Report answer and CER paragraph will also print cleanly on your worksheet PDF for Toddle.')}
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:10px 0">
            <div style="font-weight:800;font-size:1.02rem">Points so far: <span style="color:var(--accent)">${earned} of ${avail}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" id="c4MakeWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn" id="c4BlankWsBtn">🖨️ Blank copy</button>
            </div>
          </div>
          <div id="c4LevelSlot"></div>
        </div>
        <div id="c4QList"></div>
      `;

      scaffold.renderPicker(body.querySelector('#c4LevelSlot'), {
        title: 'Choose your Challenge Level (optional for writing help)',
        subtitle: 'Pick how much writing support you want on the Explain question below.',
        allowChange: true
      });

      const qList = body.querySelector('#c4QList');
      CHECK_QUESTIONS.forEach(q => {
        qList.appendChild(WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'c4q',
          scaffold,
          onUpdate: () => { save(); renderCheck(body); }
        }));
      });

      const onMakePdf = () => SC.ui.handleMakeWorksheetClick(CHECK_QUESTIONS, store, 'c4q', ctx.identity, onOpenWorksheet);
      const onBlank = () => onOpenWorksheet('blank');
      body.querySelector('#c4MakeWsBtn')?.addEventListener('click', onMakePdf);
      body.querySelector('#c4BlankWsBtn')?.addEventListener('click', onBlank);
      SC.ui.renderCheckBottomBar(body, {
        allDone, doneCount, totalCount: CHECK_QUESTIONS.length, earned, avail, onMakePdf, onBlank
      });
    }

    render();
    return {
      destroy: cleanup,
      getStepsForWorksheet() {
        return [
          { label: 'Butter vs. Egg Showdown', done: cardDone(0) },
          { label: 'Toast & Clues vs. Traps', done: cardDone(1) },
          { label: 'Air Trigger & Food-Waste Report', done: cardDone(2) },
          { label: 'Challenge: Egg vs. Butter CER', done: challengeAllDone() }
        ];
      }
    };
  }

  SC.classes.class4_grill = {
    meta: SC.CLASSES_META[3],
    questions: CHECK_QUESTIONS,
    cerItems: [CER_CONFIG],
    articleItems: [ARTICLE_CONFIG],
    render: renderClass4,
    qPrefix: 'c4q',
    stateKey: 'c4.state'
  };
})(window);
