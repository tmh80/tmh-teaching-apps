/* ==========================================================================
   Stranded — Main Application Controller (Story Mode, Sandbox, Teacher Mode)
   Orchestrates Identity Gate, Journal, Calculator, Glossary, Tour,
   4-Stage Chapter Runner (Learn -> Activity -> Build -> Check), and PDFs.
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};
  const { $, esc, toast } = WAB.core;

  const store = WAB.core.createStore('wab_stranded_g6_v1');
  let activeView = 'home'; // 'home' | 'chapter' | 'sandbox' | 'workbench' | 'teacher'
  let activeChNum = 0;
  let activeStage = 'learn'; // 'learn' | 'activity' | 'build' | 'check'
  let campCtrl = null;
  let campLighting = store.get('ui.lighting', 'day');
  let teacherCtrl = null;
  let cleanups = [];
  function runCleanups() {
    while (cleanups.length) {
      try { cleanups.pop()(); } catch (e) {}
    }
    if (campCtrl) { try { campCtrl.destroy(); } catch (e) {} campCtrl = null; }
  }

  /* ---- Theme Toggle (Light / Island Dusk Dark) ---- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    store.set('ui.theme', theme);
    const btn = $('#topThemeBtn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dusk';
  }
  applyTheme(store.get('ui.theme', 'light'));
  $('#topThemeBtn')?.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  /* ---- Identity Gate (Teacher Code: STRANDED) ---- */
  const identity = WAB.core.initIdentityGate({
    store,
    appTitle: 'Stranded',
    teacherCode: 'STRANDED',
    onChange: () => {
      identity.renderWhoChip('#whoSlot');
      render();
    },
    onReady: () => {
      identity.renderWhoChip('#whoSlot');
      render();
      if (!identity.isTeacher() && !store.get('introSeen', false) && STR.scenes) {
        STR.scenes.openIntroStory({
          user: identity.getUser(),
          onDone: () => {
            store.set('introSeen', true);
            tour.open(false);
          }
        });
      } else {
        tour.open(false);
      }
    }
  });

  /* ---- Journal, Calculator & Auto-Glossary ---- */
  const journal = WAB.flow.initJournal({
    store,
    glossaryTerms: STR.data.GLOSSARY,
    onlyMetVocab: false
  });

  WAB.tools.initCalculator({
    triangles: [
      { name: 'Average of 3 Trials', top: 'Total of 3 trials', left: 'Average', right: '3', note: 'Average = (Trial 1 + Trial 2 + Trial 3) ÷ 3' },
      { name: 'Evaporation Rate', top: 'Water lost (mL)', left: 'Rate (mL/min)', right: 'Time (min)', note: 'Rate = Water lost ÷ Time' }
    ]
  });

  const glossary = WAB.tools.initGlossary(STR.data.GLOSSARY, {
    observeRoot: '#mainRoot',
    onTermMet: term => {
      const met = new Set(store.get('journal.vocabMet', []));
      met.add(term.toLowerCase());
      store.set('journal.vocabMet', [...met]);
    }
  });

  /* ---- Onboarding Tour ---- */
  const tour = WAB.flow.initTour({
    store,
    storeKey: 'tourDismissed',
    cards: [
      { title: 'Welcome to Your Class Camp!', body: 'Your Grade 6 class field-trip ferry washed ashore during a storm! You are Lead Camp Chemist, working with classmate Tara (Camp Coordinator), Arthur, and Paola.' },
      { title: '4 Steps Every Chapter', body: 'Each chapter rotates: 1. Learn in the lab (check Key Words to Know first!), 2. Practise a science skill, 3. Build for camp, and 4. Check your ideas to save a worksheet PDF.' },
      { title: 'Journal & Glossary', body: 'Tap any dotted word for a meaning. Open 📓 Journal anytime to see your experiment runs, notes, and science vocabulary.' },
      { title: 'Need a Calculator?', body: 'Use the 🧮 Calculator in the bottom-right corner whenever you need to calculate averages or evaporation rates.' }
    ]
  });

  /* ---- Helper APIs passed to Chapters ---- */
  function isUnlocked(chNum) {
    return !!store.get(`progress.ch${chNum}.buildDone`, false);
  }
  function getUnlockedMap() {
    const m = {};
    for (let i = 1; i <= 7; i++) m[i] = isUnlocked(i);
    return m;
  }
  function isStageDone(chNum, stg) {
    return !!store.get(`progress.ch${chNum}.${stg}Done`, false);
  }
  function setStageDone(chNum, stg, val = true) {
    store.set(`progress.ch${chNum}.${stg}Done`, !!val);
    if (stg === 'build' && val) {
      store.set(`progress.ch${chNum}.stamp`, true);
    }
  }
  function getChapterStatus(ch) {
    const learn = isStageDone(ch.num, 'learn');
    const act = isStageDone(ch.num, 'activity');
    const build = isStageDone(ch.num, 'build');
    const checkDone = (ch.questions || []).length > 0 && (ch.questions || []).every(q => !!store.get(`q.${q.id}`, {}).locked);
    if (build && checkDone) return 'done';
    if (learn || act || build || checkDone) return 'part';
    return 'todo';
  }
  function recordRun(title, summary, chips) {
    journal.addRun({ title, summary, chips });
  }

  /* ---- Top Bar Actions ---- */
  $('#navHomeBtn')?.addEventListener('click', () => { activeView = 'home'; render(); });
  $('#topJournalBtn')?.addEventListener('click', () => journal.toggle());
  $('#topLensBtn')?.addEventListener('click', () => {
    if (!isUnlocked(2) && !identity.isTeacher()) {
      toast('Complete Chapter 2 (The Particle Lens) to unlock the portable Brass Lens — or switch to Teacher Mode!', 'bad');
      return;
    }
    STR.widgets.openParticleLens('water');
  });
  $('#topBackupBtn')?.addEventListener('click', () => {
    const bg = document.createElement('div');
    bg.className = 'sh-modal-bg';
    bg.innerHTML = `<div class="sh-modal" role="dialog" aria-modal="true">
      <h3>💾 Save or Load Progress</h3>
      <p style="color:var(--muted)">Use this if you switch laptops or iPads at school.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">
        <button type="button" class="btn primary" id="bkExport">⬇ Save progress file (.json)</button>
        <button type="button" class="btn" id="bkImport">📂 Open progress file</button>
      </div>
      <div style="text-align:right"><button type="button" class="btn mini" id="bkClose">Close</button></div>
    </div>`;
    document.body.appendChild(bg);
    bg.querySelector('#bkExport').addEventListener('click', () => {
      const u = identity.getUser();
      store.exportJSON(`stranded-${u.name || 'student'}`);
      bg.remove();
    });
    bg.querySelector('#bkImport').addEventListener('click', () => {
      bg.remove();
      $('#backupFileInp').click();
    });
    bg.querySelector('#bkClose').addEventListener('click', () => bg.remove());
  });
  $('#backupFileInp')?.addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (f) store.importJSON(f, () => { identity.renderWhoChip('#whoSlot'); render(); });
    e.target.value = '';
  });

  function openChapterWorksheet(ch, mode = 'student') {
    const user = identity.getUser();
    const qs = ch.questions || [];
    const unfinished = [];
    if (mode === 'student') {
      if (!isStageDone(ch.num, 'learn')) unfinished.push({ label: `Chapter ${ch.num} Learn lab`, targetId: 'stageTab-learn' });
      if (!isStageDone(ch.num, 'activity')) unfinished.push({ label: `Chapter ${ch.num} Skill activity`, targetId: 'stageTab-activity' });
      if (!isStageDone(ch.num, 'build')) unfinished.push({ label: `Chapter ${ch.num} Camp build`, targetId: 'stageTab-build' });
      qs.forEach((q, i) => {
        if (!store.get(`q.${q.id}`, {}).locked) {
          unfinished.push({ label: `Check Q${i + 1}`, targetId: `qcard-${q.id}` });
        }
      });
    }

    const doOpen = () => {
      const sc = WAB.scaffolding.createScaffoldController({ store, scopeKey: `lv_${ch.id}`, gradeMode: 'G6' });
      const lv = sc.getLevel();
      const extraBlocks = ch.getExtraBlocks ? ch.getExtraBlocks(store, mode) : [];
      WAB.worksheet.openWorksheet({
        mode,
        user,
        appTitle: 'Stranded — Grade 6 Chemistry',
        sectionTitle: `Chapter ${ch.num}: ${ch.title}`,
        levelText: lv ? `Challenge level: ${lv.name} (${lv.capG6Band})` : '',
        steps: [
          { label: '1. Learn lab', done: isStageDone(ch.num, 'learn') },
          { label: '2. Skill activity', done: isStageDone(ch.num, 'activity') },
          { label: '3. Camp build', done: isStageDone(ch.num, 'build') },
          { label: '4. Check review', done: qs.length > 0 && qs.every(q => !!store.get(`q.${q.id}`, {}).locked) }
        ],
        questions: qs,
        cerItems: ch.cerItems || [],
        articleItems: ch.articleItems || [],
        extraBlocks,
        store,
        qPrefix: 'q'
      });
    };

    if (mode === 'student' && unfinished.length > 0) {
      WAB.flow.warnUnfinished({
        title: 'Save your worksheet so far?',
        message: 'Some parts of this chapter are still unfinished. You can jump straight to them or save anyway:',
        missing: unfinished,
        continueLabel: 'Make worksheet anyway',
        onContinue: doOpen
      });
    } else {
      doOpen();
    }
  }

  $('#topSavePdfBtn')?.addEventListener('click', () => {
    const ch = STR.registry.getChapter(activeChNum) || STR.registry.getChapters()[0];
    if (ch) openChapterWorksheet(ch, 'student');
    else toast('Open a chapter first to save its worksheet.');
  });

  /* ---- Render Home Screen ---- */
  function renderHome() {
    const root = $('#appContent');
    const chapters = STR.registry.getChapters();
    const ch1Done = isUnlocked(1);
    const unlockedMap = getUnlockedMap();
    const u = identity.getUser();

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn mini soft" id="homeIntroBtn">🎬 Watch Intro Story</button>
          <button type="button" class="btn mini" id="homeTourBtn">🧭 Replay Tour</button>
        </div>
        <button type="button" class="btn soft mini" id="openTeacherPageBtn">👩‍🏫 For teachers: set classwork or homework</button>
      </div>

      <section class="wood-panel">
        <div class="wood-head">
          <span>🏝️ Castaway Camp — ${esc(u.cls || 'Grade 6')} Field-Trip Island</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap" id="campLightBar">
            ${['dawn', 'day', 'dusk', 'night'].map(lt => `<button type="button" class="btn mini ${campLighting === lt ? 'primary' : ''}" data-lt="${lt}">${lt === 'dawn' ? '🌅 Dawn' : lt === 'day' ? '☀️ Day' : lt === 'dusk' ? '🌇 Dusk' : '🌙 Night'}</button>`).join('')}
          </div>
        </div>
        <div class="wood-body">
          <div class="home-hero-grid">
            <div class="camp-canvas-wrap">
              <canvas id="homeCampCanvas" class="camp-canvas px-art" width="640" height="360"></canvas>
              <div class="camp-bar">
                <span>Tap any camp spot—or the tide bottle—to jump right in!</span>
                <span><strong>${Object.values(unlockedMap).filter(Boolean).length} of 7</strong> builds unlocked</span>
              </div>
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                ${STR.sprites.imgHTML('maya_happy', 'Classmate Tara', 3)}
                ${STR.sprites.imgHTML('leo_teach', 'Arthur — Class Science Whiz', 3)}
                <div>
                  <h1 style="margin:0;font-size:1.5rem">Stranded!</h1>
                  <div style="font-size:.9rem;color:var(--muted)">${esc(u.cls || 'Grade 6')} Kitchen Chemistry Field Trip</div>
                </div>
              </div>
              <p>A storm beached your class ferry with classmates <strong>Tara (Camp Coordinator)</strong>, <strong>Arthur (Class Science Whiz)</strong>, and <strong>Paola</strong>! Start with <strong>Chapter 0</strong> to learn particles, states of matter, and physical vs. chemical changes with Arthur, then tackle Chapters 1–7 to follow the build blueprints and signal a rescue boat.</p>
              <div class="stamp-row" role="navigation" aria-label="Jump to Chapter">
                ${chapters.map(ch => `<button type="button" class="stamp-chip ${isUnlocked(ch.num) ? 'earned' : ''}" data-open-ch="${ch.num}" title="Open Chapter ${ch.num}: ${esc(ch.title)}">${isUnlocked(ch.num) ? '✓' : '○'} Ch ${ch.num}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="wood-panel">
        <div class="wood-head"><span>📖 Story Mode (Chapters 0–7)</span><span style="font-size:.86rem">Learn → Skill → Build → Check</span></div>
        <div class="wood-body">
          ${chapters.length ? `
            <div class="ch-grid">
              ${chapters.map(ch => {
                const st = getChapterStatus(ch);
                const pill = st === 'done' ? '<span class="sh-pill done">✓ Done</span>'
                  : st === 'part' ? '<span class="sh-pill todo">In progress</span>'
                  : '<span class="sh-pill info">To do</span>';
                return `<div class="ch-card ${st === 'done' ? 'done' : ''}">
                  <div>
                    <div class="ch-card-top">
                      <div class="ch-sprite-badge">${STR.sprites.imgHTML(ch.sprite || 'bottle', ch.title, 3)}</div>
                      <div style="flex:1">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                          <span style="font-size:.8rem;font-weight:800;color:var(--muted)">${ch.num === 0 ? 'START HERE · CHAPTER 0' : `CHAPTER ${ch.num}`} · approx. ${ch.minutes || 25} min</span>
                          ${pill}
                        </div>
                        <h3 style="margin:2px 0 4px">${esc(ch.title)}</h3>
                      </div>
                    </div>
                    <p style="font-size:.9rem;color:var(--muted);margin:8px 0 6px">${esc(ch.hook)}</p>
                    <div style="font-size:.82rem"><strong>Skill:</strong> ${esc(ch.skillLabel)} · <strong>Unlocks:</strong> ${esc(ch.unlockName)}</div>
                  </div>
                  <button type="button" class="btn primary mini" data-open-ch="${ch.num}">${st === 'todo' ? 'Start Chapter ' + ch.num : 'Open Chapter ' + ch.num} →</button>
                </div>`;
              }).join('')}
            </div>` : '<p>No chapters loaded yet.</p>'}
        </div>
      </section>

      <section class="ch-grid">
        <div class="wood-panel" style="margin:0">
          <div class="wood-head"><span>🏕️ Sandbox: Survive the Island</span><span>${ch1Done || u.teacher ? '<span class="sh-pill done">Open!</span>' : '<span class="sh-pill todo">Opens after Ch 1</span>'}</span></div>
          <div class="wood-body">
            <p>Manage Water, Food, and Energy across daily tides. Make smart chemistry choices with washed-up gear!</p>
            ${(!ch1Done && !u.teacher) ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn primary mini" data-open-ch="1">Start Chapter 1</button>
                <button type="button" class="btn mini" id="openSandboxAnyway">Open it anyway</button>
              </div>` : `<button type="button" class="btn primary mini" id="openSandboxBtn">Play Survive the Island →</button>`}
          </div>
        </div>
        <div class="wood-panel" style="margin:0">
          <div class="wood-head"><span>⚗️ Camp Chemistry Workbench</span><span>Open Builder</span></div>
          <div class="wood-body">
            <p>Freely mix island ingredients, inspect particles, and tackle Camp Build Challenges with live checks.</p>
            <button type="button" class="btn primary mini" id="openWorkbenchBtn">Open Workbench →</button>
          </div>
        </div>
      </section>`;

    // Mount Interactive Island Camp Map
    if (campCtrl) campCtrl.destroy();
    const cv = $('#homeCampCanvas');
    if (cv) {
      campCtrl = STR.camp.create(cv, {
        unlocked: unlockedMap,
        lighting: campLighting,
        rescued: isUnlocked(7),
        onBottleClick: () => { activeChNum = 1; activeStage = 'activity'; activeView = 'chapter'; render(); },
        onHotspot: chNum => {
          if (STR.registry.getChapter(chNum)) {
            activeChNum = chNum; activeStage = 'learn'; activeView = 'chapter'; render();
          } else {
            toast(`Chapter ${chNum} unlocks as you progress!`);
          }
        }
      });
    }

    $('#campLightBar')?.addEventListener('click', e => {
      const b = e.target.closest('[data-lt]');
      if (!b) return;
      campLighting = b.dataset.lt;
      store.set('ui.lighting', campLighting);
      campCtrl?.setState({ lighting: campLighting });
      renderHome();
    });

    root.querySelectorAll('[data-open-ch]').forEach(b => b.addEventListener('click', () => {
      activeChNum = Number(b.dataset.openCh);
      activeStage = 'learn';
      activeView = 'chapter';
      render();
    }));
    $('#homeIntroBtn')?.addEventListener('click', () => {
      STR.scenes && STR.scenes.openIntroStory({ user: identity.getUser(), onDone: () => store.set('introSeen', true) });
    });
    $('#homeTourBtn')?.addEventListener('click', () => tour.open(true));
    $('#openTeacherPageBtn')?.addEventListener('click', () => { activeView = 'teacher'; render(); });
    $('#openSandboxBtn')?.addEventListener('click', () => {
      if (STR.sandbox) { activeView = 'sandbox'; render(); }
      else toast('Sandbox mode unlocks once Chapter 7 is complete!');
    });
    $('#openSandboxAnyway')?.addEventListener('click', () => {
      if (STR.sandbox) { activeView = 'sandbox'; render(); }
      else toast('Sandbox mode is being built right after Story Chapters 1–7!');
    });
    $('#openWorkbenchBtn')?.addEventListener('click', () => {
      if (STR.sandbox) { activeView = 'workbench'; render(); }
      else toast('Camp Workbench is being built alongside Sandbox mode!');
    });
  }

  /* ---- Render Chapter View (4 Rhythmic Stages) ---- */
  function renderChapter() {
    const ch = STR.registry.getChapter(activeChNum);
    if (!ch) { activeView = 'home'; render(); return; }
    const root = $('#appContent');
    const learnDone = isStageDone(ch.num, 'learn');
    const actDone = isStageDone(ch.num, 'activity');
    const buildDone = isStageDone(ch.num, 'build');
    const qs = ch.questions || [];
    const checkDone = qs.length > 0 && qs.every(q => !!store.get(`q.${q.id}`, {}).locked);

    root.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px">
        <button type="button" class="btn mini" id="chBackHome">← Island Map</button>
        <div style="display:flex;align-items:center;gap:8px">
          ${STR.sprites.imgHTML(ch.sprite || 'bottle', ch.title, 2)}
          <strong class="no-gloss">Chapter ${ch.num}: ${esc(ch.title)}</strong>
          <span class="sh-pill info">approx. ${ch.minutes || 25} min</span>
        </div>
      </div>

      <div class="stage-tabs" role="tablist">
        <button type="button" id="stageTab-learn" class="stage-tab ${activeStage === 'learn' ? 'active' : ''} ${learnDone ? 'done' : ''}" data-stg="learn">1. Learn ${learnDone ? '✓' : ''}</button>
        <button type="button" id="stageTab-activity" class="stage-tab ${activeStage === 'activity' ? 'active' : ''} ${actDone ? 'done' : ''}" data-stg="activity">2. ${esc(ch.skillTab || 'Activity')} ${actDone ? '✓' : ''}</button>
        <button type="button" id="stageTab-build" class="stage-tab ${activeStage === 'build' ? 'active' : ''} ${buildDone ? 'done' : ''}" data-stg="build">3. Build ${buildDone ? '✓' : ''}</button>
        <button type="button" id="stageTab-check" class="stage-tab ${activeStage === 'check' ? 'active' : ''} ${checkDone ? 'done' : ''}" data-stg="check">4. Check ${checkDone ? '✓' : ''}</button>
      </div>

      <div id="stageBody"></div>`;

    const syncStageTabs = () => {
      const lDone = isStageDone(ch.num, 'learn');
      const aDone = isStageDone(ch.num, 'activity');
      const bDone = isStageDone(ch.num, 'build');
      const cDone = qs.length > 0 && qs.every(q => !!store.get(`q.${q.id}`, {}).locked);
      const specs = [
        ['learn', '1. Learn', lDone],
        ['activity', `2. ${ch.skillTab || 'Activity'}`, aDone],
        ['build', '3. Build', bDone],
        ['check', '4. Check', cDone]
      ];
      specs.forEach(([stg, baseLabel, isDone]) => {
        const tabBtn = root.querySelector(`#stageTab-${stg}`);
        if (!tabBtn) return;
        tabBtn.className = `stage-tab ${activeStage === stg ? 'active' : ''} ${isDone ? 'done' : ''}`;
        tabBtn.textContent = isDone ? `${baseLabel} ✓` : baseLabel;
      });
    };

    $('#chBackHome').addEventListener('click', () => { activeView = 'home'; render(); });
    root.querySelectorAll('[data-stg]').forEach(btn => btn.addEventListener('click', () => {
      const nextStg = btn.dataset.stg;
      if (!identity.isTeacher() && (nextStg === 'build' || nextStg === 'check') && !isStageDone(ch.num, 'learn')) {
        WAB.flow.warnUnfinished({
          title: 'Finish Learn first?',
          message: nextStg === 'check'
            ? 'The Learn cards explain the science ideas you need for the Check.'
            : 'Complete the Learn cards before jumping ahead to Build.',
          missing: [{ label: '1. Learn lab', targetId: 'stageTab-learn' }],
          continueLabel: 'Continue anyway',
          onContinue: () => { activeStage = nextStg; render(); }
        });
        return;
      }
      activeStage = nextStg;
      render();
    }));

    const stageHost = $('#stageBody');
    const api = {
      store,
      journal,
      identity,
      recordRun,
      onCleanup: fn => { if (typeof fn === 'function') cleanups.push(fn); },
      markDone: stg => { setStageDone(ch.num, stg, true); render(); },
      setStage: stg => { activeStage = stg; render(); },
      openWorksheet: m => openChapterWorksheet(ch, m),
      refreshProgress: syncStageTabs,
      scanGlossary: el => {
        if (typeof glossary !== 'undefined' && glossary && glossary.scan) glossary.scan(el || stageHost);
      }
    };

    if (activeStage === 'learn') {
      if (ch.num === 0) {
        ch.renderLearn(stageHost, api);
      } else {
        const deck = WAB.flow.wrapCardDeck(stageHost, {
          id: `${ch.id}_learn`,
          groupChildren: inner => groupLearnChildren(ch, inner),
          nextStageLabel: `Next: 2. ${ch.skillTab || 'Activity'} →`,
          onNextStage: () => { activeStage = 'activity'; render(); }
        }, { store, isTeacher: () => identity.isTeacher(), onCleanup: api.onCleanup });
        ch.renderLearn(deck.innerEl, api);
        deck.sync();
      }
    } else if (activeStage === 'activity') {
      if (ch.num === 0) {
        ch.renderActivity(stageHost, api);
      } else {
        const deck = WAB.flow.wrapCardDeck(stageHost, {
          id: `${ch.id}_activity`,
          groupChildren: inner => groupActivityChildren(ch, inner),
          nextStageLabel: 'Next: 3. Build →',
          onNextStage: () => { activeStage = 'build'; render(); }
        }, { store, isTeacher: () => identity.isTeacher(), onCleanup: api.onCleanup });
        ch.renderActivity(deck.innerEl, api);
        deck.sync();
      }
    } else if (activeStage === 'build') {
      ch.renderBuild(stageHost, api);
    } else if (activeStage === 'check') {
      renderChapterCheck(ch, stageHost, api);
    }
  }

  function isLearnBenchDone(chNum) {
    const st = store.get(`ch${chNum}.learn`, {});
    if (chNum === 1) return !!(st.tested && st.tested.chocolate && st.tested.seawater && st.tested.wood);
    if (chNum === 2) return !!(st.visitedWater && st.visitedSugar);
    if (chNum === 3) return !!(st.testedSea && st.testedWax);
    if (chNum === 4) return !!(st.tested && st.tested.egg && st.tested.wood && st.tested.rust);
    if (chNum === 5) return !!(st.mixed && [0, 1, 2, 3].every(i => !!st.mixed[i]));
    if (chNum === 6) return !!(st.ranBroken && st.ranFixed);
    if (chNum === 7) return Object.keys(st.doneStations || {}).filter(k => st.doneStations[k]).length >= 4;
    return false;
  }

  function groupLearnChildren(ch, innerEl) {
    const kids = Array.from(innerEl.children);
    if (!kids.length) return [];
    const speech = kids.find(el => el.classList.contains('sh-speech'));
    const kwCard = kids.find(el => el.classList.contains('kw-card'));
    const leoEl = kids.find(el => /^c\d+LeoLesson$/.test(el.id || ''));
    const panels = kids.filter(el => el.classList.contains('wood-panel'));
    const firstPanelIdx = panels.length ? kids.indexOf(panels[0]) : -1;
    const shCards = kids.filter(el => el.classList.contains('sh-card'));
    const preCards = firstPanelIdx >= 0 ? shCards.filter(el => kids.indexOf(el) < firstPanelIdx) : [];
    const postCards = firstPanelIdx >= 0 ? shCards.filter(el => kids.indexOf(el) > firstPanelIdx) : shCards;
    const keyIdea = kids.find(el => el.classList.contains('sh-key-idea'));
    const banner = kids.find(el => el.classList.contains('sh-banner'));

    const cards = [];
    const used = new Set(kids.filter(el => el.classList.contains('part-divider')));

    const kwEls = [speech, kwCard].filter(Boolean);
    if (kwEls.length) {
      kwEls.forEach(el => used.add(el));
      cards.push({
        id: 'keywords',
        label: 'Key Words',
        els: kwEls,
        done: true,
        todoHint: 'Read the key words for this chapter'
      });
    }

    if (leoEl) {
      used.add(leoEl);
      cards.push({
        id: 'guide',
        label: "Arthur's Guide",
        els: [leoEl],
        done: () => !!leoEl.querySelector('.sh-pill.done'),
        todoHint: "Explore all tabs in Arthur's notebook"
      });
    }

    preCards.forEach((el, idx) => {
      used.add(el);
      cards.push({
        id: idx === 0 ? 'predict' : `predict_${idx + 1}`,
        label: 'Predict',
        els: [el],
        done: () => {
          const curSt = store.get(`ch${ch.num}.learn`, {});
          return !!(curSt.predictLocked || el.classList.contains('is-done') || el.querySelector('.sh-pill.done'));
        },
        todoHint: 'Lock in your prediction first'
      });
    });

    panels.forEach((el, idx) => {
      used.add(el);
      const headTxt = (el.querySelector('.wood-head')?.textContent || '').trim();
      const shortName = /Station/i.test(headTxt) ? 'Stations'
        : /Fair Test/i.test(headTxt) ? 'Fair Test Demo'
        : 'Lab Bench';
      cards.push({
        id: idx === 0 ? 'bench' : `bench_${idx + 1}`,
        label: shortName,
        els: [el],
        done: () => isLearnBenchDone(ch.num),
        todoHint: 'Explore all items on this bench'
      });
    });

    postCards.forEach((el, idx) => {
      used.add(el);
      cards.push({
        id: idx === 0 ? 'record' : `record_${idx + 1}`,
        label: 'Record',
        els: [el],
        done: () => {
          const curSt = store.get(`ch${ch.num}.learn`, {});
          return !!(curSt.obsChecked || curSt.tableChecked || el.classList.contains('is-done') || el.querySelector('.sh-pill.done'));
        },
        todoHint: 'Check your recorded observations'
      });
    });

    if (keyIdea) {
      used.add(keyIdea);
      const els = [keyIdea];
      if (banner) { used.add(banner); els.push(banner); }
      cards.push({
        id: 'keyidea',
        label: 'Key Idea',
        els,
        done: () => {
          const curSt = store.get(`ch${ch.num}.learn`, {});
          return !!(curSt.keyLocked || keyIdea.querySelector('.q-fb.good, [disabled], .reveal-right'));
        },
        todoHint: 'Check the Key Idea before moving on'
      });
    } else if (banner && cards.length) {
      used.add(banner);
      cards[cards.length - 1].els.push(banner);
    }

    const leftovers = kids.filter(el => !used.has(el));
    if (leftovers.length) {
      if (cards.length) cards[cards.length - 1].els.push(...leftovers);
      else cards.push({ id: 'learn', label: 'Learn', els: leftovers, done: () => isStageDone(ch.num, 'learn') });
    }
    return cards;
  }

  function groupActivityChildren(ch, innerEl) {
    const kids = Array.from(innerEl.children);
    if (!kids.length) return [];
    const isActDone = () => isStageDone(ch.num, 'activity');
    const isCerDone = () => !!(ch.cerItems && ch.cerItems[0] && (() => {
      const c = store.get(`literacy.cer.${ch.cerItems[0].id}`, {});
      return !!(c.markLocked && c.critLocked && c.writeLocked);
    })());

    if (kids.length === 1 && /DiscHost$|BottleSceneHost$|ScrollHost$/.test(kids[0].id || '')) {
      return [{ id: 'activity_intro', label: 'Story', els: [kids[0]], done: isActDone }];
    }

    const nextBannerHost = kids.find(el => /ActNext$/.test(el.id || '') || el.classList.contains('sh-banner'));
    const cards = [];
    const used = new Set(kids.filter(el => el.classList.contains('part-divider')));

    let pendingIvPanel = null;
    kids.forEach(el => {
      if (used.has(el) || el === nextBannerHost) return;
      const id = el.id || '';
      const txtHead = (el.querySelector('.wood-head')?.textContent || '').trim();

      if (/Leo$/.test(id)) {
        used.add(el);
        cards.push({
          id: 'guide',
          label: "Arthur's Guide",
          els: [el],
          done: () => !!el.querySelector('.sh-pill.done'),
          todoHint: "Explore all tabs in Arthur's guide"
        });
      } else if (id === 'c3ScrollHost' || id === 'c1ScrollHost' || id === 'c7LogHost') {
        used.add(el);
        const lbl = id === 'c7LogHost' ? 'Final Logbook' : 'Survival Manual';
        cards.push({
          id: id === 'c7LogHost' ? 'logbook' : 'manual',
          label: lbl,
          els: [el],
          done: () => !!el.querySelector('.sh-pill.done'),
          todoHint: `Read & complete ${lbl}`
        });
      } else if (id === 'c3OrderHost') {
        used.add(el);
        cards.push({
          id: 'order',
          label: 'Order Steps',
          els: [el],
          done: () => !!el.querySelector('.sh-pill.done') || isActDone(),
          todoHint: 'Check the method step order'
        });
      } else if (id === 'c5VarsHost') {
        used.add(el);
        cards.push({
          id: 'vars',
          label: 'Variables',
          els: [el],
          done: () => !!el.querySelector('.sh-pill.done') || !!store.get('vars.ch5_bread_vars', {}).locked,
          todoHint: 'Tag all variables first'
        });
      } else if (el.classList.contains('wood-panel') && /Choose Your Independent Variable/i.test(txtHead)) {
        pendingIvPanel = el;
        used.add(el);
      } else if (id === 'c6HypHost') {
        used.add(el);
        const els = pendingIvPanel ? [pendingIvPanel, el] : [el];
        pendingIvPanel = null;
        cards.push({
          id: 'plan',
          label: 'Plan & Predict',
          els,
          done: () => !!(el.querySelector('.sh-pill.done') || store.get('hyp.ch6_still_hyp', {}).checked),
          todoHint: 'Check your investigation prediction'
        });
      } else if (el.classList.contains('wood-panel')) {
        used.add(el);
        let cardId = `panel_${cards.length + 1}`;
        let label = 'Activity';
        let done = isActDone;
        if (/Heating Curve/i.test(txtHead)) {
          cardId = 'curve'; label = 'Heating Curve';
          done = () => !!store.get('progress.ch2.activityDone', false);
        } else if (/Campfire.*Graph/i.test(txtHead)) {
          cardId = 'graph'; label = 'Campfire Graph';
          done = () => !!el.querySelector('#c4GrPill.done');
        } else if (/Trials/i.test(txtHead)) {
          cardId = 'trials'; label = '3×3 Trials';
          done = () => !!(store.get('ch6.trials', {}).checked || el.querySelector('.sh-pill.done'));
        } else if (/Graph/i.test(txtHead)) {
          cardId = 'graph'; label = 'Graph';
          done = () => !!el.querySelector('#c6GrPill.done');
        }
        cards.push({
          id: cardId,
          label,
          els: [el],
          done,
          todoHint: `Complete ${label} first`
        });
      } else if (/CerHost$/.test(id)) {
        used.add(el);
        const lbl = ch.num === 7 ? 'Unit CER' : 'CER Paragraph';
        cards.push({
          id: 'cer',
          label: lbl,
          els: [el],
          done: () => isCerDone() || isActDone(),
          todoHint: 'Finish all steps of your CER writing'
        });
      } else if (id === 'c6EvalHost') {
        used.add(el);
        cards.push({
          id: 'eval',
          label: 'Evaluate',
          els: [el],
          done: () => !!(store.get('eval.ch6_still_eval', {}).checked || el.querySelector('.sh-pill.done')),
          todoHint: 'Check your limitation & improvement'
        });
      }
    });

    if (pendingIvPanel && cards.length) cards[0].els.unshift(pendingIvPanel);

    const leftovers = kids.filter(el => !used.has(el) && el !== nextBannerHost);
    if (leftovers.length) {
      if (cards.length) cards[cards.length - 1].els.push(...leftovers);
      else cards.push({ id: 'activity', label: 'Activity', els: leftovers, done: isActDone });
    }
    if (nextBannerHost && cards.length) {
      cards[cards.length - 1].els.push(nextBannerHost);
    }
    return cards;
  }

  function renderChapterCheck(ch, host, api) {
    const qs = ch.questions || [];
    let lvOpen = false;
    const sc = WAB.scaffolding.createScaffoldController({
      store,
      scopeKey: `lv_${ch.id}`,
      gradeMode: 'G6',
      lockOnceChosen: !identity.isTeacher(),
      onChange: () => renderChapterCheck(ch, host, api)
    });

    const calcStats = () => {
      const earned = qs.reduce((s, q) => s + (store.get(`q.${q.id}`, {}).earned || 0), 0);
      const totalPts = qs.reduce((s, q) => s + WAB.questions.qMarks(q), 0);
      const doneCnt = qs.filter(q => !!store.get(`q.${q.id}`, {}).locked).length;
      return { earned, totalPts, doneCnt };
    };

    const lv = sc.getLevel();
    const lvLabel = lv ? `${lv.stars} ${lv.name}` : 'Pick level';
    const lvPillCls = lv ? 'info' : 'todo';
    const { earned, totalPts, doneCnt } = calcStats();
    const nextCh = STR.registry.getChapter(ch.num + 1);

    host.innerHTML = `
      <div class="sh-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <strong>Chapter ${ch.num} Check</strong>
          <span class="sh-pill info" id="chkCountTxt">${doneCnt} of ${qs.length} answered</span>
          <strong id="chkPtsTxt">Points: ${earned} of ${totalPts}</strong>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn mini" id="chkLvToggle" aria-expanded="false">
            Challenge: <span class="sh-pill ${lvPillCls}" style="padding:1px 7px;margin:0 2px">${esc(lvLabel)}</span> ▾
          </button>
          <button type="button" class="btn primary mini" id="chkMakeWsBtn">📄 Worksheet (PDF)</button>
        </div>
      </div>
      <div id="chkScaffSlot" style="display:none;margin-bottom:10px"></div>
      <div id="chkDeckHost"></div>
      <div id="chkDoneBanner" style="display:${doneCnt === qs.length && qs.length > 0 ? '' : 'none'};margin-top:10px">
        <div class="sh-banner good">
          <span>🎉 Chapter ${ch.num} Check complete! Make your worksheet PDF for Toddle, or keep going to the next chapter.</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn primary mini" id="chkMakeWsBottom">📄 Save worksheet PDF</button>
            ${nextCh ? `<button type="button" class="btn mini" id="chkNextChapter">Next: Chapter ${ch.num + 1} →</button>` : ''}
          </div>
        </div>
      </div>`;

    sc.renderPicker('#chkScaffSlot', {
      title: 'Choose your Challenge Level (Grade 6)',
      subtitle: 'Pick how much support you want for written answers. More help caps your highest band (Beginning / Developing / Proficient / Mastering).',
      allowChange: identity.isTeacher()
    });

    const lvToggle = host.querySelector('#chkLvToggle');
    const lvSlot = host.querySelector('#chkScaffSlot');
    lvToggle?.addEventListener('click', () => {
      lvOpen = !lvOpen;
      if (lvSlot) lvSlot.style.display = lvOpen ? '' : 'none';
      lvToggle.setAttribute('aria-expanded', lvOpen ? 'true' : 'false');
    });

    function syncCheckChrome(deckApi) {
      const s = calcStats();
      const cntEl = host.querySelector('#chkCountTxt');
      const ptsEl = host.querySelector('#chkPtsTxt');
      const doneEl = host.querySelector('#chkDoneBanner');
      if (cntEl) cntEl.textContent = `${s.doneCnt} of ${qs.length} answered`;
      if (ptsEl) ptsEl.textContent = `Points: ${s.earned} of ${s.totalPts}`;
      const allDone = qs.length > 0 && s.doneCnt === qs.length;
      if (allDone) setStageDone(ch.num, 'check', true);
      if (doneEl) doneEl.style.display = allDone ? '' : 'none';
      api.refreshProgress();
      deckApi && deckApi.refreshChrome();
    }

    if (qs.length) {
      WAB.flow.renderCardDeck(host.querySelector('#chkDeckHost'), {
        id: `${ch.id}_check`,
        omitNumbers: true,
        unitLabel: 'Question',
        cards: qs.map((q, idx) => ({
          id: q.id,
          label: `Q${idx + 1}`,
          done: () => !!store.get(`q.${q.id}`, {}).locked,
          todoHint: 'Check your answer on this question first',
          render(cardEl, deckApi) {
            cardEl.appendChild(WAB.questions.renderQuestionCard(q, {
              store,
              storePrefix: 'q',
              seed: 101 + ch.num * 37 + idx,
              scaffold: sc,
              onUpdate: () => syncCheckChrome(deckApi)
            }));
          }
        }))
      }, {
        store,
        isTeacher: () => identity.isTeacher(),
        onCleanup: api.onCleanup,
        afterRender: api.scanGlossary
      });
    } else {
      host.querySelector('#chkDeckHost').innerHTML = `<div class="sh-card"><p>No check questions in this chapter.</p></div>`;
    }

    host.querySelector('#chkMakeWsBtn')?.addEventListener('click', () => openChapterWorksheet(ch, 'student'));
    host.querySelector('#chkMakeWsBottom')?.addEventListener('click', () => openChapterWorksheet(ch, 'student'));
    host.querySelector('#chkNextChapter')?.addEventListener('click', () => {
      activeChNum = ch.num + 1;
      activeStage = 'learn';
      render();
    });
  }

  /* ---- Render Teacher Mode Page ---- */
  function renderTeacher() {
    const root = $('#appContent');
    root.innerHTML = `
      <div style="margin-bottom:10px">
        <button type="button" class="btn mini" id="teachBackBtn">← Island Map</button>
      </div>
      <div id="teacherPageHost"></div>`;
    $('#teachBackBtn').addEventListener('click', () => { activeView = 'home'; render(); });
    teacherCtrl = WAB.teacher.renderTeacherPage('#teacherPageHost', {
      appTitle: 'Stranded',
      gradeLabel: 'Grade 6',
      gradeMode: 'G6',
      bandRubric: STR.data.BAND_RUBRIC,
      identity,
      sections: STR.registry.getSections(),
      onPrintMode: (mode, selSecs) => {
        if (!selSecs.length) { toast('Tick at least one section first.', 'bad'); return; }
        const sec = selSecs[0];
        const ch = STR.registry.getChapter(sec.num);
        if (ch) openChapterWorksheet(ch, mode);
        else {
          WAB.worksheet.openWorksheet({
            mode,
            user: identity.getUser(),
            appTitle: 'Stranded — Camp Chemistry Workbench',
            sectionTitle: sec.title,
            steps: (sec.steps || []).map(l => ({ label: l, done: false })),
            questions: sec.questions || [],
            cerItems: sec.cerItems || [],
            extraBlocks: sec.extraBlocks || [],
            store,
            qPrefix: 'q'
          });
        }
      }
    });
  }

  function render() {
    if (!identity.hasAccess()) return;
    runCleanups();
    if (activeView === 'home') renderHome();
    else if (activeView === 'chapter') renderChapter();
    else if (activeView === 'sandbox' && STR.sandbox) STR.sandbox.renderSurvival($('#appContent'), { store, journal, identity, isUnlocked, onCleanup: fn => cleanups.push(fn), onBack: () => { activeView = 'home'; render(); } });
    else if (activeView === 'workbench' && STR.sandbox) STR.sandbox.renderWorkbench($('#appContent'), { store, journal, identity, onCleanup: fn => cleanups.push(fn), onBack: () => { activeView = 'home'; render(); } });
    else if (activeView === 'teacher') renderTeacher();
    else renderHome();
    glossary.scan(document.querySelector('#mainRoot'));
  }

  if (global.__WAB_TEST_MODE) {
    global.__stranded = {
      store,
      identity,
      registry: STR.registry,
      setUser: (name, cls, teacher) => { store.set('user', { name, cls, teacher: !!teacher }); store.set('introSeen', true); identity.renderWhoChip('#whoSlot'); render(); },
      openIntro: () => { STR.scenes && STR.scenes.openIntroStory({ user: identity.getUser(), onDone: () => store.set('introSeen', true) }); },
      go: (view, chNum, stage) => {
        activeView = view || 'home';
        if (chNum != null) activeChNum = Number(chNum);
        if (stage) activeStage = stage;
        render();
      },
      setStageDone,
      openWorksheet: (chNum, mode) => {
        const ch = STR.registry.getChapter(chNum);
        if (ch) openChapterWorksheet(ch, mode || 'student');
      },
      openSectionWorksheet: (secId, mode) => {
        const sec = STR.registry.getSections().find(s => s.id === secId);
        if (!sec) return;
        const ch = sec.num != null ? STR.registry.getChapter(sec.num) : null;
        if (ch) { openChapterWorksheet(ch, mode || 'blank'); return; }
        WAB.worksheet.openWorksheet({
          mode: mode || 'blank',
          user: identity.getUser(),
          appTitle: 'Stranded — Camp Chemistry Workbench',
          sectionTitle: sec.title,
          steps: (sec.steps || []).map(l => ({ label: l, done: false })),
          questions: sec.questions || [],
          cerItems: sec.cerItems || [],
          extraBlocks: sec.extraBlocks || [],
          store,
          qPrefix: 'q'
        });
      },
      getState: () => ({ activeView, activeChNum, activeStage, unlocked: getUnlockedMap(), user: identity.getUser() })
    };
  }
})(window);
