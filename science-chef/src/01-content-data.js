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

  /* ---- Interactive "Tap the Sentence" Key Idea Widget (One-Go + Hint) ---- */
  function renderTapSentence(host, cfg, store, onDone) {
    const { esc } = WAB.core;
    const key = `keyidea.${cfg.id}`;
    const st = store.get(key, { picked: -1, tries: 0, done: false });
    const order = WAB.core.shuffled(cfg.sentences.map((s, i) => ({ s, i })), 53 + cfg.id.length * 19);

    function draw() {
      host.innerHTML = `<div class="sc-key-box">
        <h3>⭐ Key Idea — Tap the matching sentence</h3>
        <p style="margin:0 0 8px;font-weight:700">${esc(cfg.prompt)}</p>
        <div style="display:grid;gap:7px">
          ${order.map(({ s, i }) => {
            let cls = 'q-opt';
            if (st.done) {
              if (i === cfg.answer) cls += ' right';
              else if (st.picked === i) cls += ' wrong';
            } else if (st.picked === i) {
              cls += ' selected';
            }
            return `<button type="button" class="${cls}" data-ts="${i}" ${st.done ? 'disabled' : ''}>${esc(s)}</button>`;
          }).join('')}
        </div>
        ${st.done
          ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(cfg.why)}</div>`
          : st.tries > 0
          ? `<div class="q-fb info" style="margin-top:8px">💡 Hint: ${esc(cfg.hint)}</div>`
          : ''}
      </div>`;

      if (!st.done) {
        host.querySelectorAll('[data-ts]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.ts);
            st.picked = idx;
            if (idx === cfg.answer) {
              st.done = true;
              store.set(key, st);
              draw();
              if (onDone) onDone();
            } else {
              st.tries = (st.tries || 0) + 1;
              store.set(key, st);
              draw();
            }
          });
        });
      }
    }
    draw();
    return { isDone: () => !!store.get(key, {}).done };
  }

  /* ---- Interactive Pop-Out Key Idea Box (Stays open until quick check answered) ---- */
  function renderKeyIdeaPopout(host, cfg, store, onDone) {
    const { esc } = WAB.core;
    const key = `keyidea.${cfg.id}`;
    const st = store.get(key, { picked: -1, done: false, tries: 0 });
    const order = WAB.core.shuffled(cfg.options.map((o, i) => ({ o, i })), 71 + cfg.id.length * 13);

    function draw() {
      host.innerHTML = `<div class="sc-key-box">
        <h3>⭐ Key Idea — ${esc(cfg.title)}</h3>
        <div class="sc-key-rule">${cfg.ruleHTML}</div>
        <p style="margin:6px 0 8px;font-weight:700">${esc(cfg.question)}</p>
        <div style="display:grid;gap:7px">
          ${order.map(({ o, i }) => {
            let cls = 'q-opt';
            if (st.done) {
              if (i === cfg.answer) cls += ' right';
              else if (st.picked === i) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-ki="${i}" ${st.done ? 'disabled' : ''}>${esc(o)}</button>`;
          }).join('')}
        </div>
        ${st.done
          ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(cfg.why)}</div>`
          : st.tries > 0
          ? `<div class="q-fb info" style="margin-top:8px">💡 ${esc(cfg.hint)}</div>`
          : ''}
      </div>`;

      if (!st.done) {
        host.querySelectorAll('[data-ki]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.ki);
            st.picked = idx;
            if (idx === cfg.answer) {
              st.done = true;
              store.set(key, st);
              draw();
              if (onDone) onDone();
            } else {
              st.tries = (st.tries || 0) + 1;
              store.set(key, st);
              draw();
            }
          });
        });
      }
    }
    draw();
    return { isDone: () => !!store.get(key, {}).done };
  }

  /* ---- Interactive Key-Word Gap Box (Typed recall with synonym acceptance) ---- */
  function renderKeyWordGap(host, cfg, store, onDone) {
    const { esc } = WAB.core;
    const key = `keyidea.${cfg.id}`;
    const st = store.get(key, { vals: cfg.gaps.map(() => ''), done: false, tries: 0 });

    function draw() {
      let html = esc(cfg.text);
      cfg.gaps.forEach((g, gi) => {
        const val = st.vals[gi] || '';
        const ok = st.done || (st.tries > 0 && WAB.questions.matchSynonym(val, g.accept));
        const input = `<input type="text" class="sc-num-input" data-kwg="${gi}" value="${esc(val)}" placeholder="type word" style="width:130px;text-align:left;${st.done ? 'border-color:var(--good);color:var(--good)' : ''}" ${st.done ? 'disabled' : ''}>`;
        html = html.replace(`{${gi}}`, input);
      });
      host.innerHTML = `<div class="sc-key-box">
        <h3>⭐ Key Idea — Fill the key words</h3>
        <div class="sc-key-rule" style="line-height:2">${html}</div>
        ${!st.done ? `<button type="button" class="btn primary mini" id="kwgCheck-${cfg.id}">Check my words</button>` : ''}
        ${st.done
          ? `<div class="q-fb good" style="margin-top:8px">✓ ${esc(cfg.why)}</div>`
          : st.tries > 0
          ? `<div class="q-fb info" style="margin-top:8px">💡 ${esc(cfg.hint)}</div>`
          : ''}
      </div>`;

      if (!st.done) {
        host.querySelectorAll('[data-kwg]').forEach(inp => {
          inp.addEventListener('input', () => {
            st.vals[Number(inp.dataset.kwg)] = inp.value;
            store.set(key, st);
          });
        });
        const btn = host.querySelector(`#kwgCheck-${cfg.id}`);
        btn?.addEventListener('click', () => {
          const allOk = cfg.gaps.every((g, gi) => WAB.questions.matchSynonym(st.vals[gi] || '', g.accept));
          st.tries = (st.tries || 0) + 1;
          if (allOk) st.done = true;
          store.set(key, st);
          draw();
          if (allOk && onDone) onDone();
        });
      }
    }
    draw();
    return { isDone: () => !!store.get(key, {}).done };
  }

  SC.art = art;
  SC.GLOSSARY = GLOSSARY;
  SC.MISCONCEPTIONS = MISCONCEPTIONS;
  SC.PARTICLE_RULES = PARTICLE_RULES;
  SC.CLASSES_META = CLASSES_META;
  SC.ui = { speechHTML, renderTapSentence, renderKeyIdeaPopout, renderKeyWordGap };
  SC.classes = SC.classes || {};
})(window);
