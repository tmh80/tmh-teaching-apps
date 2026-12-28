/* ==========================================================================
   Science Chef Academy — Class 2 · At the Stove: Heat, Speed & Changing State
   approx. 25 min · Stage 1 -> 2 Scaffolding: Live X-Ray Lens with stove dial
   + typed number box + flat-step Heating Curve + Sketch-the-Curve Challenge.
   Flow: 1. Learn (4 hands-on cards) -> 2. Challenge (Sketch & Match Curves) -> 3. Check
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  SC.classes = SC.classes || {};

  /* ---- Heating Curve Data for Water (0..12 min, steady stove heat) ---- */
  const HEAT_CURVE_POINTS = [
    { min: 0, temp: -10, state: 'Solid (Ice)', note: 'Ice warms up from −10 °C. Particles wiggle faster in place.' },
    { min: 2, temp: 0, state: 'Melting (Flat Step!)', note: 'Ice reaches 0 °C and starts melting! Temperature pauses at 0 °C.' },
    { min: 4, temp: 0, state: 'Melting (Still 0 °C)', note: 'Still flat at 0 °C! Heat is busy loosening the pull between ice particles.' },
    { min: 6, temp: 50, state: 'Warming Liquid', note: 'All ice melted! Now heat makes the liquid water particles slide much faster.' },
    { min: 8, temp: 100, state: 'Boiling (Flat Step!)', note: 'Water hits 100 °C and boils! Bubbles of water gas form all through the pot.' },
    { min: 10, temp: 100, state: 'Boiling (Still 100 °C)', note: 'Still flat at 100 °C! Heat breaks the pull so particles escape as steam.' },
    { min: 12, temp: 115, state: 'Gas (Steam)', note: 'All liquid turned into steam! Now the gas particles zoom even faster.' }
  ];

  /* ---- Check Questions (6 types, 0 mcq, no repeats, Two-Way paired, MYP Y1) ---- */
  const CHECK_QUESTIONS = [
    {
      id: 'c2_q1_pick',
      type: 'pick',
      dir: 'scenario-to-model',
      obj: ['Ai', 'Aii'],
      prompt: 'Choose the best words to explain how heat changes matter on the stove:',
      text: '1. Even inside cold butter at 10 °C, the particles are {0}. 2. Turning up the stove adds heat, so the particles move {1}. 3. When liquid water cools below 0 °C, the particles slow down and lock into neat rows during {2}.',
      picks: [
        { options: ['always wiggling in place', 'completely frozen still', 'zooming far apart'], answer: 0 },
        { options: ['faster', 'slower', 'smaller'], answer: 0 },
        { options: ['freezing', 'boiling', 'evaporating'], answer: 0 }
      ],
      model: '1. always wiggling in place; 2. faster; 3. freezing.',
      feedback: 'Particles never stop moving! Adding heat speeds them up, and cooling slows them down so attraction locks them into a solid during freezing.'
    },
    {
      id: 'c2_q2_graph',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Ci', 'Cii'],
      prompt: 'Sous-Chef Pip heated crushed ice from −10 °C on a steady stove. The temperature rose to 0 °C, stayed <strong>flat</strong> while the ice melted, rose to 100 °C, and stayed <strong>flat</strong> again while the water boiled. Which graph matches Pip’s results?',
      axes: { xLabel: 'Time (min)', yLabel: 'Temp (°C)', xTicks: ['0', '6', '12'], yTicks: ['-10', '50', '110'] },
      graphs: [
        {
          kind: 'line',
          alt: 'Straight line rising steadily with no flat steps',
          points: [[0, 0.05], [0.25, 0.3], [0.5, 0.55], [0.75, 0.78], [1, 0.96]]
        },
        {
          kind: 'line',
          alt: 'Rising line with two flat steps at melting and boiling',
          points: [[0, 0.05], [0.16, 0.16], [0.34, 0.16], [0.55, 0.54], [0.72, 0.84], [0.9, 0.84], [1, 0.96]]
        },
        {
          kind: 'line',
          alt: 'Line dropping steadily from high to low temperature',
          points: [[0, 0.95], [0.25, 0.72], [0.5, 0.5], [0.75, 0.28], [1, 0.06]]
        },
        {
          kind: 'line',
          alt: 'Flat line staying at the same temperature the whole time',
          points: [[0, 0.5], [0.25, 0.5], [0.5, 0.5], [0.75, 0.5], [1, 0.5]]
        }
      ],
      answer: 1,
      model: 'The graph with two flat steps (one at 0 °C for melting and one at 100 °C for boiling).',
      feedback: 'While ice melts (0 °C) and while water boils (100 °C), the graph goes flat because heat is busy loosening the pull between particles!'
    },
    {
      id: 'c2_q3_reason',
      type: 'reason',
      dir: 'model-to-scenario',
      obj: ['Aii', 'Aiii'],
      sure: true,
      prompt: '<strong>Who is right?</strong> Chef Pat melts a cold stick of butter in a warm pan. What happens to each individual butter particle?',
      voices: [
        { name: 'Noah', say: 'Each butter particle melts into a soft puddle and swells up bigger.' },
        { name: 'Zara', say: 'Each butter particle stays the same, moves faster, and slides past its neighbours.' },
        { name: 'Ben', say: 'The butter particles turn into brand-new oil particles that cannot freeze back.' }
      ],
      answers: ['Noah is right', 'Zara is right', 'Ben is right'],
      answerIdx: 1,
      reasons: [
        'Solid particles soften and melt themselves whenever they sit inside a hot pan',
        'Individual particles never melt or change shape — heat only makes them move faster and slide apart',
        'Heating any food on a stove turns its particles into brand-new substances right away'
      ],
      reasonIdx: 1,
      model: 'Zara is right because particles themselves never melt or swell — heat makes them move faster so they slide past each other as a liquid.',
      feedback: 'Remember Rule 4: individual particles NEVER melt or change size! Only their speed and spacing change, so cooling turns the butter solid again.'
    },
    {
      id: 'c2_q4_fix',
      type: 'fix',
      dir: 'data-to-text',
      obj: ['Cii', 'Aiii'],
      prompt: 'Look at Pip’s stove table below. A trainee chef wrote three notes about the table, but <strong>one line has a mistake</strong>. Tap the wrong line and fix it!',
      dataTable: {
        title: 'Heating a Pot of Ice on a Steady Stove',
        cols: ['Time (min)', 'Temperature (°C)', 'What Pip Saw'],
        rows: [
          ['0', '-8', 'Solid ice cubes'],
          ['2', '0', 'Ice starting to melt'],
          ['4', '0', 'Mix of ice and liquid water'],
          ['6', '48', 'Warm liquid water'],
          ['8', '100', 'Boiling water with bubbles'],
          ['10', '100', 'Still boiling with steam rising']
        ]
      },
      lines: [
        'Between 0 and 2 minutes, the solid ice warmed up from −8 °C to 0 °C.',
        'Between 2 and 4 minutes, the temperature stayed flat at 0 °C because the stove turned off.',
        'At 8 and 10 minutes, the water boiled steadily at 100 °C and turned into steam.'
      ],
      wrongLine: 1,
      acceptFix: ['melt', 'pull', 'attract', 'loosening', 'changing state', 'break', 'still on', 'heat'],
      model: 'Line 2 is wrong. The stove stayed ON — the temperature stayed flat at 0 °C because the heat was loosening the pull between ice particles so they could melt.',
      feedback: 'The stove never turned off! During the flat step at 0 °C, heat is busy loosening the pull between particles to melt the ice.'
    },
    {
      id: 'c2_q5_sort',
      type: 'sort',
      dir: 'scenario-to-model',
      obj: ['Ai', 'Aii'],
      prompt: 'Sort each kitchen event by whether it happens when you <strong>Add Heat (Warm Up)</strong> or <strong>Take Away Heat (Cool Down)</strong>. Notice: all 6 are reversible physical changes!',
      groups: ['Add Heat (Warm Up)', 'Take Away Heat (Cool Down)'],
      items: [
        { text: 'Butter melting in a warm frying pan', group: 0 },
        { text: 'Pasta water boiling into rising steam', group: 0 },
        { text: 'Puddle of spilt water slowly evaporating', group: 0 },
        { text: 'Fruit juice freezing into solid popsicles', group: 1 },
        { text: 'Steam condensing into drops on a cold pot lid', group: 1 },
        { text: 'Melted chocolate hardening back into a solid bar', group: 1 }
      ],
      model: 'Add heat: butter melting, pasta water boiling, water evaporating. Cool down: juice freezing, steam condensing, chocolate hardening.',
      feedback: 'Melting, evaporating, and boiling need added heat (particles speed up). Freezing and condensing happen when heat leaves (particles slow down). All state changes are physical!'
    },
    {
      id: 'c2_q6_explain',
      type: 'explain',
      dir: 'model-to-scenario',
      obj: ['Aii', 'Cii'],
      prompt: 'When you heat ice cubes in a pan, the thermometer climbs to 0 °C and then stays <strong>flat at 0 °C</strong> until every cube has melted. Use <strong>particles</strong> to explain why the temperature pauses there, and why melting is a <strong>physical change</strong>.',
      words: ['particles', 'heat', 'pull', 'flat', 'physical change'],
      starters: [
        'While the ice melts, the temperature stays flat at 0 °C because the heat is…',
        'Melting is a physical change because the water particles…'
      ],
      minWords: 12,
      model: 'While the ice melts, the graph stays flat at 0 °C because the heat is used to loosen the strong pull holding the ice particles in neat rows, rather than raising the temperature. Melting is a physical change because the water particles stay the same — no new substance is made, and cooling turns it back into ice.',
      checklist: [
        'Explains that heat is busy loosening the pull between particles while melting',
        'States that the temperature stays flat at 0 °C until melting finishes',
        'Explains melting is a physical change because the particles stay the same (reversible)'
      ]
    }
  ];

  /* ---- Interactive Canvas: Heating Curve Plotter ---- */
  function drawHeatingCurve(canvas, activeMin) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const padL = 52, padR = 20, padT = 22, padB = 40;
    const pw = W - padL - padR, ph = H - padT - padB;

    const sx = m => padL + (m / 12) * pw;
    const sy = t => padT + (1 - (t - (-20)) / 145) * ph;

    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, W, H);

    // Highlight flat steps
    ctx.fillStyle = 'rgba(254, 240, 179, 0.55)';
    ctx.fillRect(sx(2), padT, sx(4) - sx(2), ph);
    ctx.fillRect(sx(8), padT, sx(10) - sx(8), ph);

    // Grid lines
    ctx.strokeStyle = '#e6dcc8';
    ctx.lineWidth = 1;
    [-10, 0, 50, 100, 120].forEach(t => {
      const y = sy(t);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = '#5c5044';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${t}°C`, padL - 6, y + 4);
    });
    [0, 2, 4, 6, 8, 10, 12].forEach(m => {
      const x = sx(m);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + ph); ctx.stroke();
      ctx.fillStyle = '#5c5044';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${m}`, x, padT + ph + 16);
    });

    // Axes
    ctx.strokeStyle = '#241c15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(W - padR, padT + ph);
    ctx.stroke();

    // Axis titles
    ctx.fillStyle = '#241c15';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Heating Time (minutes)', padL + pw / 2, H - 6);

    // Labels on flat steps
    ctx.fillStyle = '#9a3412';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.fillText('Flat: Melting', (sx(2) + sx(4)) / 2, sy(0) - 10);
    ctx.fillText('Flat: Boiling', (sx(8) + sx(10)) / 2, sy(100) - 10);

    // Curve line up to activeMin
    ctx.strokeStyle = '#d94e34';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    let started = false;
    HEAT_CURVE_POINTS.forEach(pt => {
      if (pt.min <= activeMin) {
        const x = sx(pt.min), y = sy(pt.temp);
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Dots
    HEAT_CURVE_POINTS.forEach(pt => {
      const x = sx(pt.min), y = sy(pt.temp);
      const reached = pt.min <= activeMin;
      ctx.beginPath();
      ctx.arc(x, y, pt.min === activeMin ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.min === activeMin ? '#266047' : reached ? '#d94e34' : '#d9c8ae';
      ctx.fill();
      ctx.strokeStyle = '#241c15';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  /* ---- Class 2 Renderer ---- */
  function renderClass2(host, ctx) {
    const { store, journal, scaffold, onBadgeEarned, onProgressChange, onOpenWorksheet } = ctx;
    const { esc, clamp } = WAB.core;
    const art = SC.art;

    const stateKey = 'c2.state';
    const st = Object.assign({
      stage: 'learn',
      cardIdx: 0,
      butterTemp: 15,
      butterMelted: false,
      butterRefrozen: false,
      pullPeek: true,
      boilPredict: '',
      waterTemp: 25,
      sawEvap: false,
      sawBoil: false,
      sawCondense: false,
      curveMin: 0,
      curveExplored: false,
      // Challenge: Interactive Heating Curve Sketch (6 time columns -> temp values)
      sketchDots: [20, 20, 20, 20, 20, 20],
      sketchChecked: false,
      sketchPassed: false,
      sketchScore: 0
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
      if (idx === 0) return st.butterMelted && st.butterRefrozen && !!store.get('keyidea.c2_k1', {}).done;
      if (idx === 1) return !!st.boilPredict && st.sawBoil && !!store.get('keyidea.c2_k2', {}).done;
      if (idx === 2) return st.sawCondense && !!store.get('keyidea.c2_k3', {}).done;
      if (idx === 3) return st.curveExplored && !!store.get('keyidea.c2_k4', {}).done;
      return false;
    }
    function learnAllDone() { return [0, 1, 2, 3].every(cardDone); }
    function challengeAllDone() { return !!st.sketchChecked; }
    function checkAllDone() { return CHECK_QUESTIONS.every(q => !!store.get(`c2q.${q.id}.locked`, false)); }

    function maybeAwardBadge() {
      if (learnAllDone() && !store.get('badges.class2_stove', false)) {
        store.set('badges.class2_stove', true);
        if (onBadgeEarned) onBadgeEarned(SC.CLASSES_META[1], {});
      }
    }

    function render() {
      cleanup();
      host.innerHTML = `
        <div class="sc-card" style="padding:14px 18px;margin-bottom:12px">
          <div class="sc-stage-bar">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="${art('badge-stove')}" alt="" style="width:46px;height:46px;object-fit:contain">
              <div>
                <h2 style="margin:0;font-size:1.25rem">Class 2 · At the Stove: Heat, Speed &amp; Changing State</h2>
                <div style="font-size:.86rem;color:var(--muted)">approx. 25 min · Stage 1 → 2 Guided Scaffolding</div>
              </div>
            </div>
            <div class="sc-stage-tabs">
              <button type="button" class="sc-stage-btn ${st.stage === 'learn' ? 'active' : ''}" data-st="learn">1. Learn ${learnAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'challenge' ? 'active' : ''}" data-st="challenge">2. Challenge ${challengeAllDone() ? '✓' : ''}</button>
              <button type="button" class="sc-stage-btn ${st.stage === 'check' ? 'active' : ''}" data-st="check">3. Check &amp; PDF ${checkAllDone() ? '✓' : ''}</button>
            </div>
          </div>
          <div id="c2ProgBar"></div>
        </div>
        <div id="c2StageBody"></div>
      `;

      host.querySelectorAll('[data-st]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.st;
          if (target === 'check' && !learnAllDone() && !ctx.identity.getUser().teacher) {
            WAB.flow.warnUnfinished({
              title: 'Unfinished Learn steps',
              message: 'Finishing the Learn steps first makes the Check much easier! Want to continue anyway?',
              missing: [0, 1, 2, 3].filter(i => !cardDone(i)).map(i => ({ label: ['Melt & Re-freeze', 'Evaporate & Boil', 'Cooling & Condensing', 'Flat-Step Graph'][i] })),
              onContinue: () => { st.stage = target; save(); render(); }
            });
            return;
          }
          st.stage = target;
          save();
          render();
        });
      });

      const body = host.querySelector('#c2StageBody');
      if (st.stage === 'learn') renderLearn(body);
      else if (st.stage === 'challenge') renderChallenge(body);
      else renderCheck(body);
    }

    /* ---------------- STAGE 1: LEARN (4 Steps) ---------------- */
    function renderLearn(body) {
      const labels = ['Melt & Re-freeze', 'Evaporate & Boil', 'Cooling & Condensing', 'Flat-Step Graph'];
      SC.ui.renderStepProgress(host.querySelector('#c2ProgBar'), labels.map((l, i) => ({
        label: l, done: cardDone(i)
      })), 'Learn progress');

      body.innerHTML = `
        <div class="sc-step-pills" role="tablist" aria-label="Learn steps">
          <span class="sc-step-label">Steps:</span>
          ${labels.map((l, i) => `<button type="button" class="sc-step-pill ${st.cardIdx === i ? 'active' : ''} ${cardDone(i) ? 'done' : ''}" data-ci="${i}">${cardDone(i) ? '✓ ' : ''}${l}</button>`).join('')}
        </div>
        <div id="c2CardHost"></div>
      `;
      body.querySelectorAll('[data-ci]').forEach(b => b.addEventListener('click', () => {
        st.cardIdx = Number(b.dataset.ci);
        save();
        render();
      }));

      const ch = body.querySelector('#c2CardHost');
      if (st.cardIdx === 0) renderCard1MeltFreeze(ch);
      else if (st.cardIdx === 1) renderCard2BoilEvap(ch);
      else if (st.cardIdx === 2) renderCard3Condense(ch);
      else renderCard4Curve(ch);
    }

    function cardFooter(cardHost, idx) {
      const done = cardDone(idx);
      const stepTitles = ['Melt & Re-freeze', 'Evaporate & Boil', 'Cooling & Condensing', 'Flat-Step Graph'];
      const wrap = document.createElement('div');
      wrap.className = 'sc-footer-nav';
      wrap.innerHTML = `
        <div>${idx > 0 ? `<button type="button" class="btn" id="c2PrevCard">← Previous step</button>` : ''}</div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Step complete!' : 'Complete the activity + Key Idea above'}</span>
          <button type="button" class="btn primary" id="c2NextCard">${idx < 3 ? 'Next step →' : 'Go to 2. Challenge →'}</button>
        </div>
      `;
      cardHost.appendChild(wrap);
      wrap.querySelector('#c2PrevCard')?.addEventListener('click', () => { st.cardIdx = idx - 1; save(); render(); });
      wrap.querySelector('#c2NextCard')?.addEventListener('click', () => {
        const go = () => {
          maybeAwardBadge();
          if (idx < 3) { st.cardIdx = idx + 1; save(); render(); }
          else { st.stage = 'challenge'; save(); render(); }
        };
        if (!cardDone(idx) && !ctx.identity.getUser().teacher) {
          WAB.flow.warnUnfinished({
            title: 'Step not finished yet',
            message: 'Try the stove activity and Key Idea check first, or continue anyway:',
            missing: [{ label: `${stepTitles[idx]} activity & Key Idea` }],
            onContinue: go
          });
        } else go();
      });
    }

    /* Card 1: Melt & Re-Freeze Butter */
    function renderCard1MeltFreeze(cardHost) {
      const isMelted = st.butterTemp >= 35;
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Time to turn on the stove! Warm the butter past <span class="sc-kw">35 °C</span> to <span class="sc-kw">melt</span> it, then cool it back below 25 °C to <span class="sc-kw">freeze</span> it solid again!')}
          <div class="sc-bench">
            <div>
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;padding:10px;background:#fffdf5;border:2px solid #241c15;border-radius:12px">
                <img src="${art(isMelted ? 'prop-butter-melted' : 'prop-butter-solid')}" alt="Butter" style="width:68px;height:68px;object-fit:contain">
                <div>
                  <div style="font-weight:800;font-size:1.05rem">${isMelted ? '🫠 Melted Butter (Liquid)' : '🧈 Solid Butter'}</div>
                  <div style="font-size:.88rem;color:var(--muted)">${isMelted ? 'Particles moved faster and started sliding!' : 'Strong pull holds wiggling particles in rows.'}</div>
                </div>
              </div>
              <label style="font-weight:800">Stove Pan Temperature (5 °C to 80 °C):</label>
              <div class="sc-slider-row">
                <input type="range" id="c2BTempR" min="5" max="80" value="${st.butterTemp}">
                <input type="number" class="sc-num-input" id="c2BTempN" min="5" max="80" value="${st.butterTemp}">
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn mini" data-bt="60">🔥 Melt at 60 °C</button>
                <button type="button" class="btn mini" data-bt="15">❄️ Re-freeze at 15 °C</button>
                <button type="button" class="sc-toggle ${st.pullPeek ? 'on' : ''}" id="c2PullBtn">🧲 Pull-Lines: ${st.pullPeek ? 'ON' : 'OFF'}</button>
              </div>
              <ul style="margin:10px 0 0;padding-left:18px;font-size:.9rem">
                <li>${st.butterMelted ? '✓' : '☐'} Melted butter above 35 °C</li>
                <li>${st.butterRefrozen ? '✓' : '☐'} Cooled melted butter back to a solid (reversible!)</li>
              </ul>
            </div>
            <div>
              <canvas id="c2ButterCanvas" class="sc-canvas" width="460" height="285"></canvas>
              <div id="c2ButterNote" class="q-fb good" style="margin-top:8px"></div>
            </div>
          </div>
          <div id="c2K1Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c2ButterCanvas'), {
        substance: 'butter',
        temp: st.butterTemp,
        showAttractions: st.pullPeek,
        showSpeedTrails: true
      });
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const noteEl = cardHost.querySelector('#c2ButterNote');
      function updateButter(v, rerender) {
        st.butterTemp = clamp(Number(v), 5, 80);
        engine.setTemp(st.butterTemp);
        const r = cardHost.querySelector('#c2BTempR');
        const n = cardHost.querySelector('#c2BTempN');
        if (r) r.value = st.butterTemp;
        if (n) n.value = st.butterTemp;
        const d = engine.getState().description;
        if (noteEl) noteEl.innerHTML = `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}`;
        let changed = false;
        if (st.butterTemp >= 40 && !st.butterMelted) {
          st.butterMelted = true;
          changed = true;
          journal && journal.addRun({
            title: 'Stove Test: Melted Butter',
            sentence: `Butter melted at ${st.butterTemp} °C. The same yellow particles moved faster and slid past each other.`,
            chips: [`${st.butterTemp} °C`, 'Melting', 'Physical change']
          });
        }
        if (st.butterMelted && st.butterTemp <= 25 && !st.butterRefrozen) {
          st.butterRefrozen = true;
          changed = true;
          journal && journal.addRun({
            title: 'Stove Test: Re-froze Butter',
            sentence: `Cooling butter to ${st.butterTemp} °C slowed the particles back into a solid — a reversible physical change!`,
            chips: [`${st.butterTemp} °C`, 'Freezing', 'Reversible']
          });
        }
        save();
        if (changed || rerender) { maybeAwardBadge(); render(); }
      }
      updateButter(st.butterTemp, false);

      cardHost.querySelector('#c2BTempR')?.addEventListener('input', e => updateButter(e.target.value, false));
      cardHost.querySelector('#c2BTempN')?.addEventListener('change', e => updateButter(e.target.value, true));
      cardHost.querySelectorAll('[data-bt]').forEach(b => b.addEventListener('click', () => updateButter(b.dataset.bt, true)));
      cardHost.querySelector('#c2PullBtn')?.addEventListener('click', () => { st.pullPeek = !st.pullPeek; save(); render(); });

      SC.ui.renderKeyWordGap(cardHost.querySelector('#c2K1Host'), {
        id: 'c2_k1',
        text: 'Individual particles NEVER melt! When butter melts, only the particles’ {0} and {1} change — making it a reversible physical change.',
        gaps: [
          { accept: ['speed', 'movement', 'motion'] },
          { accept: ['spacing', 'arrangement', 'pull', 'attraction', 'positions'] }
        ],
        hint: 'When you warmed the butter, did each yellow dot change? No — only how fast it moved (speed) and how close it sat (spacing / arrangement / pull)!',
        why: 'Spot on! Changing state only changes particle speed and spacing — never the particles themselves.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 0);
    }

    /* Card 2: Evaporating vs. Boiling Water */
    function renderCard2BoilEvap(cardHost) {
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Now let’s heat a pot of pasta water! First lock in a <span class="sc-kw">prediction</span>, then warm water to <span class="sc-kw">80 °C (evaporating)</span> and <span class="sc-kw">100 °C+ (boiling)</span>.')}
          <div class="sc-predict-box">
            <strong>1. Predict BEFORE heating:</strong> What are the bubbles rising inside a pot of boiling water made of?
            <div class="sc-toggle-row" style="margin-top:8px">
              ${['Water gas (steam)', 'Air hiding in the metal pot', 'Brand-new hydrogen gas'].map(opt => `
                <button type="button" class="sc-toggle ${st.boilPredict === opt ? 'on' : ''}" data-bpred="${opt}">${opt}</button>
              `).join('')}
            </div>
            ${st.boilPredict ? `<div style="font-size:.88rem;color:#1e3a8a">✓ Prediction locked: <strong>${esc(st.boilPredict)}</strong>. Turn up the stove to check!</div>` : ''}
          </div>
          <div class="sc-bench" style="margin-top:12px">
            <div>
              <label style="font-weight:800">2. Pasta Pot Temperature (20 °C to 120 °C):</label>
              <div class="sc-slider-row">
                <input type="range" id="c2WTempR" min="20" max="120" value="${st.waterTemp}" ${!st.boilPredict ? 'disabled' : ''}>
                <input type="number" class="sc-num-input" id="c2WTempN" min="20" max="120" value="${st.waterTemp}" ${!st.boilPredict ? 'disabled' : ''}>
                <span style="font-weight:800">°C</span>
              </div>
              <div class="sc-toggle-row">
                <button type="button" class="btn mini" data-wt="80" ${!st.boilPredict ? 'disabled' : ''}>♨️ Warm (80 °C · Evaporating)</button>
                <button type="button" class="btn mini" data-wt="108" ${!st.boilPredict ? 'disabled' : ''}>🫧 Boil (108 °C · Steam)</button>
              </div>
              <div class="sc-chalkboard" style="margin-top:10px">
                <h3>Evaporate vs. Boil</h3>
                <p style="margin:4px 0;font-size:.9rem">• <strong>Evaporate:</strong> Happens slowly at the <em>surface</em> at many temperatures (like drying dishes).</p>
                <p style="margin:4px 0;font-size:.9rem">• <strong>Boil:</strong> Happens fast <em>all through</em> the pot at <strong>100 °C</strong>, making water-gas (steam) bubbles!</p>
              </div>
            </div>
            <div>
              <canvas id="c2WaterCanvas" class="sc-canvas" width="460" height="285"></canvas>
              <div id="c2WaterNote" class="q-fb info" style="margin-top:8px"></div>
            </div>
          </div>
          <div id="c2K2Host"></div>
        </div>
      `;

      const engine = WAB.particles.create(cardHost.querySelector('#c2WaterCanvas'), {
        substance: 'water',
        temp: st.waterTemp,
        showSpeedTrails: true,
        showAttractions: false
      });
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      const noteEl = cardHost.querySelector('#c2WaterNote');
      function setW(v, rerender) {
        st.waterTemp = clamp(Number(v), 20, 120);
        engine.setTemp(st.waterTemp);
        const r = cardHost.querySelector('#c2WTempR');
        const n = cardHost.querySelector('#c2WTempN');
        if (r) r.value = st.waterTemp;
        if (n) n.value = st.waterTemp;
        const d = engine.getState().description;
        if (noteEl) noteEl.innerHTML = `<strong>${esc(d.phase)}:</strong> ${esc(d.note)}`;
        let ch = false;
        if (st.waterTemp >= 75 && st.waterTemp < 100 && !st.sawEvap) { st.sawEvap = true; ch = true; }
        if (st.waterTemp >= 100 && !st.sawBoil) {
          st.sawBoil = true; ch = true;
          journal && journal.addRun({
            title: 'Stove Test: Boiling Water',
            sentence: `At ${st.waterTemp} °C water boiled! The exact same blue water particles broke free into fast steam gas.`,
            chips: [`${st.waterTemp} °C`, 'Boiling', 'Still H₂O']
          });
        }
        save();
        if (ch || rerender) { maybeAwardBadge(); render(); }
      }
      setW(st.waterTemp, false);

      cardHost.querySelectorAll('[data-bpred]').forEach(b => b.addEventListener('click', () => { st.boilPredict = b.dataset.bpred; save(); render(); }));
      cardHost.querySelector('#c2WTempR')?.addEventListener('input', e => setW(e.target.value, false));
      cardHost.querySelector('#c2WTempN')?.addEventListener('change', e => setW(e.target.value, true));
      cardHost.querySelectorAll('[data-wt]').forEach(b => b.addEventListener('click', () => setW(b.dataset.wt, true)));

      SC.ui.renderKeyIdeaPopout(cardHost.querySelector('#c2K2Host'), {
        id: 'c2_k2',
        title: 'Boiling Makes Steam — Still Water Particles!',
        ruleHTML: 'At <span class="sc-kw">100 °C</span>, water particles move so fast they break free of their pull and escape as <span class="sc-kw">water gas (steam)</span>. Still the exact same particles!',
        question: 'Is boiling water a physical change or a chemical change?',
        options: [
          'Chemical change, because bubbles always mean a brand-new substance formed',
          'Physical change, because steam is still made of the exact same water particles',
          'Chemical change, because you had to turn the hot stove on to make it happen',
          'Physical change, because water particles swell up into soft giant bubbles'
        ],
        answer: 1,
        hint: 'Look at the blue dots in the X-Ray Lens at 108 °C. Did the particles turn into a new colour or shape, or stay blue water particles?',
        why: 'Yes! Boiling is a physical change — steam is still water particles, just moving super fast and far apart!'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 1);
    }

    /* Card 3: Cooling & Condensing on a Cold Lid (Interactive Drag-On Pot Lid!) */
    function renderCard3Condense(cardHost) {
      let lidOn = !!st.condLidOn;
      let potZoom = 'in'; // 'in' = particles, 'out' = real-world steam cloud & pot view
      let stuckCount = 0;
      let dripCount = 0;

      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Ever lift a cool pot lid and see water drops dripping off it? <strong>Drag the cool metal lid onto the boiling pot</strong> (or tap the button) to watch <span class="sc-kw">condensing</span> in action!')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 8px;font-weight:800">1. Put the cool lid on the boiling pot:</p>
              <div class="sc-toggle-row">
                <button type="button" class="btn primary" id="c2CondBtn">${lidOn ? 'Lift Lid Off Pot' : 'Place Cool Lid On Pot'}</button>
                <button type="button" class="btn" id="c2CondZoomBtn">🔭 Zoom Out</button>
              </div>
              <div class="sc-chalkboard" style="margin-top:12px">
                <h3>How Condensing Works</h3>
                <p style="margin:4px 0;font-size:.92rem">1. Fast steam particles rise from the boiling pot and hit the <strong>cool lid</strong>.</p>
                <p style="margin:4px 0;font-size:.92rem">2. They <strong>stick, cool down, and slow down</strong> on the lid.</p>
                <p style="margin:4px 0;font-size:.92rem">3. Drops <strong>collect and grow heavier</strong> until they <strong>fall back</strong> into the pot!</p>
              </div>
              <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap" id="c2CondStats">
                <span class="sh-pill todo">On lid: <strong id="c2StuckNum">0</strong></span>
                <span class="sh-pill done">Dripped back: <strong id="c2DripNum">0</strong></span>
              </div>
              <div style="margin-top:10px;display:flex;align-items:center;gap:10px">
                <img src="${art('prop-boiling-pot')}" alt="Boiling pot" style="width:62px;height:62px;object-fit:contain">
                <div style="font-size:.9rem;color:var(--muted)">Because steam can condense back into liquid water, boiling and condensing are <strong>reversible</strong>!</div>
              </div>
            </div>
            <div>
              <canvas id="c2CondCanvas" class="sc-canvas" width="460" height="310" style="touch-action:none;cursor:grab"></canvas>
              <div class="q-fb ${st.sawCondense ? 'good' : 'info'}" id="c2CondStatus" style="margin-top:8px">
                ${lidOn
                  ? '✓ Cool lid ON! Watch steam stick to the top, collect into drops, and drip back down!'
                  : 'Drag the icy-blue lid right onto the pot rim (or tap the button on the left)!'}
              </div>
            </div>
          </div>
          <div id="c2K3Host"></div>
        </div>
      `;

      const cv = cardHost.querySelector('#c2CondCanvas');
      const ctx2 = cv.getContext('2d');
      const W = cv.width, H = cv.height;

      // Pot geometry (leaves clear space on the right for the parked Cool Lid!)
      const potL = 42, potR = 266, potTop = 148, potBot = 274;
      const potW = potR - potL, potMidX = (potL + potR) / 2;
      const waterTop = 216;
      const lidW = potW + 22, lidH = 22;

      // Draggable lid state (parked cleanly at lower-right when OFF, zero steam hit & zero header overlap)
      const lidRestX = potL - 11, lidRestY = potTop - lidH + 3; // snapped onto pot rim
      const lidParkX = 294, lidParkY = 178, lidParkW = 150;
      let lidX = lidOn ? lidRestX : lidParkX;
      let lidY = lidOn ? lidRestY : lidParkY;
      let curLidW = lidOn ? lidW : lidParkW;
      let dragging = false, dragOffX = 0, dragOffY = 0;

      // Particles: rising steam, hanging drops stuck on lid, falling rain-drops, bubbles in pot, splashes
      let steams = [];
      let drops = [];     // { x, y, mass (1..4), wobbly }
      let falling = [];   // { x, y, vy, r }
      let bubbles = [];   // { x, y, r, vy }
      let splashes = [];  // { x, r, alpha }
      let spawnT = 0;
      let raf = null;
      let destroyed = false;
      let lastTs = performance.now();

      function setLidState(on) {
        const changed = lidOn !== on;
        lidOn = on;
        st.condLidOn = on;
        if (!on) {
          // Lifting lid releases any hanging drops back down into the pot
          drops.forEach(d => falling.push({ x: d.x, y: lidRestY + lidH + 6, vy: 55, r: 4 + d.mass * 1.4 }));
          drops = [];
        }
        const btn = cardHost.querySelector('#c2CondBtn');
        if (btn) btn.textContent = on ? 'Lift Lid Off Pot' : 'Place Cool Lid On Pot';
        const status = cardHost.querySelector('#c2CondStatus');
        if (status) {
          status.className = `q-fb ${on || st.sawCondense ? 'good' : 'info'}`;
          status.textContent = on
            ? '✓ Cool lid ON! Watch steam stick to the top, collect into drops, and drip back down!'
            : 'Lid OFF — fast steam escapes into the air! Drag the lid back onto the pot to catch it.';
        }
        if (on && !st.sawCondense) {
          st.sawCondense = true;
          journal && journal.addRun({
            title: 'Stove Test: Steam Condensing on Cool Lid',
            sentence: 'Fast steam particles hit the cool lid, stuck and slowed down, collected into drops, and fell back into the pot.',
            chips: ['Condensing', 'Cooling', 'Reversible']
          });
          save();
          maybeAwardBadge();
        } else if (changed) {
          save();
        }
      }

      // Pointer drag & click-toggle support
      function ptFromEvent(e) {
        const r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
      }
      function hitLid(px, py) {
        return px >= lidX - 12 && px <= lidX + curLidW + 12 && py >= lidY - 26 && py <= lidY + lidH + 14;
      }
      let movedDist = 0;
      cv.addEventListener('pointerdown', e => {
        const pt = ptFromEvent(e);
        if (hitLid(pt.x, pt.y)) {
          dragging = true;
          movedDist = 0;
          dragOffX = pt.x - lidX;
          dragOffY = pt.y - lidY;
          cv.setPointerCapture(e.pointerId);
          cv.style.cursor = 'grabbing';
        }
      });
      cv.addEventListener('pointermove', e => {
        const pt = ptFromEvent(e);
        if (!dragging) {
          cv.style.cursor = hitLid(pt.x, pt.y) ? 'grab' : 'default';
          return;
        }
        const nx = clamp(pt.x - dragOffX, 8, W - curLidW - 8);
        const ny = clamp(pt.y - dragOffY, 32, potBot - 40);
        movedDist += Math.hypot(nx - lidX, ny - lidY);
        lidX = nx;
        lidY = ny;
      });
      cv.addEventListener('pointerup', e => {
        if (!dragging) return;
        dragging = false;
        cv.style.cursor = 'grab';
        try { cv.releasePointerCapture(e.pointerId); } catch (_) {}
        if (movedDist < 6) {
          // Simple click toggles the lid smoothly
          setLidState(!lidOn);
        } else {
          const closeToPot = Math.abs((lidX + curLidW / 2) - potMidX) < 120 && lidY < potTop + 65;
          setLidState(closeToPot);
        }
      });

      cardHost.querySelector('#c2CondBtn')?.addEventListener('click', () => {
        setLidState(!lidOn);
      });
      cardHost.querySelector('#c2CondZoomBtn')?.addEventListener('click', () => {
        potZoom = potZoom === 'in' ? 'out' : 'in';
        const zb = cardHost.querySelector('#c2CondZoomBtn');
        if (zb) zb.textContent = potZoom === 'in' ? '🔭 Zoom Out' : '🔬 Zoom In';
      });

      function stepSim(dt, ts) {
        // Smoothly glide lid to snapped spot (or side rack) when not dragging
        if (!dragging) {
          const tx = lidOn ? lidRestX : lidParkX;
          const ty = lidOn ? lidRestY : lidParkY;
          const tw = lidOn ? lidW : lidParkW;
          lidX += (tx - lidX) * Math.min(1, dt * 10);
          lidY += (ty - lidY) * Math.min(1, dt * 10);
          curLidW += (tw - curLidW) * Math.min(1, dt * 10);
        } else {
          // Smoothly widen to full pot width while dragging near pot
          curLidW += (lidW - curLidW) * Math.min(1, dt * 10);
        }

        // Spawn boiling bubbles & rising steam
        spawnT += dt;
        if (spawnT > 0.11) {
          spawnT = 0;
          if (steams.length < 34) {
            steams.push({
              x: potL + 22 + Math.random() * (potW - 44),
              y: waterTop - 4,
              vx: (Math.random() - 0.5) * 44,
              vy: -95 - Math.random() * 55,
              r: 4.5,
              alpha: 1
            });
          }
          if (bubbles.length < 18) {
            bubbles.push({
              x: potL + 18 + Math.random() * (potW - 36),
              y: potBot - 10,
              r: 3 + Math.random() * 4.5,
              vy: -38 - Math.random() * 28
            });
          }
        }

        bubbles.forEach(b => { b.y += b.vy * dt; b.x += Math.sin(ts * 0.008 + b.y) * 0.35; });
        bubbles = bubbles.filter(b => b.y > waterTop + 2);

        const lidBottom = lidY + lidH;
        const underLidActive = lidOn && Math.abs(lidY - lidRestY) < 18 && Math.abs(lidX - lidRestX) < 35;

        steams.forEach(s => {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          // Bounce gently off inner pot walls while inside the pot
          if (s.y > potTop) {
            if (s.x < potL + 10) { s.x = potL + 10; s.vx = Math.abs(s.vx); }
            if (s.x > potR - 10) { s.x = potR - 10; s.vx = -Math.abs(s.vx); }
          }
          // Check hit on cool lid underside (even while dragging over the pot!)
          if (s.y - s.r <= lidBottom + 4 && s.y + s.r >= lidY - 2 && s.x >= lidX + 10 && s.x <= lidX + curLidW - 10 && s.vy < 0) {
            // Stick to the underside of the lid & merge with nearby drops!
            s.gone = true;
            stuckCount++;
            const near = drops.find(d => Math.abs(d.x - s.x) < 20 && d.mass < 4);
            if (near) {
              near.mass += 1;
              near.x = (near.x * 0.7 + s.x * 0.3);
              near.flash = 0.45;
              // When drop grows heavy (mass >= 4), detach and fall back into pot!
              if (near.mass >= 4) {
                falling.push({ x: near.x, y: lidBottom + 8, vy: 45, r: 8.5 });
                near.dropOut = true;
              }
            } else {
              drops.push({ x: clamp(s.x, lidX + 22, lidX + curLidW - 22), y: lidBottom + 4, mass: 1, flash: 0.45 });
            }
          } else if (underLidActive && s.y < potTop) {
            s.vy = Math.abs(s.vy) * 0.5;
          } else if (!lidOn && s.y < potTop - 16) {
            // Escaping steam spreads & fades into kitchen air
            s.vx += (Math.random() - 0.5) * 35 * dt;
            s.alpha -= dt * 0.48;
          }
        });
        steams = steams.filter(s => !s.gone && s.y > -20 && s.alpha > 0.05);
        drops = drops.filter(d => !d.dropOut);
        drops.forEach(d => {
          d.flash = Math.max(0, (d.flash || 0) - dt);
          // Slow drift along curved underside toward nearest neighbor
          d.x = clamp(d.x + Math.sin(ts * 0.002 + d.x) * 4 * dt, lidX + 22, lidX + curLidW - 22);
        });

        // Falling condensed drops accelerate with gravity back into the boiling pot
        falling.forEach(f => {
          f.vy += 420 * dt;
          f.y += f.vy * dt;
          if (f.y >= waterTop + 2) {
            f.done = true;
            dripCount++;
            splashes.push({ x: clamp(f.x, potL + 16, potR - 16), r: 3, alpha: 0.9 });
          }
        });
        falling = falling.filter(f => !f.done);

        splashes.forEach(sp => { sp.r += 42 * dt; sp.alpha -= dt * 1.8; });
        splashes = splashes.filter(sp => sp.alpha > 0.04);

        const stuckEl = cardHost.querySelector('#c2StuckNum');
        const dripEl = cardHost.querySelector('#c2DripNum');
        if (stuckEl) stuckEl.textContent = String(drops.reduce((a, d) => a + d.mass, 0));
        if (dripEl) dripEl.textContent = String(dripCount);
      }

      function drawSim(ts) {
        // Warm kitchen wall & counter background
        ctx2.fillStyle = '#0f2230';
        ctx2.fillRect(0, 0, W, H);
        // Subtle header strip
        ctx2.fillStyle = '#fef3c7';
        ctx2.font = 'bold 13px system-ui, sans-serif';
        ctx2.textAlign = 'left';
        ctx2.fillText('Boiling Pot · 105 °C', 16, 24);
        ctx2.textAlign = 'right';
        ctx2.fillStyle = lidOn ? '#7dd3fc' : '#fdba74';
        ctx2.fillText(lidOn ? '❄️ Cool Lid ON — Condensing!' : '💨 Lid OFF — Steam Escaping', W - 16, 24);

        // Countertop & glowing electric burner ring
        ctx2.fillStyle = '#292524';
        ctx2.fillRect(0, potBot + 10, W, H - potBot);
        ctx2.fillStyle = '#f97316';
        ctx2.shadowColor = '#fb923c';
        ctx2.shadowBlur = 14;
        ctx2.beginPath();
        ctx2.roundRect(potL + 16, potBot + 2, potW - 32, 10, 5);
        ctx2.fill();
        ctx2.shadowBlur = 0;

        // Rising heat ripples under pot
        ctx2.strokeStyle = 'rgba(251, 146, 60, 0.55)';
        ctx2.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const hx = potL + 38 + i * 48;
          const off = Math.sin(ts * 0.008 + i) * 3;
          ctx2.beginPath();
          ctx2.moveTo(hx, potBot + 2);
          ctx2.quadraticCurveTo(hx + off, potBot - 6, hx - off, potBot - 12);
          ctx2.stroke();
        }

        // Cool Lid Rack stand on the right side
        ctx2.fillStyle = '#334155';
        ctx2.strokeStyle = '#64748b';
        ctx2.lineWidth = 2;
        ctx2.beginPath();
        ctx2.roundRect(lidParkX - 4, lidParkY + lidH, lidParkW + 8, 8, 4);
        ctx2.fill();
        ctx2.stroke();
        ctx2.fillStyle = '#94a3b8';
        ctx2.font = 'bold 10px system-ui, sans-serif';
        ctx2.textAlign = 'center';
        ctx2.fillText('Cool Lid Shelf', lidParkX + lidParkW / 2, lidParkY + lidH + 22);

        // Pot side handles
        ctx2.fillStyle = '#1e293b';
        ctx2.strokeStyle = '#64748b';
        ctx2.lineWidth = 3;
        ctx2.beginPath();
        ctx2.roundRect(potL - 22, potTop + 26, 24, 14, 6);
        ctx2.roundRect(potR - 2, potTop + 26, 24, 14, 6);
        ctx2.fill();
        ctx2.stroke();

        // Pot interior background (cutaway X-ray view so students see inside!)
        ctx2.fillStyle = '#1e3a4c';
        ctx2.beginPath();
        ctx2.roundRect(potL, potTop, potW, potBot - potTop, [0, 0, 18, 18]);
        ctx2.fill();

        // Boiling water pool at bottom of pot
        const wGrad = ctx2.createLinearGradient(0, waterTop, 0, potBot);
        wGrad.addColorStop(0, '#0ea5e9');
        wGrad.addColorStop(1, '#0369a1');
        ctx2.fillStyle = wGrad;
        ctx2.beginPath();
        ctx2.roundRect(potL + 2, waterTop, potW - 4, potBot - waterTop - 2, [4, 4, 16, 16]);
        ctx2.fill();
        // Gentle waving surface line
        ctx2.strokeStyle = '#bae6fd';
        ctx2.lineWidth = 2.5;
        ctx2.beginPath();
        for (let x = potL + 4; x <= potR - 4; x += 12) {
          const wy = waterTop + Math.sin(ts * 0.008 + x * 0.08) * 2.2;
          if (x === potL + 4) ctx2.moveTo(x, wy); else ctx2.lineTo(x, wy);
        }
        ctx2.stroke();

        // Bubbles inside boiling water
        bubbles.forEach(b => {
          ctx2.fillStyle = 'rgba(224, 242, 254, 0.72)';
          ctx2.beginPath();
          ctx2.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx2.fill();
        });

        // Splash rings when heavy drops fall back into pot
        splashes.forEach(sp => {
          ctx2.strokeStyle = `rgba(186, 230, 253, ${sp.alpha.toFixed(2)})`;
          ctx2.lineWidth = 2;
          ctx2.beginPath();
          ctx2.ellipse(sp.x, waterTop + 2, sp.r, sp.r * 0.28, 0, 0, Math.PI * 2);
          ctx2.stroke();
        });

        // Steel pot rim & walls
        ctx2.strokeStyle = '#cbd5e1';
        ctx2.lineWidth = 6;
        ctx2.beginPath();
        ctx2.moveTo(potL, potTop);
        ctx2.lineTo(potL, potBot - 16);
        ctx2.quadraticCurveTo(potL, potBot, potL + 16, potBot);
        ctx2.lineTo(potR - 16, potBot);
        ctx2.quadraticCurveTo(potR, potBot, potR, potBot - 16);
        ctx2.lineTo(potR, potTop);
        ctx2.stroke();
        // Top rim lip
        ctx2.strokeStyle = '#e2e8f0';
        ctx2.lineWidth = 4;
        ctx2.beginPath();
        ctx2.moveTo(potL - 6, potTop);
        ctx2.lineTo(potL + 10, potTop);
        ctx2.moveTo(potR - 10, potTop);
        ctx2.lineTo(potR + 6, potTop);
        ctx2.stroke();

        // Steam view: Zoom Out = puffy clouds, Zoom In = fast individual particles with trails!
        if (potZoom === 'out') {
          steams.forEach(s => {
            ctx2.save();
            ctx2.globalAlpha = clamp(s.alpha * 0.28, 0, 0.34);
            ctx2.fillStyle = '#e0f2fe';
            ctx2.beginPath();
            ctx2.arc(s.x, s.y, s.r * 3.8, 0, Math.PI * 2);
            ctx2.fill();
            ctx2.restore();
          });
        } else {
          steams.forEach(s => {
            ctx2.save();
            ctx2.globalAlpha = clamp(s.alpha, 0, 1);
            ctx2.strokeStyle = 'rgba(224, 242, 254, 0.55)';
            ctx2.lineWidth = 1.6;
            ctx2.beginPath();
            ctx2.moveTo(s.x, s.y);
            ctx2.lineTo(s.x - s.vx * 0.08, s.y - s.vy * 0.08);
            ctx2.stroke();
            ctx2.fillStyle = '#7dd3fc';
            ctx2.beginPath();
            ctx2.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx2.fill();
            ctx2.restore();
          });
        }

        // Dashed drop target outline when lid is OFF
        if (!lidOn && !dragging) {
          ctx2.save();
          ctx2.setLineDash([6, 5]);
          ctx2.strokeStyle = 'rgba(125, 211, 252, 0.58)';
          ctx2.lineWidth = 2;
          ctx2.beginPath();
          ctx2.roundRect(lidRestX, lidRestY + 2, lidW, lidH - 2, 6);
          ctx2.stroke();
          ctx2.fillStyle = '#bae6fd';
          ctx2.font = 'bold 11px system-ui, sans-serif';
          ctx2.textAlign = 'center';
          ctx2.fillText('← Drag lid onto pot rim', potMidX + 6, potTop - 32);
          ctx2.restore();
        }

        // Draggable Cool Metal Lid (with frosty blue underside + wooden knob)
        ctx2.save();
        const lidGrad = ctx2.createLinearGradient(0, lidY - 8, 0, lidY + lidH);
        lidGrad.addColorStop(0, '#e0f2fe');
        lidGrad.addColorStop(0.55, '#93c5fd');
        lidGrad.addColorStop(1, '#3b82f6');
        ctx2.fillStyle = lidGrad;
        ctx2.strokeStyle = '#1e3a8a';
        ctx2.lineWidth = 2.5;
        ctx2.beginPath();
        ctx2.moveTo(lidX, lidY + lidH);
        ctx2.quadraticCurveTo(lidX + curLidW / 2, lidY - 10, lidX + curLidW, lidY + lidH);
        ctx2.closePath();
        ctx2.fill();
        ctx2.stroke();

        // Frosty cold bottom lip
        ctx2.fillStyle = '#bae6fd';
        ctx2.fillRect(lidX + 4, lidY + lidH - 4, curLidW - 8, 5);

        // Wooden handle knob on top
        ctx2.fillStyle = '#92400e';
        ctx2.strokeStyle = '#451a03';
        ctx2.lineWidth = 2;
        ctx2.beginPath();
        ctx2.roundRect(lidX + curLidW / 2 - 22, lidY - 14, 44, 14, 7);
        ctx2.fill();
        ctx2.stroke();

        // Label on lid
        ctx2.fillStyle = '#0f172a';
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.textAlign = 'center';
        ctx2.fillText(lidOn ? '❄️ COOL LID' : '❄️ Drag me!', lidX + curLidW / 2, lidY + lidH - 7);
        ctx2.restore();

        // Hanging condensed drops stuck to the underside of the lid
        drops.forEach(d => {
          const r = 4.2 + d.mass * 1.45;
          const dy = lidY + lidH + r * 0.65;
          ctx2.save();
          if ((d.flash || 0) > 0) {
            ctx2.shadowColor = '#bae6fd';
            ctx2.shadowBlur = 10;
          }
          // Teardrop shape hanging down
          ctx2.fillStyle = d.mass >= 3 ? '#0284c7' : '#38bdf8';
          ctx2.strokeStyle = '#e0f2fe';
          ctx2.lineWidth = 1.4;
          ctx2.beginPath();
          ctx2.moveTo(d.x, lidY + lidH - 1);
          ctx2.quadraticCurveTo(d.x + r, dy, d.x, dy + r * 0.85);
          ctx2.quadraticCurveTo(d.x - r, dy, d.x, lidY + lidH - 1);
          ctx2.closePath();
          ctx2.fill();
          ctx2.stroke();
          ctx2.restore();
        });

        // Falling heavy condensed water drops
        falling.forEach(f => {
          ctx2.fillStyle = '#0284c7';
          ctx2.strokeStyle = '#e0f2fe';
          ctx2.lineWidth = 1.2;
          ctx2.beginPath();
          ctx2.ellipse(f.x, f.y, f.r * 0.68, f.r * 1.15, 0, 0, Math.PI * 2);
          ctx2.fill();
          ctx2.stroke();
        });

        // Pot label at bottom
        ctx2.fillStyle = '#fef3c7';
        ctx2.font = 'bold 11px system-ui, sans-serif';
        ctx2.textAlign = 'center';
        ctx2.fillText('Liquid water (boiling into steam)', potMidX, potBot - 10);
      }

      function loop(ts) {
        if (destroyed) return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;
        stepSim(dt, ts);
        drawSim(ts);
        raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop);
      activeCleanup.push(() => { destroyed = true; if (raf) cancelAnimationFrame(raf); });
      SC._condenseCtrl = { setLidState, isLidOn: () => lidOn, getDrips: () => dripCount, getStuck: () => drops.reduce((a, d) => a + d.mass, 0) };

      SC.ui.renderTapSentence(cardHost.querySelector('#c2K3Host'), {
        id: 'c2_k3',
        prompt: 'Tap the sentence that correctly explains why water drops form on a cold pot lid:',
        sentences: [
          'Fast steam particles hit the cool lid, slow down, and pull back together into liquid water drops.',
          'The cold metal lid creates brand-new water particles out of thin metal when heated.',
          'Steam particles freeze into solid ice cubes the moment they touch any lid.',
          'Liquid water jumps out of the pot because the lid pushes heat into the steam.'
        ],
        answer: 0,
        hint: 'When steam touches something cold, do the particles speed up or slow down?',
        why: 'Exactly! Cooling slows gas particles down so their attraction pulls them back into liquid drops.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 2);
    }

    /* Card 4: The Flat-Step Heating Curve */
    function renderCard4Curve(cardHost) {
      const curPt = HEAT_CURVE_POINTS.find(p => p.min === st.curveMin) || HEAT_CURVE_POINTS[0];
      cardHost.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Slide the stove timer from <span class="sc-kw">0 min to 12 min</span>! Watch what happens to the graph while the ice melts (0 °C) and while the water boils (100 °C).')}
          <div class="sc-bench">
            <div>
              <p style="margin:0 0 6px;font-weight:800">1. Step through the heating timer (0 to 12 min):</p>
              <div class="sc-slider-row">
                <input type="range" id="c2CurveR" min="0" max="12" step="2" value="${st.curveMin}">
                <input type="number" class="sc-num-input" id="c2CurveN" min="0" max="12" step="2" value="${st.curveMin}">
                <span style="font-weight:800">min</span>
              </div>
              <div class="sc-toggle-row">
                ${HEAT_CURVE_POINTS.map(p => `<button type="button" class="btn mini ${st.curveMin === p.min ? 'primary' : ''}" data-cmin="${p.min}">${p.min}m (${p.temp}°C)</button>`).join('')}
              </div>
              <div class="sc-chalkboard" style="margin-top:10px">
                <h3>Minute ${curPt.min} · ${curPt.temp} °C · ${esc(curPt.state)}</h3>
                <p style="margin:6px 0 0;font-size:.94rem">${esc(curPt.note)}</p>
              </div>
              <canvas id="c2CurveXray" class="sc-canvas" width="440" height="190" style="margin-top:10px"></canvas>
            </div>
            <div>
              <canvas id="c2CurveCanvas" class="sc-canvas" width="460" height="305" style="cursor:default"></canvas>
              <div style="font-size:.84rem;color:var(--muted);margin-top:6px">Look at the two yellow bands! The stove stays ON, yet the temperature line goes completely FLAT while changing state.</div>
            </div>
          </div>
          <div id="c2K4Host"></div>
        </div>
      `;

      drawHeatingCurve(cardHost.querySelector('#c2CurveCanvas'), st.curveMin);
      const engine = WAB.particles.create(cardHost.querySelector('#c2CurveXray'), {
        substance: 'water',
        temp: curPt.temp,
        showSpeedTrails: true,
        showAttractions: curPt.temp <= 0
      });
      activeCleanup.push(() => engine && engine.destroy());
      SC._activeEngine = engine;

      function setMin(m) {
        const snapped = Math.round(clamp(Number(m) || 0, 0, 12) / 2) * 2;
        st.curveMin = snapped;
        if (snapped >= 10 && !st.curveExplored) {
          st.curveExplored = true;
          journal && journal.addRun({
            title: 'Heating Curve of Water',
            sentence: 'Tracked ice from −10 °C to steam at 115 °C and saw two flat steps at 0 °C (melting) and 100 °C (boiling).',
            chips: ['Flat at 0 °C', 'Flat at 100 °C']
          });
        }
        save();
        maybeAwardBadge();
        render();
      }

      cardHost.querySelector('#c2CurveR')?.addEventListener('change', e => setMin(e.target.value));
      cardHost.querySelector('#c2CurveN')?.addEventListener('change', e => setMin(e.target.value));
      cardHost.querySelectorAll('[data-cmin]').forEach(b => b.addEventListener('click', () => setMin(b.dataset.cmin)));

      SC.ui.renderTapSentence(cardHost.querySelector('#c2K4Host'), {
        id: 'c2_k4',
        prompt: 'Tap the sentence that explains WHY the heating graph goes flat at 0 °C while ice melts:',
        sentences: [
          'The stove heat is busy loosening the pull between ice particles, so temperature pauses until melting finishes.',
          'The stove accidentally switches off every time water reaches 0 °C or 100 °C.',
          'Ice blocks the thermometer so it stops working until all the water turns into steam.',
          'Heat disappears into empty space whenever ice starts turning into liquid water.'
        ],
        answer: 0,
        hint: 'Check Minute 4 on the chalkboard above! Where is the stove’s heat going while ice melts?',
        why: 'Brilliant! During a state change, heat loosens particle attraction instead of raising the temperature.'
      }, store, () => { maybeAwardBadge(); render(); });

      cardFooter(cardHost, 3);
    }

    /* ---------------- STAGE 2: CHALLENGE (Sketch the Heating Curve!) ---------------- */
    function renderChallenge(body) {
      SC.ui.renderStepProgress(host.querySelector('#c2ProgBar'), [
        { label: 'Sketch the 6 points', done: st.sketchChecked }
      ], 'Challenge progress');

      const cols = ['0 min\n(Ice)', '2 min\n(Melt start)', '4 min\n(Still melting)', '6 min\n(Warming)', '8 min\n(Boil start)', '10 min\n(Still boiling)'];

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Stove Challenge! Tap each time column on the graph below to <span class="sc-kw">sketch water’s heating curve</span> from −10 °C up to boiling at 100 °C. Don’t forget the two flat steps!')}
          <div class="sc-bench">
            <div>
              <div class="sc-chalkboard">
                <h3>🎯 Your Sketch Targets</h3>
                <ol style="margin:6px 0 0;padding-left:18px;font-size:.92rem;line-height:1.55">
                  <li><strong>0 min:</strong> Start cold below 0 °C (solid ice).</li>
                  <li><strong>2 min &amp; 4 min:</strong> Flat melting step at <strong>0 °C</strong>.</li>
                  <li><strong>6 min:</strong> Warming liquid between 30 °C and 70 °C.</li>
                  <li><strong>8 min &amp; 10 min:</strong> Flat boiling step at <strong>100 °C</strong>.</li>
                </ol>
              </div>
              <div style="margin-top:12px;display:grid;gap:6px">
                ${cols.map((lb, i) => `
                  <div style="display:flex;align-items:center;justify-content:space-between;background:#fffdf5;border:1.5px solid var(--line);border-radius:10px;padding:6px 10px">
                    <span style="font-weight:700;font-size:.88rem">${esc(lb.replace('\n', ' '))}</span>
                    <div style="display:flex;align-items:center;gap:6px">
                      <input type="range" data-skcol="${i}" min="-20" max="120" step="5" value="${st.sketchDots[i]}" style="width:110px">
                      <span style="font-weight:800;min-width:52px;text-align:right" id="c2SkVal-${i}">${st.sketchDots[i]} °C</span>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">
                <button type="button" class="btn primary" id="c2CheckSketch">✓ Check my heating curve</button>
                <button type="button" class="btn" id="c2ResetSketch">↺ Reset dots</button>
                <button type="button" class="btn soft mini lit-help-btn" id="c2CurveHowBtn">? How to do this</button>
              </div>
              ${st.sketchChecked ? `<div class="q-fb ${st.sketchPassed ? 'good' : 'info'}" style="margin-top:10px">
                <strong>Score: ${st.sketchScore} of 4 shape checks!</strong> ${st.sketchPassed
                  ? 'Awesome curve! You nailed both flat steps at 0 °C and 100 °C!'
                  : 'Compare your red dots to the dashed green model curve on the graph — adjust any dot and check again if you like!'}
              </div>` : ''}
            </div>
            <div>
              <canvas id="c2SketchCanvas" class="sc-canvas" width="460" height="320"></canvas>
              <div style="font-size:.9rem;color:#334155;margin-top:6px">Tap directly on any column of the graph OR use the sliders on the left to move each dot!</div>
            </div>
          </div>
          <div class="sc-footer-nav">
            <button type="button" class="btn" id="c2BackLearn">← Back to Learn</button>
            <button type="button" class="btn primary" id="c2ToCheck">Go to 3. Check &amp; Worksheet →</button>
          </div>
        </div>
      `;

      function openHeatingCurveCoach(force) {
        if (!WAB.coach) return null;
        return WAB.coach.open({
          id: 'c2_heating_curve',
          store,
          force,
          kicker: 'QUICK TRY-IT · HEATING CURVE SKETCH',
          title: 'How to sketch water’s two flat steps',
          subtitle: 'Ice melts at 0 °C before warming up — tap where the dot stays flat at 4 min.',
          initialStatus: '👆 Tap the dashed orange circle at <strong>(4 min, 0 °C)</strong> to finish the flat melting step!',
          renderBody: (chHost, api) => {
            let placed = false;
            const paint = () => {
              chHost.innerHTML = `
                <div class="wab-coach-steps">
                  <div class="wab-cstep done"><span>1</span> Start below 0 °C</div>
                  <div class="wab-cstep ${placed ? 'done' : 'cur'}"><span>2</span> Tap flat step at <strong>0 °C</strong></div>
                  <div class="wab-cstep"><span>3</span> Do the same at <strong>100 °C</strong></div>
                </div>
                <div class="wab-coach-demo-box">
                  <div class="wab-gm-grid-wrap">
                    <svg viewBox="0 0 320 190" class="wab-gm-svg" role="img" aria-label="Mini heating curve flat step practice">
                      <line x1="56" y1="22" x2="56" y2="150" stroke="#2b2118" stroke-width="2.5"/>
                      <line x1="56" y1="150" x2="290" y2="150" stroke="#2b2118" stroke-width="2.5"/>
                      <line x1="56" y1="90" x2="290" y2="90" stroke="#e2e8f0" stroke-width="1.5" stroke-dasharray="4 4"/>
                      <line x1="56" y1="36" x2="290" y2="36" stroke="#e2e8f0" stroke-width="1.5"/>
                      <text x="48" y="138" text-anchor="end" font-size="12.5" font-weight="700" fill="#334155">−10 °C</text>
                      <text x="48" y="94" text-anchor="end" font-size="12.5" font-weight="800" fill="#9a3412">0 °C</text>
                      <text x="48" y="40" text-anchor="end" font-size="12.5" font-weight="700" fill="#334155">20 °C</text>
                      <text x="96" y="170" text-anchor="middle" font-size="12.5" font-weight="700" fill="#334155">0 min</text>
                      <text x="176" y="170" text-anchor="middle" font-size="12.5" font-weight="700" fill="#334155">2 min</text>
                      <text x="256" y="170" text-anchor="middle" font-size="12.5" font-weight="700" fill="#334155">4 min</text>
                      <polyline points="96,134 176,90 ${placed ? '256,90' : ''}" fill="none" stroke="#c2410c" stroke-width="3"/>
                      <circle cx="96" cy="134" r="6" fill="#c2410c"/>
                      <circle cx="176" cy="90" r="6" fill="#c2410c"/>
                      <circle id="c2WrongDot" cx="256" cy="40" r="13" fill="rgba(148,163,184,0.16)" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3" style="cursor:pointer"/>
                      <text x="256" y="25" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">20 °C?</text>
                      <circle id="c2RightDot" cx="256" cy="90" r="${placed ? 10 : 14}" fill="${placed ? '#1d7f55' : 'rgba(245,158,11,0.2)'}" stroke="${placed ? '#14532d' : '#c2700c'}" stroke-width="2.5" stroke-dasharray="${placed ? 'none' : '5 3'}" style="cursor:pointer"/>
                      ${placed ? '<circle cx="256" cy="90" r="16" fill="none" stroke="#1d7f55" stroke-width="2.5"/><text x="256" y="118" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d">Flat step ✓</text>' : '<text x="256" y="118" text-anchor="middle" font-size="12" font-weight="800" fill="#9a4f06">0 °C (flat!)</text>'}
                    </svg>
                  </div>
                  ${placed ? '<div class="wab-demo-note good"><strong>Yes!</strong> While ice is still melting, heat loosens the particles instead of raising the temperature — so the curve stays flat at <strong>0 °C</strong> (and later at <strong>100 °C</strong> while boiling!).</div>' : ''}
                </div>`;
              chHost.querySelector('#c2WrongDot')?.addEventListener('click', () => {
                if (placed) return;
                api.setStatus('💡 Careful! At <strong>4 min</strong> the ice is <strong>still melting</strong>, so the temperature stays flat at <strong>0 °C</strong> — tap the orange dot!');
              });
              chHost.querySelector('#c2RightDot')?.addEventListener('click', () => {
                placed = true;
                api.setDone(true, '✅ Nailed the flat step! Now sketch all 6 dots — press <strong>Got it — start!</strong>');
                paint();
              });
            };
            paint();
          }
        });
      }
      body.querySelector('#c2CurveHowBtn')?.addEventListener('click', () => openHeatingCurveCoach(true));
      if (!st.sketchChecked && body.isConnected) setTimeout(() => { if (body.isConnected) openHeatingCurveCoach(false); }, 120);

      const cv = cardHostOr(body, '#c2SketchCanvas');
      const padL = 52, padR = 20, padT = 22, padB = 42;
      const pw = cv.width - padL - padR, ph = cv.height - padT - padB;
      const colX = i => padL + ((i + 0.5) / 6) * pw;
      const valY = t => padT + (1 - (t - (-20)) / 140) * ph;
      const yToVal = y => Math.round(clamp(-20 + (1 - (y - padT) / ph) * 140, -20, 120) / 5) * 5;

      function paintSketch() {
        const c = cv.getContext('2d');
        c.fillStyle = '#fffdf7';
        c.fillRect(0, 0, cv.width, cv.height);

        // Grid
        c.strokeStyle = '#e6dcc8';
        c.lineWidth = 1;
        [-20, 0, 20, 40, 60, 80, 100, 120].forEach(t => {
          const y = valY(t);
          c.beginPath(); c.moveTo(padL, y); c.lineTo(cv.width - padR, y); c.stroke();
          c.fillStyle = (t === 0 || t === 100) ? '#9a3412' : '#5c5044';
          c.font = (t === 0 || t === 100) ? 'bold 11px system-ui' : '10px system-ui';
          c.textAlign = 'right';
          c.fillText(`${t}°C`, padL - 6, y + 4);
        });
        for (let i = 0; i < 6; i++) {
          const x = colX(i);
          c.beginPath(); c.moveTo(x, padT); c.lineTo(x, padT + ph); c.stroke();
          c.fillStyle = '#5c5044';
          c.font = 'bold 11px system-ui';
          c.textAlign = 'center';
          c.fillText(`${i * 2}m`, x, padT + ph + 18);
        }
        // Axes
        c.strokeStyle = '#241c15';
        c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(padL, padT); c.lineTo(padL, padT + ph); c.lineTo(cv.width - padR, padT + ph); c.stroke();

        // Model curve if checked
        if (st.sketchChecked) {
          const model = [-10, 0, 0, 50, 100, 100];
          c.save();
          c.setLineDash([6, 5]);
          c.strokeStyle = '#1f7a4c';
          c.lineWidth = 3;
          c.beginPath();
          model.forEach((v, i) => {
            if (i === 0) c.moveTo(colX(i), valY(v));
            else c.lineTo(colX(i), valY(v));
          });
          c.stroke();
          c.restore();
        }

        // Student curve
        c.strokeStyle = '#d94e34';
        c.lineWidth = 3.5;
        c.beginPath();
        st.sketchDots.forEach((v, i) => {
          if (i === 0) c.moveTo(colX(i), valY(v));
          else c.lineTo(colX(i), valY(v));
        });
        c.stroke();

        st.sketchDots.forEach((v, i) => {
          c.beginPath();
          c.arc(colX(i), valY(v), 7.5, 0, Math.PI * 2);
          c.fillStyle = '#d94e34';
          c.fill();
          c.strokeStyle = '#241c15';
          c.lineWidth = 2;
          c.stroke();
        });
      }
      paintSketch();

      cv.addEventListener('pointerdown', e => {
        const rect = cv.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (cv.width / rect.width);
        const y = (e.clientY - rect.top) * (cv.height / rect.height);
        let best = 0, bestD = 1e9;
        for (let i = 0; i < 6; i++) {
          const d = Math.abs(x - colX(i));
          if (d < bestD) { bestD = d; best = i; }
        }
        const nv = yToVal(y);
        st.sketchDots[best] = nv;
        const sl = body.querySelector(`[data-skcol="${best}"]`);
        const lb = body.querySelector(`#c2SkVal-${best}`);
        if (sl) sl.value = nv;
        if (lb) lb.textContent = `${nv} °C`;
        save();
        paintSketch();
      });

      body.querySelectorAll('[data-skcol]').forEach(sl => sl.addEventListener('input', () => {
        const idx = Number(sl.dataset.skcol);
        st.sketchDots[idx] = Number(sl.value);
        const lb = body.querySelector(`#c2SkVal-${idx}`);
        if (lb) lb.textContent = `${st.sketchDots[idx]} °C`;
        save();
        paintSketch();
      }));

      body.querySelector('#c2CheckSketch')?.addEventListener('click', () => {
        const d = st.sketchDots;
        const c1 = d[0] < 0;
        const c2 = Math.abs(d[1] - 0) <= 5 && Math.abs(d[2] - 0) <= 5 && Math.abs(d[1] - d[2]) <= 5;
        const c3 = d[3] >= 25 && d[3] <= 75;
        const c4 = Math.abs(d[4] - 100) <= 5 && Math.abs(d[5] - 100) <= 5 && Math.abs(d[4] - d[5]) <= 5;
        st.sketchScore = [c1, c2, c3, c4].filter(Boolean).length;
        st.sketchChecked = true;
        st.sketchPassed = st.sketchScore === 4;
        journal && journal.addRun({
          title: 'Heating Curve Sketch Challenge',
          sentence: `Sketched water's heating curve (${st.sketchScore}/4 shape checks matched: start below 0 °C, flat at 0 °C, warming liquid, flat at 100 °C).`,
          chips: [`${st.sketchScore}/4 checks`, 'Heating curve']
        });
        save();
        render();
      });
      body.querySelector('#c2ResetSketch')?.addEventListener('click', () => {
        st.sketchDots = [20, 20, 20, 20, 20, 20];
        st.sketchChecked = false;
        st.sketchPassed = false;
        save();
        render();
      });
      body.querySelector('#c2BackLearn')?.addEventListener('click', () => { st.stage = 'learn'; save(); render(); });
      body.querySelector('#c2ToCheck')?.addEventListener('click', () => { st.stage = 'check'; save(); render(); });
    }

    function cardHostOr(parent, sel) { return parent.querySelector(sel); }

    /* ---------------- STAGE 3: CHECK & WORKSHEET ---------------- */
    function renderCheck(body) {
      let earned = 0, avail = 0, doneCount = 0;
      CHECK_QUESTIONS.forEach(q => {
        avail += WAB.questions.qMarks(q);
        const qst = store.get(`c2q.${q.id}`, {});
        if (qst.locked) { earned += (qst.earned || 0); doneCount++; }
      });
      const allDone = doneCount === CHECK_QUESTIONS.length;

      WAB.flow.renderProgressBar(host.querySelector('#c2ProgBar'), CHECK_QUESTIONS.map((q, i) => ({
        label: `Q${i + 1}`,
        targetId: `qcard-${q.id}`,
        done: !!store.get(`c2q.${q.id}.locked`, false)
      })));

      body.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pip', 'Time for your <strong>Class 2 Check</strong>! You get one go per question, so read carefully before pressing Check. When you finish, press <strong>Make my worksheet</strong> at the bottom to save your PDF for Toddle.')}
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:10px 0">
            <div style="font-weight:800;font-size:1.02rem">Points so far: <span style="color:var(--accent)">${earned} of ${avail}</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" id="c2MakeWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn" id="c2BlankWsBtn">🖨️ Blank copy</button>
            </div>
          </div>
          <div id="c2LevelSlot"></div>
        </div>
        <div id="c2QList"></div>
      `;

      scaffold.renderPicker(body.querySelector('#c2LevelSlot'), {
        title: 'Choose your Challenge Level (optional for writing help)',
        subtitle: 'Pick how much writing support you want on the Explain question below.',
        allowChange: true
      });

      const qList = body.querySelector('#c2QList');
      CHECK_QUESTIONS.forEach(q => {
        qList.appendChild(WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'c2q',
          scaffold,
          onUpdate: () => { save(); renderCheck(body); }
        }));
      });

      const onMakePdf = () => SC.ui.handleMakeWorksheetClick(CHECK_QUESTIONS, store, 'c2q', ctx.identity, onOpenWorksheet);
      const onBlank = () => onOpenWorksheet('blank');
      body.querySelector('#c2MakeWsBtn')?.addEventListener('click', onMakePdf);
      body.querySelector('#c2BlankWsBtn')?.addEventListener('click', onBlank);
      SC.ui.renderCheckBottomBar(body, {
        allDone, doneCount, totalCount: CHECK_QUESTIONS.length, earned, avail, onMakePdf, onBlank
      });
    }

    render();
    return {
      destroy: cleanup,
      getStepsForWorksheet() {
        return [
          { label: 'Melt & Re-freeze Butter', done: cardDone(0) },
          { label: 'Evaporating & Boiling Water', done: cardDone(1) },
          { label: 'Cooling & Condensing', done: cardDone(2) },
          { label: 'Flat-Step Heating Curve', done: cardDone(3) },
          { label: 'Challenge: Sketch the Heating Curve', done: challengeAllDone() }
        ];
      }
    };
  }

  SC.classes.class2_stove = {
    meta: SC.CLASSES_META[1],
    questions: CHECK_QUESTIONS,
    render: renderClass2,
    qPrefix: 'c2q',
    stateKey: 'c2.state'
  };
})(window);
