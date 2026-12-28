/* ==========================================================================
   Science Chef Academy — Class 3 · The Mixing Bowl: Dissolving & Physical Changes
   approx. 25 min · Stage 2 Guided Fading (predict BEFORE peeking at particle
   spaces/pull-lines). Includes Digital Kitchen Scale Reading Table where
   students type every mass reading themselves (never auto-filled).
   Flow: 1. Learn (4 hands-on cards) -> 2. Challenge -> 3. Check
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  SC.classes = SC.classes || {};

  /* ---- Digital Scale Mixtures (Card 2 — Student-Typed Reading Table) ---- */
  const SCALE_TESTS = [
    {
      id: 'tea', name: 'Iced Tea + Sugar', img: 'prop-sugar-bowl',
      liquid: 180, added: 15, total: 195,
      note: 'After stirring until crystal-clear, the digital scale still reads 195 g!'
    },
    {
      id: 'soup', name: 'Warm Broth + Salt', img: 'prop-boiling-pot',
      liquid: 160, added: 12, total: 172,
      note: 'You cannot see the salt grains anymore, yet the scale reads 172 g — every salt particle is still there!'
    },
    {
      id: 'dye', name: 'Water + Red Food Dye', img: 'prop-ice-glass',
      liquid: 150, added: 6, total: 156,
      note: 'The water turned bright red, and the scale reads 156 g. Just mixing — no new substance!'
    }
  ];

  /* ---- Reversible & Trap Kitchen Changes (Card 3) ---- */
  const PHYSICAL_TRAPS = [
    {
      id: 'dye_water', name: 'Red Food Dye in Water', img: 'prop-ice-glass',
      before: 'Clear water + 2 drops of red food dye.',
      after: 'Pinkish-red water! Wait — it changed colour, so is it chemical?',
      verdict: 'Physical Change (Mixing Trap!)',
      why: 'Red dye particles just spread out between water particles. No brand-new substance formed — it is still red dye and water!'
    },
    {
      id: 'choc_mould', name: 'Chocolate in a Star Mould', img: 'prop-butter-melted',
      before: 'Solid square chocolate bar warmed to 42 °C.',
      after: 'Poured into a star mould and cooled back to 15 °C.',
      verdict: 'Physical Change (Reversible!)',
      why: 'Only the shape and state changed! The chocolate particles stayed the exact same, and you can melt and reshape it again.'
    },
    {
      id: 'chop_apple', name: 'Chopping Carrots & Bread', img: 'prop-apple-halves',
      before: 'One big whole carrot cut into 20 tiny pieces.',
      after: '20 small carrot pieces on the chopping board.',
      verdict: 'Physical Change (Shape Only!)',
      why: 'Cutting changes size and shape, but every tiny piece is still made of the exact same carrot particles.'
    }
  ];

  /* ---- Challenge Rounds (Kitchen Scale Detective) ---- */
  const CHALLENGE_ROUNDS = [
    {
      id: 'c3_r1', dish: 'Sweet Lemonade', img: 'prop-sugar-bowl',
      story: 'Chef Pat puts 200 g of lemon water and 24 g of sugar on the scale, then stirs until the sugar vanishes from sight.',
      massOpts: ['200 g (the sugar vanished)', '224 g (all particles stayed)', '176 g (dissolving loses mass)'],
      massAns: 1,
      kindOpts: ['Physical change — sugar particles spread into the spaces between water particles', 'Chemical change — sugar turned into invisible gas and floated away'],
      kindAns: 0,
      why: '200 g + 24 g = 224 g! Dissolving spreads sugar particles into empty spaces between water particles — nothing disappears.'
    },
    {
      id: 'c3_r2', dish: 'Blue Frosting Mix', img: 'prop-butter-melted',
      story: 'Sous-Chef Pip mixes 120 g of white icing with 4 g of blue food dye so the whole bowl looks bright blue.',
      massOpts: ['120 g (colour has no mass)', '124 g (icing + dye particles)', '140 g (colour makes it heavier)'],
      massAns: 1,
      kindOpts: ['Physical change — just mixing dye particles evenly (colour trap!)', 'Chemical change — any colour change proves a new substance formed'],
      kindAns: 0,
      why: '120 g + 4 g = 124 g. Adding food dye is a classic colour trap — dye particles just mix in without making a new substance!'
    },
    {
      id: 'c3_r3', dish: 'Melted Butter in a Sealed Tub', img: 'prop-butter-solid',
      story: 'A sealed tub holding 85 g of cold solid butter melts completely on a sunny kitchen counter.',
      massOpts: ['85 g (same number of butter particles)', '70 g (liquid butter weighs less)', '95 g (melted butter weighs more)'],
      massAns: 0,
      kindOpts: ['Physical change — butter particles only moved faster and slid apart', 'Chemical change — sunlight turned butter into brand-new liquid'],
      kindAns: 0,
      why: 'Still 85 g! Melting never adds or removes particles — the exact same butter particles are just sliding instead of wiggling in rows.'
    }
  ];

  /* ---- Check Questions (6 types, 1 mcq, no repeats, Two-Way paired, MYP Y1) ---- */
  const CHECK_QUESTIONS = [
    {
      id: 'c3_q1_mcq',
      type: 'mcq',
      dir: 'evidence-to-claim',
      obj: ['Aii', 'Aiii'],
      prompt: 'Chef Pat weighed a glass of water and a spoon of sugar on a digital scale, then stirred until the sugar dissolved. Look at the table. Which claim do the numbers prove?',
      dataTable: {
        title: 'Sugar & Water Kitchen Scale Test',
        cols: ['What Was on the Scale', 'Mass (g)'],
        rows: [
          ['Glass of plain water', '180'],
          ['Dry spoon of white sugar', '15'],
          ['Glass after stirring sugar until clear', '195']
        ]
      },
      options: [
        'All 15 g of sugar particles stayed in the glass — nothing disappeared',
        'Half of the sugar particles vanished and the water got 15 g heavier',
        'All 15 g of sugar turned into a brand-new gas and escaped into air',
        'The water particles swelled up to add 15 g of extra mass when stirred'
      ],
      answer: 0,
      model: 'All 15 g of sugar particles stayed in the glass (180 g + 15 g = 195 g), proving dissolving makes nothing disappear.',
      feedback: '180 g + 15 g = 195 g! Even though you cannot see the sugar, every single sugar particle is still inside the glass.'
    },
    {
      id: 'c3_q2_order',
      type: 'order',
      dir: 'scenario-to-model',
      obj: ['Ai', 'Aii'],
      prompt: 'Put the 4 particle steps of <strong>dissolving sugar in warm tea</strong> in the right order from start to finish:',
      first: 'Pour dry sugar into the cup',
      last: 'Sweet clear tea ready to drink',
      steps: [
        'Solid sugar particles sit together in neat crystal lumps at the bottom of the cup.',
        'Moving water particles bump into the outside of the sugar crystals.',
        'Single sugar particles pull loose and move into the spaces between water particles.',
        'Sugar and water particles spread out evenly so every sip tastes just as sweet.'
      ],
      model: '1. Sugar sits in crystals -> 2. Water particles bump crystals -> 3. Sugar particles slip into spaces -> 4. Spread out evenly.',
      feedback: 'Dissolving is a physical mixing process: moving water particles carry individual sugar particles into the empty spaces between them.'
    },
    {
      id: 'c3_q3_reason',
      type: 'reason',
      dir: 'model-to-scenario',
      obj: ['Aii', 'Aiii'],
      sure: true,
      prompt: '<strong>Who is right?</strong> Sam stirred 12 g of white salt into hot soup until he could not see any grains left. What happened to the salt?',
      voices: [
        { name: 'Sam', say: 'The salt disappeared completely and no longer exists in the soup.' },
        { name: 'Pip', say: 'The salt particles spread into the spaces between water particles and are still there.' },
        { name: 'Eva', say: 'The salt particles melted and turned into brand-new water particles.' }
      ],
      answers: ['Sam is right', 'Pip is right', 'Eva is right'],
      answerIdx: 1,
      reasons: [
        'Once a solid becomes invisible in hot liquid, its particles are gone forever',
        'Dissolving splits crystals into tiny invisible particles that keep the total mass and salty taste the same',
        'Hot soup turns every grain of solid salt into pure water particles when stirred'
      ],
      reasonIdx: 1,
      model: 'Pip is right because dissolving spreads tiny salt particles evenly between water particles — you can still taste them and weigh them!',
      feedback: 'Never trust your eyes alone! Even when salt looks invisible, the scale and salty taste prove the salt particles are still right there.'
    },
    {
      id: 'c3_q4_fix',
      type: 'fix',
      dir: 'model-to-scenario',
      obj: ['Ai', 'Aii'],
      prompt: 'A trainee chef wrote three sentences about dissolving sugar in water, but <strong>one line has a big particle mistake</strong>. Tap the wrong line and fix it!',
      lines: [
        'When sugar dissolves in water, the total mass stays the exact same.',
        'The tiny sugar particles squeeze into the air that sits between the water particles.',
        'If you evaporate all the water away, solid sugar particles are left behind in the dish.'
      ],
      wrongLine: 1,
      acceptFix: ['empty', 'nothing', 'no air', 'empty space', 'spaces between'],
      model: 'Line 2 is wrong. There is NO air between water particles — sugar particles move into the empty space between water particles.',
      feedback: 'Watch out for that classic trap! Between water particles there is ONLY empty space — never air!'
    },
    {
      id: 'c3_q5_sort',
      type: 'sort',
      dir: 'claim-to-evidence',
      obj: ['Ai', 'Aiii'],
      prompt: 'Chef Pat says: <em>"Mixing, chopping, and melting are all physical changes."</em> Sort each kitchen observation into <strong>True Physical-Change Evidence</strong> or <strong>Common Kitchen Trap (False!)</strong>.',
      groups: ['True Physical-Change Evidence', 'Common Kitchen Trap (False!)'],
      items: [
        { text: 'Stirring red food dye into clear water makes a physical mixture, not a new substance', group: 0 },
        { text: 'Melting chocolate in a star mould and cooling it back is reversible', group: 0 },
        { text: 'Evaporating salty water leaves the original solid salt particles behind', group: 0 },
        { text: 'Any time a liquid changes colour (like food dye), a chemical change must have happened', group: 1 },
        { text: 'When sugar dissolves and looks clear, the mass drops because the sugar is gone', group: 1 },
        { text: 'Chopping a carrot into tiny pieces turns it into a brand-new substance', group: 1 }
      ],
      model: 'True evidence: food dye mixing, chocolate mould reversible, evaporating salt water. Traps: food dye is chemical, dissolving loses mass, chopping makes a new substance.',
      feedback: 'Food dye is just mixing (not a new substance!), dissolving keeps the exact same mass, and chopping only changes shape.'
    },
    {
      id: 'c3_q6_explain',
      type: 'explain',
      dir: 'evidence-to-claim',
      obj: ['Aii', 'Aiii'],
      prompt: 'You stir <strong>20 g of sugar</strong> into <strong>150 g of iced tea</strong> until the drink looks completely clear. Yet the tea tastes sweet and the scale reads <strong>170 g</strong>. Use particles to explain what happened to the sugar.',
      words: ['sugar particles', 'water particles', 'empty space', 'mass'],
      starters: [
        'The sugar did not disappear because the scale still reads 170 g (150 g + 20 g), which shows…',
        'Instead, the tiny sugar particles…'
      ],
      minWords: 12,
      model: 'The sugar did not disappear — the total mass stays 170 g (150 g + 20 g) and the tea tastes sweet. Stirring broke the sugar lumps into tiny sugar particles that spread evenly into the empty spaces between the water particles, making a physical mixture.',
      checklist: [
        'Uses the 170 g mass (or sweet taste) as evidence that the sugar did not disappear',
        'Says tiny sugar particles spread out into the empty spaces between water particles',
        'Identifies dissolving as a physical change (no new substance made)'
      ]
    }
  ];

  /* ---- Class 3 Renderer ---- */
  function renderClass3(host, ctx) {
    const { store, journal, scaffold, onBadgeEarned, onProgressChange, onOpenWorksheet } = ctx;
    const { esc, clamp, near, parseNum } = WAB.core;
    const art = SC.art;

    const stateKey = 'c3.state';
    const st = Object.assign({
      stage: 'learn',
      cardIdx: 0,
      dissPredict: '',
      stirredSugar: false,
      peekSpaces: false,       // Stage 2: starts OFF so students predict first!
      activeScaleId: 'tea',
      weighedIds: [],
      scaleInputs: { tea: '', soup: '', dye: '' },
      scaleChecked: { tea: false, soup: false, dye: false },
      activeTrapId: 'dye_water',
      testedTraps: [],
      evapTemp: 24,
      sawSaltBack: false,
      challengeIdx: 0,
      challengeDone: {}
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

    function allScalesDone() { return SCALE_TESTS.every(t => st.scaleChecked[t.id]); }
    function cardDone(idx) {
      if (idx === 0) return !!st.dissPredict && st.stirredSugar && !!store.get('keyidea.c3_k1', {}).done;
      if (idx === 1) return allScalesDone();
      if (idx === 2) return st.testedTraps.length >= 2 && !!store.get('keyidea.c3_k3', {}).done;
      if (idx === 3) return st.sawSaltBack && !!store.get('keyidea.c3_k4', {}).done;
      return false;
    }
    function learnAllDone() { return [0, 1, 2, 3].every(cardDone); }
    function challengeAllDone() { return CHALLENGE_ROUNDS.every(r => st.challengeDone[r.id]); }
    function checkAllDone() { return CHECK_QUESTIONS.every(q => !!store.get(`c3q.${q.id}.locked`, false)); }

    function maybeAwardBadge() {
      if (learnAllDone() && !store.get('badges.class3_mixing', false)) {
        store.set('badges.class3_mixing', true);
        if (onBadgeEarned) onBadgeEarned(SC.CLASSES_META[2], {});
      }
    }

    function render() {
      cleanup();
      host.innerHTML = `
        <div class="sc-card" style="padding:14px 18px;margin-bottom:12px">
          <div class="sc-stage-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${art('badge-mixing')}" alt="" style="width:46px;height:46px;object-fit:contain">
              <div>
                <h2 style="margin:0;font-size:1.25rem">Class 3 · The Mixing Bowl: Dissolving &amp; Physical Changes</h2>
                <div style="font-size:.86rem;color:var(--muted)">approx. 25 min · Stage 2 Guided Fading (Predict before peeking!)</div>
              </div>
            </div>
            <div class="sc-stage-tabs">
              <button type="button" class="sc-stage-btn ${st.stage === 'learn' ? 'active' : ''}" data-st="learn">1. Learn ${learnAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'challenge' ? 'active' : ''}" data-st="challenge">2. Challenge ${challengeAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'check' ? 'active' : ''}" data-st="check">3. Check &amp; PDF ${checkAllDone() ? '✓' : ''}</button>
            </div>
          </div>
          <div id="c3ProgBar"></div>
        </div>
        <div id="c3StageBody"></div>
      `;

      host.querySelectorAll('[data-st]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.st;
          if (target === 'check' && !learnAllDone() && !ctx.identity.getUser().teacher) {
            WAB.flow.warnUnfinished({
              title: 'Unfinished Learn steps',
              message: 'Finish the Mixing Bowl steps first so the Check is easy! Want to continue anyway?',
              missing: [0, 1, 2, 3].filter(i => !cardDone(i)).map(i => ({ label: ['Where Does Sugar Go?', 'Digital Kitchen Scale', 'Colour & Shape Traps', 'Get the Salt Back!'][i] })),
              onContinue: () => { st.stage = target; save(); render(); }
            });
            return;
          }
          st.stage = target;
          save();
          render();
        });
      });

      const body = host.querySelector('#c3StageBody');
      if (st.stage === 'learn') renderLearn(body);
      else if (st.stage === 'challenge') renderChallenge(body);
      else renderCheck(body);
    }

    /* ---------------- STAGE 1: LEARN ---------------- */
    function renderLearn(body) {
      const labels = ['Where Does Sugar Go?', 'Digital Kitchen Scale', 'Colour & Shape Traps', 'Get the Salt Back!'];
      SC.ui.renderStepProgress(host.querySelector('#c3ProgBar'), labels.map((l, i) => ({
        label: l, done: cardDone(i)
      })), 'Learn progress');

      body.innerHTML = `
        <div class="sc-step-pills" role="tablist" aria-label="Learn steps">
          <span class="sc-step-label">Steps:</span>
          ${labels.map((l, i) => `<button type="button" class="sc-step-pill ${st.cardIdx === i ? 'active' : ''} ${cardDone(i) ? 'done' : ''}" data-ci="${i}">${cardDone(i) ? '✓ ' : ''}${l}</button>`).join('')}
        </div>
        <div id="c3CardHost"></div>
      `;
      body.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => { st.cardIdx = Number(b.dataset.ci); save(); render(); }));

      const ch = body.querySelector('#c3CardHost');
      if (st.cardIdx === 0) renderCard1Dissolve(ch);
      else if (st.cardIdx === 1) renderCard2ScaleTable(ch);
      else if (st.cardIdx === 2) renderCard3Traps(ch);
      else renderCard4EvapBack(ch);
    }

    function cardFooter(cardHost, idx) {
      const done = cardDone(idx);
      const stepTitles = ['Where Does Sugar Go?', 'Digital Kitchen Scale', 'Colour & Shape Traps', 'Get the Salt Back!'];
      const wrap = document.createElement('div');
      wrap.className = 'sc-footer-nav';
      wrap.innerHTML = `
        <div>${idx > 0 ? `<button type="button" class="btn" id="c3PrevCard">← Previous step</button>` : ''}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Step complete!' : 'Finish the activity & check above'}</span>
          <button type="button" class="btn primary" id="c3NextCard">${idx < 3 ? 'Next step →' : 'Go to 2. Challenge →'}</button>
        </div>
      `;
      cardHost.appendChild(wrap);
      wrap.querySelector('#c3PrevCard')?.addEventListener('click', () => { st.cardIdx = idx - 1; save(); render(); });
      wrap.querySelector('#c3NextCard')?.addEventListener('click', () => {
        const go = () => {
          maybeAwardBadge();
          if (idx < 3) { st.cardIdx = idx + 1; save(); render(); }
          else { st.stage = 'challenge'; save(); render(); }
        };
        if (!cardDone(idx) && !ctx.identity.getUser().teacher) {
          WAB.flow.warnUnfinished({
            title: 'Step not finished yet',
            message: 'Complete this Mixing Bowl step first, or continue anyway:',
            missing: [{ label: stepTitles[idx] }],
            onContinue: go
          });
        } else go();
      });
    }

    /* Card 1: Predict before Peeking — Sugar in Water */
    function renderCard1Dissolve(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('patThink', 'Stage 2 training starts now! Our visual hints start <strong>OFF</strong> so you can think like a real Science Chef first. Lock in your prediction, then stir the sugar into the water!')}
          <div class="sc-predict-box">
            <strong>1. Predict BEFORE stirring:</strong> When white sugar dissolves in water and you can’t see it anymore, where did the sugar go?
            <div class="sc-toggle-row" style="margin-top:8px">
              ${['It disappeared completely', 'Tiny sugar particles spread between water particles', 'It melted into brand-new water'].map(opt => `
                <button type="button" class="sc-toggle ${st.dissPredict === opt ? 'on' : ''}" data-dpred="${opt}">${opt}</button>
              `).join('')}
            </div>
            ${st.dissPredict ? `<div style="font-size:.88rem;color:#1e3a8a">✓ Prediction locked: <strong>${esc(st.dissPredict)}</strong>. Now stir the bowl!</div>` : ''}
          </div>
          <div class="sc-bench" style="margin-top:12px">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
                <img src="${art('prop-sugar-bowl')}" alt="Sugar bowl" style="width:68px;height:68px;object-fit:contain">
                <div>
                  <div style="font-weight:800">2. Stir Sugar into Iced Tea</div>
                  <div style="font-size:.88rem;color:var(--muted)">Watch what happens to the white sugar dots inside the water!</div>
                </div>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn primary" id="c3StirBtn" ${!st.dissPredict ? 'disabled' : ''}>🥄 Stir Sugar into Water</button>
                <button type="button" class="sc-toggle ${st.peekSpaces ? 'on' : ''}" id="c3PeekBtn" ${!st.stirredSugar ? 'disabled' : ''}>👀 Peek at Empty Spaces: ${st.peekSpaces ? 'ON' : 'OFF'}</button>
              </div>
              <div id="c3DissNote" class="q-fb info" style="margin-top:10px"></div>
            </div>
            <div>
              <canvas id="c3SugarCanvas" class="sc-canvas" width="460" height="285"></canvas>
            </div>
          </div>
          <div id="c3K1Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c3SugarCanvas'), {
        substance: 'sugar_water',
        temp: 25,
        showSpeedTrails: st.peekSpaces,
        emptySpaceProbe: st.peekSpaces
      });
      if (st.stirredSugar) engine.triggerReaction();
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const noteEl = cardHost.querySelector('#c3DissNote');
      const d = engine.getState().description;
      if (noteEl) noteEl.innerHTML = `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}`;

      cardHost.querySelectorAll('[data-dpred]').forEach(b => b.addEventListener('click', () => { st.dissPredict = b.dataset.dpred; save(); render(); }));
      cardHost.querySelector('#c3StirBtn')?.addEventListener('click', () => {
        st.stirredSugar = true;
        engine.triggerReaction();
        journal && journal.addRun({
          title: 'Mixing Bowl: Stirred Sugar into Water',
          sentence: 'Sugar particles separated and spread evenly into the empty spaces between moving water particles.',
          chips: ['Dissolving', 'Physical mixture', 'Nothing disappeared']
        });
        save();
        maybeAwardBadge();
        render();
      });
      cardHost.querySelector('#c3PeekBtn')?.addEventListener('click', () => {
        st.peekSpaces = !st.peekSpaces;
        save();
        render();
      });

      SC.ui.renderKeyIdeaPopout(cardHost.querySelector('#c3K1Host'), {
        id: 'c3_k1',
        title: 'Dissolving Means Spreading Out — Not Disappearing!',
        ruleHTML: 'When sugar <span class="sc-kw">dissolves</span>, moving water particles pull sugar particles apart so they fit into the <span class="sc-kw">empty spaces</span> between water particles.',
        question: 'Why can you no longer see sugar grains after stirring them into iced tea?',
        options: [
          'The sugar grains vanished and left the cup completely empty of sugar',
          'The sugar broke into single tiny particles too small to see, spread between water particles',
          'The sugar turned into a new invisible gas that floated out of the cup',
          'The water ate the sugar particles and turned them into plain water'
        ],
        answer: 1,
        hint: 'Look at the white dots still floating between the blue dots in the X-Ray Lens!',
        why: 'Spot on! Individual particles are way too small to see with our eyes, even though every single one is still right there!'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 0);
    }

    /* Card 2: Digital Kitchen Scale Reading Table (Students type EVERY reading!) */
    function renderCard2ScaleTable(cardHost) {
      const cur = SCALE_TESTS.find(t => t.id === st.activeScaleId) || SCALE_TESTS[0];
      const weighed = st.weighedIds.includes(cur.id);

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Let’s prove nothing disappears with a <span class="sc-kw">digital kitchen scale</span>! Test all 3 bowls, read the scale carefully, and <span class="sc-kw">type every mass reading</span> into the table yourself.')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 8px;font-weight:800">1. Pick a bowl and press "Mix &amp; Weigh":</p>
              <div class="sc-prop-grid" style="margin-bottom:10px">
                ${SCALE_TESTS.map(t => `
                  <button type="button" class="sc-prop-btn ${t.id === cur.id ? 'active' : ''} ${st.scaleChecked[t.id] ? 'tested' : ''}" data-stid="${t.id}">
                    <img src="${art(t.img)}" alt="${esc(t.name)}">
                    <span>${st.scaleChecked[t.id] ? '✓ ' : ''}${esc(t.name)}</span>
                  </button>
                `).join('')}
              </div>

              <div class="sc-chalkboard" style="text-align:center">
                <div style="font-size:.86rem;color:#fef0b3;font-weight:700">DIGITAL KITCHEN SCALE</div>
                <div style="font-family:var(--f-num);font-size:2.2rem;font-weight:900;background:#162d23;border:3px solid #fef0b3;border-radius:12px;padding:8px 14px;margin:8px auto;max-width:210px;color:#7ef2b6">
                  ${weighed ? `${cur.total}.0 g` : `${cur.liquid}.0 g + ${cur.added}.0 g`}
                </div>
                <div style="font-size:.9rem;margin-bottom:8px">
                  ${weighed ? esc(cur.note) : `Before mixing: ${cur.liquid} g liquid + ${cur.added} g ingredient waiting on the tray.`}
                </div>
                <button type="button" class="btn primary" id="c3WeighBtn">${weighed ? '✓ Mixed & Weighed!' : '⚖️ Mix & Read Scale'}</button>
              </div>
            </div>

            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 6px">
                <p style="margin:0;font-weight:800">2. Collect your data here (type the final scale reading in grams):</p>
                <button type="button" class="btn soft mini lit-help-btn" id="c3ScaleHowBtn">? How to do this</button>
              </div>
              <table class="sh-data-table" style="width:100%">
                <thead>
                  <tr><th>Mixture</th><th>Liquid (g)</th><th>Added (g)</th><th>Final Scale Mass (g)</th><th>Check</th></tr>
                </thead>
                <tbody>
                  ${SCALE_TESTS.map(t => {
                    const unlocked = st.weighedIds.includes(t.id);
                    const ok = !!st.scaleChecked[t.id];
                    return `<tr>
                      <td><strong>${esc(t.name)}</strong></td>
                      <td>${t.liquid}</td>
                      <td>${t.added}</td>
                      <td>
                        <input type="text" class="sc-num-input" data-sread="${t.id}" value="${esc(st.scaleInputs[t.id] || '')}" placeholder="${unlocked ? 'type g' : 'mix first'}" ${!unlocked || ok ? 'disabled' : ''} style="width:76px">
                      </td>
                      <td>
                        ${ok
                          ? '<span class="sh-pill done">✓ Right!</span>'
                          : `<button type="button" class="btn mini primary" data-scheck="${t.id}" ${!unlocked ? 'disabled' : ''}>Check</button>`}
                      </td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
              <div class="q-fb ${allScalesDone() ? 'good' : 'info'}" style="margin-top:10px">
                ${allScalesDone()
                  ? '✓ All 3 scale readings checked! Every time, Starting Liquid + Added Ingredient = Exact Final Mass! Nothing disappeared!'
                  : 'Mix each of the 3 bowls on the left to unlock its row, then read the digital scale and type the exact number.'}
              </div>
            </div>
          </div>
        </div>
      `;

      function openScaleTableCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'c3_scale_table',
          store,
          force,
          kicker: 'QUICK TRY-IT · DIGITAL KITCHEN SCALE TABLE',
          title: 'How to compare Before vs. After mass',
          subtitle: 'Sugar looks like it “vanishes” in water — predict what the kitchen scale reads after stirring!',
          initialStatus: '👆 Tap what the digital scale reads after mixing <strong>100 g Water + 10 g Sugar</strong>!',
          renderBody: (chHost, api) => {
            let solved = false;
            const paint = () => {
              chHost.innerHTML = `
                <div class="wab-coach-demo-box" style="text-align:center">
                  <div style="font-size:.98rem;font-weight:800;margin-bottom:8px;color:#1e293b">Before mixing: <strong>100 g Water</strong> + <strong>10 g Sugar</strong> → After stirring until clear:</div>
                  <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin:10px 0">
                    <button type="button" class="btn" data-scpick="90">90 g (less)</button>
                    <button type="button" class="btn" data-scpick="100">100 g (sugar vanished)</button>
                    <button type="button" class="btn ${solved ? 'good' : 'wab-step-pulse'}" data-scpick="110">110 g (exact total!)</button>
                  </div>
                  ${solved ? '<div class="wab-demo-note good"><strong>Spot on!</strong> The sugar particles didn’t vanish — they spread into the empty spaces between water particles, so the total mass stays <strong>110 g</strong>! Mix each bowl and type the final scale reading into the table.</div>' : ''}
                </div>`;
              chHost.querySelectorAll('[data-scpick]').forEach(b => b.addEventListener('click', () => {
                if (b.dataset.scpick !== '110') {
                  api.setStatus('💡 Sugar particles are tiny and invisible in water — they are STILL in the bowl! Add <strong>100 g + 10 g</strong>.');
                  return;
                }
                solved = true;
                api.setDone(true, '✅ Exact match! Nothing disappeared — press <strong>Got it — start!</strong>');
                paint();
              }));
            };
            paint();
          }
        });
      }
      cardHost.querySelector('#c3ScaleHowBtn')?.addEventListener('click', () => openScaleTableCoach(true));
      if (!allScalesDone() && cardHost.isConnected) setTimeout(() => { if (cardHost.isConnected) openScaleTableCoach(false); }, 120);

      cardHost.querySelectorAll('[data-stid]').forEach(b => b.addEventListener('click', () => {
        st.activeScaleId = b.dataset.stid;
        save();
        render();
      }));
      cardHost.querySelector('#c3WeighBtn')?.addEventListener('click', () => {
        if (!st.weighedIds.includes(cur.id)) {
          st.weighedIds.push(cur.id);
          journal && journal.addRun({
            title: `Scale Test: ${cur.name}`,
            sentence: `${cur.liquid} g + ${cur.added} g mixed to give ${cur.total} g on the digital kitchen scale.`,
            chips: [`${cur.total} g`, 'Same total mass']
          });
        }
        save();
        render();
      });
      cardHost.querySelectorAll('[data-sread]').forEach(inp => inp.addEventListener('input', () => {
        st.scaleInputs[inp.dataset.sread] = inp.value;
        save();
      }));
      cardHost.querySelectorAll('[data-scheck]').forEach(btn => btn.addEventListener('click', () => {
        const id = btn.dataset.scheck;
        const t = SCALE_TESTS.find(x => x.id === id);
        const val = parseNum(st.scaleInputs[id]);
        if (isNaN(val)) { WAB.core.toast('Type the number from the digital scale first!', 'warn'); return; }
        if (near(val, t.total, 0.5)) {
          st.scaleChecked[id] = true;
          save();
          maybeAwardBadge();
          render();
        } else {
          WAB.core.toast(`Look closely at the digital scale for ${t.name}! Copy the exact number (${t.liquid} + ${t.added}).`, 'bad');
        }
      }));

      cardFooter(cardHost, 1);
    }

    /* Card 3: Colour & Shape Traps (Red Food Dye, Chocolate Mould, Chopping) */
    function renderCard3Traps(cardHost) {
      const cur = PHYSICAL_TRAPS.find(t => t.id === st.activeTrapId) || PHYSICAL_TRAPS[0];
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Watch out for sneaky kitchen traps! Tap at least <span class="sc-kw">2 everyday changes</span> below — even when colour or shape changes, are the particles still the same?')}
          <div class="sc-bench">
            <div>
              <div class="sc-prop-grid">
                ${PHYSICAL_TRAPS.map(t => {
                  const seen = st.testedTraps.includes(t.id);
                  return `<button type="button" class="sc-prop-btn ${t.id === cur.id ? 'active' : ''} ${seen ? 'tested' : ''}" data-tid="${t.id}">
                    <img src="${art(t.img)}" alt="${esc(t.name)}">
                    <span>${seen ? '✓ ' : ''}${esc(t.name)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="sc-chalkboard">
              <h3>🔎 ${esc(cur.name)}</h3>
              <p style="margin:6px 0 4px"><strong>Before:</strong> ${esc(cur.before)}</p>
              <p style="margin:4px 0 8px"><strong>After:</strong> ${esc(cur.after)}</p>
              <div style="background:rgba(254,240,179,.2);border:1.5px solid #fef0b3;border-radius:10px;padding:10px">
                <div style="font-weight:800;color:#fef0b3">${esc(cur.verdict)}</div>
                <p style="margin:4px 0 0;font-size:.92rem">${esc(cur.why)}</p>
              </div>
            </div>
          </div>
          <div id="c3K3Host"></div>
        </div>
      `;

      cardHost.querySelectorAll('[data-tid]').forEach(b => b.addEventListener('click', () => {
        st.activeTrapId = b.dataset.tid;
        if (!st.testedTraps.includes(b.dataset.tid)) st.testedTraps.push(b.dataset.tid);
        save();
        maybeAwardBadge();
        render();
      }));

      SC.ui.renderTapSentence(cardHost.querySelector('#c3K3Host'), {
        id: 'c3_k3',
        prompt: 'Tap the sentence that explains why stirring red food dye into clear water is a PHYSICAL change:',
        sentences: [
          'The red dye particles only spread out between the water particles — no brand-new substance was made.',
          'Any time a food or drink changes colour, a brand-new chemical substance must have formed.',
          'The water particles turned permanently into solid red food dye crystals.',
          'Food dye destroys the empty spaces between water particles so nothing can move.'
        ],
        answer: 0,
        hint: 'Check "Red Food Dye in Water" above! Did the particles snap into a brand-new substance, or just mix together?',
        why: 'Yes! Food colouring is a famous colour trap — mixing two things without making new particles is always a physical change.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 2);
    }

    /* Card 4: Prove It's Reversible — Evaporate the Water to Get Salt Back! */
    function renderCard4EvapBack(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Still want proof the dissolved salt never vanished? Turn up the stove past <span class="sc-kw">85 °C</span> to evaporate the water away and watch what gets left behind in the pan!')}
          <div class="sc-bench">
            <div>
              <label style="font-weight:800">Warm the Salty Water Pan (20 °C to 110 °C):</label>
              <div class="sc-slider-row">
                <input type="range" id="c3EvapR" min="20" max="110" value="${st.evapTemp}">
                <input type="number" class="sc-num-input" id="c3EvapN" min="20" max="110" value="${st.evapTemp}">
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn mini" data-et="24">💧 Cool Salt Water (24 °C)</button>
                <button type="button" class="btn mini primary" data-et="105">🔥 Evaporate Water (105 °C)</button>
              </div>
              <div id="c3EvapNote" class="q-fb info" style="margin-top:10px"></div>
            </div>
            <div>
              <canvas id="c3EvapCanvas" class="sc-canvas" width="460" height="285"></canvas>
            </div>
          </div>
          <div id="c3K4Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c3EvapCanvas'), {
        substance: 'seawater',
        temp: st.evapTemp,
        showSpeedTrails: true
      });
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const noteEl = cardHost.querySelector('#c3EvapNote');
      function setE(v, rerender) {
        st.evapTemp = clamp(Number(v), 20, 110);
        engine.setTemp(st.evapTemp);
        const r = cardHost.querySelector('#c3EvapR');
        const n = cardHost.querySelector('#c3EvapN');
        if (r) r.value = st.evapTemp;
        if (n) n.value = st.evapTemp;
        const d = engine.getState().description;
        if (noteEl) noteEl.innerHTML = `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}`;
        if (st.evapTemp >= 85 && !st.sawSaltBack) {
          st.sawSaltBack = true;
          journal && journal.addRun({
            title: 'Evaporated Water to Recover Solid Salt',
            sentence: 'Heating the salty water evaporated the blue water particles away and left the solid white salt crystals behind!',
            chips: ['Reversible', 'Salt stayed there']
          });
          save();
          maybeAwardBadge();
          render();
          return;
        }
        save();
        if (rerender) render();
      }
      setE(st.evapTemp, false);

      cardHost.querySelector('#c3EvapR')?.addEventListener('input', e => setE(e.target.value, false));
      cardHost.querySelector('#c3EvapN')?.addEventListener('change', e => setE(e.target.value, true));
      cardHost.querySelectorAll('[data-et]').forEach(b => b.addEventListener('click', () => setE(b.dataset.et, true)));

      SC.ui.renderKeyWordGap(cardHost.querySelector('#c3K4Host'), {
        id: 'c3_k4',
        text: 'When water evaporates from a salt mixture, solid salt crystals are left behind — proving dissolving is a {0} change and the total {1} never vanishes.',
        gaps: [
          { accept: ['physical', 'reversible'] },
          { accept: ['mass', 'matter', 'weight'] }
        ],
        hint: 'Since you can get the exact same salt back, is dissolving physical/reversible or chemical? And what did the digital scale measure?',
        why: 'Brilliant! Getting the salt right back proves no new substance formed and nothing disappeared.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 3);
    }

    /* ---------------- STAGE 2: CHALLENGE (Kitchen Scale Detective) ---------------- */
    function renderChallenge(body) {
      SC.ui.renderStepProgress(host.querySelector('#c3ProgBar'), CHALLENGE_ROUNDS.map(r => ({
        label: r.dish, done: !!st.challengeDone[r.id]
      })), 'Challenge progress');

      const rIdx = clamp(st.challengeIdx, 0, CHALLENGE_ROUNDS.length - 1);
      const round = CHALLENGE_ROUNDS[rIdx];
      const rec = st.challengeDone[round.id] || null;
      const pend = st.challengePending && st.challengePending[round.id] || null;
      const doneCount = CHALLENGE_ROUNDS.filter(r => st.challengeDone[r.id]).length;

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Kitchen Scale Detective! Predict the <span class="sc-kw">final scale reading</span> AND pick the right particle explanation for all 3 mixing bowls.')}
          <div class="sc-step-pills" role="tablist" aria-label="Challenge cases">
            <span class="sc-step-label">Cases:</span>
            ${CHALLENGE_ROUNDS.map((r, i) => `<button type="button" class="sc-step-pill ${i === rIdx ? 'active' : ''} ${st.challengeDone[r.id] ? 'done' : ''}" data-ri="${i}">${st.challengeDone[r.id] ? '✓ ' : ''}${esc(r.dish)}</button>`).join('')}
          </div>
          <div class="sc-bench">
            <div class="sc-chalkboard" style="text-align:center">
              <img src="${art(round.img)}" alt="${esc(round.dish)}" style="width:110px;height:110px;object-fit:contain;background:#fffdf5;border-radius:16px;padding:8px;border:2.5px solid #241c15">
              <h3 style="margin-top:10px">${esc(round.dish)}</h3>
              <p style="margin:6px 0 0;font-size:.95rem">${esc(round.story)}</p>
            </div>
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. What will the digital scale read?</p>
              <div style="display:grid;gap:7px">
                ${round.massOpts.map((o, i) => `<button type="button" class="q-opt ${(rec || pend) && i === round.massAns ? 'right' : (pend && i === pend.m && i !== round.massAns) ? 'wrong' : ''}" data-cm="${i}" ${(rec || pend) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
              </div>
              <p style="margin:12px 0 6px;font-weight:800">2. What kind of change happened?</p>
              <div style="display:grid;gap:7px">
                ${round.kindOpts.map((o, i) => `<button type="button" class="q-opt ${(rec || pend) && i === round.kindAns ? 'right' : (pend && i === pend.k && i !== round.kindAns) ? 'wrong' : ''}" data-ck="${i}" ${(rec || pend) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
              </div>
              <div style="margin-top:12px">
                ${(!rec && !pend) ? `<button type="button" class="btn primary" id="c3ChSubmit">Check this bowl</button>` : ''}
                ${pend ? `<div class="q-fb info" style="margin-top:8px">Not quite — the green answers show why: ${esc(round.why)}<div style="margin-top:8px"><button type="button" class="btn primary mini" id="c3ChGotIt">👍 I've got it!</button></div></div>` : ''}
                ${rec ? `<div class="q-fb ${rec.ok ? 'good' : 'info'}" style="margin-top:8px">${rec.ok ? '✓ Spot on! ' : '✓ Got it! '}${esc(round.why)}</div>` : ''}
              </div>
            </div>
          </div>
          <div class="sc-footer-nav">
            <button type="button" class="btn" id="c3BackLearn">← Back to Learn</button>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="sh-pill ${doneCount === CHALLENGE_ROUNDS.length ? 'done' : 'todo'}">${doneCount} of ${CHALLENGE_ROUNDS.length} solved</span>
              ${rIdx < CHALLENGE_ROUNDS.length - 1
                ? `<button type="button" class="btn primary" id="c3NextRound">Next case →</button>`
                : `<button type="button" class="btn primary" id="c3ToCheck">Go to 3. Check &amp; Worksheet →</button>`}
            </div>
          </div>
        </div>
      `;

      let pickM = rec ? rec.m : (pend ? pend.m : -1);
      let pickK = rec ? rec.k : (pend ? pend.k : -1);
      function paintPicks() {
        body.querySelectorAll('[data-cm]').forEach(b => b.classList.toggle('selected', Number(b.dataset.cm) === pickM));
        body.querySelectorAll('[data-ck]').forEach(b => b.classList.toggle('selected', Number(b.dataset.ck) === pickK));
      }
      paintPicks();

      body.querySelectorAll('[data-ri]').forEach(b => b.addEventListener('click', () => { st.challengeIdx = Number(b.dataset.ri); save(); render(); }));
      body.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => { pickM = Number(b.dataset.cm); paintPicks(); }));
      body.querySelectorAll('[data-ck]').forEach(b => b.addEventListener('click', () => { pickK = Number(b.dataset.ck); paintPicks(); }));
      body.querySelector('#c3ChSubmit')?.addEventListener('click', () => {
        if (pickM < 0 || pickK < 0) { WAB.core.toast('Pick both a scale mass and a change explanation!', 'warn'); return; }
        const ok = pickM === round.massAns && pickK === round.kindAns;
        if (ok) {
          st.challengeDone[round.id] = { m: pickM, k: pickK, ok: true };
          if (st.challengePending) delete st.challengePending[round.id];
        } else {
          st.challengePending = st.challengePending || {};
          st.challengePending[round.id] = { m: pickM, k: pickK };
        }
        save();
        render();
      });
      body.querySelector('#c3ChGotIt')?.addEventListener('click', () => {
        const p = st.challengePending && st.challengePending[round.id];
        st.challengeDone[round.id] = { m: p ? p.m : -1, k: p ? p.k : -1, ok: false, gotIt: true };
        if (st.challengePending) delete st.challengePending[round.id];
        save();
        render();
      });
      body.querySelector('#c3BackLearn')?.addEventListener('click', () => { st.stage = 'learn'; save(); render(); });
      body.querySelector('#c3NextRound')?.addEventListener('click', () => { st.challengeIdx = rIdx + 1; save(); render(); });
      body.querySelector('#c3ToCheck')?.addEventListener('click', () => { st.stage = 'check'; save(); render(); });
    }

    /* ---------------- STAGE 3: CHECK ---------------- */
    function renderCheck(body) {
      let earned = 0, avail = 0, doneCount = 0;
      CHECK_QUESTIONS.forEach(q => {
        avail += WAB.questions.qMarks(q);
        const qst = store.get(`c3q.${q.id}`, {});
        if (qst.locked) { earned += (qst.earned || 0); doneCount++; }
      });
      const allDone = doneCount === CHECK_QUESTIONS.length;

      WAB.flow.renderProgressBar(host.querySelector('#c3ProgBar'), CHECK_QUESTIONS.map((q, i) => ({
        label: `Q${i + 1}`,
        targetId: `qcard-${q.id}`,
        done: !!store.get(`c3q.${q.id}.locked`, false)
      })));

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Time for your <strong>Class 3 Check</strong>! Check each answer carefully — you get one go per question. When you finish, press <strong>Make my worksheet</strong> at the bottom to save your PDF for Toddle.')}
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:10px 0">
            <div style="font-weight:800;font-size:1.02rem">Points so far: <span style="color:var(--accent)">${earned} of ${avail}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" id="c3MakeWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn" id="c3BlankWsBtn">🖨️ Blank copy</button>
            </div>
          </div>
          <div id="c3LevelSlot"></div>
        </div>
        <div id="c3QList"></div>
      `;

      scaffold.renderPicker(body.querySelector('#c3LevelSlot'), {
        title: 'Choose your Challenge Level (optional for writing help)',
        subtitle: 'Pick how much writing support you want on the Explain question below.',
        allowChange: true
      });

      const qList = body.querySelector('#c3QList');
      CHECK_QUESTIONS.forEach(q => {
        qList.appendChild(WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'c3q',
          scaffold,
          onUpdate: () => { save(); renderCheck(body); }
        }));
      });

      const onMakePdf = () => SC.ui.handleMakeWorksheetClick(CHECK_QUESTIONS, store, 'c3q', ctx.identity, onOpenWorksheet);
      const onBlank = () => onOpenWorksheet('blank');
      body.querySelector('#c3MakeWsBtn')?.addEventListener('click', onMakePdf);
      body.querySelector('#c3BlankWsBtn')?.addEventListener('click', onBlank);
      SC.ui.renderCheckBottomBar(body, {
        allDone, doneCount, totalCount: CHECK_QUESTIONS.length, earned, avail, onMakePdf, onBlank
      });
    }

    render();
    return {
      destroy: cleanup,
      getStepsForWorksheet() {
        return [
          { label: 'Sugar Dissolving X-Ray', done: cardDone(0) },
          { label: 'Digital Kitchen Scale Table', done: cardDone(1) },
          { label: 'Colour & Shape Traps', done: cardDone(2) },
          { label: 'Evaporate Water to Recover Salt', done: cardDone(3) },
          { label: 'Challenge: Kitchen Scale Detective', done: challengeAllDone() }
        ];
      }
    };
  }

  SC.classes.class3_mixing = {
    meta: SC.CLASSES_META[2],
    questions: CHECK_QUESTIONS,
    render: renderClass3,
    qPrefix: 'c3q',
    stateKey: 'c3.state'
  };
})(window);
