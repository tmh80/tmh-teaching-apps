/* ==========================================================================
   Science Chef Academy — Main Application Controller
   Wires: Identity Gate (code: CHEF), Onboarding Tour, Journal (Notes/Vocab),
   Calculator, Glossary, Academy Kitchen Map, Badge Shelf, Class Runner,
   Explore Kitchen, Test Kitchen Workshop (3 builders + 4 Build Tasks),
   Worksheet & Build Sheet PDFs, Teacher Page, & window.__chef debug hook.
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  const { $, esc } = WAB.core;

  const store = WAB.core.createStore('science_chef_academy_v1');

  let activeView = 'home'; // 'home' | 'class' | 'explore' | 'workshop' | 'teacher'
  let activeClassId = 'class1_pantry';
  let activeController = null;

  /* ---- Build Sections & Build Tasks Metadata for Teacher Page & Worksheets ---- */
  function getReadySections() {
    return SC.CLASSES_META.filter(m => m.ready && SC.classes[m.id]).map(m => {
      const mod = SC.classes[m.id];
      return {
        id: m.id,
        title: m.title,
        minutes: m.minutes,
        goal: m.goal,
        vocab: m.vocab,
        questions: mod.questions || [],
        cerItems: mod.cerItems || [],
        articleItems: mod.articleItems || [],
        qPrefix: mod.qPrefix || 'q'
      };
    });
  }

  function getBuildTasks() {
    return (SC.workshop && SC.workshop.BUILD_TASKS) ? SC.workshop.BUILD_TASKS : [];
  }

  /* ---- Initialise Shared Shell Modules ---- */
  const brandImg = $('#brandIconImg');
  if (brandImg) brandImg.src = SC.art('badge-grad');

  const identity = WAB.core.initIdentityGate({
    store,
    appTitle: 'Science Chef Academy',
    teacherCode: 'CHEF',
    onChange: () => {
      identity.renderWhoChip('#whoSlot');
      if (teacherCtrl) teacherCtrl.refresh();
      renderCurrentView();
    },
    onReady: () => {
      identity.renderWhoChip('#whoSlot');
      renderCurrentView();
    }
  });

  const scaffold = WAB.scaffolding.createScaffoldController({
    store,
    scopeKey: 'scChefLevel',
    gradeMode: 'G6',
    lockOnceChosen: false,
    onChange: () => {
      if (teacherCtrl) teacherCtrl.refresh();
      if (activeView === 'class') renderCurrentView();
    }
  });

  const journal = WAB.flow.initJournal({
    store,
    glossaryTerms: SC.GLOSSARY,
    tabs: [
      { id: 'notes', label: '📝 Notes' },
      { id: 'vocab', label: '🔤 Vocab' }
    ]
  });

  WAB.tools.initCalculator({
    triangles: [
      { name: 'Average (Mean)', top: 'Sum', left: 'Mean', right: 'Trials', note: 'Mean = Sum ÷ number of trials' }
    ]
  });

  WAB.tools.initGlossary(SC.GLOSSARY, {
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
      { title: 'Welcome to Science Chef Academy! 👨‍🍳', body: 'Learn Grade 6 Chemistry in the Kitchen with <strong>Chef Pat</strong> and <strong>Sous-Chef Pip</strong>. Tap any station on the Kitchen Map to start a class.' },
      { title: 'Put on Your X-Ray Goggles 🥽', body: 'Every dish hides tiny moving <strong>particles</strong>! Try each experiment first, look closely at the particles, and then answer the questions.' },
      { title: 'Explore & Test Kitchen Workshop 🧰', body: 'After Class 1, try free experiments in <strong>Explore Kitchen</strong> or build your own particle boxes, reactions, tables, and graphs in the <strong>Workshop</strong>!' },
      { title: 'Save Your Worksheet for Toddle 📄', body: 'Finish the Check at the end of each class (or a Workshop Build Task), then press <strong>Make my worksheet</strong> → <strong>Print or Save as PDF</strong> to hand in on Toddle!' }
    ]
  });

  function getTeacherTasks() {
    const tasks = [...getBuildTasks()];
    if (SC.bistro && SC.bistro.getTeacherTask) tasks.push(SC.bistro.getTeacherTask());
    return tasks;
  }

  const teacherCfg = {
    appTitle: 'Science Chef Academy',
    gradeLabel: 'Grade 6',
    gradeMode: 'G6',
    teacherCode: 'CHEF',
    store,
    identity,
    scaffold,
    sections: getReadySections(),
    buildTasks: getTeacherTasks(),
    onPrintItem: (mode, ptype, item) => {
      if (ptype === 'task' && item && item.kind === 'bistro') {
        SC.bistro.openTastingCard(mode, { store, identity });
      } else if (ptype === 'task') {
        SC.workshop.openBuildSheet(item, mode, { store, identity });
      } else {
        openClassWorksheet(item.id, mode);
      }
    },
    onPrintMode: (mode, sel) => {
      const first = Array.isArray(sel) ? sel[0] : sel;
      openClassWorksheet(first ? first.id : activeClassId, mode);
    }
  };
  const teacherCtrl = WAB.teacher.renderTeacherPage('#view-teacher', teacherCfg);

  /* ---- Badge & Explore/Workshop Unlock Helpers ---- */
  function isClass1Done() {
    return !!store.get('badges.class1_pantry', false);
  }
  function isClass1CheckDone() {
    const c1 = SC.classes.class1_pantry;
    return c1 ? c1.questions.every(q => !!store.get(`c1q.${q.id}.locked`, false)) : false;
  }

  function showStampPopup(meta, opts = {}) {
    const mod = SC.classes[meta.id];
    const nextMeta = SC.CLASSES_META.find(m => m.num === meta.num + 1 && m.ready);
    const modal = document.createElement('div');
    modal.className = 'sc-stamp-modal';
    modal.innerHTML = `
      <div class="sc-stamp-card">
        <img src="${SC.art(opts.graduated ? 'badge-grad' : meta.badge)}" alt="${esc(meta.short)} Badge">
        <h2 style="margin:10px 0 6px">${opts.graduated ? '🎓 Head Science Chef Graduated!' : '🎉 Apron Badge Earned!'}</h2>
        <p style="margin:0 0 8px;font-weight:700">${esc(meta.title)}</p>
        ${opts.openedExplore ? `<div class="q-fb good" style="margin:10px 0">🔬 <strong>Explore Kitchen &amp; Test Kitchen Workshop are now open!</strong> You can now test any kitchen experiment or Build Task freely.</div>` : ''}
        ${opts.graduated ? `<div class="q-fb good" style="margin:10px 0">🏆 You earned all 6 Apron Badges across Science Chef Academy!</div>` : ''}
        <p style="font-size:.92rem;color:var(--muted);margin:0 0 14px">Next up: finish the <strong>Check</strong> to make your worksheet PDF for Toddle!</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
          <button type="button" class="btn primary" id="scStampReview">Start the Check →</button>
          ${opts.openedExplore ? `<button type="button" class="btn" id="scStampExplore">Open Explore Kitchen</button>` : ''}
          ${opts.openedExplore ? `<button type="button" class="btn" id="scStampWorkshop">Open Workshop</button>` : ''}
          ${opts.openedExplore ? `<button type="button" class="btn" id="scStampBistro">Open Bistro</button>` : ''}
          ${nextMeta ? `<button type="button" class="btn" id="scStampNextClass">Keep going: Class ${nextMeta.num} →</button>` : ''}
          <button type="button" class="btn" id="scStampClose">Keep going here</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector('#scStampClose').addEventListener('click', close);
    modal.querySelector('#scStampReview').addEventListener('click', () => {
      close();
      const sKey = (mod && mod.stateKey) || 'c1.state';
      const cState = store.get(sKey, {});
      cState.stage = 'check';
      store.set(sKey, cState);
      openView('class', meta.id);
    });
    modal.querySelector('#scStampExplore')?.addEventListener('click', () => {
      close();
      openView('explore');
    });
    modal.querySelector('#scStampWorkshop')?.addEventListener('click', () => {
      close();
      openView('workshop');
    });
    modal.querySelector('#scStampBistro')?.addEventListener('click', () => {
      close();
      openView('bistro');
    });
    modal.querySelector('#scStampNextClass')?.addEventListener('click', () => {
      close();
      if (nextMeta) openView('class', nextMeta.id);
    });
  }

  /* ---- Worksheet & Build Sheet Helpers ---- */
  function openClassWorksheet(classId, mode) {
    const mod = SC.classes[classId] || SC.classes.class1_pantry;
    const meta = mod.meta;
    const lv = scaffold.getLevel();
    const isActive = activeController && activeClassId === meta.id;
    const steps = isActive && activeController.getStepsForWorksheet
      ? activeController.getStepsForWorksheet()
      : [
          { label: `${meta.short} Learn Steps`, done: !!store.get(`badges.${meta.id}`, false) },
          { label: `${meta.short} Check`, done: mod.questions.every(q => !!store.get(`${mod.qPrefix}.${q.id}.locked`, false)) }
        ];
    const extraBlocks = isActive && activeController.getExtraBlocksForWorksheet
      ? activeController.getExtraBlocksForWorksheet()
      : (mod.getExtraBlocks ? mod.getExtraBlocks(store) : []);
    WAB.worksheet.openWorksheet({
      mode: mode || 'student',
      user: identity.getUser(),
      appTitle: 'Science Chef Academy',
      gradeMode: 'G6',
      sectionTitle: meta.title,
      levelText: lv ? `${lv.name} (${scaffold.capText(lv.id)})` : '',
      steps,
      questions: mod.questions,
      cerItems: mod.cerItems || [],
      articleItems: mod.articleItems || [],
      extraBlocks,
      store,
      qPrefix: mod.qPrefix
    });
  }

  /* ---- Home View (Hero + Academy Kitchen Map + Class Cards + Workshop Showcase) ---- */
  function renderHome(host) {
    const user = identity.getUser();
    const freeOpen = isClass1Done() || user.teacher;
    const nextUnfinished = SC.CLASSES_META.find(m => m.ready && !store.get(`badges.${m.id}`, false)) || SC.CLASSES_META[0];
    const earnedCount = SC.CLASSES_META.filter(m => !!store.get(`badges.${m.id}`, false)).length;

    host.innerHTML = `
      <div class="sc-hero">
        <div>
          <img class="sc-hero-img" src="${SC.art('hero-kitchen')}" alt="Chef Pat and Sous-Chef Pip in Science Chef Academy">
        </div>
        <div>
          <span class="sh-pill done" style="margin-bottom:8px;display:inline-block">Grade 6 · Chemistry in the Kitchen</span>
          <h1>Welcome to Science Chef Academy!</h1>
          <p>Team up with <strong>Chef Pat</strong> and <strong>Sous-Chef Pip</strong> to look inside everyday cooking with <strong>X-Ray Particle Goggles</strong>. Earn all 6 cartoon Apron Badges to graduate as Head Science Chef!</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn primary" id="heroStartBtn">🚀 ${earnedCount === 0 ? 'Start' : earnedCount === 6 ? 'Review' : 'Continue'} Class ${nextUnfinished.num}: ${esc(nextUnfinished.short)}</button>
            <button type="button" class="btn" id="heroExploreBtn">${freeOpen ? '🔬 Explore Kitchen' : '🔒 Explore (after Class 1)'}</button>
            <button type="button" class="btn" id="heroWorkshopBtn">${freeOpen ? '🧰 Test Kitchen Workshop' : '🔒 Workshop (after Class 1)'}</button>
          </div>
          ${!freeOpen ? `<div style="margin-top:8px;font-size:.86rem;color:var(--muted)">Explore &amp; Workshop open automatically after Class 1. <button type="button" class="btn mini" id="heroExploreAnyway" style="margin-left:4px">Open Explore anyway</button> <button type="button" class="btn mini" id="heroWorkshopAnyway" style="margin-left:4px">Open Workshop anyway</button></div>` : ''}
        </div>
      </div>

      <div class="sc-badge-shelf">
        <strong style="margin-right:6px">🏅 Your Apron Badges (${earnedCount}/6):</strong>
        ${SC.CLASSES_META.map(m => {
          const earned = !!store.get(`badges.${m.id}`, false);
          return `<div class="sc-badge-slot">
            <img class="sc-badge-img ${earned ? '' : 'locked'}" src="${SC.art(m.badge)}" alt="${esc(m.short)}">
            <span>${earned ? '✓ ' : ''}${esc(m.short)}</span>
          </div>`;
        }).join('')}
        ${earnedCount === 6 ? `<div class="sc-badge-slot"><img class="sc-badge-img" src="${SC.art('badge-grad')}" alt="Head Science Chef"><span style="color:var(--good)">🎓 Graduated!</span></div>` : ''}
      </div>

      <h2 style="margin:0 0 8px">🗺️ Tap a Kitchen Station on the Academy Map</h2>
      <div class="sc-map-wrap">
        <img class="sc-map-bg" src="${SC.art('kitchen-map')}" alt="Science Chef Academy Kitchen Map">
        ${SC.CLASSES_META.map(m => {
          const earned = !!store.get(`badges.${m.id}`, false);
          return `<button type="button" class="sc-hotspot ${earned ? 'done' : ''} ${m.ready ? '' : 'soon'}" style="left:${m.mapPos.x}%;top:${m.mapPos.y}%" data-open-class="${m.id}">
            <img src="${SC.art(m.badge)}" alt="">
            <span>Class ${m.num}: ${esc(m.short)}</span>
          </button>`;
        }).join('')}
      </div>

      <h2 style="margin:14px 0 10px">📚 Academy Classes</h2>
      <div class="sc-grid-3">
        ${SC.CLASSES_META.map(m => {
          const earned = !!store.get(`badges.${m.id}`, false);
          const mod = SC.classes[m.id];
          const chkDone = mod ? mod.questions.every(q => !!store.get(`${mod.qPrefix}.${q.id}.locked`, false)) : false;
          return `<div class="sc-class-card ${earned ? 'done' : ''}">
            <div class="sc-class-head">
              <img class="sc-badge-img ${earned || m.ready ? '' : 'locked'}" src="${SC.art(m.badge)}" alt="">
              <div>
                <div style="font-weight:800;font-size:.98rem">Class ${m.num} · ${esc(m.short)}</div>
                <div style="font-size:.8rem;color:var(--muted)">approx. ${m.minutes} min</div>
              </div>
            </div>
            <p style="margin:0;font-size:.88rem;line-height:1.4;color:var(--muted)">${esc(m.goal)}</p>
            <div style="margin-top:auto;padding-top:6px;display:flex;align-items:center;justify-content:space-between">
              <span class="sh-pill ${earned ? 'done' : 'todo'}">${earned && chkDone ? '✓ Complete' : earned ? '✓ Badge · Check left' : 'Ready'}</span>
              <button type="button" class="btn primary mini" data-open-class="${m.id}">Open →</button>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="sc-card" style="margin-top:16px;background:linear-gradient(135deg,#fff8e1 0%,#f2fbf6 100%)">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
          <div>
            <h2 style="margin:0 0 4px">🧰 The Test Kitchen Workshop (Open Builders &amp; Investigations)</h2>
            <p style="margin:0;font-size:.92rem;color:var(--muted)">Build your own Particle Box, mix 14 kitchen ingredients at the Reaction Station, tackle 4 live-checked Build Tasks, or run an Open Kitchen Investigation with the Table &amp; Graph Maker!</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn primary" id="cardWorkshopBtn">${freeOpen ? '🧰 Open Workshop →' : '🚀 Start Class 1 First'}</button>
            ${!freeOpen ? `<button type="button" class="btn" id="cardWorkshopAnyway">Open it anyway</button>` : ''}
          </div>
        </div>
      </div>

      <div class="sc-card" style="margin-top:14px;background:linear-gradient(135deg,#fff0d4 0%,#ffe3b8 100%)">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px">
          <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:240px">
            <img src="${SC.art('bistro-pat-kiss')}" alt="Chef Pat" style="width:62px;height:62px;object-fit:contain;flex:0 0 62px">
            <div>
              <h2 style="margin:0 0 4px">🍽️ Chef Pat’s Secret Bistro ${freeOpen ? `· ${(SC.bistroData.getUnlocked(store)).unlockedFoods.length}/16 Foods` : '· Unlocks after Class 1'}</h2>
              <p style="margin:0;font-size:.92rem;color:#4a3a2a">Cook a two-piece meal (Main + Side), pick your aim and time, get a wild dish name, and unlock new ingredients after every class!</p>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn primary" id="cardBistroBtn">${freeOpen ? '🍽️ Open Bistro →' : '🚀 Start Class 1 First'}</button>
            ${!freeOpen ? `<button type="button" class="btn" id="cardBistroAnyway">Open it anyway</button>` : ''}
          </div>
        </div>
      </div>
    `;

    host.querySelector('#heroStartBtn')?.addEventListener('click', () => openView('class', nextUnfinished.id));
    host.querySelector('#heroExploreBtn')?.addEventListener('click', () => {
      if (freeOpen) openView('explore');
      else openView('class', 'class1_pantry');
    });
    host.querySelector('#heroWorkshopBtn')?.addEventListener('click', () => {
      if (freeOpen) openView('workshop');
      else openView('class', 'class1_pantry');
    });
    host.querySelector('#heroExploreAnyway')?.addEventListener('click', () => openView('explore'));
    host.querySelector('#heroWorkshopAnyway')?.addEventListener('click', () => openView('workshop'));
    host.querySelector('#cardWorkshopBtn')?.addEventListener('click', () => {
      if (freeOpen) openView('workshop');
      else openView('class', 'class1_pantry');
    });
    host.querySelector('#cardWorkshopAnyway')?.addEventListener('click', () => openView('workshop'));
    host.querySelector('#cardBistroBtn')?.addEventListener('click', () => {
      if (freeOpen) openView('bistro');
      else openView('class', 'class1_pantry');
    });
    host.querySelector('#cardBistroAnyway')?.addEventListener('click', () => openView('bistro'));
    host.querySelectorAll('[data-open-class]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.openClass;
      const meta = SC.CLASSES_META.find(m => m.id === id);
      if (meta && meta.ready && SC.classes[id]) openView('class', id);
      else WAB.core.toast(`${meta ? meta.short : 'This class'} is not ready yet.`, 'info');
    }));
  }

  /* ---- View Switcher ---- */
  function destroyActive() {
    if (activeController && activeController.destroy) {
      try { activeController.destroy(); } catch (_) {}
    }
    activeController = null;
  }

  function renderReminderBanner() {
    const slot = $('#exploreReminderSlot');
    if (!slot) return;
    const user = identity.getUser();
    if ((activeView === 'explore' || activeView === 'workshop' || activeView === 'bistro') && !user.teacher && !isClass1CheckDone()) {
      slot.innerHTML = `<div class="sc-reminder-banner">
        <div><strong>📄 Don’t forget your worksheet!</strong> Finish the Class 1 Check so you can save your PDF for Toddle.</div>
        <button type="button" class="btn primary mini" id="remGoCheck">Go to Class 1 Check →</button>
      </div>`;
      slot.querySelector('#remGoCheck')?.addEventListener('click', () => {
        const cState = store.get('c1.state', {});
        cState.stage = 'check';
        store.set('c1.state', cState);
        openView('class', 'class1_pantry');
      });
    } else {
      slot.innerHTML = '';
    }
  }

  function renderCurrentView() {
    destroyActive();
    ['home', 'class', 'explore', 'workshop', 'bistro', 'teacher'].forEach(v => {
      const el = $(`#view-${v}`);
      if (el) el.hidden = v !== activeView;
    });
    renderReminderBanner();

    if (activeView === 'home') {
      renderHome($('#view-home'));
    } else if (activeView === 'class') {
      const mod = SC.classes[activeClassId] || SC.classes.class1_pantry;
      activeController = mod.render($('#view-class'), {
        store,
        identity,
        journal,
        scaffold,
        onBadgeEarned: showStampPopup,
        onProgressChange: () => { if (teacherCtrl) teacherCtrl.refresh(); },
        onOpenWorksheet: mode => openClassWorksheet(mod.meta.id, mode)
      });
    } else if (activeView === 'explore') {
      activeController = SC.explore.render($('#view-explore'), { store, journal });
    } else if (activeView === 'workshop') {
      activeController = SC.workshop.render($('#view-workshop'), {
        store,
        identity,
        journal,
        onProgressChange: () => { if (teacherCtrl) teacherCtrl.refresh(); }
      });
    } else if (activeView === 'bistro') {
      activeController = SC.bistro.render($('#view-bistro'), {
        store,
        identity,
        onOpenClass: cid => openView('class', cid)
      });
    } else if (activeView === 'teacher') {
      teacherCtrl.refresh();
    }
  }

  function openView(view, classId) {
    activeView = view;
    if (classId) activeClassId = classId;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---- Top Bar Navigation ---- */
  $('#homeLogoBtn')?.addEventListener('click', () => openView('home'));
  $('#homeNavBtn')?.addEventListener('click', () => openView('home'));
  $('#exploreNavBtn')?.addEventListener('click', () => openView('explore'));
  $('#workshopNavBtn')?.addEventListener('click', () => openView('workshop'));
  $('#bistroNavBtn')?.addEventListener('click', () => openView('bistro'));
  $('#tourBtn')?.addEventListener('click', () => tour.open(true));
  $('#journalBtn')?.addEventListener('click', () => journal.toggle());
  $('#savePdfBtn')?.addEventListener('click', () => {
    if (activeView === 'bistro') {
      SC.bistro.openTastingCard('student', { store, identity });
      return;
    }
    if (activeView === 'workshop') {
      const tab = store.get('ws.activeTab', 'particle_box');
      if (tab === 'open_investigation' && global.__wsInvestigation) {
        global.__wsInvestigation.openWorksheet('student');
        return;
      }
      const pboxTask = tab === 'particle_box' ? store.get('ws.pbox.activeTaskId', 'free') : null;
      const rsTask = tab === 'reaction_station' ? store.get('ws.rstation.activeTaskId', 'free') : null;
      const tid = pboxTask || rsTask;
      const task = getBuildTasks().find(t => t.id === tid);
      if (task) {
        const bState = task.builderId === 'particle_box' ? store.get('ws.pbox', {}) : store.get('ws.rstation', {});
        const snapFn = task.builderId === 'particle_box' ? global.__wsParticleBox?.getSnapshot : global.__wsReactionStation?.getSnapshot;
        if (snapFn) store.set(`ws.snap.${task.id}`, snapFn());
        SC.workshop.confirmOrOpenBuildSheet(task, bState, { store, identity, getLiveSnapshot: snapFn });
        return;
      }
      WAB.core.toast('Pick a Build Task (1–4) or Open Investigation to save a Workshop PDF, or open a Class for a class worksheet.', 'info');
      return;
    }
    openClassWorksheet(activeClassId, 'student');
  });
  $('#teacherNavBtn')?.addEventListener('click', () => openView('teacher'));

  /* ---- Debug Hook for Automated Tests & make-worksheets.js ---- */
  global.__chef = {
    store,
    identity,
    scaffold,
    journal,
    openView,
    openWorksheet: (mode, cid) => openClassWorksheet(cid || activeClassId, mode),
    openBuildSheet: (taskId, mode) => {
      const task = getBuildTasks().find(t => t.id === taskId) || getBuildTasks()[0];
      if (task) SC.workshop.openBuildSheet(task, mode || 'student', { store, identity });
    },
    openTastingCard: (mode, rec) => SC.bistro.openTastingCard(mode || 'student', { store, identity }, rec),
    openMarkingScheme: (ptype, id) => {
      const item = ptype === 'task'
        ? getTeacherTasks().find(t => t.id === id)
        : getReadySections().find(s => s.id === id);
      if (item) WAB.teacher.openMarkingScheme(item, teacherCfg, ptype === 'task');
    },
    getSections: getReadySections,
    getBuildTasks,
    getTeacherTasks,
    teacherCfg,
    buildAIFeedbackText: (secs, tasks) => WAB.teacher.buildAIFeedbackText(teacherCfg, secs, scaffold, tasks),
    buildMarkingSchemeText: (item, isTask) => WAB.teacher.buildMarkingSchemeText(item, teacherCfg, isTask),
    validatePlan: () => WAB.questions.validateQuestionPlan(getReadySections()),
    getActiveEngine: () => SC._activeEngine || SC._exploreEngine || SC._workshopReactionEngine || null,
    switchWorkshopTab: tab => {
      if (activeView !== 'workshop') openView('workshop');
      if (activeController && activeController.switchTab) activeController.switchTab(tab);
    }
  };

  renderCurrentView();
})(window);
