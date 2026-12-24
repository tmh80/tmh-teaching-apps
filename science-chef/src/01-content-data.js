/* ==========================================================================
   Science Chef Academy — Content Data, Grade 6 Glossary & UI Helpers
   All student-facing wording follows the Grade 6 Language Charter:
   short sentences, everyday words first, international English.
   Exposes window.SC
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  const ART = global.SC_ART || {};

  function art(key) {
    return ART[key] || '';
  }

  /* ---- Grade 6 Friendly Glossary (one short sentence each) ---- */
  const GLOSSARY = {
    'matter': 'Anything that has mass and takes up space — solids, liquids, and gases.',
    'particle': 'A tiny piece that makes up all matter — far too small to see with your eyes.',
    'particle theory': 'Five science rules that explain how tiny particles make solids, liquids, and gases behave.',
    'empty space': 'Nothing at all between particles — not air, not water, just empty space.',
    'attraction': 'The pull between particles that holds them together, a bit like tiny magnets.',
    'solid': 'Matter with a fixed shape and a fixed volume, whose particles wiggle in neat rows.',
    'liquid': 'Matter with a fixed volume that pours to fit its bowl, whose particles slide past each other.',
    'gas': 'Matter with no fixed shape or volume that spreads out to fill all the space it has.',
    'shape': 'The outline or form of an object or food.',
    'volume': 'How much space something takes up (measured in mL or cm³).',
    'fixed': 'Stays the same — does not change on its own.',
    'unfixed': 'Changes easily to match the container or space.',
    'compress': 'To squish something into a smaller space by pushing its particles closer together.',
    'wiggle': 'Tiny back-and-forth movement in place — even frozen ice particles keep wiggling!',
    'heat': 'Energy added to food that makes its particles move faster.',
    'temperature': 'A measurement in degrees Celsius (°C) linked to how fast particles are moving.',
    'melt': 'When a solid warms up and turns into a liquid as its particles start sliding past each other.',
    'freeze': 'When a liquid cools down and turns into a solid as its particles lock into rows.',
    'evaporate': 'When fast liquid particles at the surface escape into the air as a gas.',
    'boil': 'When a liquid gets hot enough (100 °C for water) for gas bubbles to form all through it.',
    'condense': 'When gas particles cool down, slow down, and pull back together into liquid drops.',
    'physical change': 'A change in shape, state, or mixing that makes NO new substance (particles stay the same).',
    'chemical change': 'A change where particles break apart and snap together into brand-new substances.',
    'reversible': 'Easy to undo back to the starting food, like melting and re-freezing butter.',
    'irreversible': 'Cannot be turned back into the starting food because new substances were made.',
    'dissolve': 'When solid particles (like sugar) spread out evenly into the spaces between liquid particles.',
    'mixture': 'Two or more foods mixed together without turning into new substances.',
    'mass': 'How much matter is in something, measured in grams (g) on a kitchen scale.',
    'baking soda': 'A white kitchen powder that fizzes when it meets a sour liquid. (Called bicarbonate of soda in the UK.)',
    'baking powder': 'A white kitchen powder that already has baking soda AND a dry sour partner mixed inside.',
    'sour liquid': 'A tangy kitchen liquid like lemon juice or vinegar that reacts with baking soda.',
    'carbon dioxide': 'A colourless gas (CO₂) made when baking soda reacts with a sour liquid, or by yeast.',
    'yeast': 'Tiny living helpers that eat warm sugar and slowly make carbon dioxide gas bubbles in dough.',
    'oxygen': 'A gas in the air that can react with cut apples (making them brown) or wet iron (making rust).',
    'rust': 'Flaky orange new substance made when iron reacts with air and water.',
    'char': 'Turning food black when too much heat breaks it into new substances like black carbon.',
    'reactant': 'A starting ingredient before a chemical change happens.',
    'product': 'A brand-new substance made during a chemical change.',
    'fair test': 'A kitchen test where you change only ONE thing and keep everything else the same.',
    'independent variable': 'The ONE thing you choose to change in a fair test.',
    'dependent variable': 'The thing you measure to see what happened in your test.',
    'control variable': 'Something you keep the same in every trial so your test stays fair.',
    'mould': 'A shaped tray used to hold melted chocolate or jelly as it cools. (Spelled mold in the US.)',
    'evidence': 'Observations or measurements from your tests that back up your answer.',
    'water vapour': 'Invisible water gas floating in the air after liquid water evaporates or boils.',
    'curdle': 'When liquid milk reacts with a sour liquid and forms new solid white clumps (curds).',
    'scatter graph': 'A graph with numbers on both axes used to spot a pattern between two measurements.',
    'curve of best fit': 'A smooth curved line drawn through the middle of plotted points to show a trend.'
  };

  /* ---- 8 Targeted Grade 6 Misconceptions (from Master Plan) ---- */
  const MISCONCEPTIONS = [
    { id: 'M1', name: 'There is air or water in the empty spaces between particles', classes: [1, 3] },
    { id: 'M2', name: 'Particles themselves melt, soften, or swell up when heated', classes: [1, 2, 6] },
    { id: 'M3', name: 'Particles in a solid are completely frozen still', classes: [1, 2] },
    { id: 'M4', name: 'Dissolving makes sugar or salt disappear forever', classes: [3, 6] },
    { id: 'M5', name: 'Any change caused by heat is a chemical change', classes: [2, 4] },
    { id: 'M6', name: 'Chemical changes always need heat or fire', classes: [5, 6] },
    { id: 'M7', name: 'All bubbles in a liquid mean it is boiling', classes: [2, 5, 6] },
    { id: 'M8', name: 'A colour change or mixing always means a chemical change', classes: [3, 4, 6] }
  ];

  /* ---- The 5 Rules of Particle Theory (Grade 6 friendly) ---- */
  const PARTICLE_RULES = [
    'Everything is made of tiny particles — way too small to see.',
    'There is empty space between particles — not air, not water, just nothing!',
    'Particles are always moving — even frozen ice particles wiggle in place.',
    'Heat makes particles move faster. Cooling slows them down.',
    'Particles pull on (attract) each other — strongest in solids, medium in liquids, broken in gases.'
  ];

  /* ---- All 6 Academy Classes Metadata (Map Hotspots match kitchen-map.webp) ---- */
  const CLASSES_META = [
    {
      num: 1,
      id: 'class1_pantry',
      short: 'The Pantry',
      title: 'Class 1 · The Pantry: What Is Matter Made Of?',
      minutes: 25,
      badge: 'badge-pantry',
      mapPos: { x: 17, y: 38 },
      ready: true,
      scaffoldStage: 'Stage 1 · Full Scaffolding (Pull-lines + Empty-space probe ON)',
      goal: 'Tell solids, liquids, and gases apart by shape and volume, and prove the 5 rules of particle theory.',
      vocab: ['matter', 'particle', 'particle theory', 'empty space', 'attraction', 'solid', 'liquid', 'gas', 'shape', 'volume', 'fixed', 'unfixed', 'compress', 'wiggle']
    },
    {
      num: 2,
      id: 'class2_stove',
      short: 'At the Stove',
      title: 'Class 2 · At the Stove: Heat, Speed & Changing State',
      minutes: 25,
      badge: 'badge-stove',
      mapPos: { x: 48, y: 33 },
      ready: true,
      scaffoldStage: 'Stage 1 → 2 · Guided Scaffolding',
      goal: 'Explain melting, freezing, evaporating, and boiling using particle speed and attraction.',
      vocab: ['heat', 'temperature', 'melt', 'freeze', 'evaporate', 'boil', 'condense', 'physical change']
    },
    {
      num: 3,
      id: 'class3_mixing',
      short: 'Mixing Bowl',
      title: 'Class 3 · The Mixing Bowl: Dissolving & Physical Changes',
      minutes: 25,
      badge: 'badge-mixing',
      mapPos: { x: 82, y: 45 },
      ready: true,
      scaffoldStage: 'Stage 2 · Prompted Scaffolding (Predict before peeking)',
      goal: 'Explain dissolving as particles spreading into empty spaces with the same total mass.',
      vocab: ['dissolve', 'mixture', 'mass', 'physical change', 'reversible', 'mould']
    },
    {
      num: 4,
      id: 'class4_grill',
      short: 'Grill & Oven',
      title: 'Class 4 · The Grill & Oven: What Makes a Chemical Change?',
      minutes: 25,
      badge: 'badge-grill',
      mapPos: { x: 16, y: 73 },
      ready: true,
      scaffoldStage: 'Stage 2 · Prompted Scaffolding (Physical vs. Chemical lens)',
      goal: 'Explain what a chemical change is (particles snap into new substances) and test Heat and Air triggers.',
      vocab: ['chemical change', 'irreversible', 'reactant', 'product', 'oxygen', 'char', 'rust']
    },
    {
      num: 5,
      id: 'class5_fizz',
      short: 'The Fizz Lab',
      title: 'Class 5 · The Fizz Lab: Baking Soda, Baking Powder & Cold Reactions',
      minutes: 25,
      badge: 'badge-fizz',
      mapPos: { x: 50, y: 73 },
      ready: true,
      scaffoldStage: 'Stage 3 · Student-Built Particle Models',
      goal: 'Compare baking soda vs. baking powder with water and sour liquids, plus a yeast dough stretch.',
      vocab: ['baking soda', 'baking powder', 'sour liquid', 'carbon dioxide', 'yeast', 'chemical change']
    },
    {
      num: 6,
      id: 'class6_test',
      short: 'Test Kitchen',
      title: 'Class 6 · The Test Kitchen: Fair-Test Cook-Off & Graduation',
      minutes: 28,
      badge: 'badge-test',
      mapPos: { x: 85, y: 73 },
      ready: true,
      scaffoldStage: 'Stage 4 · Independent Explanation',
      goal: 'Plan a fair kitchen test, collect 3 trials, graph the results, and explain changes on your own.',
      vocab: ['fair test', 'independent variable', 'dependent variable', 'control variable', 'evidence']
    }
  ];

  /* ---- Reusable UI Helpers ---- */
  function speechHTML(who, textHTML) {
    const map = {
      pat: { name: 'Chef Pat', img: 'pat-happy', cls: '' },
      patThink: { name: 'Chef Pat', img: 'pat-think', cls: '' },
      pip: { name: 'Sous-Chef Pip', img: 'pip-cheer', cls: 'pip' },
      pipGoggles: { name: 'Sous-Chef Pip', img: 'pip-goggles', cls: 'pip' }
    };
    const cfg = map[who] || map.pat;
    return `<div class="sc-speech ${cfg.cls}">
      <img class="sc-speech-avatar" src="${art(cfg.img)}" alt="${cfg.name}">
      <div>
        <div class="sc-speech-name">${cfg.name}</div>
        <div>${textHTML}</div>
      </div>
    </div>`;
  }

  /* ---- Interactive "Tap the Sentence" Key Idea Widget (Try -> Correct + "I've got it!") ---- */
  function renderTapSentence(host, cfg, store, onDone) {
    const { esc } = WAB.core;
    const key = `keyidea.${cfg.id}`;
    const st = store.get(key, { picked: -1, tries: 0, done: false, needsAck: false });
    const order = WAB.core.shuffled(cfg.sentences.map((s, i) => ({ s, i })), 53 + cfg.id.length * 19);

    function cleanWhy(text) {
      return String(text || '').replace(/^(Awesome|Exactly|Yes|Spot on|Brilliant|Right|Correct|Nailed it)[!.,—–\-\s]+/i, '');
    }

    function draw() {
      const locked = st.done || st.needsAck;
      host.innerHTML = `<div class="sc-key-box">
        <h3>⭐ Key Idea — Tap the matching sentence</h3>
        <p style="margin:0 0 8px;font-weight:700">${esc(cfg.prompt)}</p>
        <div style="display:grid;gap:7px">
          ${order.map(({ s, i }) => {
            let cls = 'q-opt';
            if (locked) {
              if (i === cfg.answer) cls += ' right';
              else if (st.picked === i) cls += ' wrong';
            } else if (st.picked === i) {
              cls += ' selected';
            }
            return `<button type="button" class="${cls}" data-ts="${i}" ${locked ? 'disabled' : ''}>${esc(s)}</button>`;
          }).join('')}
        </div>
        ${st.needsAck && !st.done ? `
          <div class="q-fb info" style="margin-top:8px">
            <strong>Not quite — check the green answer above!</strong> ${esc(cleanWhy(cfg.why))}
            <div style="margin-top:8px"><button type="button" class="btn primary mini" data-gotit="1">👍 I've got it!</button></div>
          </div>` : ''}
        ${st.done
          ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(cfg.why)}</div>`
          : ''}
      </div>`;

      if (!locked) {
        host.querySelectorAll('[data-ts]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.ts);
            st.picked = idx;
            st.tries = (st.tries || 0) + 1;
            if (idx === cfg.answer) {
              st.done = true;
              st.needsAck = false;
              store.set(key, st);
              draw();
              if (onDone) onDone();
            } else {
              st.needsAck = true;
              store.set(key, st);
              draw();
            }
          });
        });
      }
      host.querySelector('[data-gotit]')?.addEventListener('click', () => {
        st.done = true;
        st.needsAck = false;
        store.set(key, st);
        draw();
        if (onDone) onDone();
      });
    }
    draw();
    return { isDone: () => !!store.get(key, {}).done };
  }

  /* ---- Interactive Pop-Out Key Idea Box (Try -> Correct + "I've got it!") ---- */
  function renderKeyIdeaPopout(host, cfg, store, onDone) {
    const { esc } = WAB.core;
    const key = `keyidea.${cfg.id}`;
    const st = store.get(key, { picked: -1, done: false, tries: 0, needsAck: false });
    const order = WAB.core.shuffled(cfg.options.map((o, i) => ({ o, i })), 71 + cfg.id.length * 13);

    function draw() {
      const locked = st.done || st.needsAck;
      host.innerHTML = `<div class="sc-key-box">
        <h3>⭐ Key Idea — ${esc(cfg.title)}</h3>
        <div class="sc-key-rule">${cfg.ruleHTML}</div>
        <p style="margin:6px 0 8px;font-weight:700">${esc(cfg.question)}</p>
        <div style="display:grid;gap:7px">
          ${order.map(({ o, i }) => {
            let cls = 'q-opt';
            if (locked) {
              if (i === cfg.answer) cls += ' right';
              else if (st.picked === i) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-ki="${i}" ${locked ? 'disabled' : ''}>${esc(o)}</button>`;
          }).join('')}
        </div>
        ${st.needsAck && !st.done ? `
          <div class="q-fb info" style="margin-top:8px">
            <strong>Not quite — check the green answer above!</strong> ${esc(String(cfg.why || '').replace(/^(Awesome|Exactly|Yes|Spot on|Brilliant|Right|Correct|Nailed it)[!.,—–\-\s]+/i, ''))}
            <div style="margin-top:8px"><button type="button" class="btn primary mini" data-gotit="1">👍 I've got it!</button></div>
          </div>` : ''}
        ${st.done
          ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(cfg.why)}</div>`
          : ''}
      </div>`;

      if (!locked) {
        host.querySelectorAll('[data-ki]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.ki);
            st.picked = idx;
            st.tries = (st.tries || 0) + 1;
            if (idx === cfg.answer) {
              st.done = true;
              st.needsAck = false;
              store.set(key, st);
              draw();
              if (onDone) onDone();
            } else {
              st.needsAck = true;
              store.set(key, st);
              draw();
            }
          });
        });
      }
      host.querySelector('[data-gotit]')?.addEventListener('click', () => {
        st.done = true;
        st.needsAck = false;
        store.set(key, st);
        draw();
        if (onDone) onDone();
      });
    }
    draw();
    return { isDone: () => !!store.get(key, {}).done };
  }

  /* ---- Interactive Key-Word Gap Box (Try -> Correct + "I've got it!") ---- */
  function renderKeyWordGap(host, cfg, store, onDone) {
    const { esc } = WAB.core;
    const key = `keyidea.${cfg.id}`;
    const st = store.get(key, { vals: cfg.gaps.map(() => ''), done: false, tries: 0, needsAck: false });

    function draw() {
      const locked = st.done || st.needsAck;
      let html = esc(cfg.text);
      cfg.gaps.forEach((g, gi) => {
        const val = st.vals[gi] || '';
        const ok = WAB.questions.matchSynonym(val, g.accept);
        const fixTag = locked && !ok ? ` <strong style="color:var(--good)">→ ${esc(g.accept[0])}</strong>` : '';
        const borderCol = locked ? (ok ? 'var(--good)' : 'var(--bad)') : '';
        const input = `<input type="text" class="sc-num-input" data-kwg="${gi}" value="${esc(val)}" placeholder="type word" style="width:130px;text-align:left;${borderCol ? 'border-color:' + borderCol + ';color:' + borderCol : ''}" ${locked ? 'disabled' : ''}>${fixTag}`;
        html = html.replace(`{${gi}}`, input);
      });
      host.innerHTML = `<div class="sc-key-box">
        <h3>⭐ Key Idea — Fill the key words</h3>
        <div class="sc-key-rule" style="line-height:2">${html}</div>
        ${!locked ? `<button type="button" class="btn primary mini" id="kwgCheck-${cfg.id}">Check my words</button>` : ''}
        ${st.needsAck && !st.done ? `
          <div class="q-fb info" style="margin-top:8px">
            <strong>Check the green answers above!</strong> ${esc(String(cfg.why || '').replace(/^(Awesome|Exactly|Yes|Spot on|Brilliant|Right|Correct|Nailed it)[!.,—–\-\s]+/i, ''))}
            <div style="margin-top:8px"><button type="button" class="btn primary mini" data-gotit="1">👍 I've got it!</button></div>
          </div>` : ''}
        ${st.done
          ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(cfg.why)}</div>`
          : ''}
      </div>`;

      if (!locked) {
        host.querySelectorAll('[data-kwg]').forEach(inp => {
          inp.addEventListener('input', () => {
            st.vals[Number(inp.dataset.kwg)] = inp.value;
            store.set(key, st);
          });
        });
        const btn = host.querySelector(`#kwgCheck-${cfg.id}`);
        btn?.addEventListener('click', () => {
          if (!st.vals.some(v => String(v || '').trim())) {
            WAB.core.toast('Type your answer in the blanks first!');
            return;
          }
          const allOk = cfg.gaps.every((g, gi) => WAB.questions.matchSynonym(st.vals[gi] || '', g.accept));
          st.tries = (st.tries || 0) + 1;
          if (allOk) {
            st.done = true;
            st.needsAck = false;
          } else {
            st.needsAck = true;
          }
          store.set(key, st);
          draw();
          if (allOk && onDone) onDone();
        });
      }
      host.querySelector('[data-gotit]')?.addEventListener('click', () => {
        st.done = true;
        st.needsAck = false;
        store.set(key, st);
        draw();
        if (onDone) onDone();
      });
    }
    draw();
    return { isDone: () => !!store.get(key, {}).done };
  }

  /* ---- Slim Progress Bar (Non-Button Status Indicator — Distinct From Nav Tabs) ---- */
  function renderStepProgress(host, items, heading) {
    if (!host) return;
    const { esc } = WAB.core;
    const total = items.length;
    const done = items.filter(i => i.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    host.innerHTML = `<div class="sc-prog-track-wrap" aria-label="${esc(heading || 'Progress')}">
      <div class="sc-prog-meta">
        <span>${esc(heading || 'Section progress')}: <strong>${done} of ${total} complete</strong></span>
        <span style="color:${done === total && total > 0 ? 'var(--good)' : 'var(--muted)'};font-weight:800">${pct}%</span>
      </div>
      <div class="sc-prog-track"><div class="sc-prog-fill" style="width:${pct}%"></div></div>
    </div>`;
  }

  /* ---- Shared Check PDF Button & Warning Helper (Top + Bottom of Every Check) ---- */
  function handleMakeWorksheetClick(questions, store, qPrefix, identity, onOpenWorksheet) {
    const missing = questions
      .map((q, i) => ({ q, i }))
      .filter(({ q }) => !store.get(`${qPrefix}.${q.id}.locked`, false));
    if (missing.length && !identity.getUser().teacher) {
      const nums = missing.map(({ i }) => i + 1);
      const qLabel = nums.length === 1
        ? `Question ${nums[0]}`
        : `Questions ${nums.slice(0, -1).join(', ')} & ${nums[nums.length - 1]}`;
      WAB.flow.warnUnfinished({
        title: nums.length === 1 ? `${qLabel} is not yet complete` : 'Check not yet complete',
        message: `${qLabel} ${nums.length === 1 ? 'is' : 'are'} not yet complete. Make the PDF anyway?`,
        missing: missing.map(({ q, i }) => ({ label: `Go to Question ${i + 1}`, targetId: `qcard-${q.id}` })),
        continueLabel: 'Make the PDF anyway',
        onContinue: () => onOpenWorksheet('student')
      });
    } else {
      onOpenWorksheet('student');
    }
  }

  function renderCheckBottomBar(host, opts) {
    if (!host) return;
    const { allDone, doneCount, totalCount, earned, avail, onMakePdf, onBlank } = opts;
    const wrap = document.createElement('div');
    wrap.className = `sc-card sc-check-bottom ${allDone ? 'ready' : ''}`;
    wrap.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">
        <div>
          <div style="font-weight:800;font-size:1.05rem">${allDone ? '🎉 All Check questions complete!' : `📝 ${doneCount} of ${totalCount} Check questions complete`}</div>
          <div style="font-size:.88rem;color:var(--muted)">Points so far: <strong>${earned} of ${avail}</strong> · ${allDone ? 'Your worksheet PDF is ready to save for Toddle!' : 'Finish all questions above to light up the PDF button, or preview now.'}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn ${allDone ? 'good sc-pdf-ready' : ''}" data-make-ws="bottom">📄 Make my worksheet (PDF)</button>
          <button type="button" class="btn" data-blank-ws="bottom">🖨️ Blank copy</button>
        </div>
      </div>
    `;
    host.appendChild(wrap);
    wrap.querySelector('[data-make-ws]')?.addEventListener('click', onMakePdf);
    wrap.querySelector('[data-blank-ws]')?.addEventListener('click', onBlank);
  }

  SC.art = art;
  SC.GLOSSARY = GLOSSARY;
  SC.MISCONCEPTIONS = MISCONCEPTIONS;
  SC.PARTICLE_RULES = PARTICLE_RULES;
  SC.CLASSES_META = CLASSES_META;
  SC.ui = {
    speechHTML,
    renderTapSentence,
    renderKeyIdeaPopout,
    renderKeyWordGap,
    renderStepProgress,
    handleMakeWorksheetClick,
    renderCheckBottomBar
  };
  SC.classes = SC.classes || {};
})(window);
