/* ==========================================================================
   Side File (Impacts of Science): Jobs vs. The River
   Careers & Treatment Trade-Offs -> Science Article Reader (Env/Soc/Eco/SDGs)
   -> Policy Recommendation -> Check (Never mentions "MYP" or "Criterion D"
   to students; uses Di/Dii/Diii tags strictly on Keys/Teacher/Toddle text)
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  RIV.chapters = RIV.chapters || [];

  const ARTICLE_CFG = {
    id: 'side_d_art',
    title: 'Jobs vs. The River: Can Silver Valley Save Both Trout and Jobs?',
    subtitle: 'Read with a purpose: tag Science & Application, Environment, Society, Economy, and UN SDGs.',
    focusQuestion: 'Should Silver Valley shut down Emerald Dye Works permanently or mandate a closed-loop activated carbon treatment system?',
    sdgs: [6, 8, 12, 14],
    source: 'Silver Valley Regional Environmental Economics Desk',
    sentences: [
      { text: 'Emerald Dye Works employs 85 full-time textile workers and generates $2.4 million annually for Silver Valley shops and schools.', factor: 'economy' },
      { text: 'During the midnight dump, Acid Emerald concentration spiked to 45 ppm downstream, killing silver trout and closing the town drinking-water intake for two days.', factor: 'environment' },
      { text: 'Town families had to boil or haul bottled drinking water while clinics treated mild skin irritation from untreated tap water.', factor: 'society' },
      { text: 'Environmental chemists propose fitting a closed-loop activated carbon adsorption tower paired with reverse-osmosis recycling.', factor: 'science' },
      { text: 'Instead of venting contaminated rinse water into Silver River, porous carbon binds dye molecules and returns 92% of clean rinse water back into factory vats.', factor: 'science' },
      { text: 'Installing the retrofit costs $180,000 upfront and adds moderate electricity costs for pump pressure.', factor: 'economy' },
      { text: 'However, closed-loop water reuse cuts fresh water purchases by 70%, paying back installation costs within three years.', factor: 'economy' },
      { text: 'Protecting safe town water directly advances UN SDG 6 (Clean Water) and restores spawning trout habitats under SDG 14 (Life Below Water).', factor: 'sdg' },
      { text: 'Keeping all 85 workers employed inside cleaner green manufacturing supports SDG 8 (Decent Work) and SDG 12 (Responsible Production).', factor: 'sdg' },
      { text: 'A total factory shutdown would stop river pollution immediately, yet leaves 85 local households without steady income.', factor: 'society' }
    ],
    paragraphs: [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9]],
    words: ['adsorption', 'closed-loop', 'jobs', 'turbidity', 'SDG 6', 'trade-off', 'economy'],
    writePrompt: 'Evaluate whether Silver Valley should close Emerald Dye Works permanently or require a closed-loop carbon treatment retrofit, weighing benefits and drawbacks.',
    minWords: 20,
    model: 'Silver Valley should require the closed-loop activated carbon filtration retrofit rather than permanently closing the factory. Scientifically, porous activated carbon adsorbs Acid Emerald dye below 1 ppm and recycles 92% of rinse water (supporting SDG 6 clean water and SDG 14 trout habitats). Environmentally this stops toxic spills; socially and economically it protects all 85 worker households (SDG 8) while $180,000 upfront costs are a fair trade-off recovered within 3 years from water savings.',
    checklist: [
      'Explains how activated carbon adsorption / closed-loop filtration solves the dye pollution problem',
      'Identifies specific environmental & health benefits (safe drinking water, silver trout survival)',
      'Weighs economic & social trade-offs (85 jobs vs $180,000 retrofit cost paid back in 3 years)',
      'Connects clearly to relevant UN Sustainable Development Goals (e.g. SDG 6, 8, 12, or 14)'
    ],
    obj: ['Di', 'Dii', 'Diii']
  };

  const QUESTIONS = [
    {
      id: 'sd_q1',
      type: 'sort',
      dir: 'article-to-factors',
      obj: ['Dii'],
      prompt: 'Classify each consequence from the Silver Valley debate into Environment, Society, or Economy.',
      groups: ['Environment', 'Society', 'Economy'],
      items: [
        { text: 'Acid Emerald spikes kill downstream silver trout and damage river habitats', group: 0 },
        { text: 'Town households haul bottled water during two-day intake shutdown', group: 1 },
        { text: '85 factory workers earn household income and carbon retrofit costs $180,000', group: 2 }
      ],
      model: 'Trout/habitats = Environment; Household water access/health = Society; Jobs & retrofit cost = Economy.',
      feedback: 'Real-world policy weighs ecosystems (Environment), human communities (Society), and financial costs/employment (Economy).'
    },
    {
      id: 'sd_q2',
      type: 'mcq',
      dir: 'claim-to-factors',
      obj: ['Di', 'Dii'],
      sure: true,
      prompt: 'Which conclusion best balances BOTH benefits and drawbacks for Silver Valley?',
      options: [
        'Shut the plant permanently so zero trout die, ignoring unemployment for all 85 workers',
        'Allow unlimited midnight dye dumping so the town shops save retrofit electricity money',
        'Mandate a closed-loop activated carbon tower that keeps 85 local jobs while cutting effluent below 1 ppm',
        'Use magnetic steel bars to filter green liquid dye free of charge with no electricity'
      ],
      answer: 2,
      model: 'Closed-loop activated carbon filtration solves water toxicity while protecting 85 community jobs.',
      feedback: 'Strong impact reasoning balances ecological restoration (SDG 6 & 14) with community livelihoods (SDG 8 & 12).'
    },
    {
      id: 'sd_q3',
      type: 'reason',
      dir: 'evidence-to-claim',
      obj: ['Di', 'Dii'],
      prompt: 'Does desalination / closed-loop water reuse solve BOTH clean river ecology and town economic stability?',
      answers: [
        'No: recycling dye rinse water destroys factory equipment inside one week',
        'Yes: carbon adsorption stops river pollution while recycled rinse water lowers factory water bills'
      ],
      answerIdx: 1,
      reasons: [
        'Porous carbon binds dye molecules cleanly and returns 92% of rinse water, paying back the $180,000 cost in 3 years',
        'Boiled salt steam escapes into river clouds directly without changing dye concentration',
        'Coarse gravel screens alone turn toxic emerald dye permanently into pure copper atoms',
        'Allowing untreated discharge saves communities millions in municipal clinic water treatment'
      ],
      reasonIdx: 0,
      model: 'Yes: closed-loop carbon filtration halts toxic dumping and pays back its capital cost through 70% fresh-water savings.',
      feedback: 'Evidence shows 92% water reuse cuts fresh water purchases by 70%, solving environmental and economic goals together!'
    },
    {
      id: 'sd_q4',
      type: 'pick',
      dir: 'article-to-factors',
      obj: ['Di', 'Dii'],
      prompt: 'Match each UN Sustainable Development Goal to Silver Valley’s remediation plan.',
      text: 'Restoring safe tap water for families directly supports {0}. Keeping all 85 workers safely employed supports {1}. Reusing 92% of factory water with zero dumping supports {2}.',
      picks: [
        { options: ['SDG 6 (Clean Water)', 'SDG 13 (Climate)'], answer: 0 },
        { options: ['SDG 8 (Decent Work)', 'SDG 2 (Zero Hunger)'], answer: 0 },
        { options: ['SDG 12 (Responsible Production)', 'SDG 4 (Education)'], answer: 0 }
      ],
      model: 'SDG 6 · SDG 8 · SDG 12',
      feedback: 'Clean drinking water = SDG 6; fair livelihoods = SDG 8; closed-loop reuse = SDG 12.'
    },
    {
      id: 'sd_q5',
      type: 'fix',
      dir: 'claim-to-evidence',
      obj: ['Dii'],
      prompt: 'Spot the unbalanced one-sided economic fallacy in Councilman Ray’s memo and correct it.',
      lines: [
        'Line 1: Activated carbon adsorption traps Acid Emerald dye before factory effluent reaches Silver River.',
        'Line 2: Because $180,000 costs money upfront, treating dye is always worse for the town than letting raw toxin flow into town drinking water.',
        'Line 3: Monitoring outfall sensors guarantees continuous compliance after retrofit installation.'
      ],
      wrongLine: 1,
      acceptFix: ['health', 'water', 'trout', 'pay', 'back', 'cost', 'safe', '6', 'benefit'],
      model: 'While $180,000 is a short-term cost, protecting safe drinking water, avoiding shutdowns, and 70% water-bill payback outweigh untreated pollution harm.',
      feedback: 'Line 2 ignores massive health, drinking-intake, and ecosystem costs as well as the 3-year closed-loop payback!'
    },
    {
      id: 'sd_q6',
      type: 'explain',
      dir: 'evidence-to-claim',
      obj: ['Di', 'Dii', 'Diii'],
      prompt: 'Write a real-world recommendation explaining how science addresses river dye pollution and weighing one benefit against one limitation.',
      words: ['activated carbon', 'adsorption', 'benefit', 'cost', 'SDG 6'],
      minWords: 14,
      checklist: [
        'Describes how activated carbon / filtration cleans dissolved dye safely',
        'States an environmental or social benefit (e.g. safe drinking supply / SDG 6 / 85 jobs kept)',
        'Evaluates a real economic or practical limitation ($180,000 capital cost or filter replacement energy)'
      ],
      model: 'Activated carbon towers remove dissolved Acid Emerald by surface adsorption and recycle 92% of factory rinse water. This delivers safe town drinking water (SDG 6) and preserves 85 local jobs, though its $180,000 capital cost and pump energy create a short-term economic limitation paid back in three years.',
      feedback: 'Clear science-to-society explanation naming mechanism, benefit, and realistic limitation!'
    }
  ];

  RIV.chapters.push({
    id: 'side_d',
    num: 6.5,
    sideFile: true,
    badge: '🌍',
    title: 'Jobs vs. The River',
    minutes: 25,
    suspectEliminated: null,
    goal: 'Evaluate real-world water treatment options across Environment, Society, Economy, and UN SDGs.',
    vocab: ['adsorption', 'desalination', 'SDG 6', 'closed-loop', 'trade-off'],
    misconceptions: [
      'Treating environmental decisions as purely black-and-white with zero trade-offs',
      'Ignoring hidden costs of factory shutdowns or untreated pollution'
    ],
    stepsList: ['1. Options Lab', '2. Gazette Opinion', '3. Solve Policy', '4. Check'],
    articleItems: [ARTICLE_CFG],
    questions: QUESTIONS,

    renderScience(host, api) {
      const store = api.store;
      const st = store.get('sd.sci', { pick: 'closed_loop', careerAns: '', checked: false });
      const save = () => store.set('sd.sci', st);
      const autoLog = RIV.widgets.createAutoLogger(api.recordRun);

      const OPTIONS = {
        keep_dump: { name: 'A · Fine Only & Continue Discharge', river: 'Poor (25 ppm dye)', jobs: '85 kept', cost: '$15k fine', note: 'Poison keeps flowing past town drinking intake; fish populations keep dying.' },
        shut_down: { name: 'B · Immediate Factory Closure', river: 'Clean (0 ppm)', jobs: '0 kept (−85 jobs)', cost: '$2.4M lost revenue', note: 'Saves river quickly, but devastates 85 town worker households.' },
        closed_loop: { name: 'C · Closed-Loop Activated Carbon Retrofit', river: 'Clean (<0.5 ppm)', jobs: '85 kept', cost: '$180k (3-yr payback)', note: 'Adsorbs dye, recycles 92% rinse water, protects BOTH river & jobs!' },
        ro_plant: { name: 'D · High-Pressure Desalination Membrane', river: 'Ultra-Pure (<0.1 ppm)', jobs: '85 kept', cost: '$520k + High Energy', note: 'Extreme energy demand & high capital price for textile dye alone.' }
      };
      const cur = OPTIONS[st.pick] || OPTIONS.closed_loop;

      host.innerHTML = `
        <div id="sdVanceBrief"></div>
        <div id="sdKeyWords"></div>
        <div class="part-divider">🏭 Part 2 · Water Chemistry Careers &amp; Remediation Policy Matrix</div>
        <div class="noir-panel">
          <div class="noir-head">
            <span>Compare Real-World Engineering Responses &amp; Chemistry Roles</span>
            <span class="sh-pill ${st.checked ? 'done' : 'info'}">Impacts Comparison</span>
          </div>
          <div class="noir-body">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
              ${Object.entries(OPTIONS).map(([k, o]) => `<button type="button" class="btn mini ${st.pick === k ? 'primary' : ''}" data-sdopt="${k}">${o.name}</button>`).join('')}
            </div>
            <div class="sh-data-table-wrap">
              <table class="sh-data-table">
                <thead><tr><th>Option Selected</th><th>River Purity</th><th>Community Jobs</th><th>Financial / Energy Impact</th></tr></thead>
                <tbody><tr><td><strong>${cur.name}</strong></td><td>${cur.river}</td><td>${cur.jobs}</td><td>${cur.cost}</td></tr></tbody>
              </table>
            </div>
            <p style="margin:8px 0;font-size:.94rem"><strong>Impact Note:</strong> ${cur.note}</p>
            <div class="auto-log-note">📓 Inspecting options automatically logs your socio-economic comparison to the Case Journal.</div>

            <div style="margin-top:12px;background:var(--chip);padding:12px;border-radius:10px;border:1.5px solid var(--line)">
              <strong>Quick Check — Which chemistry specialist monitors activated carbon beds &amp; safe effluent ppm daily?</strong>
              <select id="sdCareerSel" style="width:100%;margin-top:6px;padding:6px 8px;border-radius:7px;border:1.5px solid var(--line)" ${st.checked ? 'disabled' : ''}>
                <option value="">Choose career...</option>
                <option value="wq" ${st.careerAns === 'wq' ? 'selected' : ''}>Environmental Water Quality Chemist / Wastewater Treatment Engineer</option>
                <option value="astro" ${st.careerAns === 'astro' ? 'selected' : ''}>Astrophysicist</option>
              </select>
              <div id="sdObsFb" style="margin-top:8px"></div>
              <button type="button" class="btn primary mini" id="sdObsBtn" style="margin-top:8px" ${st.checked ? 'disabled' : ''}>
                ${st.checked ? '✓ Options Explorer Complete' : 'Check Career & Options'}
              </button>
            </div>
            <div id="sdNextWrap" style="margin-top:12px"></div>
          </div>
        </div>`;

      RIV.teach.sideDImpactsGuide(host.querySelector('#sdVanceBrief'), store);
      RIV.widgets.renderKeyWordsCard(host.querySelector('#sdKeyWords'), [
        { term: 'Adsorption', def: 'Binding dissolved dye molecules onto the porous surfaces of activated carbon grains.' },
        { term: 'Desalination / RO', def: 'High-pressure membrane purification or distillation removing dissolved salts from water.' },
        { term: 'Trade-off', def: 'Balancing environmental purity against social livelihoods and capital costs.' }
      ]);

      if (st.checked) {
        store.set('progress.c_6_5.scienceDone', true);
        host.querySelector('#sdObsFb').innerHTML = `<div class="q-fb good"><strong>✓ Verified!</strong> Water quality chemists design and monitor safe closed-loop adsorption beds every day!</div>`;
        host.querySelector('#sdNextWrap').innerHTML = `<div class="sh-banner good"><span>✓ Options analysis done! Next: read the Gazette Opinion piece &amp; tag factors.</span><button type="button" class="btn primary mini" id="sdToCase">Next: 2. Gazette Opinion →</button></div>`;
        host.querySelector('#sdToCase').addEventListener('click', () => api.setStage('case'));
      }

      host.querySelectorAll('[data-sdopt]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.sdopt; save();
        const o = OPTIONS[st.pick];
        autoLog(`sd:${st.pick}`, `Side File Policy: ${o.name}`, `${o.river} · ${o.jobs} · ${o.cost}`, [o.river, o.jobs]);
        api.refreshProgress();
      }));
      host.querySelector('#sdCareerSel')?.addEventListener('change', e => { st.careerAns = e.target.value; save(); });
      host.querySelector('#sdObsBtn')?.addEventListener('click', () => {
        if (st.careerAns !== 'wq') {
          host.querySelector('#sdObsFb').innerHTML = `<div class="q-fb bad">Pick the specialist trained in water treatment &amp; ppm monitoring!</div>`;
          return;
        }
        st.checked = true; save();
        WAB.core.toast('Side File options checked & saved!', 'good');
        api.refreshProgress();
      });
    },

    renderCaseFile(host, api) {
      host.innerHTML = `<div id="sdScafHost" style="margin-bottom:12px"></div><div id="sdArtHost"></div><div id="sdCaseNext" style="margin-top:12px"></div>`;
      const sc = WAB.scaffolding.createScaffoldController({ store: api.store, scopeKey: 'lv_side_d_art', gradeMode: 'G78', onChange: () => api.refreshProgress() });
      sc.renderPicker('#sdScafHost', { title: 'Choose your Impacts writing level', subtitle: 'Tag evidence sentences in the article first, then write your recommendation.' });

      const checkDone = () => {
        const cur = api.store.get('literacy.article.side_d_art', {});
        const ok = !!cur.writeLocked;
        api.store.set('progress.c_6_5.caseDone', ok);
        if (ok) {
          host.querySelector('#sdCaseNext').innerHTML = `<div class="sh-banner good"><span>✓ Real-world impacts response saved! Head to Solve Policy.</span><button type="button" class="btn primary mini" id="sdToSolve">Next: 3. Solve Policy →</button></div>`;
          host.querySelector('#sdToSolve').addEventListener('click', () => api.setStage('solve'));
        }
      };

      WAB.literacy.renderArticleReader('#sdArtHost', ARTICLE_CFG, { store: api.store, scaffold: sc, onUpdate: checkDone });
      checkDone();
    },

    renderSolve(host, api) {
      const st = api.store.get('sd.solve', { pick: null, solved: false });
      const save = () => api.store.set('sd.solve', st);

      host.innerHTML = `
        <div class="noir-panel">
          <div class="noir-head">
            <span>⚖️ Solve Policy · Final Environmental Order Draft</span>
            <span class="sh-pill ${st.solved ? 'done' : 'todo'}">${st.solved ? '✓ Policy Signed' : 'Choose Policy'}</span>
          </div>
          <div class="noir-body">
            <div class="bp-box">${RIV.blueprints.render('side_d_policy')}</div>
            <p>Select the tribunal policy option that meets ALL ecological (SDG 6 &amp; 14) and social/economic (SDG 8 &amp; 12) criteria:</p>
            <div style="display:grid;gap:8px;margin:10px 0">
              ${[
                ['optA', 'Option A: Small fine only — permits continued midnight release of Acid Emerald'],
                ['optB', 'Option B: Permanent demolition — cleans river instantly but fires all 85 workers'],
                ['optC', 'Option C: Mandate Closed-Loop Activated Carbon Filtration Retrofit — restores <1 ppm river water while preserving 85 jobs']
              ].map(([id, lbl]) => `
                <button type="button" class="btn ${st.pick === id ? 'primary' : ''}" data-sds="${id}" ${st.solved ? 'disabled' : ''} style="justify-content:flex-start;text-align:left">${lbl}</button>`).join('')}
            </div>
            <div id="sdSolveFb"></div>
            ${!st.solved
              ? `<button type="button" class="btn primary" id="sdSolveBtn" style="margin-top:8px">Endorse Balanced Remediation Policy →</button>`
              : `<div class="sh-banner good" style="margin-top:8px"><span>✓ POLICY ENDORSED! Proceed to Side File Check or Final Ch 7 Tribunal.</span><button type="button" class="btn primary mini" id="sdToChk">Next: 4. Check →</button></div>`}
          </div>
        </div>`;

      host.querySelectorAll('[data-sds]').forEach(b => b.addEventListener('click', () => {
        st.pick = b.dataset.sds; save();
        host.querySelectorAll('[data-sds]').forEach(x => x.classList.toggle('primary', x.dataset.sds === st.pick));
      }));
      host.querySelector('#sdSolveBtn')?.addEventListener('click', () => {
        if (st.pick !== 'optC') {
          host.querySelector('#sdSolveFb').innerHTML = `<div class="q-fb bad">Remember both sides: only Closed-Loop Carbon Filtration saves BOTH clean river ecology AND local jobs!</div>`;
          return;
        }
        st.solved = true; save();
        api.store.set('progress.c_6_5.solveDone', true);
        WAB.core.toast('Balanced Closed-Loop Policy endorsed!', 'good');
        api.refreshProgress();
      });
      host.querySelector('#sdToChk')?.addEventListener('click', () => api.setStage('check'));
    }
  });
})(window);
