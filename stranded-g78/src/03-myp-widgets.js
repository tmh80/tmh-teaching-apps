/* ==========================================================================
   Stranded — Reusable Grade 6 MYP Widgets & Brass Particle Lens Inspector
   Includes: Parchment Scroll Reader, Hypothesis Builder (wordBank optional),
   Variable Tagger, Method Orderer, G6 Evaluation Card, Draggable Particle Lens.
   All widgets persist to WAB store & provide Student/Blank/Key worksheet HTML.
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  /* ---- 1. Parchment Scroll Reader + Key Idea Tap-the-Sentence ---- */
  function renderScrollReader(container, cfg, opts = {}) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `scroll.${cfg.id}`;
    const st = store.get(key, { keyTapIdx: null, keyLocked: false, qDone: false });

    function save() {
      store.set(key, st);
      opts.onUpdate && opts.onUpdate(st);
    }

    function draw() {
      const done = !!st.keyLocked && (!cfg.question || !!store.get(`q.${cfg.question.id}`, {}).locked);
      el.innerHTML = `
        <div class="parchment-box">
          <div class="parchment-title">
            <span>📜 ${esc(cfg.title)}</span>
            <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Done' : 'To do'}</span>
          </div>
          ${cfg.intro ? `<p style="color:var(--muted);font-size:.94rem">${esc(cfg.intro)}</p>` : ''}
          <div style="margin:10px 0">
            ${(cfg.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join('')}
          </div>
          ${cfg.keyPrompt ? `
            <div class="sh-key-idea">
              <strong>Tap the sentence that ${esc(cfg.keyPrompt)}</strong>
              <div style="display:grid;gap:6px;margin-top:8px;font-weight:500;font-size:.96rem">
                ${WAB.core.shuffledFor((cfg.sentences || []).map((s, i) => ({ s, i })), store, `scroll.${cfg.id}`).map(({ s, i }) => {
                  const sel = st.keyTapIdx === i;
                  let cls = sel ? 'selected' : '';
                  if (st.keyLocked) cls = sel ? (i === cfg.keyAnswer ? 'right' : 'wrong') : (i === cfg.keyAnswer ? 'reveal-right' : '');
                  return `<button type="button" class="q-opt ${cls}" data-ks="${i}" ${st.keyLocked ? 'disabled' : ''}>${esc(s)}</button>`;
                }).join('')}
              </div>
              ${st.keyLocked ? `<div class="q-fb ${st.keyTapIdx === cfg.keyAnswer ? 'good' : 'info'}" style="margin-top:8px">${esc(cfg.keyWhy)}</div>` : `<button type="button" class="btn primary mini" id="ksCheck" style="margin-top:8px">Check sentence</button>`}
            </div>` : ''}
          <div id="scrollQHost"></div>
        </div>`;

      el.querySelectorAll('[data-ks]').forEach(b => b.addEventListener('click', () => {
        st.keyTapIdx = Number(b.dataset.ks);
        save(); draw();
      }));
      el.querySelector('#ksCheck')?.addEventListener('click', () => {
        if (st.keyTapIdx == null) { WAB.core.toast('Tap one sentence first.'); return; }
        st.keyLocked = true;
        save(); draw();
      });

      if (cfg.question) {
        const qHost = el.querySelector('#scrollQHost');
        qHost.appendChild(WAB.questions.renderQuestionCard(cfg.question, {
          store,
          storePrefix: 'q',
          onUpdate: () => { save(); draw(); }
        }));
      }
    }
    draw();
  }

  /* ---- 2. Hypothesis Frame Builder ("If ... then ... because ...") ---- */
  function renderHypothesisBuilder(container, cfg, opts = {}) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `hyp.${cfg.id}`;
    const st = store.get(key, { ifPart: '', thenPart: '', becausePart: '', checked: false, ticks: [] });

    function save() {
      store.set(key, st);
      opts.onUpdate && opts.onUpdate(st);
    }

    function draw() {
      const done = !!(st.ifPart.trim() && st.thenPart.trim() && st.becausePart.trim() && st.checked);
      const bank = cfg.wordBank !== false && Array.isArray(cfg.words) && cfg.words.length;
      el.innerHTML = `
        <div class="sh-card ${done ? 'is-done' : ''}" id="hyp-${esc(cfg.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <strong>🧪 Prediction / Hypothesis Builder</strong>
            <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Done' : 'To do'}</span>
          </div>
          <p>${esc(cfg.prompt)}</p>
          ${bank ? `<div class="q-words">${cfg.words.map(w => `<span class="q-wchip">${esc(w)}</span>`).join('')}</div>` : `<p style="font-size:.86rem;color:var(--muted)"><em>Challenge: write your full prediction from your own science ideas (no word bank!).</em></p>`}
          <div style="display:grid;gap:8px;margin:10px 0">
            <label><strong>If</strong> (what you change — independent variable):
              <input type="text" data-hf="ifPart" value="${esc(st.ifPart)}" placeholder="Write what you will change..." style="width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
            </label>
            <label><strong>then</strong> (what happens to what you measure — dependent variable):
              <input type="text" data-hf="thenPart" value="${esc(st.thenPart)}" placeholder="Write what will happen to your measurement..." style="width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;margin-top:3px">
            </label>
            <label><strong>because</strong> (science rule using particles):
              <textarea data-hf="becausePart" class="lit-textarea" style="min-height:72px;margin-top:3px" placeholder="Explain your prediction using particle ideas...">${esc(st.becausePart)}</textarea>
            </label>
          </div>
          <button type="button" class="btn primary mini" id="hypCheck">Check & compare my prediction</button>
          ${st.checked ? `
            <div class="q-fb info" style="margin-top:10px">
              <strong>Example prediction:</strong> ${esc(cfg.model)}
              <div style="margin-top:6px"><strong>Self-check:</strong></div>
              ${(cfg.checklist || ['Names what changes (IV)', 'Predicts what happens to the measurement (DV)', 'Explains why using particle theory']).map((c, i) => `
                <label style="display:flex;gap:6px;margin-top:4px;cursor:pointer">
                  <input type="checkbox" data-htk="${i}" ${(st.ticks || []).includes(i) ? 'checked' : ''}><span>${esc(c)}</span>
                </label>`).join('')}
            </div>` : ''}
        </div>`;

      el.querySelectorAll('[data-hf]').forEach(inp => inp.addEventListener('input', () => {
        st[inp.dataset.hf] = inp.value;
        save();
      }));
      el.querySelector('#hypCheck').addEventListener('click', () => {
        if (!st.ifPart.trim() || !st.thenPart.trim() || !st.becausePart.trim()) {
          WAB.core.toast('Fill in If, then, and because before checking.');
          return;
        }
        st.checked = true;
        save(); draw();
      });
      el.querySelectorAll('[data-htk]').forEach(cb => cb.addEventListener('change', () => {
        const i = Number(cb.dataset.htk);
        const set = new Set(st.ticks || []);
        if (cb.checked) set.add(i); else set.delete(i);
        st.ticks = [...set];
        save();
      }));
    }
    draw();
  }

  /* ---- 3. Variable Tagger (IV / DV / Control Variable) ---- */
  function renderVariableTagger(container, cfg, opts = {}) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `vars.${cfg.id}`;
    const st = store.get(key, { picks: {}, locked: false, earned: 0 });
    const roles = ['IV (Change)', 'DV (Measure)', 'CV (Keep Same)'];

    function save() { store.set(key, st); opts.onUpdate && opts.onUpdate(st); }

    function draw() {
      const items = cfg.items || [];
      el.innerHTML = `
        <div class="sh-card ${st.locked ? 'is-done' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <strong>🏷️ ${esc(cfg.title || 'Tag the Fair-Test Variables')}</strong>
            <span class="sh-pill ${st.locked ? 'done' : 'todo'}">${st.locked ? `✓ ${st.earned} of ${items.length}` : 'To do'}</span>
          </div>
          <p>${esc(cfg.prompt)}</p>
          <div class="q-sort-list">
            ${WAB.core.shuffledFor(items.map((it, i) => ({ it, i })), store, `vars.${cfg.id}`).map(({ it, i }) => {
              const p = st.picks[i];
              const ok = st.locked && p === it.role;
              return `<div class="q-sort-item ${st.locked ? (ok ? 'right' : 'wrong') : ''}">
                <span><strong>${esc(it.label)}</strong></span>
                <div class="q-sort-btns">
                  ${roles.map((r, ri) => `<button type="button" class="btn mini ${p === ri ? 'primary' : ''}" data-vi="${i}" data-vr="${ri}" ${st.locked ? 'disabled' : ''}>${esc(r)}</button>`).join('')}
                  ${st.locked && !ok ? `<span class="sh-pill done">→ ${esc(roles[it.role])}</span>` : ''}
                </div>
              </div>`;
            }).join('')}
          </div>
          ${!st.locked ? `<button type="button" class="btn primary mini" id="varsCheck">Check variables</button>`
            : `<div class="q-fb ${st.earned === items.length ? 'good' : 'info'}">${esc(cfg.feedback || 'Keep only one Independent Variable changing; measure one Dependent Variable; keep all Control Variables the same.')}</div>`}
        </div>`;

      el.querySelectorAll('[data-vi]').forEach(b => b.addEventListener('click', () => {
        st.picks[Number(b.dataset.vi)] = Number(b.dataset.vr);
        save(); draw();
      }));
      el.querySelector('#varsCheck')?.addEventListener('click', () => {
        if (items.some((_, i) => st.picks[i] == null)) { WAB.core.toast('Tag every variable first.'); return; }
        st.earned = items.filter((it, i) => st.picks[i] === it.role).length;
        st.locked = true;
        save(); draw();
      });
    }
    draw();
  }

  /* ---- 4. Method Orderer ---- */
  function renderMethodOrderer(container, cfg, opts = {}) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const host = document.createElement('div');
    el.innerHTML = '';
    el.appendChild(host);
    host.appendChild(WAB.questions.renderQuestionCard({
      id: cfg.id,
      type: 'order',
      prompt: cfg.prompt,
      steps: cfg.steps,
      first: cfg.first,
      last: cfg.last,
      feedback: cfg.feedback,
      model: cfg.model
    }, { store: opts.store, storePrefix: 'q', onUpdate: opts.onUpdate }));
  }

  /* ---- 5. Grade 6 Evaluation Card (1 Limitation + 1 Improvement) ---- */
  function renderEvaluationCard(container, cfg, opts = {}) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const key = `eval.${cfg.id}`;
    const st = store.get(key, { limitation: '', improvement: '', checked: false });

    function save() { store.set(key, st); opts.onUpdate && opts.onUpdate(st); }

    function draw() {
      const done = !!(st.limitation.trim() && st.improvement.trim() && st.checked);
      el.innerHTML = `
        <div class="sh-card ${done ? 'is-done' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <strong>🔎 Evaluate Your Fair Test</strong>
            <span class="sh-pill ${done ? 'done' : 'todo'}">${done ? '✓ Done' : 'To do'}</span>
          </div>
          <p>${esc(cfg.prompt)}</p>
          <div class="q-words">${(cfg.words || ['control variable', 'fair test', 'accurate', 'repeat']).map(w => `<span class="q-wchip">${esc(w)}</span>`).join('')}</div>
          <label style="display:block;margin-top:8px"><strong>1. One limitation (what made this test harder or less accurate):</strong>
            <textarea data-ev="limitation" class="lit-textarea" style="min-height:70px;margin-top:4px" placeholder="Describe one factor in the test that was hard to control or measure accurately...">${esc(st.limitation)}</textarea>
          </label>
          <label style="display:block;margin-top:8px"><strong>2. One improvement (how to fix it next time):</strong>
            <textarea data-ev="improvement" class="lit-textarea" style="min-height:70px;margin-top:4px" placeholder="Describe one specific change that would make the test fairer or more accurate...">${esc(st.improvement)}</textarea>
          </label>
          <button type="button" class="btn primary mini" id="evCheck" style="margin-top:8px">Submit evaluation</button>
          ${st.checked ? `<div class="q-fb info" style="margin-top:10px"><strong>Example evaluation:</strong> ${esc(cfg.model)}</div>` : ''}
        </div>`;

      el.querySelectorAll('[data-ev]').forEach(ta => ta.addEventListener('input', () => {
        st[ta.dataset.ev] = ta.value;
        save();
      }));
      el.querySelector('#evCheck').addEventListener('click', () => {
        if (!st.limitation.trim() || !st.improvement.trim()) {
          WAB.core.toast('Write both a limitation and an improvement first.');
          return;
        }
        st.checked = true;
        save(); draw();
      });
    }
    draw();
  }

  /* ---- 6. Draggable Brass Particle Lens Pop-up ---- */
  let lensLayer = null;
  let lensEngine = null;

  function openParticleLens(substance = 'water') {
    const { esc, makeDraggable } = WAB.core;
    if (lensLayer) {
      if (lensEngine) lensEngine.setSubstance(substance);
      const sel = lensLayer.querySelector('#lensSubSel');
      if (sel) sel.value = substance;
      return;
    }

    lensLayer = document.createElement('div');
    lensLayer.className = 'sh-float-layer no-print';
    const subs = WAB.particles ? Object.keys(WAB.particles.SUBSTANCES).filter(k => k !== 'dye_diffusion') : ['water'];
    lensLayer.innerHTML = `
      <div class="sh-float-box" id="lensFloatBox" style="right:24px;bottom:78px;width:min(400px,calc(100vw - 24px))">
        <div class="sh-drag-head" style="background:linear-gradient(180deg,var(--wood-light),var(--wood))">
          <span><span class="sh-grip">⠿</span> 🔍 Brass Particle Lens</span>
          <button type="button" class="btn mini" id="lensCloseBtn" style="background:rgba(255,255,255,.2);color:#fff;border-color:transparent">✕</button>
        </div>
        <div class="sh-float-body">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
            <label style="flex:1;font-size:.86rem"><strong>Inspect item:</strong>
              <select id="lensSubSel" style="width:100%;padding:5px 7px;border-radius:7px;border:1.5px solid var(--line);margin-top:2px">
                ${subs.map(id => `<option value="${id}" ${id === substance ? 'selected' : ''}>${esc(WAB.particles.SUBSTANCES[id].name)}</option>`).join('')}
              </select>
            </label>
          </div>
          <div class="brass-lens-frame">
            <canvas id="lensCanvas" width="320" height="320"></canvas>
          </div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
            <label for="lensTempRange" style="font-size:.86rem;font-weight:700">Heat (°C):</label>
            <input type="range" id="lensTempRange" min="-20" max="220" value="22" style="flex:1">
            <input type="number" id="lensTempNum" min="-20" max="220" value="22" style="width:74px;padding:4px 6px;border:1.5px solid var(--line);border-radius:7px">
          </div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
            <button type="button" class="btn primary mini" id="lensMixBtn" style="display:none">⚗️ Mix / React</button>
            <button type="button" class="btn mini" id="lensPauseBtn">⏸ Pause</button>
            <button type="button" class="btn mini" id="lensResetBtn">↻ Reset</button>
          </div>
          <p id="lensNote" style="font-size:.86rem;color:var(--muted);margin:8px 0 0"></p>
        </div>
      </div>`;
    document.body.appendChild(lensLayer);
    makeDraggable(lensLayer.querySelector('#lensFloatBox'), '.sh-drag-head', 'particleLens');

    const cv = lensLayer.querySelector('#lensCanvas');
    const rEl = lensLayer.querySelector('#lensTempRange');
    const nEl = lensLayer.querySelector('#lensTempNum');
    const mixBtn = lensLayer.querySelector('#lensMixBtn');
    const noteEl = lensLayer.querySelector('#lensNote');

    function syncControls(st) {
      const sp = WAB.particles.SUBSTANCES[st.substance];
      rEl.min = sp.minTemp; rEl.max = sp.maxTemp;
      nEl.min = sp.minTemp; nEl.max = sp.maxTemp;
      rEl.value = st.temp; nEl.value = st.temp;
      if (mixBtn) mixBtn.style.display = st.substance === 'baking_soda_acid' ? 'inline-flex' : 'none';
      noteEl.textContent = st.description?.note || '';
    }

    lensEngine = WAB.particles.create(cv, {
      substance,
      theme: 'brass-lens',
      onChange: syncControls
    });
    syncControls(lensEngine.getState());

    lensLayer.querySelector('#lensSubSel').addEventListener('change', e => {
      lensEngine.setSubstance(e.target.value);
      syncControls(lensEngine.getState());
    });
    mixBtn?.addEventListener('click', () => {
      lensEngine.triggerReaction();
      syncControls(lensEngine.getState());
    });
    rEl.addEventListener('input', () => {
      nEl.value = rEl.value;
      lensEngine.setTemp(Number(rEl.value));
    });
    nEl.addEventListener('change', () => {
      const sp = WAB.particles.SUBSTANCES[lensEngine.getState().substance];
      const clamped = WAB.core.clamp(Number(nEl.value) || 0, sp.minTemp, sp.maxTemp);
      nEl.value = clamped; rEl.value = clamped;
      lensEngine.setTemp(clamped);
    });
    let paused = false;
    lensLayer.querySelector('#lensPauseBtn').addEventListener('click', e => {
      paused = !paused;
      lensEngine.setPaused(paused);
      e.target.textContent = paused ? '▶ Play' : '⏸ Pause';
    });
    lensLayer.querySelector('#lensResetBtn').addEventListener('click', () => {
      lensEngine.reset();
      syncControls(lensEngine.getState());
    });
    lensLayer.querySelector('#lensCloseBtn').addEventListener('click', () => {
      lensEngine.destroy();
      lensEngine = null;
      lensLayer.remove();
      lensLayer = null;
    });
  }

  /* ---- Worksheet Extra-Block Helpers ---- */
  function getHypothesisBlock(store, id, title, model, checklist) {
    const { esc } = WAB.core;
    const st = store.get(`hyp.${id}`, {});
    const list = (Array.isArray(checklist) && checklist.length)
      ? checklist
      : ['Names what changes (IV)', 'Predicts what happens to the measurement (DV)', 'Explains why using particle theory'];
    const selfCheckHTML = (WAB.worksheet && WAB.worksheet.renderSelfCheckHTML)
      ? WAB.worksheet.renderSelfCheckHTML(list, st.ticks, st.checked)
      : '';
    return {
      title: title || 'Prediction / Hypothesis',
      studentHTML: `<div class="ws-blue"><strong>If</strong> ${esc(st.ifPart || '____')}, <strong>then</strong> ${esc(st.thenPart || '____')}, <strong>because</strong> ${esc(st.becausePart || '____')}</div>${selfCheckHTML}`,
      blankHTML: `<p><strong>If</strong> ________________________, <strong>then</strong> ________________________, <strong>because</strong> ________________________</p>`,
      keyHTML: `<div style="color:var(--good)">${esc(model)}</div>`
    };
  }

  function getEvalBlock(store, id, title, model) {
    const { esc } = WAB.core;
    const st = store.get(`eval.${id}`, {});
    return {
      title: title || 'Evaluation: Limitation & Improvement',
      studentHTML: `<div><strong>Limitation:</strong> <span class="ws-blue">${esc(st.limitation || '(blank)')}</span></div><div><strong>Improvement:</strong> <span class="ws-blue">${esc(st.improvement || '(blank)')}</span></div>`,
      blankHTML: `<div>Limitation: <div class="ws-blank-lines"></div></div><div>Improvement: <div class="ws-blank-lines"></div></div>`,
      keyHTML: `<div style="color:var(--good)">${esc(model)}</div>`
    };
  }

  function getGraphBlock(store, storeKey, title, modelDesc) {
    const { esc } = WAB.core;
    const g = store.get(storeKey, null);
    const uri = g ? WAB.graphMaker.renderGraphToDataURL(g) : '';
    return {
      title: title || 'Investigation Graph',
      studentHTML: uri ? `<img src="${uri}" alt="Student graph" style="max-width:100%;border:1px solid #bbb;border-radius:6px">` : `<div class="ws-blue">(Graph not plotted yet)</div>`,
      blankHTML: `<div style="height:170px;border:1.5px dashed #889;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#666">Draw or paste your graph here (title, labelled axes with units, plotted points)</div>`,
      keyHTML: `<div style="color:var(--good)"><strong>Graph look-for:</strong> ${esc(modelDesc)}</div>`
    };
  }

  /* ---- 7. Explicit "Key Words to Know" Pre-Teaching Card ---- */
  function keyWordsCardHTML(chNum, terms) {
    const { esc } = WAB.core;
    const dict = (STR.data && STR.data.GLOSSARY) || {};
    const list = (terms || []).filter(Boolean);
    if (!list.length) return '';
    return `
      <details open class="kw-card no-gloss">
        <summary>
          <span>🔑 Key Words to Know in Chapter ${esc(chNum)}</span>
          <span class="kw-hint">Read these first — you will use them in the Key Idea and Check!</span>
        </summary>
        <div class="kw-grid">
          ${list.map(t => {
            const def = dict[t.toLowerCase()] || '';
            const label = t.charAt(0).toUpperCase() + t.slice(1);
            return `<div class="kw-item">
              <div class="kw-head"><strong>${esc(label)}</strong><span class="kw-badge">Key Word</span></div>
              <div>${esc(def)}</div>
            </div>`;
          }).join('')}
        </div>
      </details>`;
  }

  STR.widgets = {
    renderScrollReader,
    renderHypothesisBuilder,
    renderVariableTagger,
    renderMethodOrderer,
    renderEvaluationCard,
    openParticleLens,
    getHypothesisBlock,
    getEvalBlock,
    getGraphBlock,
    keyWordsCardHTML
  };
})(window);
