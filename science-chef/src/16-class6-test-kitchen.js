/* ==========================================================================
   Science Chef Academy — Class 6 · The Test Kitchen: Fair-Test Cook-Off &
   Graduation
   approx. 25–30 min · Stage 4 Independent (no automatic particle hints):
   - Card 1: Fair-Test Cook-Off Plan (change 1, measure 1, keep rest same)
   - Card 2: 3-Trial Pancake Rise Test + Student-Typed Table & Mean Calc
   - Card 3: Interactive Drag-to-Plot Bar Graph (with live green/red check)
   - Stage 2 Challenge: Independent Graduation CER + Head Science Chef Trophy
   - Stage 3 Check: 7-question mixed graduation Check (all 7 types!)
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  SC.classes = SC.classes || {};

  /* ---- 3 Pancake Batters × 3 Fair-Test Trials (cm) ---- */
  const BATTERS = [
    {
      id: 'plain', name: 'Plain Flour + Water', short: 'Plain', color: '#d97706',
      trials: [1.1, 1.3, 1.2], mean: 1.2,
      note: 'No raising helper! Almost flat pancakes (mean 1.2 cm).'
    },
    {
      id: 'soda', name: 'Baking Soda + Plain Water', short: 'Baking Soda', color: '#0284c7',
      trials: [1.3, 1.5, 1.4], mean: 1.4,
      note: 'Without a sour partner in plain water, baking soda barely rises (mean 1.4 cm).'
    },
    {
      id: 'powder', name: 'Baking Powder + Plain Water', short: 'Baking Powder', color: '#1f7a4c',
      trials: [4.5, 4.8, 4.5], mean: 4.6,
      note: 'Tall, fluffy pancakes (mean 4.6 cm)! Baking powder’s dry sour partner reacted in water to trap CO₂ bubbles!'
    }
  ];

  /* ---- Stage 4 Independent Graduation CER ---- */
  const GRAD_CER = {
    id: 'c6_cookoff_cer',
    title: 'Graduation Cook-Off CER: Which Batter Makes the Tallest Pancakes?',
    obj: ['Aii', 'Cii'],
    markTitle: '1. Quick warm-up: Mark the parts of a Cook-Off conclusion',
    markInstruction: 'Tap each sentence to mark whether it is Claim, Evidence, or Reasoning.',
    sentences: [
      { text: 'Warm water at 35 °C makes yeast pizza dough rise much higher than icy water at 6 °C.', role: 'claim', why: 'This states the clear answer to the question — Claim.' },
      { text: 'Across 3 trials, dough in 35 °C water rose to a mean height of 6.4 cm, compared with only 1.8 cm in 6 °C water.', role: 'evidence', why: 'This gives specific measured averages with units (cm and °C) — Evidence.' },
      { text: 'Yeast is a tiny living helper that turns sugar into carbon dioxide gas faster at warm temperatures, trapping more bubbles inside the dough.', role: 'reasoning', why: 'This uses science ideas to explain WHY the numbers happened — Reasoning.' }
    ],
    keyIdeaAfter: 'Strong Cook-Off conclusions pair a clear Claim with 3-trial Mean Evidence (with units!) and Particle Reasoning.',
    critique: {
      prompt: 'Which paragraph is a stronger Stage 4 Graduation CER?',
      paragraphs: [
        'Baking powder won the cook-off because it made the biggest pancakes and was super fluffy.',
        'Baking powder + plain water made the tallest pancakes in our fair test. Its 3-trial mean height was 4.6 cm, which is over three times taller than plain flour (1.2 cm) and baking soda + water (1.4 cm). Baking powder already contains both baking soda and a dry sour partner, so water lets the particles bump and make carbon dioxide gas bubbles that puff up the batter.'
      ],
      strongIdx: 1,
      why: 'Paragraph B backs up the claim with all three mean heights in cm and explains the chemistry using baking powder’s dry sour partner and carbon dioxide gas!'
    },
    writePrompt: 'Use your 3-trial Pancake Cook-Off data (Plain = 1.2 cm, Baking Soda = 1.4 cm, Baking Powder = 4.6 cm) to write a Graduation CER paragraph explaining which batter rose tallest and WHY (using particles).',
    words: ['baking powder', 'dry sour partner', 'carbon dioxide', 'chemical change', 'mean', 'cm'],
    starters: [
      'Claim: In our fair test, the batter that rose tallest was…',
      'Evidence: Across 3 trials, its mean height was… cm, compared with… cm and… cm.',
      'Reasoning: This happened because baking powder has…, so when water is added the particles…'
    ],
    reminder: 'Stage 4 tip: Use at least TWO mean heights with units (cm) and explain what the particles did!',
    evidenceHTML: `
      <table class="sh-data-table" style="width:100%;font-size:.84rem">
        <thead><tr><th>Batter (in Plain Water)</th><th>T1</th><th>T2</th><th>T3</th><th>Mean (cm)</th></tr></thead>
        <tbody>
          <tr><td>Plain Flour</td><td>1.1</td><td>1.3</td><td>1.2</td><td><strong>1.2</strong></td></tr>
          <tr><td>Baking Soda</td><td>1.3</td><td>1.5</td><td>1.4</td><td><strong>1.4</strong></td></tr>
          <tr><td>Baking Powder</td><td>4.5</td><td>4.8</td><td>4.5</td><td><strong>4.6</strong></td></tr>
        </tbody>
      </table>
    `,
    minWords: 18,
    model: 'Baking powder + plain water made the tallest pancakes in our fair test. Across three trials, baking powder pancakes reached a mean height of 4.6 cm, compared with 1.4 cm for baking soda + plain water and 1.2 cm for plain flour. Baking powder already has a dry sour partner packed with baking soda, so adding water triggers a chemical change that makes carbon dioxide gas bubbles and puffs up the pancake.',
    checklist: [
      'Clear Claim identifying Baking Powder + plain water as the tallest batter',
      'Evidence quoting at least two mean pancake heights with units (cm)',
      'Reasoning explaining baking powder’s dry sour partner and carbon dioxide gas bubbles'
    ]
  };

  /* ---- Check Questions (7 types, 1 mcq, no repeats, Two-Way paired, MYP Y1) ---- */
  const CHECK_QUESTIONS = [
    {
      id: 'c6_q1_graph',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Ci', 'Cii'],
      prompt: 'In the Test Kitchen Cook-Off, three pancake batters reached these mean heights in plain water: <strong>Plain Flour = 1.2 cm</strong>, <strong>Baking Soda = 1.4 cm</strong>, and <strong>Baking Powder = 4.6 cm</strong>. Which bar graph matches those results?',
      axes: { xLabel: 'Batter Type', yLabel: 'Mean Height (cm)', yTicks: ['0', '2.5', '5'] },
      graphs: [
        {
          kind: 'bar',
          alt: 'Three tall equal bars around 4.5 cm',
          points: [{ label: 'Plain', y: 0.88 }, { label: 'Soda', y: 0.9 }, { label: 'Powder', y: 0.92 }]
        },
        {
          kind: 'bar',
          alt: 'Plain low 1.2, Soda low 1.4, Powder tall 4.6',
          points: [{ label: 'Plain', y: 0.24 }, { label: 'Soda', y: 0.28 }, { label: 'Powder', y: 0.92 }]
        },
        {
          kind: 'bar',
          alt: 'Plain tall 4.6, Soda medium 2.8, Powder low 1.2',
          points: [{ label: 'Plain', y: 0.92 }, { label: 'Soda', y: 0.56 }, { label: 'Powder', y: 0.24 }]
        },
        {
          kind: 'bar',
          alt: 'Plain low 1.2, Soda tall 4.6, Powder low 1.4',
          points: [{ label: 'Plain', y: 0.24 }, { label: 'Soda', y: 0.92 }, { label: 'Powder', y: 0.28 }]
        }
      ],
      answer: 1,
      model: 'The bar graph showing Plain low (1.2 cm), Baking Soda low (1.4 cm), and Baking Powder much taller (4.6 cm).',
      feedback: 'Baking powder (4.6 cm) is more than three times taller than plain flour (1.2 cm) and baking soda in plain water (1.4 cm)!'
    },
    {
      id: 'c6_q2_reason',
      type: 'reason',
      dir: 'scenario-to-model',
      obj: ['Aii', 'Aiii'],
      sure: true,
      prompt: '<strong>Who is right?</strong> In the Test Kitchen, Pot 1 has pasta water bubbling at <strong>100 °C</strong>, and Bowl 2 has baking-powder batter fizzing with bubbles at <strong>22 °C</strong> (stove OFF). Why do both have bubbles?',
      voices: [
        { name: 'Tess', say: 'Both are boiling — any bubbles in a liquid always mean boiling.' },
        { name: 'Chef Pat', say: 'Pot 1 is physical boiling (water steam), while Bowl 2 is a chemical change (new CO₂ gas).' },
        { name: 'Max', say: 'Both are chemical changes because gas bubbles always create a brand-new substance.' }
      ],
      answers: ['Tess is right', 'Chef Pat is right', 'Max is right'],
      answerIdx: 1,
      reasons: [
        'Bubbles inside any pot or bowl can only happen when liquid reaches 100 °C and boils',
        'Pot 1’s bubbles are still water particles escaping as steam at 100 °C, while Bowl 2 made brand-new CO₂ gas at 22 °C',
        'Whenever bubbles rise through water or batter, the water particles always break apart into new gases'
      ],
      reasonIdx: 1,
      model: 'Chef Pat is right: Pot 1 is boiling (physical change, still water particles at 100 °C), while Bowl 2 is a cold chemical change making brand-new carbon dioxide gas at 22 °C.',
      feedback: 'Never assume bubbles mean boiling — always check the temperature and whether a new gas substance was formed!'
    },
    {
      id: 'c6_q3_num',
      type: 'num',
      dir: 'data-to-text',
      obj: ['Ci', 'Cii'],
      prompt: 'Look at the 3 pancake height trials for <strong>Baking Powder + Plain Water</strong> in the table below. Calculate the <strong>mean (average)</strong> pancake height — and <strong>pick the correct unit</strong>!',
      dataTable: {
        title: 'Baking Powder Pancake Rise — 3 Fair-Test Trials',
        cols: ['Trial 1 (cm)', 'Trial 2 (cm)', 'Trial 3 (cm)'],
        rows: [
          ['4.5', '4.8', '4.5']
        ]
      },
      answer: 4.6,
      tol: 0.05,
      units: ['cm', 'g', '°C'],
      answerUnit: 'cm',
      clue: 'Add all 3 trials together (4.5 + 4.8 + 4.5 = 13.8), then divide by 3! Open the Calculator button (bottom-right) if you want help.',
      model: '(4.5 + 4.8 + 4.5) ÷ 3 = 13.8 ÷ 3 = 4.6 cm.',
      feedback: '4.5 + 4.8 + 4.5 = 13.8, and 13.8 ÷ 3 = 4.6 cm! Running 3 trials and finding the mean makes your kitchen data much more trustworthy.'
    },
    {
      id: 'c6_q4_fix',
      type: 'fix',
      dir: 'model-to-scenario',
      obj: ['Ai', 'Aii'],
      prompt: 'A trainee chef wrote three sentences about warming butter and batter for pancakes, but <strong>one line has a particle mistake</strong>. Tap the wrong line and fix it!',
      lines: [
        'Warming cold butter makes its particles move faster and slide past each other as a liquid.',
        'Heating the pan makes each individual flour and butter particle swell up huge and melt into a puddle.',
        'Mixing baking powder with water makes tiny pockets of carbon dioxide gas that puff up the batter.'
      ],
      wrongLine: 1,
      acceptFix: ['same size', 'never melt', 'do not melt', 'do not swell', 'faster', 'spacing', 'move'],
      model: 'Line 2 is wrong. Individual particles never melt or swell up — heat only makes particles move faster and spread slightly further apart.',
      feedback: 'Remember Rule 4: particles NEVER melt or grow bigger! Only their speed and the empty space between them change.'
    },
    {
      id: 'c6_q5_tick',
      type: 'tick',
      dir: 'method-to-variables',
      obj: ['Bi', 'Aiii'],
      prompt: 'Tick <strong>ALL statements that are TRUE</strong> about kitchen chemistry and fair testing:',
      options: [
        'In a fair test, you change only ONE independent variable and keep control variables the same.',
        'When sugar dissolves in pancake milk, all the sugar particles stay there and total mass stays the same.',
        'Chemical changes can happen with the stove OFF — like baking soda meeting sour lemon juice.',
        'Stirring green food dye into pancake batter is a chemical change because the colour changed.'
      ],
      answers: [0, 1, 2],
      model: 'True: fair tests change only one variable; dissolved sugar keeps the same mass; chemical changes do not always need heat. False: food dye is just physical mixing.',
      feedback: 'Food dye is a physical mixing trap! The first three statements are all rock-solid Science Chef rules.'
    },
    {
      id: 'c6_q6_mcq',
      type: 'mcq',
      dir: 'question-to-method',
      obj: ['Bi', 'Bii', 'Aii'],
      prompt: 'Sous-Chef Pip wants to run a <strong>fair test</strong> to answer: <em>"Does warm water (35 °C) make yeast pizza dough rise higher than cold water (10 °C)?"</em> Which test plan is fair?',
      options: [
        'Use 35 °C water with 2 spoons of sugar in Bowl 1, and 10 °C water with 1 spoon of sugar in Bowl 2',
        'Use 35 °C water in Bowl 1 and 10 °C water in Bowl 2, keeping flour, yeast, sugar, and time identical',
        'Use 35 °C water with yeast in Bowl 1, and 10 °C water with baking powder in Bowl 2 for ten minutes',
        'Use 35 °C water in a narrow tall cup and 10 °C water in a wide flat tray, measuring dough height'
      ],
      answer: 1,
      model: 'Change ONLY water temperature (35 °C vs. 10 °C) and keep flour, yeast, sugar, bowl shape, and time the exact same.',
      feedback: 'In a fair test, only the water temperature changes! Changing sugar, raising agent, or bowl shape too would make it impossible to know what caused the rise.'
    },
    {
      id: 'c6_q7_explain',
      type: 'explain',
      dir: 'scenario-to-model',
      obj: ['Aii', 'Cii'],
      prompt: '<strong>Final Head Chef Challenge:</strong> To make breakfast pancakes, you (1) melt butter in a warm pan, (2) mix baking powder into water so it fizzes, and (3) cook the liquid batter into a fluffy golden-brown pancake. Explain which step is a <strong>physical change</strong> and which steps are <strong>chemical changes</strong> using particles!',
      words: ['particles', 'physical change', 'chemical change', 'new substance', 'carbon dioxide'],
      starters: [
        'Step 1 (melting butter) is a physical change because the butter particles…',
        'Step 2 (baking powder fizzing) is a chemical change because…',
        'Step 3 (cooking the golden pancake) is a chemical change because…'
      ],
      minWords: 18,
      model: 'Melting butter (Step 1) is a physical change because the butter particles only move faster and slide apart — cooling turns it back into solid butter. Baking powder fizzing in water (Step 2) is a chemical change because baking soda and its dry sour partner react to make brand-new carbon dioxide gas bubbles. Cooking the batter into a golden pancake (Step 3) is also a chemical change because heat makes the batter particles break apart and snap into a new, irreversible cooked solid.',
      checklist: [
        'Identifies melting butter as a physical change (same particles, reversible)',
        'Identifies baking powder fizzing as a chemical change making new carbon dioxide gas',
        'Identifies cooking the golden pancake as an irreversible chemical change making a new substance'
      ]
    }
  ];

  /* ---- Helper: Draw Interactive Drag-to-Plot Bar Graph on Canvas ---- */
  function renderBarGraphCanvas(canvas, heights, checked, showModel) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const padL = 56, padR = 24, padT = 36, padB = 56;
    const pw = W - padL - padR, ph = H - padT - padB;
    const maxY = 5.5;
    const sy = v => padT + (1 - v / maxY) * ph;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Title
    ctx.fillStyle = '#241c15';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Mean Pancake Height by Batter Type (3 Trials)', W / 2, 22);

    // Horizontal grid lines (0..5 cm)
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let v = 0; v <= 5; v += 1) {
      const y = sy(v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${v}.0`, padL - 8, y + 4);
    }

    // Y axis title
    ctx.save();
    ctx.translate(16, padT + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#241c15';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Mean Height (cm)', 0, 0);
    ctx.restore();

    // Axes
    ctx.strokeStyle = '#241c15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(W - padR, padT + ph);
    ctx.stroke();

    // Bars
    const slotW = pw / BATTERS.length;
    const barW = slotW * 0.52;
    BATTERS.forEach((b, i) => {
      const cx = padL + slotW * (i + 0.5);
      const bx = cx - barW / 2;
      const val = Number(heights[b.id] || 0);
      const by = sy(val);
      const bh = Math.max(4, (padT + ph) - by);

      // Bar fill
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(bx, by, barW, bh);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#241c15';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, barW, bh);

      // Value label
      ctx.fillStyle = '#241c15';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${val.toFixed(1)} cm`, cx, Math.max(padT + 14, by - 12));

      // Draggable top dot + green/red check ring
      const right = Math.abs(val - b.mean) <= 0.15;
      ctx.beginPath();
      ctx.arc(cx, by, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#fef0b3';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = checked ? (right ? '#1f7a4c' : '#c0392b') : '#241c15';
      ctx.stroke();

      // Model target tick if checked and off
      if (showModel && !right) {
        const my = sy(b.mean);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#1f7a4c';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(bx - 6, my); ctx.lineTo(bx + barW + 6, my); ctx.stroke();
        ctx.restore();
      }

      // X category label
      ctx.fillStyle = '#241c15';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(b.short, cx, padT + ph + 22);
    });

    ctx.fillStyle = '#5c5044';
    ctx.font = 'bold 11.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Batter Type (in Plain Water)', padL + pw / 2, H - 10);
  }

  /* ---- Class 6 Renderer ---- */
  function renderClass6(host, ctx) {
    const { store, journal, scaffold, onBadgeEarned, onProgressChange, onOpenWorksheet } = ctx;
    const { esc, clamp, near, parseNum } = WAB.core;
    const art = SC.art;

    const stateKey = 'c6.state';
    const st = Object.assign({
      stage: 'learn',
      cardIdx: 0,
      cookPredict: '',
      // 3-trial runs unlocked per batter: { plain: 0..3, soda: 0..3, powder: 0..3 }
      trialsRun: { plain: 0, soda: 0, powder: 0 },
      activeBatter: 'plain',
      // Student-typed means (never auto-filled!)
      meanInputs: { plain: '', soda: '', powder: '' },
      meanChecked: { plain: false, soda: false, powder: false },
      // Interactive drag-to-plot bar heights
      barVals: { plain: 0.5, soda: 0.5, powder: 0.5 },
      graphChecked: false,
      graphPassed: false
    }, store.get(stateKey, {}));

    function save() {
      store.set(stateKey, st);
      if (onProgressChange) onProgressChange();
    }

    function allMeansDone() { return BATTERS.every(b => st.meanChecked[b.id]); }
    function cerDone() {
      const c = store.get(`literacy.cer.${GRAD_CER.id}`, {});
      return !!c.markLocked && !!c.critLocked && !!c.writeLocked;
    }
    function cardDone(idx) {
      if (idx === 0) return !!st.cookPredict && !!store.get('keyidea.c6_k1', {}).done;
      if (idx === 1) return allMeansDone();
      if (idx === 2) return st.graphChecked && st.graphPassed;
      return false;
    }
    function learnAllDone() { return [0, 1, 2].every(cardDone); }
    function challengeAllDone() { return cerDone(); }
    function checkAllDone() { return CHECK_QUESTIONS.every(q => !!store.get(`c6q.${q.id}.locked`, false)); }

    function allSixBadgesEarned() {
      return SC.CLASSES_META.every(m => !!store.get(`badges.${m.id}`, false));
    }
    function maybeAwardBadge() {
      if (learnAllDone() && !store.get('badges.class6_test', false)) {
        store.set('badges.class6_test', true);
        if (onBadgeEarned) onBadgeEarned(SC.CLASSES_META[5], { graduated: allSixBadgesEarned() });
      }
    }

    function render() {
      host.innerHTML = `
        <div class="sc-card" style="padding:14px 18px;margin-bottom:12px">
          <div class="sc-stage-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${art('badge-test')}" alt="" style="width:46px;height:46px;object-fit:contain">
              <div>
                <h2 style="margin:0;font-size:1.25rem">Class 6 · The Test Kitchen: Fair-Test Cook-Off &amp; Graduation</h2>
                <div style="font-size:.86rem;color:var(--muted)">approx. 25–30 min · Stage 4 Independent (No automatic particle hints!)</div>
              </div>
            </div>
            <div class="sc-stage-tabs">
              <button type="button" class="sc-stage-btn ${st.stage === 'learn' ? 'active' : ''}" data-st="learn">1. Cook-Off Lab ${learnAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'challenge' ? 'active' : ''}" data-st="challenge">2. Graduation CER ${challengeAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'check' ? 'active' : ''}" data-st="check">3. Final Check &amp; PDF ${checkAllDone() ? '✓' : ''}</button>
            </div>
          </div>
          <div id="c6ProgBar"></div>
        </div>
        <div id="c6StageBody"></div>
      `;

      host.querySelectorAll('[data-st]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.st;
          if (target === 'check' && !learnAllDone() && !ctx.identity.getUser().teacher) {
            WAB.flow.warnUnfinished({
              title: 'Unfinished Cook-Off Lab steps',
              message: 'Run your 3-trial fair test and plot your bar graph first, or continue anyway:',
              missing: [0, 1, 2].filter(i => !cardDone(i)).map(i => ({ label: ['Plan Fair Test', 'Run 3 Trials & Mean', 'Drag-to-Plot Bar Graph'][i] })),
              onContinue: () => { st.stage = target; save(); render(); }
            });
            return;
          }
          st.stage = target;
          save();
          render();
        });
      });

      const body = host.querySelector('#c6StageBody');
      if (st.stage === 'learn') renderLearn(body);
      else if (st.stage === 'challenge') renderChallenge(body);
      else renderCheck(body);
    }

    /* ---------------- STAGE 1: COOK-OFF LAB ---------------- */
    function renderLearn(body) {
      const labels = ['Plan Fair Test', 'Run 3 Trials & Mean', 'Drag-to-Plot Bar Graph'];
      SC.ui.renderStepProgress(host.querySelector('#c6ProgBar'), labels.map((l, i) => ({
        label: l, done: cardDone(i)
      })), 'Cook-Off Lab progress');

      body.innerHTML = `
        <div class="sc-step-pills" role="tablist" aria-label="Cook-Off Lab steps">
          <span class="sc-step-label">Steps:</span>
          ${labels.map((l, i) => `<button type="button" class="sc-step-pill ${st.cardIdx === i ? 'active' : ''} ${cardDone(i) ? 'done' : ''}" data-ci="${i}">${cardDone(i) ? '✓ ' : ''}${l}</button>`).join('')}
        </div>
        <div id="c6CardHost"></div>
      `;
      body.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => { st.cardIdx = Number(b.dataset.ci); save(); render(); }));

      const ch = body.querySelector('#c6CardHost');
      if (st.cardIdx === 0) renderCard1FairPlan(ch);
      else if (st.cardIdx === 1) renderCard2TrialsTable(ch);
      else renderCard3BarGraph(ch);
    }

    function cardFooter(cardHost, idx) {
      const done = cardDone(idx);
      const stepTitles = ['Plan Fair Test', 'Run 3 Trials & Mean', 'Drag-to-Plot Bar Graph'];
      const wrap = document.createElement('div');
      wrap.className = 'sc-footer-nav';
      wrap.innerHTML = `
        <div>${idx > 0 ? `<button type="button" class="btn" id="c6PrevCard">← Previous step</button>` : ''}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Step complete!' : 'Complete the Cook-Off step above'}</span>
          <button type="button" class="btn primary" id="c6NextCard">${idx < 2 ? 'Next step →' : 'Go to 2. Graduation CER →'}</button>
        </div>
      `;
      cardHost.appendChild(wrap);
      wrap.querySelector('#c6PrevCard')?.addEventListener('click', () => { st.cardIdx = idx - 1; save(); render(); });
      wrap.querySelector('#c6NextCard')?.addEventListener('click', () => {
        const go = () => {
          maybeAwardBadge();
          if (idx < 2) { st.cardIdx = idx + 1; save(); render(); }
          else { st.stage = 'challenge'; save(); render(); }
        };
        if (!cardDone(idx) && !ctx.identity.getUser().teacher) {
          WAB.flow.warnUnfinished({
            title: 'Step not finished yet',
            message: 'Complete this Cook-Off step first, or continue anyway:',
            missing: [{ label: stepTitles[idx] }],
            onContinue: go
          });
        } else go();
      });
    }

    /* Card 1: Plan the Fair-Test Cook-Off */
    function renderCard1FairPlan(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Welcome to the <span class="sc-kw">Graduation Cook-Off</span>! You are on Stage 4 (Independent) — no automatic particle hints today. Let’s test which batter makes the tallest pancakes using <strong>plain water</strong>!')}
          <div class="sc-chalkboard" style="margin:10px 0">
            <h3>🥞 Our Cook-Off Question</h3>
            <p style="margin:4px 0;font-size:1rem"><em>"Which batter (Plain Flour, Baking Soda, or Baking Powder) rises highest when mixed with plain water and cooked on a warm griddle?"</em></p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;font-size:.88rem">
              <span style="background:rgba(255,255,255,.15);padding:4px 8px;border-radius:8px"><strong>Change (IV):</strong> Raising helper</span>
              <span style="background:rgba(255,255,255,.15);padding:4px 8px;border-radius:8px"><strong>Measure (DV):</strong> Pancake height (cm)</span>
              <span style="background:rgba(255,255,255,.15);padding:4px 8px;border-radius:8px"><strong>Keep Same (CV):</strong> 100 g flour, 120 mL plain water, 175 °C griddle, 3 min</span>
            </div>
          </div>

          <div class="sc-predict-box">
            <strong>1. Lock in your Cook-Off prediction:</strong> Which batter will make the tallest pancake in plain water?
            <div class="sc-toggle-row" style="margin-top:8px">
              ${['Plain Flour + Water', 'Baking Soda + Plain Water', 'Baking Powder + Plain Water'].map(opt => `
                <button type="button" class="sc-toggle ${st.cookPredict === opt ? 'on' : ''}" data-cpred="${opt}">${opt}</button>
              `).join('')}
            </div>
            ${st.cookPredict ? `<div style="font-size:.88rem;color:#1e3a8a">✓ Prediction locked: <strong>${esc(st.cookPredict)}</strong>. Ready to test it across 3 trials!</div>` : ''}
          </div>
          <div id="c6K1Host"></div>
        </div>
      `;

      cardHost.querySelectorAll('[data-cpred]').forEach(b => b.addEventListener('click', () => { st.cookPredict = b.dataset.cpred; save(); maybeAwardBadge(); render(); }));

      SC.ui.renderTapSentence(cardHost.querySelector('#c6K1Host'), {
        id: 'c6_k1',
        prompt: 'Tap the sentence that explains WHY Science Chefs repeat 3 trials and keep all control variables the same:',
        sentences: [
          'Changing only one thing makes sure we know what caused the pancake rise, and 3 trials let us find a trustworthy mean.',
          'Changing three ingredients at the same time makes the test finish faster and proves every cause at once.',
          'Running only one quick trial is always better because two pancakes never vary even slightly.',
          'Keeping the griddle temperature different for every batter helps you spot which powder worked best.'
        ],
        answer: 0,
        hint: 'Remember: a fair test changes ONLY ONE thing, and repeating 3 trials helps smooth out tiny measurement differences!',
        why: 'Spot on! One independent variable + fixed controls + 3 trials for a reliable mean = gold-standard fair test!'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 0);
    }

    /* Card 2: 3-Trial Pancake Rise Test + Student-Typed Mean Table */
    function renderCard2TrialsTable(cardHost) {
      const cur = BATTERS.find(b => b.id === st.activeBatter) || BATTERS[0];
      const ran = st.trialsRun[cur.id] || 0;
      const lastHeight = ran > 0 ? cur.trials[ran - 1] : 0;

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Fire up the Test Kitchen griddle! Cook <span class="sc-kw">3 trials</span> for each batter, watch the cm ruler, then calculate and <span class="sc-kw">type each Mean (Average)</span> into your table! Need help? Tap the <strong>Calculator</strong> button!')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. Choose a batter and cook all 3 trials:</p>
              <div class="sc-toggle-row">
                ${BATTERS.map(b => `
                  <button type="button" class="sc-toggle ${b.id === cur.id ? 'on' : ''}" data-bat="${b.id}">
                    ${(st.trialsRun[b.id] || 0) >= 3 ? '✓ ' : ''}${esc(b.short)} (${st.trialsRun[b.id] || 0}/3)
                  </button>
                `).join('')}
              </div>

              <div class="sc-chalkboard" style="margin-top:10px">
                <h3>🥞 Griddle Station: ${esc(cur.name)}</h3>
                <div style="display:flex;align-items:flex-end;justify-content:center;gap:14px;height:125px;background:#1a3529;border-radius:12px;padding:12px;margin:10px 0;border:2px solid #fef0b3">
                  <div style="font-family:var(--f-num);font-size:.78rem;color:#fef0b3;display:flex;flex-direction:column;justify-content:space-between;height:100px;text-align:right;padding-right:6px;border-right:2px solid #fef0b3">
                    <span>5 cm</span><span>2.5 cm</span><span>0 cm</span>
                  </div>
                  <div style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100px;width:160px">
                    <div style="width:130px;height:${Math.round(Math.max(8, lastHeight * 19))}px;background:${cur.color};border:3px solid #241c15;border-radius:40px 40px 14px 14px;transition:height .25s ease;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.9rem">
                      ${ran > 0 ? `${lastHeight.toFixed(1)} cm` : 'Raw batter'}
                    </div>
                  </div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
                  <button type="button" class="btn primary" id="c6CookTrialBtn" ${ran >= 3 ? 'disabled' : ''}>
                    ${ran >= 3 ? '✓ All 3 Trials Cooked!' : `🍳 Cook Trial ${ran + 1} of 3`}
                  </button>
                  <span style="font-size:.86rem;color:#fef0b3">${ran >= 3 ? esc(cur.note) : '175 °C griddle · 3 min per pancake'}</span>
                </div>
              </div>
            </div>

            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 6px">
                <p style="margin:0;font-weight:800">2. Calculate &amp; type each Mean Height (Sum ÷ 3):</p>
                <button type="button" class="btn soft mini lit-help-btn" id="c6MeanHowBtn">? How to do this</button>
              </div>
              <table class="sh-data-table" style="width:100%">
                <thead>
                  <tr><th>Batter</th><th>T1</th><th>T2</th><th>T3</th><th>Your Mean (cm)</th><th>Check</th></tr>
                </thead>
                <tbody>
                  ${BATTERS.map(b => {
                    const n = st.trialsRun[b.id] || 0;
                    const ready = n >= 3;
                    const ok = !!st.meanChecked[b.id];
                    return `<tr>
                      <td><strong>${esc(b.short)}</strong></td>
                      <td>${n >= 1 ? b.trials[0].toFixed(1) : '—'}</td>
                      <td>${n >= 2 ? b.trials[1].toFixed(1) : '—'}</td>
                      <td>${n >= 3 ? b.trials[2].toFixed(1) : '—'}</td>
                      <td>
                        <input type="text" class="sc-num-input" data-minp="${b.id}" value="${esc(st.meanInputs[b.id] || '')}" placeholder="${ready ? 'e.g. 1.2' : 'cook 3'}" ${!ready || ok ? 'disabled' : ''} style="width:72px">
                      </td>
                      <td>
                        ${ok
                          ? '<span class="sh-pill done">✓ Right!</span>'
                          : `<button type="button" class="btn mini primary" data-mchk="${b.id}" ${!ready ? 'disabled' : ''}>Check</button>`}
                      </td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
              <div class="q-fb ${allMeansDone() ? 'good' : 'info'}" style="margin-top:10px">
                ${allMeansDone()
                  ? '✓ All 3 means verified (1.2 cm, 1.4 cm, 4.6 cm)! Now plot them on your bar graph in Step 3!'
                  : 'Cook 3 trials for each batter on the left, add the 3 numbers, divide by 3, and press Check!'}
              </div>
            </div>
          </div>
        </div>
      `;

      function openMeanTableCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'c6_mean_table',
          store,
          force,
          kicker: 'QUICK TRY-IT · 3-TRIAL MEAN TABLE',
          title: 'How to find the Mean (Average)',
          subtitle: 'Add all 3 trials together, then divide by 3. Try this quick practice first!',
          initialStatus: '👆 What is the Mean of <strong>1.0 cm, 1.2 cm, and 1.4 cm</strong>?',
          renderBody: (chHost, api) => {
            let solved = false;
            const paint = () => {
              chHost.innerHTML = `
                <div class="wab-coach-demo-box" style="text-align:center">
                  <div style="font-size:1rem;font-weight:800;color:#1e293b;margin-bottom:6px">Practice Trials: <strong>1.0</strong> + <strong>1.2</strong> + <strong>1.4</strong> = <strong>3.6 cm</strong></div>
                  <div style="font-size:.95rem;color:#334155;margin-bottom:10px">Now divide <strong>3.6 ÷ 3</strong> (use the green <strong>Calculator</strong> button bottom-right anytime!):</div>
                  <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
                    <button type="button" class="btn" data-mpick="3.6">3.6 cm</button>
                    <button type="button" class="btn ${solved ? 'good' : 'wab-step-pulse'}" data-mpick="1.2">1.2 cm</button>
                    <button type="button" class="btn" data-mpick="1.8">1.8 cm</button>
                  </div>
                  ${solved ? '<div class="wab-demo-note good"><strong>Nailed it!</strong> <strong>(1.0 + 1.2 + 1.4) ÷ 3 = 1.2 cm</strong>. Cook all 3 trials for each batter, then type each mean into the table!</div>' : ''}
                </div>`;
              chHost.querySelectorAll('[data-mpick]').forEach(b => b.addEventListener('click', () => {
                if (b.dataset.mpick !== '1.2') {
                  api.setStatus('💡 Remember to divide the sum (<strong>3.6</strong>) by <strong>3</strong> trials!');
                  return;
                }
                solved = true;
                api.setDone(true, '✅ Exact mean! You’re ready for the Cook-Off — press <strong>Got it — start!</strong>');
                paint();
              }));
            };
            paint();
          }
        });
      }
      cardHost.querySelector('#c6MeanHowBtn')?.addEventListener('click', () => openMeanTableCoach(true));
      if (!allMeansDone() && cardHost.isConnected) setTimeout(() => { if (cardHost.isConnected) openMeanTableCoach(false); }, 120);

      cardHost.querySelectorAll('[data-bat]').forEach(b => b.addEventListener('click', () => { st.activeBatter = b.dataset.bat; save(); render(); }));
      cardHost.querySelector('#c6CookTrialBtn')?.addEventListener('click', () => {
        const curN = st.trialsRun[cur.id] || 0;
        if (curN < 3) {
          st.trialsRun[cur.id] = curN + 1;
          const h = cur.trials[curN];
          journal && journal.addRun({
            title: `Cook-Off: ${cur.short} · Trial ${curN + 1}`,
            sentence: `Cooked ${cur.name} at 175 °C for 3 min — pancake rose to ${h.toFixed(1)} cm.`,
            chips: [`${h.toFixed(1)} cm`, `Trial ${curN + 1}/3`]
          });
          save();
          render();
        }
      });
      cardHost.querySelectorAll('[data-minp]').forEach(inp => inp.addEventListener('input', () => {
        st.meanInputs[inp.dataset.minp] = inp.value;
        save();
      }));
      cardHost.querySelectorAll('[data-mchk]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.dataset.mchk;
        const b = BATTERS.find(x => x.id === id);
        const val = parseNum(st.meanInputs[id]);
        if (isNaN(val)) { WAB.core.toast('Type your calculated mean first!', 'warn'); return; }
        if (near(val, b.mean, 0.08)) {
          st.meanChecked[id] = true;
          save();
          maybeAwardBadge();
          render();
        } else {
          const sum = (b.trials[0] + b.trials[1] + b.trials[2]).toFixed(1);
          WAB.core.toast(`Not quite! Add ${b.trials.join(' + ')} = ${sum}, then divide by 3.`, 'bad');
        }
      }));

      cardFooter(cardHost, 1);
    }

    /* Card 3: Interactive Drag-to-Plot Bar Graph */
    function renderCard3BarGraph(cardHost) {
      const missingTrials = BATTERS.some(b => (st.trialsRun[b.id] || 0) < 3);
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Now turn your <span class="sc-kw">data table</span> into a clean <span class="sc-kw">Bar Graph</span>! Drag the yellow dot on top of each bar up or down (or type the cm height) to match each batter’s <strong>Mean (cm)</strong>.')}
          <div style="margin:10px 0 12px;overflow-x:auto">
            <table class="sh-data-table" style="display:table;width:100%;min-width:440px" aria-label="3-Trial Pancake Rise Data Table">
              <thead>
                <tr>
                  <th>Batter Type</th>
                  <th>Trial 1 (cm)</th>
                  <th>Trial 2 (cm)</th>
                  <th>Trial 3 (cm)</th>
                  <th>Mean (cm)</th>
                </tr>
              </thead>
              <tbody>
                ${BATTERS.map(b => {
                  const n = st.trialsRun[b.id] || 0;
                  return `<tr>
                    <td style="white-space:nowrap"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${b.color};border:1.5px solid #241c15;margin-right:6px;vertical-align:middle"></span><strong>${esc(b.short)}</strong></td>
                    <td>${n >= 1 ? b.trials[0].toFixed(1) : '—'}</td>
                    <td>${n >= 2 ? b.trials[1].toFixed(1) : '—'}</td>
                    <td>${n >= 3 ? b.trials[2].toFixed(1) : '—'}</td>
                    <td><strong style="color:${b.color}">${b.mean.toFixed(1)}</strong></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
            ${missingTrials ? `<div style="font-size:.82rem;color:#64748b;margin-top:4px">Tip: Cook all 3 trials on Step 2 to fill in every Trial 1–3 cell!</div>` : ''}
          </div>
          <div class="sc-bench">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 8px">
                <p style="margin:0;font-weight:800">1. Drag bars on the graph OR fine-tune each bar here:</p>
                <button type="button" class="btn soft mini lit-help-btn" id="c6BarHowBtn">? How to do this</button>
              </div>
              <div style="display:grid;gap:8px">
                ${BATTERS.map(b => `
                  <div style="display:flex;align-items:center;justify-content:space-between;background:#fffdf5;border:2px solid #241c15;border-radius:10px;padding:8px 10px">
                    <strong style="color:${b.color}">${esc(b.short)}</strong>
                    <div style="display:flex;align-items:center;gap:6px">
                      <input type="range" data-bgsl="${b.id}" min="0" max="5.5" step="0.1" value="${st.barVals[b.id]}" style="width:120px">
                      <input type="number" class="sc-num-input" data-bgnu="${b.id}" min="0" max="5.5" step="0.1" value="${st.barVals[b.id]}" style="width:62px">
                      <span style="font-weight:700">cm</span>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">
                <button type="button" class="btn primary" id="c6CheckGraphBtn">✓ Check My Bar Graph</button>
                <button type="button" class="btn" id="c6ResetGraphBtn">↺ Reset Bars</button>
              </div>
              <div class="q-fb ${st.graphPassed ? 'good' : 'info'}" style="margin-top:10px">
                ${st.graphChecked
                  ? (st.graphPassed
                    ? '✓ Every bar has a green ring! Your bar graph is ready and will print on your worksheet PDF!'
                    : 'Any bar with a red ring is off target — drag it toward the dashed green line and press Check again!')
                  : 'Drag each bar’s yellow dot on the graph to plot your 3 means, then press Check My Bar Graph!'}
              </div>
            </div>
            <div>
              <canvas id="c6BarCanvas" class="sc-canvas" width="500" height="320" style="background:#fff;touch-action:none"></canvas>
              <div style="font-size:.9rem;color:#334155;margin-top:6px">Tip: Drag straight up or down on any bar with mouse, trackpad, or finger!</div>
            </div>
          </div>
        </div>
      `;

      function openBarGraphCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'c6_bar_graph',
          store,
          force,
          kicker: 'QUICK TRY-IT · DRAG-TO-PLOT BAR GRAPH',
          title: 'How to raise a bar to match your mean',
          subtitle: 'Drag the yellow dot up to the dashed green line at 3.0 cm (or tap the 3.0 cm mark).',
          initialStatus: '👆 Drag the yellow dot up to <strong>3.0 cm</strong> — or tap the dashed green line!',
          renderBody: (chHost, api) => {
            let val = 1.0;
            let hit = false;
            chHost.innerHTML = `
              <div class="wab-coach-demo-box">
                <div class="wab-gm-grid-wrap">
                  <svg id="c6DemoSvg" viewBox="0 0 280 180" class="wab-gm-svg" role="img" aria-label="Practice bar height dragging" style="touch-action:none;cursor:ns-resize">
                    <line x1="56" y1="24" x2="56" y2="148" stroke="#2b2118" stroke-width="2.5"/>
                    <line x1="56" y1="148" x2="244" y2="148" stroke="#2b2118" stroke-width="2.5"/>
                    ${[0, 1, 2, 3, 4].map(t => {
                      const py = 148 - (t / 4.0) * 116;
                      return `<line x1="56" y1="${py}" x2="244" y2="${py}" stroke="${t === 3 ? '#1d7f55' : '#e2e8f0'}" stroke-width="${t === 3 ? 2.4 : 1.5}" stroke-dasharray="${t === 3 ? '6 4' : 'none'}"/><text x="48" y="${py + 4}" text-anchor="end" font-size="12.5" font-weight="${t === 3 ? '800' : '700'}" fill="${t === 3 ? '#14532d' : '#334155'}">${t} cm</text>`;
                    }).join('')}
                    <rect id="c6DemoRect" x="116" y="119" width="68" height="29" rx="6" fill="#ef7c2d" stroke="#2b2118" stroke-width="2.5"/>
                    <circle id="c6DemoDot" cx="150" cy="119" r="12" fill="#ffd45e" stroke="#2b2118" stroke-width="2.5" style="cursor:ns-resize"/>
                    <text id="c6DemoValTxt" x="150" y="168" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e293b">Sample Bar: 1.0 cm</text>
                    <text x="200" y="55" font-size="12" font-weight="800" fill="#14532d">Target 3.0</text>
                  </svg>
                </div>
                <div id="c6DemoDoneNote" class="wab-demo-note good" hidden><strong>Green ring unlocked!</strong> On the real graph, drag each bar’s yellow dot to match your 3 means (<strong>1.2, 1.4, 4.6 cm</strong>), then press <strong>Check My Bar Graph</strong>!</div>
              </div>`;

            const svg = chHost.querySelector('#c6DemoSvg');
            const rectEl = chHost.querySelector('#c6DemoRect');
            const dotEl = chHost.querySelector('#c6DemoDot');
            const txtEl = chHost.querySelector('#c6DemoValTxt');
            const noteEl = chHost.querySelector('#c6DemoDoneNote');

            function syncVisual() {
              const barTop = 148 - (val / 4.0) * 116;
              rectEl.setAttribute('y', String(barTop));
              rectEl.setAttribute('height', String(Math.max(0, 148 - barTop)));
              rectEl.setAttribute('fill', hit ? '#2d8f61' : '#ef7c2d');
              dotEl.setAttribute('cy', String(barTop));
              dotEl.setAttribute('fill', hit ? '#7ef2b6' : '#ffd45e');
              txtEl.textContent = `Sample Bar: ${val.toFixed(1)} cm${hit ? ' ✓' : ''}`;
              if (hit && noteEl) noteEl.hidden = false;
            }
            syncVisual();

            const setFromY = (clientY) => {
              const r = svg.getBoundingClientRect();
              const sy = (clientY - r.top) * (180 / r.height);
              val = Math.round(clamp(((148 - sy) / 116) * 4.0, 0, 4.0) * 10) / 10;
              if (Math.abs(val - 3.0) <= 0.25) {
                val = 3.0;
                hit = true;
                api.setDone(true, '✅ Bullseye! <strong>3.0 cm</strong> hit — press <strong>Got it — start!</strong>');
              }
              syncVisual();
            };

            svg.addEventListener('pointerdown', e => {
              if (hit) return;
              setFromY(e.clientY);
              const onMove = me => { if (!hit) setFromY(me.clientY); };
              const onUp = () => {
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
              };
              window.addEventListener('pointermove', onMove);
              window.addEventListener('pointerup', onUp);
            });
          }
        });
      }
      cardHost.querySelector('#c6BarHowBtn')?.addEventListener('click', () => openBarGraphCoach(true));
      if (!st.graphPassed && cardHost.isConnected) setTimeout(() => { if (cardHost.isConnected) openBarGraphCoach(false); }, 120);

      const cv = cardHost.querySelector('#c6BarCanvas');
      const padL = 56, padR = 24, padT = 36, padB = 56;
      const pw = cv.width - padL - padR, ph = cv.height - padT - padB;
      const maxY = 5.5;
      const yToVal = y => Math.round(clamp((1 - (y - padT) / ph) * maxY, 0, maxY) * 10) / 10;

      function repaint() {
        renderBarGraphCanvas(cv, st.barVals, st.graphChecked, st.graphChecked && !st.graphPassed);
      }
      repaint();

      let draggingId = null;
      function updateFromPointer(e) {
        const rect = cv.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (cv.width / rect.width);
        const y = (e.clientY - rect.top) * (cv.height / rect.height);
        if (!draggingId) {
          const slotW = pw / BATTERS.length;
          const idx = clamp(Math.floor((x - padL) / slotW), 0, BATTERS.length - 1);
          draggingId = BATTERS[idx].id;
        }
        let v = yToVal(y);
        const target = BATTERS.find(b => b.id === draggingId)?.mean;
        if (target != null && Math.abs(v - target) <= 0.12) v = target; // gentle snap within ~2.5%
        st.barVals[draggingId] = v;
        const sl = cardHost.querySelector(`[data-bgsl="${draggingId}"]`);
        const nu = cardHost.querySelector(`[data-bgnu="${draggingId}"]`);
        if (sl) sl.value = v;
        if (nu) nu.value = v;
        save();
        repaint();
      }
      cv.addEventListener('pointerdown', e => {
        draggingId = null;
        cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
        updateFromPointer(e);
      });
      cv.addEventListener('pointermove', e => { if (draggingId) updateFromPointer(e); });
      cv.addEventListener('pointerup', () => { draggingId = null; });

      cardHost.querySelectorAll('[data-bgsl]').forEach(sl => sl.addEventListener('input', () => {
        const id = sl.dataset.bgsl;
        st.barVals[id] = Number(sl.value);
        const nu = cardHost.querySelector(`[data-bgnu="${id}"]`);
        if (nu) nu.value = st.barVals[id];
        save();
        repaint();
      }));
      cardHost.querySelectorAll('[data-bgnu]').forEach(nu => nu.addEventListener('change', () => {
        const id = nu.dataset.bgnu;
        st.barVals[id] = clamp(Number(nu.value) || 0, 0, 5.5);
        const sl = cardHost.querySelector(`[data-bgsl="${id}"]`);
        if (sl) sl.value = st.barVals[id];
        nu.value = st.barVals[id];
        save();
        repaint();
      }));

      cardHost.querySelector('#c6CheckGraphBtn')?.addEventListener('click', () => {
        st.graphChecked = true;
        st.graphPassed = BATTERS.every(b => Math.abs(Number(st.barVals[b.id]) - b.mean) <= 0.15);
        // Save clean PNG snapshot (without red/green check rings) for the student worksheet PDF!
        try {
          const snapCv = document.createElement('canvas');
          snapCv.width = 500; snapCv.height = 320;
          renderBarGraphCanvas(snapCv, st.barVals, false, false);
          store.set('c6.graphPng', snapCv.toDataURL('image/png'));
        } catch (_) {}
        if (st.graphPassed) {
          journal && journal.addRun({
            title: 'Cook-Off Bar Graph Completed',
            sentence: 'Plotted all 3 pancake mean heights accurately (Plain 1.2 cm, Baking Soda 1.4 cm, Baking Powder 4.6 cm).',
            chips: ['Bar graph ✓', '4.6 cm winner']
          });
        }
        save();
        maybeAwardBadge();
        render();
      });
      cardHost.querySelector('#c6ResetGraphBtn')?.addEventListener('click', () => {
        st.barVals = { plain: 0.5, soda: 0.5, powder: 0.5 };
        st.graphChecked = false;
        st.graphPassed = false;
        save();
        render();
      });

      cardFooter(cardHost, 2);
    }

    /* ---------------- STAGE 2: CHALLENGE (Independent CER + Graduation Trophy) ---------------- */
    function renderChallenge(body) {
      const cst = store.get(`literacy.cer.${GRAD_CER.id}`, {});
      SC.ui.renderStepProgress(host.querySelector('#c6ProgBar'), [
        { label: 'Mark CER', done: !!cst.markLocked },
        { label: 'Weak vs Strong', done: !!cst.critLocked },
        { label: 'Graduation CER', done: !!cst.writeLocked }
      ], 'Challenge progress');

      const earnedBadges = SC.CLASSES_META.filter(m => !!store.get(`badges.${m.id}`, false)).length;

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Final Stage 4 Challenge! Pick your Challenge Level below and write your <span class="sc-kw">Graduation Cook-Off CER</span> using your 3-trial averages and particle theory.')}
          <div id="c6CerLevelSlot" style="margin-bottom:10px"></div>
          <div id="c6CerHost"></div>

          <div class="sc-chalkboard" style="margin-top:14px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
            <img src="${art('badge-grad')}" alt="Head Science Chef Trophy" style="width:86px;height:86px;object-fit:contain;background:#fffdf5;border-radius:16px;padding:6px;border:2.5px solid #241c15">
            <div style="flex:1;min-width:220px">
              <h3>🎓 Head Science Chef Graduation Status (${earnedBadges} of 6 Apron Badges)</h3>
              <p style="margin:4px 0 0;font-size:.92rem">
                ${earnedBadges === 6
                  ? '🏆 CONGRATULATIONS, HEAD SCIENCE CHEF! You earned all 6 Apron Badges across Science Chef Academy!'
                  : `You have earned ${earnedBadges} of 6 Apron Badges so far — finish every class to unlock the full Head Science Chef Graduation Hat!`}
              </p>
            </div>
          </div>

          <div class="sc-footer-nav">
            <button type="button" class="btn" id="c6BackLearn">← Back to Cook-Off Lab</button>
            <button type="button" class="btn primary" id="c6ToCheck">Go to 3. Final Check &amp; Worksheet →</button>
          </div>
        </div>
      `;

      scaffold.renderPicker(body.querySelector('#c6CerLevelSlot'), {
        title: 'Choose your Challenge Level for Graduation CER',
        subtitle: 'Stage 4 Independent: challenge yourself with Proficient, Mastering, or Einstein!',
        allowChange: true
      });

      WAB.literacy.renderCERBuilder(body.querySelector('#c6CerHost'), GRAD_CER, {
        store,
        scaffold,
        onUpdate: () => { save(); }
      });

      body.querySelector('#c6BackLearn')?.addEventListener('click', () => { st.stage = 'learn'; save(); render(); });
      body.querySelector('#c6ToCheck')?.addEventListener('click', () => { st.stage = 'check'; save(); render(); });
    }

    /* ---------------- STAGE 3: FINAL CHECK ---------------- */
    function renderCheck(body) {
      let earned = 0, avail = 0, doneCount = 0;
      CHECK_QUESTIONS.forEach(q => {
        avail += WAB.questions.qMarks(q);
        const qst = store.get(`c6q.${q.id}`, {});
        if (qst.locked) { earned += (qst.earned || 0); doneCount++; }
      });
      const allDone = doneCount === CHECK_QUESTIONS.length;

      WAB.flow.renderProgressBar(host.querySelector('#c6ProgBar'), CHECK_QUESTIONS.map((q, i) => ({
        label: `Q${i + 1}`,
        targetId: `qcard-${q.id}`,
        done: !!store.get(`c6q.${q.id}.locked`, false)
      })));

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Welcome to your <strong>Final Class 6 Graduation Check</strong>! Your bar graph and Graduation CER will also print on your worksheet PDF for Toddle.')}
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:10px 0">
            <div style="font-weight:800;font-size:1.02rem">Points so far: <span style="color:var(--accent)">${earned} of ${avail}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" id="c6MakeWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn" id="c6BlankWsBtn">🖨️ Blank copy</button>
            </div>
          </div>
          <div id="c6LevelSlot"></div>
        </div>
        <div id="c6QList"></div>
      `;

      scaffold.renderPicker(body.querySelector('#c6LevelSlot'), {
        title: 'Choose your Challenge Level (optional for writing help)',
        subtitle: 'Higher levels unlock higher Grade 6 achievement bands!',
        allowChange: true
      });

      const qList = body.querySelector('#c6QList');
      CHECK_QUESTIONS.forEach(q => {
        qList.appendChild(WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'c6q',
          scaffold,
          onUpdate: () => { save(); renderCheck(body); }
        }));
      });

      const onMakePdf = () => SC.ui.handleMakeWorksheetClick(CHECK_QUESTIONS, store, 'c6q', ctx.identity, onOpenWorksheet);
      const onBlank = () => onOpenWorksheet('blank');
      body.querySelector('#c6MakeWsBtn')?.addEventListener('click', onMakePdf);
      body.querySelector('#c6BlankWsBtn')?.addEventListener('click', onBlank);
      SC.ui.renderCheckBottomBar(body, {
        allDone, doneCount, totalCount: CHECK_QUESTIONS.length, earned, avail, onMakePdf, onBlank
      });
    }

    render();
    return {
      destroy: () => {},
      getStepsForWorksheet() {
        return [
          { label: 'Plan the Fair-Test Cook-Off', done: cardDone(0) },
          { label: '3-Trial Pancake Rise & Mean Table', done: cardDone(1) },
          { label: 'Drag-to-Plot Bar Graph', done: cardDone(2) },
          { label: 'Challenge: Graduation Cook-Off CER', done: challengeAllDone() }
        ];
      },
      getExtraBlocksForWorksheet() {
        const png = store.get('c6.graphPng', '');
        return [{
          title: 'Cook-Off Bar Graph (3-Trial Mean Pancake Height)',
          studentHTML: png
            ? `<div style="text-align:center"><img src="${png}" alt="Student Bar Graph" style="max-width:440px;width:100%;border:1.5px solid var(--student-blue);border-radius:8px"></div>`
            : '<div class="ws-blue">(Graph not checked yet in the sim)</div>',
          blankHTML: '<div style="border:2px dashed #94a3b8;border-radius:8px;height:160px;display:flex;align-items:center;justify-content:center;color:#64748b">Draw or paste your 3-bar graph here (Plain, Baking Soda, Baking Powder)</div>',
          keyHTML: '<div style="color:var(--good)"><strong>Model Bar Heights:</strong> Plain Flour = 1.2 cm · Baking Soda + Plain Water = 1.4 cm · Baking Powder + Plain Water = 4.6 cm. Axes labelled with units (cm) and clear title.</div>'
        }];
      }
    };
  }

  SC.classes.class6_test = {
    meta: SC.CLASSES_META[5],
    questions: CHECK_QUESTIONS,
    cerItems: [GRAD_CER],
    render: renderClass6,
    qPrefix: 'c6q',
    stateKey: 'c6.state',
    getExtraBlocks(store) {
      const png = store ? store.get('c6.graphPng', '') : '';
      return [{
        title: 'Cook-Off Bar Graph (3-Trial Mean Pancake Height)',
        studentHTML: png
          ? `<div style="text-align:center"><img src="${png}" alt="Student Bar Graph" style="max-width:440px;width:100%;border:1.5px solid var(--student-blue);border-radius:8px"></div>`
          : '<div class="ws-blue">(Graph not checked yet in the sim)</div>',
        blankHTML: '<div style="border:2px dashed #94a3b8;border-radius:8px;height:160px;display:flex;align-items:center;justify-content:center;color:#64748b">Draw or paste your 3-bar graph here (Plain, Baking Soda, Baking Powder)</div>',
        keyHTML: '<div style="color:var(--good)"><strong>Model Bar Heights:</strong> Plain Flour = 1.2 cm · Baking Soda + Plain Water = 1.4 cm · Baking Powder + Plain Water = 4.6 cm. Axes labelled with units (cm) and clear title.</div>'
      }];
    }
  };
})(window);
