/* ==========================================================================
   WAB Shared Shell Interactive Demo (Grade 7/8 Cycle A — Unit 1: Energy & EVs)
   Showcases: Identity Gate, Opt-in Challenge Levels, Two-Way Questions
   (including graph-pick Words -> Graph), CER Builder, Criterion D Article
   Reader (Environment / Society / Economy / SDGs), Journal, Calculator,
   Glossary, Worksheet PDF, and Toddle Teacher Page.
   ========================================================================== */
(function () {
  'use strict';
  const { $, esc } = WAB.core;

  const store = WAB.core.createStore('wab_shell_demo_v1');

  const GLOSSARY = {
    'kinetic energy': 'Energy an object has because it is moving.',
    'gravitational potential energy': 'Energy stored in an object because of its height above the ground.',
    'energy transformation': 'When energy changes from one form to another, such as electrical energy into kinetic energy.',
    'thermal energy': 'Heat energy linked to how fast particles are moving.',
    'lithium': 'A lightweight metal used inside rechargeable electric vehicle batteries.',
    'fossil fuels': 'Fuels like coal, oil and natural gas formed over millions of years; burning them releases carbon dioxide.'
  };

  /* ---- Two-Way Question Bank (every core skill tested forward AND reverse) ---- */
  const DEMO_QUESTIONS = [
    {
      id: 'q1_graphpick',
      type: 'graph-pick',
      dir: 'text-to-data',
      obj: ['Aiii', 'Cii'],
      sure: true,
      prompt: '<strong>Words → Graph:</strong> A student dropped a toy parachute from different heights. As drop height increased from 1 m to 5 m, fall time rose steadily at first, then kept rising at a steady rate. Which graph best matches this description?',
      axes: { xLabel: 'Drop height (m)', yLabel: 'Fall time (s)', xTicks: ['1', '3', '5'], yTicks: ['0', '2', '4'] },
      graphs: [
        { kind: 'line', points: [[0.05, 0.15], [0.3, 0.35], [0.55, 0.55], [0.8, 0.75], [0.95, 0.9]], alt: 'Steadily rising straight line' },
        { kind: 'line', points: [[0.05, 0.88], [0.3, 0.68], [0.55, 0.48], [0.8, 0.28], [0.95, 0.12]], alt: 'Steadily falling straight line' },
        { kind: 'line', points: [[0.05, 0.5], [0.3, 0.52], [0.55, 0.49], [0.8, 0.51], [0.95, 0.5]], alt: 'Flat horizontal line' },
        { kind: 'line', points: [[0.05, 0.2], [0.3, 0.78], [0.55, 0.88], [0.8, 0.5], [0.95, 0.15]], alt: 'Rises to a peak then drops' }
      ],
      answer: 0,
      model: 'Graph showing a steady positive linear increase from (1 m, low time) to (5 m, high time).',
      feedback: 'A steady rise as height increases produces an upward-sloping straight line.'
    },
    {
      id: 'q2_explain',
      type: 'explain',
      dir: 'data-to-text',
      obj: ['Cii', 'Aii'],
      prompt: '<strong>Table → Words:</strong> Look at the measurements from a roller-coaster cart in the table below. Describe the pattern and explain it using energy transformation.',
      dataTable: {
        title: 'Roller-coaster cart height and kinetic energy',
        cols: ['Height (m)', 'Kinetic energy (J)'],
        rows: [['0', '196'], ['4', '118'], ['10', '0']]
      },
      words: ['decreases', 'height', 'kinetic energy', 'gravitational potential energy'],
      starters: ['As the height increases, the kinetic energy…', 'This happens because the kinetic energy transforms into…'],
      minWords: 10,
      model: 'As the height of the cart increases from 0 m to 10 m, its kinetic energy decreases from 196 J to 0 J. This happens because kinetic energy transforms into gravitational potential energy as the cart climbs.',
      checklist: [
        'States that kinetic energy decreases as height increases',
        'Quotes at least two numbers with units (e.g. 196 J at 0 m, 0 J at 10 m)',
        'Explains that kinetic energy transforms into gravitational potential energy'
      ]
    },
    {
      id: 'q3_gap',
      type: 'gap',
      dir: 'scenario-to-model',
      obj: ['Ai'],
      prompt: 'Complete the energy conservation sentence (synonyms accepted):',
      text: 'When a battery powers a lamp, electrical energy transforms into light and {0} energy. Because energy cannot be created or destroyed, the total energy {1}.',
      gaps: [
        { accept: ['thermal', 'heat'] },
        { accept: ['stays the same', 'constant'] }
      ],
      model: 'thermal (or heat); stays the same (or constant).',
      feedback: 'Some energy always becomes thermal (heat) energy, and total energy stays the same.'
    },
    {
      id: 'q4_reason',
      type: 'reason',
      dir: 'model-to-scenario',
      obj: ['Aii', 'Aiii'],
      prompt: '<strong>Who is right?</strong> Three students look at a Sankey diagram of a filament bulb: 100 J electrical in → 10 J light + 90 J thermal energy out.',
      voices: [
        { name: 'Maya', say: '90 J of energy was destroyed inside the bulb.' },
        { name: 'Liam', say: 'All 100 J is still there, but most became thermal energy instead of light.' },
        { name: 'Zara', say: 'The bulb created 10 J of extra light energy.' }
      ],
      answers: ['Maya is right', 'Liam is right', 'Zara is right'],
      answerIdx: 1,
      reasons: [
        'Energy is used up whenever an appliance gets hot',
        '10 J + 90 J = 100 J, so energy was conserved and transformed into two forms',
        'Light bulbs always make more energy than they take in'
      ],
      reasonIdx: 1,
      model: 'Liam is right because 10 J + 90 J = 100 J; energy was conserved and transformed into light and thermal energy.',
      feedback: 'Energy is never destroyed or created. 10 J of light plus 90 J of thermal energy equals the 100 J input.'
    },
    {
      id: 'q5_fix',
      type: 'fix',
      dir: 'method-to-variables',
      obj: ['Bi', 'Aii'],
      prompt: '<strong>Spot the mistake:</strong> A student wrote this calculation for the gravitational potential energy of a 2 kg book on a 3 m shelf (g = 9.8 N/kg). Tap the wrong line and fix it.',
      lines: [
        'Formula: GPE = m × g × h',
        'Substitute values: GPE = 2 × 10 × 3',
        'Answer: GPE = 60 J'
      ],
      wrongLine: 1,
      acceptFix: ['9.8', '58.8'],
      model: 'Line 2 should use g = 9.8 N/kg: GPE = 2 × 9.8 × 3 = 58.8 J.',
      feedback: 'Always use g = 9.8 N/kg (never 10), giving 2 × 9.8 × 3 = 58.8 J.'
    },
    {
      id: 'q6_num',
      type: 'num',
      dir: 'question-to-method',
      obj: ['Aii'],
      prompt: 'Use your calculator (bottom-right) to find the gravitational potential energy of a 4 kg bowling ball lifted 2.5 m high (g = 9.8 N/kg).',
      answer: 98,
      tol: 0.5,
      units: ['J', 'N', 'm/s'],
      answerUnit: 'J',
      clue: 'Multiply mass (4 kg) × gravity (9.8 N/kg) × height (2.5 m).',
      model: '4 × 9.8 × 2.5 = 98 J.',
      feedback: 'GPE = m × g × h = 4 × 9.8 × 2.5 = 98 J.'
    }
  ];

  /* ---- CER Skill Builder Config ---- */
  const CER_CONFIG = {
    id: 'ev_parachutes',
    title: 'Parachute Drop CER',
    obj: ['Cii', 'Ciii'],
    markTitle: '1. Take apart a sample CER paragraph',
    markInstruction: 'Pick a label, then tap each sentence. Leave any sentence white if it does not belong in a scientific CER.',
    sentences: [
      { text: 'The results show that a larger parachute canopy makes the parachute fall more slowly.', role: 'claim', why: 'It directly answers the investigation question.' },
      { text: 'With a 15 cm canopy the mean fall time was 1.4 s, while with a 35 cm canopy it was 3.1 s.', role: 'evidence', why: 'It gives two specific measurements with units to compare.' },
      { text: 'Our group had a lot of fun cutting out the bigger parachute.', role: 'none', why: 'A personal feeling does not belong in scientific evidence.' },
      { text: 'A wider canopy pushes against more air particles, creating greater air resistance that opposes gravity and slows the fall.', role: 'reasoning', why: 'It uses science ideas (air particles, air resistance, gravity) to explain why.' }
    ],
    critique: {
      prompt: 'Which paragraph is stronger?',
      paragraphs: [
        'Bigger parachutes are better. The big one took way longer to fall than the small one. I think it worked really well.',
        'The data support the hypothesis that larger canopies fall more slowly. The 15 cm canopy fell in 1.4 s, whereas the 35 cm canopy took 3.1 s. A larger surface area increases air resistance, which reduces the downward net force.'
      ],
      strongIdx: 1,
      why: 'Paragraph B states a clear claim, gives two numbers with units (1.4 s vs 3.1 s), and explains the science using surface area and air resistance.'
    },
    writePrompt: 'Question: Does increasing the mass of a rolling cart change its kinetic energy at the bottom of a ramp? Write a CER paragraph using the table on the right.',
    evidenceHTML: `<table style="width:100%;border-collapse:collapse;font-size:.88rem;background:#fff">
      <thead><tr style="background:var(--accent-soft)"><th style="padding:6px;border:1px solid var(--line)">Cart mass (kg)</th><th style="padding:6px;border:1px solid var(--line)">Kinetic energy (J)</th></tr></thead>
      <tbody>
        <tr><td style="padding:6px;border:1px solid var(--line)">0.5</td><td style="padding:6px;border:1px solid var(--line)">2.0</td></tr>
        <tr><td style="padding:6px;border:1px solid var(--line)">1.0</td><td style="padding:6px;border:1px solid var(--line)">4.0</td></tr>
        <tr><td style="padding:6px;border:1px solid var(--line)">2.0</td><td style="padding:6px;border:1px solid var(--line)">8.0</td></tr>
      </tbody></table>`,
    words: ['mass', 'kinetic energy', 'increases', 'doubles'],
    starters: ['The results show that increasing the mass…', 'For example, a 0.5 kg cart had… whereas a 2.0 kg cart had…', 'This happens because kinetic energy depends on mass (KE = ½mv²), so…'],
    reminder: 'Claim = answer the question. Evidence = at least two numbers with units from the table. Reasoning = explain the science rule behind the pattern.',
    model: 'The results show that increasing the mass of a cart increases its kinetic energy. A 0.5 kg cart had 2.0 J of kinetic energy at the bottom of the ramp, whereas a 2.0 kg cart had 8.0 J. This happens because kinetic energy is directly proportional to mass (KE = ½mv²), so doubling the mass doubles the kinetic energy at the same speed.',
    checklist: [
      'States a clear Claim answering the question',
      'Uses at least two numbers with units (kg and J) from the table',
      'Explains why using mass and kinetic energy'
    ]
  };

  /* ---- Criterion D Science Article Reader Config ---- */
  const ARTICLE_CONFIG = {
    id: 'ev_batteries',
    title: 'Electric Vehicles and the Battery Challenge',
    subtitle: 'Read how science is applied to replace petrol cars, and tag its impacts on the environment, society, economy, and SDGs.',
    focusQuestion: 'How do electric vehicles reduce fossil-fuel use, and what environmental, social and economic trade-offs do they create?',
    sdgs: [7, 11, 12, 13],
    obj: ['Di', 'Dii', 'Diii'],
    paragraphs: [[0, 1, 2], [3, 4, 5], [6, 7]],
    sentences: [
      { text: 'Electric vehicles (EVs) store energy chemically in rechargeable lithium-ion batteries and use an electric motor to transform electrical energy into kinetic energy.', factor: 'science' },
      { text: 'Because EVs have no exhaust pipe, they release zero tailpipe carbon dioxide while driving, helping cities cut air pollution.', factor: 'environment' },
      { text: 'Cleaner city air lowers asthma and lung disease rates, especially for children living near busy roads.', factor: 'society' },
      { text: 'However, mining lithium and cobalt for new batteries uses large amounts of freshwater and can damage fragile desert ecosystems.', factor: 'environment' },
      { text: 'EVs still cost more to buy upfront than petrol cars, which makes them harder for lower-income families to afford.', factor: 'economy' },
      { text: 'Over five years, though, EV drivers spend much less on fuel and repairs because electric motors have far fewer moving parts.', factor: 'economy' },
      { text: 'Scientists are now developing battery-recycling plants that recover over 90% of valuable metals to build new batteries.', factor: 'science' },
      { text: 'Combining EVs with clean solar or wind charging directly supports SDG 7 (Clean Energy), SDG 12 (Responsible Production) and SDG 13 (Climate Action).', factor: 'sdg' }
    ],
    source: 'Adapted from IEA Global EV Outlook & IPCC Transport Summary (WAB Cycle A Unit 1).',
    writePrompt: 'Should a city invest in electric buses and battery-recycling hubs? Explain how the science works, weigh at least one benefit and one drawback across Environment, Society or Economy, and connect to an SDG.',
    words: ['energy transformation', 'fossil fuels', 'lithium', 'environment', 'economy', 'SDG'],
    model: 'Electric vehicles apply chemistry and physics by storing electrical energy in rechargeable batteries and transforming it into kinetic energy without burning fossil fuels. A major environmental and social benefit is zero tailpipe emissions, which cuts urban air pollution and reduces asthma rates, supporting SDG 11 and SDG 13. However, a drawback is the high upfront cost for families (economy) and water-heavy lithium mining (environment). Investing in battery recycling helps reduce mining waste and makes the switch much more sustainable (SDG 12).',
    checklist: [
      'Explained how EV science transforms energy to replace fossil fuels',
      'Described a specific benefit with evidence from the article',
      'Described a drawback or trade-off (Environment, Society, or Economy)',
      'Connected clearly to at least one Sustainable Development Goal (SDG)'
    ]
  };

  const SECTIONS_META = [
    {
      id: 'sec_energy',
      title: 'Energy Transformations & Two-Way Data Check',
      minutes: 25,
      goal: 'Interpret and match energy graphs in both directions, spot calculation errors, and explain energy conservation.',
      vocab: Object.keys(GLOSSARY),
      questions: DEMO_QUESTIONS,
      cerItems: [CER_CONFIG],
      articleItems: [ARTICLE_CONFIG]
    }
  ];

  /* ---- Initialise Shell Modules ---- */
  let activeTab = 'questions';

  const identity = WAB.core.initIdentityGate({
    store,
    appTitle: 'Shell Demo',
    teacherCode: 'SHELL',
    onChange: () => {
      identity.renderWhoChip('#whoSlot');
      teacherCtrl.refresh();
    },
    onReady: () => {
      identity.renderWhoChip('#whoSlot');
    }
  });

  const scaffold = WAB.scaffolding.createScaffoldController({
    store,
    scopeKey: 'demoLevel',
    gradeMode: 'G78',
    lockOnceChosen: false, // unlocked in demo so Tom can test all 4 levels freely!
    onChange: () => {
      scaffold.renderBadge('#levelBadgeSlot');
      renderAllTabs();
      teacherCtrl.refresh();
    }
  });

  const journal = WAB.flow.initJournal({
    store,
    glossaryTerms: GLOSSARY
  });

  WAB.tools.initCalculator({
    triangles: [
      { name: 'Weight', top: 'W', left: 'm', right: 'g', note: 'W = m × 9.8' },
      { name: 'Speed', top: 'd', left: 'v', right: 't', note: 'v = d ÷ t' }
    ]
  });

  WAB.tools.initGlossary(GLOSSARY, {
    observeRoot: '#mainRoot',
    onTermMet: term => {
      const met = store.get('journal.vocabMet', []);
      if (!met.includes(term.toLowerCase())) {
        met.push(term.toLowerCase());
        store.set('journal.vocabMet', met);
      }
    }
  });

  const tour = WAB.flow.initTour({
    store,
    cards: [
      { title: 'Welcome to the Shared Shell', body: 'This demo shows all the reusable pieces in <strong>shared/</strong>: Two-Way questions, opt-in Challenge Levels, CER writing, the Criterion D Article Reader, Calculator, Glossary, Worksheet PDF, and Teacher Page.' },
      { title: 'Try the Challenge Levels', body: 'Switch between <strong>Developing, Proficient, Mastering and Einstein</strong> to see how sentence starters, word banks, hints, and score caps adapt automatically.' },
      { title: 'Unlock Teacher Mode', body: 'Click <strong>For teachers</strong> (or Change name → I\'m a teacher) and enter code <strong>SHELL</strong> to see the Toddle AI feedback instructions and answer keys.' }
    ]
  });

  const teacherCtrl = WAB.teacher.renderTeacherPage('#tab-teacher', {
    appTitle: 'Shell Demo — Energy & EVs',
    gradeLabel: 'Grade 7/8',
    gradeMode: 'G78',
    identity,
    scaffold,
    sections: SECTIONS_META,
    onPrintMode: mode => openWS(mode)
  });

  function updateProgress() {
    const items = DEMO_QUESTIONS.map((q, i) => ({
      label: `Q${i + 1}`,
      targetId: `qcard-${q.id}`,
      done: !!store.get(`q.${q.id}.locked`, false)
    }));
    WAB.flow.renderProgressBar('#progressBar', items);
  }

  function renderAllTabs() {
    // Tab 1: Two-Way Questions
    const qHost = $('#tab-questions');
    qHost.innerHTML = `<div class="sh-speech"><strong>Two-Way Skill Check:</strong> Notice how Q1 reverses the usual task (<em>Words → pick the matching Graph</em>), while Q2 goes the other way (<em>Data → explain in words</em>). Hover or tap any <span class="sh-gloss" data-gloss="kinetic energy">dotted word</span> for a glossary definition.</div>`;
    DEMO_QUESTIONS.forEach(q => {
      qHost.appendChild(WAB.questions.renderQuestionCard(q, {
        store, storePrefix: 'q', scaffold,
        onUpdate: updateProgress
      }));
    });
    updateProgress();

    // Tab 2: CER Skill Builder
    WAB.literacy.renderCERBuilder('#tab-cer', CER_CONFIG, { store, scaffold });

    // Tab 3: Criterion D Science Article Reader
    WAB.literacy.renderArticleReader('#tab-article', ARTICLE_CONFIG, { store, scaffold });
  }

  function switchTab(tabId) {
    activeTab = tabId;
    ['questions', 'cer', 'article', 'teacher'].forEach(t => {
      $(`#tab-${t}`).hidden = t !== tabId;
    });
    $('#progressBar').hidden = tabId !== 'questions';
    $('#levelPickerSlot').hidden = tabId === 'teacher';
    document.querySelectorAll('#navTabs [data-tab]').forEach(b => {
      b.classList.toggle('primary', b.dataset.tab === tabId);
    });
  }

  function openWS(mode) {
    const lv = scaffold.getLevel();
    WAB.worksheet.openWorksheet({
      mode: mode || 'student',
      user: identity.getUser(),
      appTitle: 'Shell Demo — Energy & EVs',
      sectionTitle: 'Energy & Electric Vehicles',
      levelText: lv ? `${lv.name} (${scaffold.capText(lv.id)})` : '',
      steps: [
        { label: 'Two-Way Questions', done: DEMO_QUESTIONS.every(q => store.get(`q.${q.id}.locked`, false)) },
        { label: 'CER Mark & Write', done: !!store.get('literacy.cer.ev_parachutes.writeLocked', false) },
        { label: 'Criterion D Article & Response', done: !!store.get('literacy.article.ev_batteries.writeLocked', false) }
      ],
      questions: DEMO_QUESTIONS,
      cerItems: [CER_CONFIG],
      articleItems: [ARTICLE_CONFIG],
      store,
      qPrefix: 'q'
    });
  }

  // Wire top buttons & tabs
  document.querySelectorAll('#navTabs [data-tab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  $('#tourBtn').addEventListener('click', () => tour.open(true));
  $('#journalBtn').addEventListener('click', () => journal.toggle());
  $('#wsBtn').addEventListener('click', () => openWS('student'));
  $('#teacherNavBtn').addEventListener('click', () => switchTab('teacher'));

  // Initial render
  scaffold.renderPicker('#levelPickerSlot', {
    title: 'Optional Challenge Level (try switching!)',
    subtitle: 'In a real Review or Investigation, this locks once chosen and caps the score. Here it stays open so you can preview how the scaffolds change.',
    allowChange: true
  });
  scaffold.renderBadge('#levelBadgeSlot');
  renderAllTabs();
  switchTab('questions');

  // Expose debug hook for automated tests
  window.__demo = { store, identity, scaffold, questions: DEMO_QUESTIONS, validate: () => WAB.questions.validateQuestionPlan(SECTIONS_META) };
})();
