/* ==========================================================================
   Case File: The Poisoned River — Main App Controller & Case File Runner
   Connects WAB shell modules (Name Gate CASE, Journal, Calculator, Glossary,
   Scaffolding G7/8, Question Engine, Worksheets, Teacher Page) with
   Silver River Noir Map, 5-Suspect Board, Case Files, and Forensic Open Lab.
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};
  const { $, esc, toast } = WAB.core;

  const store = WAB.core.createStore('wab_poisoned_river_g78_v1');
  const APP_TITLE = 'Case File: The Poisoned River';
  let activeView = 'home'; // 'home' | 'chapter' | 'openlab' | 'teacher'
  let activeChNum = 1;
  let activeStage = 'science'; // 'science' | 'case' | 'solve' | 'check'
  let cleanups = [];
  let riverCtrl = null;
  let introShownThisLoad = false;

  const runCleanups = () => {
    while (cleanups.length) {
      const fn = cleanups.pop();
      try { fn && fn(); } catch (_) {}
    }
  };

  /* ---- Theme Toggle (Daylight Lab / Midnight Noir) ---- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t === 'noir' ? 'noir' : 'light');
    const b = $('#topThemeBtn');
    if (b) b.textContent = t === 'noir' ? '☀️ Lab' : '🌧️ Noir';
  }
  applyTheme(store.get('ui.theme', 'light'));
  $('#topThemeBtn')?.addEventListener('click', () => {
    const cur = store.get('ui.theme', 'light');
    const next = cur === 'noir' ? 'light' : 'noir';
    store.set('ui.theme', next);
    applyTheme(next);
  });

  /* ---- Journal, Calculator, Glossary & Onboarding Tour ---- */
  const journal = WAB.flow.initJournal({
    store,
    glossaryTerms: (RIV.glossaryData && RIV.glossaryData.GLOSSARY) || {}
  });
  const glossary = WAB.tools.initGlossary(
    (RIV.glossaryData && RIV.glossaryData.GLOSSARY) || {},
    term => {
      const met = new Set(store.get('journal.vocabMet', []));
      met.add(String(term).toLowerCase());
      store.set('journal.vocabMet', [...met]);
    }
  );
  WAB.tools.initCalculator({
    triangles: [
      { name: 'Chromatography Rf', top: 'd_spot', left: 'Rf', right: 'd_front', note: 'Rf = spot distance ÷ solvent front' },
      { name: 'Plume Travel Distance', top: 'Distance', left: 'Speed', right: 'Time', note: 'Time = Distance ÷ Speed' }
    ]
  });

  const tour = WAB.flow.initTour({
    store,
    cards: [
      { title: 'Science Before Solving', body: 'In every chapter, study Dr. Vance\'s Part 1 Briefing and run the Forensic Bench first before making suspect claims.' },
      { title: 'Case Journal & Auto-Logs', body: 'Every bench run logs automatically into your Case Journal (top bar) so you can check observations without re-running tests.' },
      { title: 'Calculator & Key Terms', body: 'Use the floating Calculator for Rf ratios and concentration math, and tap any dotted word to read its definition.' },
      { title: 'Save Your Worksheet PDF', body: 'Finish all 4 tabs in a chapter, then click Save my work → Print or Save as PDF to upload to Toddle.' }
    ]
  });

  /* ---- Identity & Name Gate (Teacher code: CASE) ---- */
  const identity = WAB.core.initIdentityGate({
    store,
    appTitle: APP_TITLE,
    teacherCode: 'CASE',
    onReady: u => {
      identity.renderWhoChip('#whoSlot');
      render();
      if (!introShownThisLoad && !store.get('introSeen', false) && !u.teacher && !global.__WAB_TEST_MODE) {
        introShownThisLoad = true;
        RIV.art && RIV.art.openIntroComic({
          user: u,
          onDone: () => { store.set('introSeen', true); tour.open(false); }
        });
      }
    },
    onChange: () => {
      identity.renderWhoChip('#whoSlot');
      render();
    }
  });

  function isStageDone(num, stage) {
    return !!store.get(`progress.c_${String(num).replace('.', '_')}.${stage}Done`, false);
  }
  function setStageDone(num, stage, val = true) {
    store.set(`progress.c_${String(num).replace('.', '_')}.${stage}Done`, !!val);
  }
  function isUnlocked(chNum) {
    if (identity.isTeacher()) return true;
    const chs = RIV.registry.getChapters();
    const idx = chs.findIndex(c => Number(c.num) === Number(chNum));
    if (idx <= 0) return true;
    const prev = chs[idx - 1];
    return isStageDone(prev.num, 'solve');
  }
  function getSuspectStatus() {
    const cleared = {
      farm: isStageDone(1, 'solve'),
      construction: isStageDone(2, 'solve'),
      laundry: isStageDone(3, 'solve'),
      recycler: isStageDone(4, 'solve')
    };
    const convicted = isStageDone(7, 'solve');
    const restored = isStageDone(6, 'solve') && convicted;
    return { cleared, convicted, restored };
  }
  function recordRun(title, summary, chips) {
    journal.addRun({ title, summary, chips });
  }

  /* ---- Top Bar Events ---- */
  $('#navHomeBtn')?.addEventListener('click', () => { activeView = 'home'; render(); });
  $('#topJournalBtn')?.addEventListener('click', () => journal.toggle());
  $('#topLensBtn')?.addEventListener('click', () => RIV.widgets.openParticleViewer('river_mixture'));
  $('#topBackupBtn')?.addEventListener('click', () => {
    const bg = document.createElement('div');
    bg.className = 'sh-modal-bg';
    bg.innerHTML = `<div class="sh-modal" role="dialog" aria-modal="true">
      <h3>💾 Save or Load Case Progress</h3>
      <p style="color:var(--muted)">Export your work if you switch laptops or tablets.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0">
        <button type="button" class="btn primary" id="bkExport">⬇ Export progress (.json)</button>
        <button type="button" class="btn" id="bkImport">📂 Load progress</button>
      </div>
      <div style="text-align:right"><button type="button" class="btn mini" id="bkClose">Close</button></div>
    </div>`;
    document.body.appendChild(bg);
    bg.querySelector('#bkExport').addEventListener('click', () => {
      store.exportJSON(`poisoned-river-${identity.getUser().name || 'student'}`);
      bg.remove();
    });
    bg.querySelector('#bkImport').addEventListener('click', () => { bg.remove(); $('#backupFileInp').click(); });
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
      if (!isStageDone(ch.num, 'science')) unfinished.push({ label: `${ch.title}: 1. Science`, targetId: 'stageTab-science' });
      if (!isStageDone(ch.num, 'case')) unfinished.push({ label: `${ch.title}: 2. Case File`, targetId: 'stageTab-case' });
      if (!isStageDone(ch.num, 'solve')) unfinished.push({ label: `${ch.title}: 3. Solve`, targetId: 'stageTab-solve' });
      qs.forEach((q, i) => {
        if (!store.get(`q.${q.id}`, {}).locked) unfinished.push({ label: `Check Q${i + 1}`, targetId: `qcard-${q.id}` });
      });
    }
    const doOpen = () => {
      const sc = WAB.scaffolding.createScaffoldController({ store, scopeKey: `lv_${ch.id}`, gradeMode: 'G78' });
      const lv = sc.getLevel();
      const extraBlocks = ch.getExtraBlocks ? ch.getExtraBlocks(store, mode) : [];
      WAB.worksheet.openWorksheet({
        mode,
        gradeMode: 'G78',
        user,
        appTitle: APP_TITLE,
        sectionTitle: ch.sideFile ? `Side File: ${ch.title}` : `Chapter ${ch.num}: ${ch.title}`,
        levelText: lv ? `Challenge level: ${lv.name} (${sc.capText(lv.id)})` : '',
        steps: [
          { label: '1. Science lab', done: isStageDone(ch.num, 'science') },
          { label: '2. Case File', done: isStageDone(ch.num, 'case') },
          { label: '3. Solve & Verdict', done: isStageDone(ch.num, 'solve') },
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
        message: 'Some stages in this case file are still unfinished. Jump to them or save anyway:',
        missing: unfinished,
        continueLabel: 'Make worksheet anyway',
        onContinue: doOpen
      });
    } else doOpen();
  }

  $('#topSavePdfBtn')?.addEventListener('click', () => {
    const ch = RIV.registry.getChapter(activeChNum) || RIV.registry.getChapters()[0];
    if (ch) openChapterWorksheet(ch, 'student');
    else toast('Open any case chapter first to print your worksheet.');
  });

  /* ---- Render Home HQ ---- */
  function renderHome() {
    const root = $('#appContent');
    const u = identity.getUser();
    const chs = RIV.registry.getChapters();
    const supState = getSuspectStatus();
    const openLabCount = (RIV.openLab && typeof RIV.openLab.getBuildSections === 'function') ? RIV.openLab.getBuildSections().length : 0;

    root.innerHTML = `
      <div style="display:flex;justify-content:flex-end;margin-bottom:10px;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn mini soft" id="homeTourBtn">❓ How it works</button>
        <button type="button" class="btn mini" id="openTeacherPageBtn">👩‍🏫 For teachers: set classwork or homework</button>
      </div>

      <section class="noir-panel">
        <div class="noir-head">
          <span>🕵️ Silver River Forensic Command Center</span>
          <span class="sh-pill ${supState.restored ? 'done' : 'info'}">${supState.restored ? '✓ Case Closed · River Restored' : 'Active Investigation'}</span>
        </div>
        <div class="noir-body">
          <div class="river-hero-grid">
            <div>
              <canvas id="homeRiverCanvas" class="river-canvas" width="580" height="265"></canvas>
              <p style="font-size:.86rem;color:var(--muted);margin:6px 0 0">Click any suspect building on the map or pick a Case File chapter below to begin forensic testing.</p>
            </div>
            <div style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
              <div style="display:flex;gap:12px;align-items:center">
                <div style="width:68px;height:68px;border-radius:10px;overflow:hidden;border:2px solid var(--cyan);flex-shrink:0">
                  ${RIV.art ? RIV.art.portraitSVG('vance', 'brief') : ''}
                </div>
                <div>
                  <h2 style="margin:0 0 4px">Welcome, ${esc(u.name || 'Investigator')}</h2>
                  <p style="margin:0;color:var(--muted);font-size:.94rem">Five businesses stand upstream of Town Intake. Work through each lab with <strong>Dr. Elena Vance</strong> to rule out innocent sites and expose the real polluter.</p>
                </div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn primary" id="homeStartCh1Btn">Open Chapter 1 →</button>
                <button type="button" class="btn" id="homeIntroBtn">🎬 Watch Opening Comic</button>
                <button type="button" class="btn soft" id="homeOpenLabBtn">⚗️ Forensic Open Lab${openLabCount ? ` (${openLabCount} tasks)` : ''}</button>
              </div>
            </div>
          </div>

          <h3 style="margin:16px 0 4px">🗂️ Live Suspect Evidence Board</h3>
          <div class="suspect-grid">
            ${(RIV.art ? RIV.art.SUSPECTS : []).map(s => {
              const isCleared = !!supState.cleared[s.id];
              const isCulprit = !!s.culprit && supState.convicted;
              return `
                <div class="suspect-card ${isCulprit ? 'culprit' : isCleared ? 'cleared' : ''}">
                  <div class="suspect-top">
                    <div class="suspect-port">${RIV.art.portraitSVG(s.id)}</div>
                    <div>
                      <strong style="font-size:.92rem">${esc(s.name)}</strong>
                      <div style="font-size:.78rem;color:var(--muted)">${esc(s.owner)}</div>
                    </div>
                  </div>
                  <span class="stamp-badge ${isCulprit ? 'stamp-culprit' : isCleared ? 'stamp-cleared' : 'stamp-active'}">
                    ${isCulprit ? '⚖️ CONVICTED' : isCleared ? '✓ CLEARED' : '⏳ ACTIVE SUSPECT'}
                  </span>
                  <div style="font-size:.78rem;color:var(--muted)">
                    ${(isCleared || isCulprit) ? esc(s.alibiClue) : esc(s.business)}
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </section>

      <h2 style="margin:8px 0 4px">📁 Story Case Files (Grade 7/8 Matter & Mixtures)</h2>
      <div class="ch-grid">
        ${chs.map(ch => {
          const unlocked = isUnlocked(ch.num);
          const solved = isStageDone(ch.num, 'solve');
          const chkDone = (ch.questions || []).length > 0 && (ch.questions || []).every(q => !!store.get(`q.${q.id}`, {}).locked);
          const cls = (solved && chkDone) ? 'done' : '';
          const status = (solved && chkDone) ? '<span class="sh-pill done">✓ Complete</span>'
            : solved ? '<span class="sh-pill part">Review pending</span>'
            : !unlocked ? '<span class="sh-pill todo">🔒 Finish previous Solve</span>'
            : '<span class="sh-pill info">Open</span>';
          return `
            <div class="ch-card ${cls}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                  <span style="font-size:.82rem;font-weight:800;color:var(--accent-dark)">${ch.sideFile ? 'SIDE FILE · IMPACTS' : `CHAPTER ${ch.num}`}</span>
                  ${status}
                </div>
                <h3 style="margin:0 0 4px">${esc(ch.badge || '🔬')} ${esc(ch.title)}</h3>
                <p style="margin:0;color:var(--muted);font-size:.9rem">${esc(ch.goal)}</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <span style="font-size:.8rem;color:var(--muted)">approx. ${ch.minutes || 25} min</span>
                <button type="button" class="btn primary mini" data-open-ch="${ch.num}" ${unlocked ? '' : 'disabled'}>
                  ${unlocked ? 'Investigate →' : 'Locked'}
                </button>
              </div>
            </div>`;
        }).join('')}
      </div>`;

    if (riverCtrl) riverCtrl.destroy();
    riverCtrl = RIV.riverMap.create($('#homeRiverCanvas'), {
      ...supState,
      onSiteClick: chNum => {
        if (RIV.registry.getChapter(chNum) && isUnlocked(chNum)) {
          activeChNum = chNum; activeStage = 'science'; activeView = 'chapter'; render();
        } else {
          toast('Finish earlier suspect labs first (or switch to Teacher Mode to preview).');
        }
      }
    });
    cleanups.push(() => { if (riverCtrl) { riverCtrl.destroy(); riverCtrl = null; } });

    $('#homeStartCh1Btn')?.addEventListener('click', () => { activeChNum = 1; activeStage = 'science'; activeView = 'chapter'; render(); });
    $('#homeIntroBtn')?.addEventListener('click', () => RIV.art.openIntroComic({ user: u, onDone: () => store.set('introSeen', true) }));
    $('#homeTourBtn')?.addEventListener('click', () => tour.open(true));
    $('#openTeacherPageBtn')?.addEventListener('click', () => { activeView = 'teacher'; render(); });
    $('#homeOpenLabBtn')?.addEventListener('click', () => {
      if (RIV.openLab) { activeView = 'openlab'; render(); }
      else toast('Forensic Open Lab unlocks right after Wave 3 completes!');
    });
    root.querySelectorAll('[data-open-ch]').forEach(b => b.addEventListener('click', () => {
      activeChNum = Number(b.dataset.openCh);
      activeStage = 'science';
      activeView = 'chapter';
      render();
    }));
  }

  /* ---- Render Case File Chapter (4 Rhythmic Stages) ---- */
  function renderChapter() {
    const ch = RIV.registry.getChapter(activeChNum);
    if (!ch) { activeView = 'home'; render(); return; }
    const root = $('#appContent');
    const qs = ch.questions || [];
    const sciDone = isStageDone(ch.num, 'science');
    const caseDone = isStageDone(ch.num, 'case');
    const solveDone = isStageDone(ch.num, 'solve');
    const checkDone = qs.length > 0 && qs.every(q => !!store.get(`q.${q.id}`, {}).locked);

    const chTitleLabel = ch.sideFile ? `Side File: ${ch.title}` : `Chapter ${ch.num}: ${ch.title}`;
    const stageLabels = ch.stepsList || ['1. Science', '2. Case File', '3. Solve', '4. Check'];
    const stageKeys = ['science', 'case', 'solve', 'check'];

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <button type="button" class="btn mini" id="chBackBtn">← Case HQ</button>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <strong>${esc(ch.badge || '')} ${esc(chTitleLabel)}</strong>
          <span class="sh-pill info">approx. ${ch.minutes || 25} min</span>
        </div>
      </div>

      <div class="sh-progress" id="chProgress"></div>

      <div class="stage-tabs">
        ${stageKeys.map((sk, idx) => `
          <button type="button" class="stage-tab ${activeStage === sk ? 'on' : ''} ${[sciDone, caseDone, solveDone, checkDone][idx] ? 'done' : ''}" id="stageTab-${sk}" data-stg="${sk}">
            ${esc(stageLabels[idx] || sk)}
          </button>`).join('')}
      </div>

      <div id="stageHost"></div>`;

    WAB.flow.renderProgressBar('#chProgress', [
      { label: 'Science', done: sciDone, targetId: 'stageTab-science' },
      { label: 'Case File', done: caseDone, targetId: 'stageTab-case' },
      { label: 'Solve', done: solveDone, targetId: 'stageTab-solve' },
      { label: 'Check', done: checkDone, targetId: 'stageTab-check' }
    ]);

    $('#chBackBtn').addEventListener('click', () => { activeView = 'home'; render(); });
    root.querySelectorAll('[data-stg]').forEach(b => b.addEventListener('click', () => {
      activeStage = b.dataset.stg;
      renderChapter();
    }));

    const stageHost = $('#stageHost');
    const api = {
      store,
      journal,
      identity,
      recordRun,
      refreshProgress: () => renderChapter(),
      setStage: st => { activeStage = st; renderChapter(); },
      onCleanup: fn => cleanups.push(fn),
      openWorksheet: mode => openChapterWorksheet(ch, mode)
    };

    if (activeStage === 'science') {
      ch.renderScience && ch.renderScience(stageHost, api);
    } else if (activeStage === 'case') {
      ch.renderCaseFile && ch.renderCaseFile(stageHost, api);
    } else if (activeStage === 'solve') {
      ch.renderSolve && ch.renderSolve(stageHost, api);
    } else if (activeStage === 'check') {
      const sc = WAB.scaffolding.createScaffoldController({ store, scopeKey: `lv_${ch.id}`, gradeMode: 'G78', onChange: () => renderChapter() });
      const scCfg = sc.getConfig();
      const earned = qs.reduce((a, q) => a + (store.get(`q.${q.id}`, {}).earned || 0), 0);
      const avail = qs.reduce((a, q) => a + WAB.questions.qMarks(q), 0);

      stageHost.innerHTML = `
        <div id="chScaffoldHost" style="margin-bottom:12px"></div>
        <div class="noir-panel" style="margin-bottom:12px">
          <div class="noir-body" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 16px">
            <div>
              <strong>✅ Final Case Check (${qs.filter(q => store.get(`q.${q.id}`, {}).locked).length} of ${qs.length} done)</strong>
              <div style="font-size:.88rem;color:var(--muted)">Points so far: <strong>${earned} of ${avail}</strong> · You get one go per question, so double-check carefully!</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn primary mini" id="chkWsBtn">📄 Make my worksheet (PDF)</button>
              <button type="button" class="btn mini" id="chkBlankBtn">Blank template</button>
            </div>
          </div>
        </div>
        <div id="chkCardsHost"></div>`;

      sc.renderPicker('#chScaffoldHost', { title: 'Choose your Review challenge level', subtitle: 'Pick how much writing support you want on Check explanations.' });
      const cardsHost = $('#chkCardsHost');
      qs.forEach((q, idx) => {
        const card = WAB.questions.renderQuestionCard(q, {
          store,
          storePrefix: 'q',
          seed: 101,
          scaffold: sc,
          onUpdate: () => {
            if (qs.every(x => !!store.get(`q.${x.id}`, {}).locked)) {
              setStageDone(ch.num, 'check', true);
            }
            const curEarned = qs.reduce((a, x) => a + (store.get(`q.${x.id}`, {}).earned || 0), 0);
            const doneCt = qs.filter(x => !!store.get(`q.${x.id}`, {}).locked).length;
            const summaryStrong = stageHost.querySelector('.noir-body strong');
            if (summaryStrong) summaryStrong.textContent = `✅ Final Case Check (${doneCt} of ${qs.length} done)`;
            const ptsStrong = stageHost.querySelector('.noir-body div > strong');
            if (ptsStrong) ptsStrong.textContent = `${curEarned} of ${avail}`;
            WAB.flow.renderProgressBar('#chProgress', [
              { label: 'Science', done: isStageDone(ch.num, 'science'), targetId: 'stageTab-science' },
              { label: 'Case File', done: isStageDone(ch.num, 'case'), targetId: 'stageTab-case' },
              { label: 'Solve', done: isStageDone(ch.num, 'solve'), targetId: 'stageTab-solve' },
              { label: 'Check', done: qs.every(x => !!store.get(`q.${x.id}`, {}).locked), targetId: 'stageTab-check' }
            ]);
          }
        });
        cardsHost.appendChild(card);
      });
      $('#chkWsBtn').addEventListener('click', () => openChapterWorksheet(ch, 'student'));
      $('#chkBlankBtn').addEventListener('click', () => openChapterWorksheet(ch, 'blank'));
    }
  }

  /* ---- Render Teacher Page (MYP Year 3 G7/8) ---- */
  function renderTeacher() {
    const root = $('#appContent');
    root.innerHTML = `
      <div style="margin-bottom:10px"><button type="button" class="btn mini" id="tpBackBtn">← Back to Case HQ</button></div>
      <div id="tpHost"></div>`;
    $('#tpBackBtn').addEventListener('click', () => { activeView = 'home'; render(); });

    const secs = RIV.registry.getSections();
    WAB.teacher.renderTeacherPage('#tpHost', {
      appTitle: APP_TITLE,
      gradeMode: 'G78',
      gradeLabel: 'Grade 7/8',
      teacherCode: 'CASE',
      sections: secs,
      identity,
      onPrintMode: (mode, selSecs) => {
        const first = selSecs[0] || secs[0];
        if (!first) return;
        const ch = first.num ? RIV.registry.getChapter(first.num) : null;
        if (ch) openChapterWorksheet(ch, mode);
        else {
          WAB.worksheet.openWorksheet({
            mode,
            gradeMode: 'G78',
            user: identity.getUser(),
            appTitle: APP_TITLE,
            sectionTitle: first.title,
            steps: (first.steps || []).map(l => ({ label: l, done: false })),
            questions: first.questions || [],
            cerItems: first.cerItems || [],
            extraBlocks: first.extraBlocks || [],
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
    else if (activeView === 'openlab' && RIV.openLab) RIV.openLab.render($('#appContent'), { store, journal, identity, isUnlocked, onCleanup: fn => cleanups.push(fn), onBack: () => { activeView = 'home'; render(); } });
    else if (activeView === 'teacher') renderTeacher();
    else renderHome();
    glossary.scan(document.querySelector('#mainRoot'));
  }

  if (global.__WAB_TEST_MODE) {
    global.__river = {
      store,
      identity,
      registry: RIV.registry,
      setUser: (name, cls, teacher) => { store.set('user', { name, cls, teacher: !!teacher }); store.set('introSeen', true); identity.renderWhoChip('#whoSlot'); render(); },
      openIntro: () => { RIV.art && RIV.art.openIntroComic({ user: identity.getUser(), onDone: () => store.set('introSeen', true) }); },
      go: (view, chNum, stage) => {
        activeView = view || 'home';
        if (chNum != null) activeChNum = Number(chNum);
        if (stage) activeStage = stage;
        render();
      },
      setStageDone,
      openWorksheet: (chNum, mode) => {
        const ch = RIV.registry.getChapter(chNum);
        if (ch) openChapterWorksheet(ch, mode || 'student');
      },
      openSectionWorksheet: (secId, mode) => {
        const sec = RIV.registry.getSections().find(s => s.id === secId);
        if (!sec) return;
        const ch = sec.num ? RIV.registry.getChapter(sec.num) : null;
        if (ch) { openChapterWorksheet(ch, mode || 'blank'); return; }
        WAB.worksheet.openWorksheet({
          mode: mode || 'blank',
          gradeMode: 'G78',
          user: identity.getUser(),
          appTitle: 'Case File: Forensic Open Lab',
          sectionTitle: sec.title,
          steps: (sec.steps || []).map(l => ({ label: l, done: false })),
          questions: sec.questions || [],
          cerItems: sec.cerItems || [],
          extraBlocks: sec.extraBlocks || [],
          store,
          qPrefix: 'q'
        });
      },
      getState: () => ({ activeView, activeChNum, activeStage, supState: getSuspectStatus(), user: identity.getUser() })
    };
  }
})(window);
