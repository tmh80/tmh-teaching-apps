/* ==========================================================================
   WAB Science Shared Shell — Progress Bar, Tour Stepper & Side-Panel Journal
   Exposes window.WAB.flow
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  /* ---- "On this page" Progress Bar ---- */
  function renderProgressBar(container, items) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const doneCount = items.filter(x => x.done).length;
    el.innerHTML = `
      <span class="sh-progress-count">On this page: ${doneCount} of ${items.length} done</span>
      ${items.map(x => `
        <button type="button" class="sh-pchip ${x.done ? 'done' : 'todo'}" data-jump="${esc(x.targetId)}">
          ${x.done ? '✓' : '○'} ${esc(x.label)}
        </button>`).join('')}`;
    el.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = document.getElementById(btn.dataset.jump);
        if (t) t.scrollIntoView({ behavior: WAB.core.RMOTION ? 'auto' : 'smooth', block: 'start' });
      });
    });
  }

  /* ---- Non-blocking "Continue anyway" Warning Modal ---- */
  function warnUnfinished(opts) {
    const { esc } = WAB.core;
    const bg = document.createElement('div');
    bg.className = 'sh-modal-bg';
    const items = opts.missing || [];
    bg.innerHTML = `
      <div class="sh-modal" role="dialog" aria-modal="true">
        <h3>${esc(opts.title || 'You have unfinished parts')}</h3>
        <p>${esc(opts.message || 'You can go back to finish these, or continue anyway:')}</p>
        <ul style="padding-left:18px;margin:8px 0 14px">
          ${items.map(m => `<li style="margin-bottom:6px">${esc(m.label)} ${m.targetId ? `<button type="button" class="btn mini" data-goto="${esc(m.targetId)}">Go there</button>` : ''}</li>`).join('')}
        </ul>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">
          <button type="button" class="btn" id="shWarnBack">Go back and finish</button>
          ${opts.hardBlock ? '' : `<button type="button" class="btn primary" id="shWarnGo">${esc(opts.continueLabel || 'Continue anyway')}</button>`}
        </div>
      </div>`;
    document.body.appendChild(bg);
    bg.querySelectorAll('[data-goto]').forEach(b => {
      b.addEventListener('click', () => {
        const t = document.getElementById(b.dataset.goto);
        bg.remove();
        if (t) {
          t.classList.add('is-missing');
          t.scrollIntoView({ behavior: WAB.core.RMOTION ? 'auto' : 'smooth', block: 'center' });
          setTimeout(() => t.classList.remove('is-missing'), 3200);
        }
      });
    });
    bg.querySelector('#shWarnBack').addEventListener('click', () => bg.remove());
    bg.querySelector('#shWarnGo')?.addEventListener('click', () => { bg.remove(); opts.onContinue && opts.onContinue(); });
  }

  /* ---- Replayable Draggable Onboarding Tour / Card Stepper ---- */
  function initTour(opts) {
    const { esc, makeDraggable } = WAB.core;
    const cards = opts.cards || [];
    const store = opts.store;
    const key = opts.storeKey || 'tourDismissed';
    let idx = 0;
    let layer = null;

    function open(force) {
      if (!cards.length) return;
      if (!force && store && store.get(key, false)) return;
      if (layer) layer.remove();
      idx = 0;
      layer = document.createElement('div');
      layer.className = 'sh-float-layer';
      layer.innerHTML = `
        <div class="sh-float-box" id="shTourBox" style="left:24px;bottom:24px;right:auto">
          <div class="sh-drag-head"><span class="sh-grip">⠿</span><span id="shTourHead">How it works</span>
            <button type="button" class="btn mini" id="shTourClose" style="background:rgba(255,255,255,.2);color:#fff;border-color:transparent">✕</button>
          </div>
          <div class="sh-float-body" id="shTourBody"></div>
        </div>`;
      document.body.appendChild(layer);
      makeDraggable(layer.querySelector('#shTourBox'), '.sh-drag-head', 'tour');
      layer.querySelector('#shTourClose').addEventListener('click', close);
      render();
    }
    function close() {
      if (layer) { layer.remove(); layer = null; }
    }
    function render() {
      if (!layer) return;
      const c = cards[idx];
      layer.querySelector('#shTourHead').textContent = `${c.title} (${idx + 1}/${cards.length})`;
      layer.querySelector('#shTourBody').innerHTML = `
        <p style="font-size:1rem">${c.body}</p>
        <label style="display:flex;align-items:center;gap:6px;font-size:.86rem;color:var(--muted);margin:10px 0">
          <input type="checkbox" id="shTourMute" ${store && store.get(key, false) ? 'checked' : ''}> Do not show this automatically next time
        </label>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px">
          <button type="button" class="btn mini" id="shTourPrev" ${idx === 0 ? 'disabled' : ''}>← Back</button>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn mini" id="shTourSkip">Skip</button>
            <button type="button" class="btn primary mini" id="shTourNext">${idx === cards.length - 1 ? 'Got it!' : 'Next →'}</button>
          </div>
        </div>`;
      layer.querySelector('#shTourMute').addEventListener('change', e => {
        if (store) store.set(key, e.target.checked);
      });
      layer.querySelector('#shTourPrev').addEventListener('click', () => { if (idx > 0) { idx--; render(); } });
      layer.querySelector('#shTourSkip').addEventListener('click', close);
      layer.querySelector('#shTourNext').addEventListener('click', () => {
        if (idx < cards.length - 1) { idx++; render(); } else close();
      });
    }
    return { open, close };
  }

  /* ---- Side-Panel Journal (Runs / Notes / Vocab / Evidence) ---- */
  function initJournal(opts) {
    const { esc } = WAB.core;
    const store = opts.store;
    const tabs = opts.tabs || [
      { id: 'runs', label: '📋 Runs' },
      { id: 'notes', label: '📝 Notes' },
      { id: 'vocab', label: '🔤 Vocab' }
    ];
    let activeTab = tabs[0].id;
    let isOpen = false;
    let vocabFilter = '';

    const el = document.createElement('aside');
    el.className = 'sh-journal no-print';
    el.id = 'shJournal';
    el.hidden = true;
    el.innerHTML = `
      <div class="sh-j-head">
        <strong>📓 My Journal</strong>
        <button type="button" class="btn mini" id="shJClose">Close ✕</button>
      </div>
      <div class="sh-j-tabs" id="shJTabs"></div>
      <div class="sh-j-body" id="shJBody"></div>`;
    document.body.appendChild(el);
    el.querySelector('#shJClose').addEventListener('click', () => setOpen(false));

    function setOpen(open, tabId) {
      isOpen = open;
      if (tabId) activeTab = tabId;
      el.hidden = !isOpen;
      document.body.classList.toggle('journal-open', isOpen);
      if (isOpen) render();
    }
    function toggle(tabId) {
      if (isOpen && (!tabId || tabId === activeTab)) setOpen(false);
      else setOpen(true, tabId || activeTab);
    }
    function addRun(run) {
      const runs = store.get('journal.runs', []);
      runs.unshift({ id: 'r' + Date.now(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), ...run });
      store.set('journal.runs', runs.slice(0, 30));
      if (isOpen && activeTab === 'runs') render();
    }
    function addNote(title, body) {
      const notes = store.get('journal.notes', []);
      notes.unshift({ id: 'n' + Date.now(), title, body });
      store.set('journal.notes', notes.slice(0, 40));
      if (isOpen && activeTab === 'notes') render();
    }
    function render() {
      const tabsEl = el.querySelector('#shJTabs');
      tabsEl.innerHTML = tabs.map(t => `<button type="button" class="${t.id === activeTab ? 'on' : ''}" data-jtab="${esc(t.id)}">${esc(t.label)}</button>`).join('');
      tabsEl.querySelectorAll('[data-jtab]').forEach(b => b.addEventListener('click', () => { activeTab = b.dataset.jtab; render(); }));

      const body = el.querySelector('#shJBody');
      if (opts.renderTab && opts.renderTab(activeTab, body)) return;

      if (activeTab === 'runs') {
        const runs = store.get('journal.runs', []);
        body.innerHTML = runs.length ? runs.map((r, i) => `
          <details class="sh-card" ${i === 0 ? 'open' : ''} style="padding:10px 12px;margin-bottom:10px">
            <summary style="cursor:pointer;font-weight:700">${esc(r.title || 'Run')} <span style="color:var(--muted);font-weight:400;font-size:.84rem">· ${esc(r.time || '')}</span></summary>
            <p style="margin:6px 0">${esc(r.summary || '')}</p>
            ${r.chips ? `<div class="q-words">${r.chips.map(c => `<span class="q-wchip">${esc(c)}</span>`).join('')}</div>` : ''}
          </details>`).join('') : `<p style="color:var(--muted)">No runs recorded yet. When you run a simulation or experiment, each result saves here automatically.</p>`;
      } else if (activeTab === 'notes') {
        const myNote = store.get('journal.scratch', '');
        const notes = store.get('journal.notes', []);
        body.innerHTML = `
          <label><strong>My notes</strong>
            <textarea id="shJScratch" class="lit-textarea" rows="4" placeholder="Jot down patterns, measurements, or ideas here..." style="margin-top:6px;min-height:90px">${esc(myNote)}</textarea>
          </label>
          <div style="margin-top:12px">
            ${notes.map(n => `<div class="sh-card" style="padding:10px 12px"><strong>${esc(n.title)}</strong><p style="margin:4px 0 0;font-size:.92rem">${esc(n.body)}</p></div>`).join('')}
          </div>`;
        body.querySelector('#shJScratch').addEventListener('input', e => store.set('journal.scratch', e.target.value));
      } else if (activeTab === 'vocab') {
        const met = store.get('journal.vocabMet', []);
        const dict = opts.glossaryTerms || {};
        const entries = Object.keys(dict)
          .filter(k => !opts.onlyMetVocab || met.includes(k.toLowerCase()))
          .filter(k => !vocabFilter || k.toLowerCase().includes(vocabFilter.toLowerCase()) || dict[k].toLowerCase().includes(vocabFilter.toLowerCase()))
          .sort((a, b) => a.localeCompare(b));
        body.innerHTML = `
          <input id="shJVocabSearch" type="search" value="${esc(vocabFilter)}" placeholder="Search glossary words..." style="width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;margin-bottom:10px">
          ${entries.length ? entries.map(k => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><strong>${esc(k)}</strong><div style="font-size:.9rem;color:var(--muted)">${esc(dict[k])}</div></div>`).join('') : '<p style="color:var(--muted)">No matching words yet.</p>'}`;
        body.querySelector('#shJVocabSearch').addEventListener('input', e => { vocabFilter = e.target.value; render(); });
      }
    }

    return { open: tab => setOpen(true, tab), close: () => setOpen(false), toggle, addRun, addNote, render };
  }

  WAB.flow = { renderProgressBar, warnUnfinished, initTour, initJournal };
})(window);
