/* ==========================================================================
   Science Chef Academy — Main Application Controller
   Wires: Identity Gate (code: CHEF), Onboarding Tour, Journal (Runs/Notes/
   Vocab), Calculator, Glossary, Academy Kitchen Map, Badge Shelf, Class
   Runner, Explore Kitchen, Worksheet PDFs, Teacher Page, & window.__chef hook.
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  const { $, esc } = WAB.core;

  const store = WAB.core.createStore('science_chef_academy_v1');

  let activeView = 'home'; // 'home' | 'class' | 'explore' | 'teacher'
  let activeClassId = 'class1_pantry';
  let activeController = null;

  /* ---- Build Sections Metadata for Teacher Page & Worksheets ---- */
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
      { title: 'Your Kitchen Tools 📓🧮', body: 'Open your <strong>Journal</strong> at the top to write notes and look up glossary words. Need maths help? Tap the <strong>Calculator</strong> button in the bottom-right corner anytime.' },
      { title: 'Save Your Worksheet for Toddle 📄', body: 'Finish the Check at the end of each class, then press <strong>Make my worksheet</strong> → <strong>Print or Save as PDF</strong> to hand in on Toddle!' }
    ]
  });

  const teacherCtrl = WAB.teacher.renderTeacherPage('#view-teacher', {
    appTitle: 'Science Chef Academy (Grade 6)',
    gradeLabel: 'Grade 6',
    gradeMode: 'G6',
    identity,
    scaffold,
    sections: getReadySections(),
    onPrintMode: (mode, sel) => {
      const first = Array.isArray(sel) ? sel[0] : sel;
      openClassWorksheet(first ? first.id : activeClassId, mode);
    }
  });

  /* ---- Badge & Explore Unlock Helpers ---- */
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
        ${opts.openedExplore ? `<div class="q-fb good" style="margin:10px 0">🔬 <strong>Explore Kitchen is now open!</strong> You can now test any kitchen experiment freely.</div>` : ''}
        ${opts.graduated ? `<div class="q-fb good" style="margin:10px 0">🏆 You earned all 6 Apron Badges across Science Chef Academy!</div>` : ''}
        <p style="font-size:.92rem;color:var(--muted);margin:0 0 14px">Next up: finish the <strong>Check</strong> to make your worksheet PDF for Toddle!</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
          <button type="button" class="btn primary" id="scStampReview">Start the Check →</button>
          ${opts.openedExplore ? `<button type="button" class="btn" id="scStampExplore">Open Explore Kitchen</button>` : ''}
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
    modal.querySelector('#scStampNextClass')?.addEventListener('click', () => {
      close();
      if (nextMeta) openView('class', nextMeta.id);
    });
  }

  /* ---- Worksheet Helper ---- */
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

  /* ---- Home View (Hero + Interactive Academy Kitchen Map + Class Cards) ---- */
  function renderHome(host) {
    const user = identity.getUser();
    const exploreOpen = isClass1Done() || user.teacher;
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
            <button type="button" class="btn" id="heroExploreBtn">${exploreOpen ? '🔬 Open Explore Kitchen' : '🔒 Explore (opens after Class 1)'}</button>
          </div>
          ${!exploreOpen ? `<div style="margin-top:8px;font-size:.86rem;color:var(--muted)">Explore opens automatically when you finish Class 1. <button type="button" class="btn mini" id="heroExploreAnyway" style="margin-left:4px">Open it anyway</button></div>` : ''}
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
            <span>Class ${m.num}: ${esc(m.short)}${m.ready ? '' : ' (Next)'}</span>
          </button>`;
        }).join('')}
      </div>

      <h2 style="margin:14px 0 10px">📚 Academy Classes</h2>
      <div class="sc-grid-3">
        ${SC.CLASSES_META.map(m => {
          const earned = !!store.get(`badges.${m.id}`, false);
          const mod = SC.classes[m.id];
          const chkDone = mod ? mod.questions.every(q => !!store.get(`${mod.qPrefix}.${q.id}.locked`, false)) : false;
          return `<div class="sc-class-card ${earned ? 'done' : ''} ${m.ready ? '' : 'soon'}">
            <div class="sc-class-head">
              <img class="sc-badge-img ${earned || m.ready ? '' : 'locked'}" src="${SC.art(m.badge)}" alt="">
              <div>
                <div style="font-weight:800;font-size:.98rem">Class ${m.num} · ${esc(m.short)}</div>
                <div style="font-size:.8rem;color:var(--muted)">approx. ${m.minutes} min</div>
              </div>
            </div>
            <p style="margin:0;font-size:.88rem;line-height:1.4;color:var(--muted)">${esc(m.goal)}</p>
            <div style="margin-top:auto;padding-top:6px;display:flex;align-items:center;justify-content:space-between">
              <span class="sh-pill ${earned ? 'done' : 'todo'}">${earned && chkDone ? '✓ Complete' : earned ? '✓ Badge · Check left' : m.ready ? 'Ready' : 'Coming soon'}</span>
              ${m.ready ? `<button type="button" class="btn primary mini" data-open-class="${m.id}">Open →</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
    `;

    host.querySelector('#heroStartBtn')?.addEventListener('click', () => openView('class', nextUnfinished.id));
    host.querySelector('#heroExploreBtn')?.addEventListener('click', () => {
      if (exploreOpen) openView('explore');
      else openView('class', 'class1_pantry');
    });
    host.querySelector('#heroExploreAnyway')?.addEventListener('click', () => openView('explore'));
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
    if (activeView === 'explore' && !user.teacher && !isClass1CheckDone()) {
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
    ['home', 'class', 'explore', 'teacher'].forEach(v => {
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
  $('#tourBtn')?.addEventListener('click', () => tour.open(true));
  $('#journalBtn')?.addEventListener('click', () => journal.toggle());
  $('#savePdfBtn')?.addEventListener('click', () => openClassWorksheet(activeClassId, 'student'));
  $('#teacherNavBtn')?.addEventListener('click', () => openView('teacher'));

  /* ---- Debug Hook for Automated Tests ---- */
  global.__chef = {
    store,
    identity,
    scaffold,
    journal,
    openView,
    openWorksheet: (mode, cid) => openClassWorksheet(cid || activeClassId, mode),
    getSections: getReadySections,
    validatePlan: () => WAB.questions.validateQuestionPlan(getReadySections()),
    getActiveEngine: () => SC._activeEngine || SC._exploreEngine || null
  };

  renderCurrentView();
})(window);
