/* ==========================================================================
   WAB Science Shared Shell — Opt-In Challenge Level & Scaffolding System
   Ported from Paper Plane Lab for Review sections, Open Experiments, and
   CER / Criterion D writing tasks.
   Supports Grade 6 (MYP Year 1 bands only) and Grade 7/8 (MYP Year 3 1–8).
   Exposes window.WAB.scaffolding
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  const BANDS_G6 = ['Beginning', 'Developing', 'Proficient', 'Mastering'];

  const LEVELS = {
    developing: {
      id: 'developing', name: 'Developing', color: '#1f8f5f', stars: '★',
      say: 'Lots of help',
      capG6Band: 'Developing', capG6Idx: 1, capMYP: 4, capMYPLabel: '3–4',
      scaffolds: { frames: true, starters: true, wordBank: true, hints: true, checkMyAnswer: 'detailed' },
      help: [
        'Sentence frames with gaps to fill in',
        'Word bank and step-by-step tips',
        '"Check my answer" tells you what to improve'
      ]
    },
    proficient: {
      id: 'proficient', name: 'Proficient', color: '#1b7ea6', stars: '★★',
      say: 'Some help',
      capG6Band: 'Proficient', capG6Idx: 2, capMYP: 6, capMYPLabel: '5–6',
      scaffolds: { frames: false, starters: true, wordBank: true, hints: true, checkMyAnswer: 'brief' },
      help: [
        'Sentence starters to get you going',
        'Key words list and a few tips',
        'Quick feedback when you check'
      ]
    },
    mastering: {
      id: 'mastering', name: 'Mastering', color: '#8a3fb8', stars: '★★★',
      say: 'A few hints',
      capG6Band: 'Mastering', capG6Idx: 3, capMYP: 8, capMYPLabel: '7–8',
      scaffolds: { frames: false, starters: false, wordBank: true, hints: false, checkMyAnswer: 'none' },
      help: [
        'Write your own answers from scratch',
        'Key words reminder only',
        'No answer checking before you finish'
      ]
    },
    einstein: {
      id: 'einstein', name: 'Einstein', color: '#c98400', stars: '★★★★',
      say: 'No help at all',
      capG6Band: 'Mastering', capG6Idx: 3, capMYP: 8, capMYPLabel: '8 (extra challenge)',
      scaffolds: { frames: false, starters: false, wordBank: false, hints: false, checkMyAnswer: 'none' },
      help: [
        'An extra challenge to test yourself',
        'No starters, no hints, no word bank',
        'Just you, the evidence and what you know'
      ]
    }
  };
  const LEVEL_ORDER = ['developing', 'proficient', 'mastering', 'einstein'];

  function capText(levelId, gradeMode) {
    const lv = LEVELS[levelId];
    if (!lv) return '';
    if (gradeMode === 'G6') {
      return levelId === 'einstein'
        ? 'Highest band: Mastering (extra challenge)'
        : 'Highest band: ' + lv.capG6Band;
    }
    return 'Highest MYP level: ' + lv.capMYPLabel;
  }

  function applyCap(levelId, rawMYPLevel) {
    const lv = LEVELS[levelId];
    if (!lv) return rawMYPLevel;
    return Math.min(rawMYPLevel, lv.capMYP);
  }

  /* ---- Create a scoped scaffolding controller (e.g. for Review, CER, or Lab) ---- */
  function createScaffoldController(opts) {
    const { $, esc } = WAB.core;
    const store = opts.store;
    const scopeKey = opts.scopeKey || 'scaffoldLevel';
    const gradeMode = opts.gradeMode || 'G78'; // 'G6' or 'G78'
    const lockOnceChosen = opts.lockOnceChosen !== false;
    const onChange = opts.onChange || (() => {});

    const getLevelId = () => store.get(scopeKey, null);
    const getLevel = () => LEVELS[getLevelId()] || null;
    const getConfig = () => (getLevel() || LEVELS.proficient).scaffolds;

    function setLevel(id) {
      if (!LEVELS[id]) return;
      store.set(scopeKey, id);
      onChange(LEVELS[id]);
    }

    function renderBadge(container) {
      const el = typeof container === 'string' ? $(container) : container;
      if (!el) return;
      const lv = getLevel();
      if (!lv) { el.innerHTML = ''; return; }
      el.innerHTML = `<span class="sh-lv-badge" style="background:${lv.color}">${lv.stars} ${esc(lv.name)} · ${esc(capText(lv.id, gradeMode))}</span>`;
    }

    function renderPicker(container, options = {}) {
      const el = typeof container === 'string' ? $(container) : container;
      if (!el) return;
      const cur = getLevelId();
      const locked = lockOnceChosen && !!cur && !options.allowChange;
      el.innerHTML = `
        <div class="sh-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <div>
              <h3 style="margin:0">${esc(options.title || 'Choose your challenge level')}</h3>
              <p style="margin:4px 0 0;color:var(--muted);font-size:.92rem">${esc(options.subtitle || 'More help caps your highest score. Pick the level that stretches you.')}</p>
            </div>
            ${cur ? `<span class="sh-lv-badge" style="background:${LEVELS[cur].color}">${LEVELS[cur].stars} ${esc(LEVELS[cur].name)}</span>` : ''}
          </div>
          <div class="sh-lv-grid">
            ${LEVEL_ORDER.map(id => {
              const lv = LEVELS[id];
              const isSel = cur === id;
              return `
                <button type="button" class="sh-lv-card ${isSel ? 'selected' : ''}" data-lv="${id}" ${locked && !isSel ? 'disabled' : ''} style="border-color:${isSel ? lv.color : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                    <strong style="color:${lv.color};font-size:1.05rem">${esc(lv.name)}</strong>
                    <span style="color:${lv.color}">${lv.stars}</span>
                  </div>
                  <div style="font-size:.84rem;font-weight:700;margin-bottom:6px">${esc(capText(id, gradeMode))}</div>
                  <ul style="margin:0;padding-left:16px;font-size:.84rem;color:var(--muted)">
                    ${lv.help.map(h => `<li>${esc(h)}</li>`).join('')}
                  </ul>
                </button>`;
            }).join('')}
          </div>
          ${locked ? `<p style="font-size:.84rem;color:var(--muted);margin:6px 0 0">Level is locked for this section (printed on your worksheet). Teachers can switch levels in teacher mode.</p>` : ''}
        </div>`;

      el.querySelectorAll('[data-lv]').forEach(btn => {
        btn.addEventListener('click', () => {
          setLevel(btn.dataset.lv);
          renderPicker(el, options);
        });
      });
    }

    function markingNote() {
      const lv = getLevel();
      if (!lv) return '';
      if (gradeMode === 'G6') {
        return `Challenge level chosen by student: ${lv.name} (${capText(lv.id, 'G6')}). Report Grade 6 bands only (Beginning, Developing, Proficient, Mastering — never numbers or /8). Cap the final band at ${lv.capG6Band}.`;
      }
      return `Challenge level chosen by student: ${lv.name} (${capText(lv.id, 'G78')}). Use best-fit MYP judgement first, then cap the score at level ${lv.capMYP} (Developing 3–4, Proficient 5–6, Mastering 7–8, Einstein 8).`;
    }

    return { getLevelId, getLevel, getConfig, setLevel, renderBadge, renderPicker, capText: id => capText(id || getLevelId(), gradeMode), applyCap, markingNote };
  }

  WAB.scaffolding = { LEVELS, LEVEL_ORDER, BANDS_G6, capText, applyCap, createScaffoldController };
})(window);
