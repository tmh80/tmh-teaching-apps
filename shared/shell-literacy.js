/* ==========================================================================
   WAB Science Shared Shell — Literacy Skill Builder
   1. CER Builder: Read it -> Mark it (identify parts) -> Critique -> Write it
   2. In-App Science Article Reader: Scientific Understanding + Criterion D
      Real-World Factor Impacts (Environment, Society, Economy, UN SDGs)
   Integrates with shell-scaffolding.js (Developing -> Einstein) and exports
   cleanly to student worksheets (blue text) and Toddle AI marking keys.
   Exposes window.WAB.literacy
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  /* ---- UN Sustainable Development Goals (1–17) Registry ---- */
  const SDGS = {
    1:  { n: 1,  name: 'No Poverty', color: '#e5243b' },
    2:  { n: 2,  name: 'Zero Hunger', color: '#dda63a' },
    3:  { n: 3,  name: 'Good Health & Well-being', color: '#4c9f38' },
    4:  { n: 4,  name: 'Quality Education', color: '#c5192d' },
    5:  { n: 5,  name: 'Gender Equality', color: '#ff3a21' },
    6:  { n: 6,  name: 'Clean Water & Sanitation', color: '#26bde2' },
    7:  { n: 7,  name: 'Affordable & Clean Energy', color: '#fcc30b', darkText: true },
    8:  { n: 8,  name: 'Decent Work & Economic Growth', color: '#a21942' },
    9:  { n: 9,  name: 'Industry, Innovation & Infrastructure', color: '#fd6925' },
    10: { n: 10, name: 'Reduced Inequalities', color: '#dd1367' },
    11: { n: 11, name: 'Sustainable Cities & Communities', color: '#fd9d24' },
    12: { n: 12, name: 'Responsible Consumption & Production', color: '#bf8b2e' },
    13: { n: 13, name: 'Climate Action', color: '#3f7e44' },
    14: { n: 14, name: 'Life Below Water', color: '#0a97d9' },
    15: { n: 15, name: 'Life on Land', color: '#56c02b' },
    16: { n: 16, name: 'Peace, Justice & Strong Institutions', color: '#00689d' },
    17: { n: 17, name: 'Partnerships for the Goals', color: '#19486a' }
  };

  function sdgBadgeHTML(num) {
    const s = SDGS[num];
    if (!s) return '';
    return `<span class="lit-sdg-chip" style="background:${s.color};${s.darkText ? 'color:#13212a' : ''}">SDG ${s.n}: ${WAB.core.esc(s.name)}</span>`;
  }

  /* ---- Helper: Reusable Sentence Marking ("Mark it") Widget ---- */
  function renderMarkSentences(el, cfg, state, onChange) {
    const { esc } = WAB.core;
    const labels = cfg.labels || [];
    let activeBrush = labels[0]?.id || 'claim';

    function draw() {
      const marks = state.marks || {};
      const locked = !!state.markLocked;
      let earned = 0;
      if (locked) {
        cfg.sentences.forEach((s, i) => {
          const picked = marks[i] || 'none';
          if (picked === (s.role || 'none')) earned++;
        });
      }

      el.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
          <strong>${esc(cfg.markTitle || 'Mark each sentence')}</strong>
          ${locked ? `<span class="sh-pill done">✓ Checked · ${earned} of ${cfg.sentences.length}</span>` : `<span class="sh-pill todo">Pick a colour, then tap sentences</span>`}
        </div>
        ${cfg.markInstruction ? `<p style="color:var(--muted);font-size:.92rem">${esc(cfg.markInstruction)}</p>` : ''}
        <div class="lit-palette">
          ${labels.map(lb => {
            const labelText = locked && lb.revealName ? lb.revealName : lb.name;
            return `<button type="button" class="lit-brush ${activeBrush === lb.id ? 'on' : ''}" data-brush="${esc(lb.id)}" style="background:${lb.bg};border-color:${lb.border}" ${locked ? 'disabled' : ''}>${esc(labelText)}</button>`;
          }).join('')}
          <button type="button" class="lit-brush ${activeBrush === 'none' ? 'on' : ''}" data-brush="none" ${locked ? 'disabled' : ''}>⬜ Leave white (doesn't belong)</button>
        </div>
        <div style="background:#fff;border:1.5px solid var(--line);border-radius:10px;padding:14px 16px;margin:10px 0">
          ${cfg.sentences.map((s, i) => {
            const tag = marks[i] || 'none';
            const expected = s.role || 'none';
            const lbObj = labels.find(l => l.id === tag);
            const expObj = labels.find(l => l.id === expected);
            const ok = tag === expected;
            const showTag = tag !== 'none' ? `<span class="lit-tag-badge">${esc((locked && lbObj?.revealName) || lbObj?.name || tag)}</span>` : '';
            const fixTag = locked && !ok ? `<span class="lit-tag-badge" style="background:var(--good-soft);color:var(--good)">→ ${esc(expObj ? (expObj.revealName || expObj.name) : 'Leave white')}</span>` : '';
            return `<span class="lit-sent" data-si="${i}" data-tag="${esc(tag)}">${esc(s.text)}${showTag}${fixTag}</span> `;
          }).join('')}
        </div>
        ${locked ? `
          <div class="q-fb ${earned === cfg.sentences.length ? 'good' : 'info'}">
            ${cfg.keyIdeaAfter ? `<div class="sh-key-idea" style="margin:0 0 10px">${esc(cfg.keyIdeaAfter)}</div>` : ''}
            <strong>Why each sentence belongs there:</strong>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:.9rem">
              ${cfg.sentences.map((s, i) => `<li><strong>Sentence ${i + 1}:</strong> ${esc(s.why || '')}</li>`).join('')}
            </ul>
          </div>` : `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="font-size:.84rem;color:var(--muted)">You get one try — check every sentence carefully before pressing Check.</span>
            <button type="button" class="btn primary mini" id="litCheckMark">Check my marking</button>
          </div>`}
      `;

      el.querySelectorAll('[data-brush]').forEach(b => b.addEventListener('click', () => {
        activeBrush = b.dataset.brush;
        draw();
      }));
      if (!locked) {
        el.querySelectorAll('[data-si]').forEach(sp => sp.addEventListener('click', () => {
          const idx = Number(sp.dataset.si);
          state.marks = { ...(state.marks || {}), [idx]: activeBrush };
          onChange(state);
          draw();
        }));
        el.querySelector('#litCheckMark')?.addEventListener('click', () => {
          state.markLocked = true;
          state.markEarned = cfg.sentences.filter((s, i) => (state.marks?.[i] || 'none') === (s.role || 'none')).length;
          onChange(state);
          draw();
        });
      }
    }
    draw();
  }

  /* ========================================================================
     1. CER SKILL BUILDER (Read it -> Mark it -> Critique -> Write it)
     ======================================================================== */
  function renderCERBuilder(container, cfg, opts) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;

    const store = opts.store;
    const key = `literacy.cer.${cfg.id}`;
    const scaffold = opts.scaffold || null;
    const onUpdate = opts.onUpdate || (() => {});
    const state = store.get(key, {
      marks: {}, markLocked: false, markEarned: 0,
      critChoice: null, critLocked: false,
      text: '', writeLocked: false, ticks: []
    });

    function save() {
      store.set(key, state);
      onUpdate(state);
    }

    function draw() {
      const scCfg = scaffold ? scaffold.getConfig() : {
        frames: (cfg.fadeLevel || 1) === 1,
        starters: (cfg.fadeLevel || 1) <= 3,
        wordBank: true,
        hints: (cfg.fadeLevel || 1) <= 2
      };

      const step1Done = !!state.markLocked;
      const step2Done = !cfg.critique || !!state.critLocked;
      const step3Done = !!state.writeLocked;
      const curStep = !step1Done ? 1 : !step2Done ? 2 : 3;

      const lowText = (state.text || '').toLowerCase();
      const starters = cfg.starters || ['My results show that…', 'The data show that when…', 'This happens because…'];
      const visibleStarters = scCfg.frames ? starters : scCfg.starters ? starters.slice(0, 2) : [];

      el.innerHTML = `
        <div class="lit-strip">
          <span class="lit-step ${step1Done ? 'done' : curStep === 1 ? 'on' : ''}">1. Mark it (Identify CER)</span>
          ${cfg.critique ? `<span class="lit-step ${step2Done ? 'done' : curStep === 2 ? 'on' : ''}">2. Weak vs Strong</span>` : ''}
          <span class="lit-step ${step3Done ? 'done' : curStep === 3 ? 'on' : ''}">${cfg.critique ? '3.' : '2.'} Write your CER</span>
        </div>

        <div class="sh-card ${step1Done ? 'is-done' : ''}" id="cerMarkHost-${cfg.id}"></div>

        ${cfg.critique ? `
          <div class="sh-card ${step2Done ? 'is-done' : ''}" id="cerCritHost-${cfg.id}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <strong>Weak vs Strong: ${esc(cfg.critique.prompt)}</strong>
              <span class="sh-pill ${step2Done ? 'done' : 'todo'}">${step2Done ? '✓ Done' : 'To do'}</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:10px 0">
              ${WAB.core.shuffledFor(cfg.critique.paragraphs.map((p, i) => ({ p, i })), store, `cer.crit.${cfg.id}`).map(({ p, i }, dispIdx) => {
                const sel = state.critChoice === i;
                let cls = sel ? 'selected' : '';
                if (state.critLocked) cls = sel ? (i === cfg.critique.strongIdx ? 'right' : 'wrong') : (i === cfg.critique.strongIdx ? 'reveal-right' : '');
                return `<button type="button" class="q-opt ${cls}" data-crit="${i}" ${state.critLocked ? 'disabled' : ''} style="display:block">
                  <strong>Paragraph ${String.fromCharCode(65 + dispIdx)}</strong>
                  <p style="margin:6px 0 0;font-weight:400">${esc(p)}</p>
                </button>`;
              }).join('')}
            </div>
            ${state.critLocked ? `<div class="q-fb ${state.critChoice === cfg.critique.strongIdx ? 'good' : 'bad'}"><strong>${state.critChoice === cfg.critique.strongIdx ? 'Nice catch!' : 'Look closely:'}</strong> ${esc(cfg.critique.why)}</div>`
              : `<button type="button" class="btn primary mini" id="cerCritCheck">Check choice</button>`}
          </div>` : ''}

        <div class="sh-card ${step3Done ? 'is-done' : ''}" id="cerWriteHost-${cfg.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <strong>Write your CER paragraph</strong>
            <span class="sh-pill ${step3Done ? 'done' : 'todo'}">${step3Done ? '✓ Done' : 'To do'}</span>
          </div>
          <p style="font-weight:600">${esc(cfg.writePrompt)}</p>

          <div class="lit-split">
            <div>
              ${cfg.words && scCfg.wordBank ? `
                <div style="font-size:.86rem;color:var(--muted);margin-bottom:4px"><strong>Words to use:</strong> (tap to insert)</div>
                <div class="q-words">${cfg.words.map(w => `<button type="button" class="q-wchip ${lowText.includes(w.toLowerCase()) ? 'used' : ''}" data-cerins="${esc(w)}" ${state.writeLocked ? 'disabled' : ''}>${lowText.includes(w.toLowerCase()) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div>` : ''}
              ${visibleStarters.length && !state.writeLocked ? `
                <div style="font-size:.84rem;color:var(--muted);margin-top:6px"><strong>Sentence starters:</strong></div>
                <div class="lit-starters">${visibleStarters.map(s => `<button type="button" class="btn mini soft" data-cerins="${esc(s + ' ')}">+ ${esc(s)}</button>`).join('')}</div>` : ''}
              ${scCfg.hints && cfg.reminder ? `
                <details open style="margin:8px 0;font-size:.88rem;background:var(--chip);padding:8px 10px;border-radius:8px">
                  <summary style="cursor:pointer;font-weight:700">💡 CER reminder</summary>
                  <p style="margin:6px 0 0">${esc(cfg.reminder)}</p>
                </details>` : ''}
              <textarea id="cerTA-${cfg.id}" class="lit-textarea" ${state.writeLocked ? 'disabled' : ''} placeholder="Write your Claim, Evidence (with numbers and units), and Reasoning here...">${esc(state.text)}</textarea>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap;gap:8px">
                <span style="font-size:.84rem;color:var(--muted)">Word count: <strong id="cerWC-${cfg.id}">${(state.text.trim().match(/\S+/g) || []).length}</strong></span>
                ${!state.writeLocked
                  ? `<button type="button" class="btn primary mini" id="cerWriteCheck">Submit & self-check</button>`
                  : `<button type="button" class="btn mini" id="cerWriteEdit">Edit my paragraph</button>`}
              </div>
              ${state.writeLocked ? `
                <div class="q-fb info" style="margin-top:10px">
                  <strong>Model CER paragraph:</strong>
                  <p style="margin:4px 0 8px">${esc(cfg.model)}</p>
                  <strong>Self-check — tick each part your paragraph includes:</strong>
                  ${(cfg.checklist || ['Clear Claim answering the question', 'Two specific pieces of Evidence with units', 'Scientific Reasoning explaining why']).map((c, i) => `
                    <label style="display:flex;gap:8px;align-items:flex-start;margin-top:5px;cursor:pointer">
                      <input type="checkbox" data-certick="${i}" ${(state.ticks || []).includes(i) ? 'checked' : ''}>
                      <span>${esc(c)}</span>
                    </label>`).join('')}
                </div>` : ''}
            </div>

            <div class="lit-board">
              <strong>📊 Evidence to use</strong>
              ${cfg.evidenceHTML ? `<div style="margin-top:8px">${cfg.evidenceHTML}</div>` : '<p style="font-size:.9rem;color:var(--muted);margin-top:6px">Use your recorded measurements and units from the simulation.</p>'}
            </div>
          </div>
        </div>
      `;

      // Mount Mark-it inside step 1
      renderMarkSentences(el.querySelector(`#cerMarkHost-${cfg.id}`), {
        markTitle: cfg.markTitle || 'Take apart a sample CER paragraph',
        markInstruction: cfg.markInstruction || 'Pick a label below, then tap each sentence to show its job.',
        labels: cfg.labels || [
          { id: 'claim', name: 'Claim — answers the question', revealName: 'Claim', bg: 'var(--hl-claim)', border: 'var(--hl-claim-b)' },
          { id: 'evidence', name: 'Evidence — data or observations', revealName: 'Evidence', bg: 'var(--hl-ev)', border: 'var(--hl-ev-b)' },
          { id: 'reasoning', name: 'Reasoning — explains why', revealName: 'Reasoning', bg: 'var(--hl-reas)', border: 'var(--hl-reas-b)' }
        ],
        sentences: cfg.sentences,
        keyIdeaAfter: cfg.keyIdeaAfter || 'Claim, Evidence, Reasoning — Say it, show it, explain it.'
      }, state, () => { save(); if (state.markLocked) draw(); });

      // Wire Critique
      el.querySelectorAll('[data-crit]').forEach(b => b.addEventListener('click', () => { state.critChoice = Number(b.dataset.crit); save(); draw(); }));
      el.querySelector('#cerCritCheck')?.addEventListener('click', () => {
        if (state.critChoice == null) { WAB.core.toast('Tap Paragraph A or B first.'); return; }
        state.critLocked = true; save(); draw();
      });

      // Wire Write it
      const ta = el.querySelector(`#cerTA-${cfg.id}`);
      ta?.addEventListener('input', () => {
        state.text = ta.value;
        el.querySelector(`#cerWC-${cfg.id}`).textContent = (state.text.trim().match(/\S+/g) || []).length;
        save();
      });
      el.querySelectorAll('[data-cerins]').forEach(b => b.addEventListener('click', () => {
        if (!ta || state.writeLocked) return;
        const sep = ta.value && !ta.value.endsWith(' ') ? ' ' : '';
        ta.value += sep + b.dataset.cerins;
        state.text = ta.value;
        save(); draw();
      }));
      el.querySelector('#cerWriteCheck')?.addEventListener('click', () => {
        const wc = (state.text.trim().match(/\S+/g) || []).length;
        if (wc < (cfg.minWords || 12)) { WAB.core.toast(`Write at least ${cfg.minWords || 12} words so you include Claim, Evidence and Reasoning.`); return; }
        state.writeLocked = true; save(); draw();
      });
      el.querySelector('#cerWriteEdit')?.addEventListener('click', () => { state.writeLocked = false; save(); draw(); });
      el.querySelectorAll('[data-certick]').forEach(cb => cb.addEventListener('change', () => {
        const i = Number(cb.dataset.certick);
        const s = new Set(state.ticks || []);
        if (cb.checked) s.add(i); else s.delete(i);
        state.ticks = [...s]; save();
      }));
    }

    draw();
    return { getState: () => state, refresh: draw };
  }

  /* ========================================================================
     2. IN-APP SCIENCE ARTICLE READER (Understanding + Criterion D Factors)
     ======================================================================== */
  const FACTOR_LENS = [
    { id: 'science',     name: '🔬 Science & Application', bg: 'var(--hl-sci)', border: 'var(--hl-sci-b)' },
    { id: 'environment', name: '🌿 Environment',           bg: 'var(--hl-env)', border: 'var(--hl-env-b)' },
    { id: 'society',     name: '👥 Society',               bg: 'var(--hl-soc)', border: 'var(--hl-soc-b)' },
    { id: 'economy',     name: '💰 Economy',               bg: 'var(--hl-eco)', border: 'var(--hl-eco-b)' },
    { id: 'sdg',         name: '🌍 SDG Link',              bg: 'var(--hl-sdg)', border: 'var(--hl-sdg-b)' }
  ];

  function renderArticleReader(container, cfg, opts) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;

    const store = opts.store;
    const key = `literacy.article.${cfg.id}`;
    const scaffold = opts.scaffold || null;
    const onUpdate = opts.onUpdate || (() => {});
    const state = store.get(key, {
      tags: {},          // { sentenceIdx: { factor, polarity: 'benefit'|'drawback'|'neutral' } }
      checked: false,
      earned: 0,
      response: '',
      writeLocked: false,
      ticks: []
    });

    let activeFactor = FACTOR_LENS[0].id;
    let activePolarity = 'benefit'; // 'benefit' | 'drawback'

    function save() {
      store.set(key, state);
      onUpdate(state);
    }

    function draw() {
      const scCfg = scaffold ? scaffold.getConfig() : { frames: false, starters: true, wordBank: true, hints: true };
      const taggedList = Object.entries(state.tags || {})
        .filter(([, v]) => v && v.factor && v.factor !== 'none')
        .map(([idx, v]) => ({ idx: Number(idx), ...v, text: cfg.sentences[Number(idx)]?.text || '' }));

      const byFactor = {};
      FACTOR_LENS.forEach(f => { byFactor[f.id] = taggedList.filter(t => t.factor === f.id); });

      const lowResp = (state.response || '').toLowerCase();
      const starters = cfg.starters || [
        'Science is applied here by…',
        'One benefit for the environment/society/economy is…',
        'However, a drawback or trade-off is…',
        'Overall, this links to SDG… because…'
      ];
      const visibleStarters = scCfg.frames ? starters : scCfg.starters ? starters.slice(0, 2) : [];

      el.innerHTML = `
        <div class="lit-strip">
          <span class="lit-step ${taggedList.length ? 'done' : 'on'}">1. Read the question & article</span>
          <span class="lit-step ${state.checked ? 'done' : taggedList.length ? 'on' : ''}">2. Tag Science & Impact Factors</span>
          <span class="lit-step ${state.writeLocked ? 'done' : state.checked ? 'on' : ''}">3. Write your real-world impacts response</span>
        </div>

        <div class="sh-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px">
            <div>
              <h2 style="margin:0 0 4px">📰 ${esc(cfg.title)}</h2>
              <p style="margin:0;color:var(--muted);font-size:.9rem">${esc(cfg.subtitle || 'Read with a purpose: look for how science is applied and how it impacts real-world factors.')}</p>
            </div>
            <div>${(cfg.sdgs || []).map(sdgBadgeHTML).join('')}</div>
          </div>

          <div class="sh-key-idea" style="margin-top:12px">
            <strong>Read the question first:</strong> ${esc(cfg.focusQuestion)}
          </div>

          <div class="lit-palette" style="margin-top:12px">
            ${FACTOR_LENS.map(f => `<button type="button" class="lit-brush ${activeFactor === f.id ? 'on' : ''}" data-af="${f.id}" style="background:${f.bg};border-color:${f.border}" ${state.checked ? 'disabled' : ''}>${esc(f.name)}</button>`).join('')}
            <button type="button" class="lit-brush ${activeFactor === 'none' ? 'on' : ''}" data-af="none" ${state.checked ? 'disabled' : ''}>⬜ Clear tag</button>
          </div>
          ${activeFactor !== 'none' && activeFactor !== 'science' && !state.checked ? `
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:.88rem">
              <strong>Tag as:</strong>
              <button type="button" class="btn mini ${activePolarity === 'benefit' ? 'good' : ''}" data-pol="benefit">✅ Benefit</button>
              <button type="button" class="btn mini ${activePolarity === 'drawback' ? 'danger' : ''}" data-pol="drawback">⚠️ Drawback / Limitation</button>
            </div>` : ''}

          <div class="lit-split">
            <div style="background:#fff;border:1.5px solid var(--line);border-radius:10px;padding:16px">
              ${(cfg.paragraphs || [cfg.sentences.map((_, i) => i)]).map(pIdxs => `
                <p style="margin-bottom:12px">
                  ${pIdxs.map(i => {
                    const s = cfg.sentences[i];
                    const t = state.tags?.[i];
                    const fac = t?.factor || 'none';
                    const polIcon = fac !== 'none' && fac !== 'science' ? (t.polarity === 'drawback' ? ' ⚠️' : ' ✅') : '';
                    const fObj = FACTOR_LENS.find(f => f.id === fac);
                    const badge = fac !== 'none' ? `<span class="lit-tag-badge">${esc(fObj?.name.split(' ')[0] || '')}${polIcon}</span>` : '';
                    const exp = s.factor || 'none';
                    const fix = state.checked && fac !== exp && exp !== 'none'
                      ? `<span class="lit-tag-badge" style="background:var(--good-soft);color:var(--good)">→ ${esc(FACTOR_LENS.find(f => f.id === exp)?.name || exp)}</span>` : '';
                    return `<span class="lit-sent" data-asi="${i}" data-tag="${esc(fac)}">${esc(s.text)}${badge}${fix}</span> `;
                  }).join('')}
                </p>`).join('')}
              ${cfg.source ? `<p style="font-size:.82rem;color:var(--muted);margin:8px 0 0">Source note: ${esc(cfg.source)}</p>` : ''}
              <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <span style="font-size:.84rem;color:var(--muted)">Tagged ${taggedList.length} sentence${taggedList.length === 1 ? '' : 's'}.</span>
                ${!state.checked
                  ? `<button type="button" class="btn primary mini" id="artCheckTags">Check my tags</button>`
                  : `<span class="sh-pill done">✓ Tags checked (${state.earned} of ${cfg.sentences.filter(s => s.factor && s.factor !== 'none').length} key sentences matched)</span>`}
              </div>
            </div>

            <div class="lit-board">
              <strong>📌 Your Evidence Board</strong>
              <p style="font-size:.84rem;color:var(--muted);margin:4px 0 10px">Sentences you tag in the article collect here automatically so you can use them in your answer.</p>
              ${FACTOR_LENS.map(f => {
                const items = byFactor[f.id];
                if (!items.length) return '';
                return `<div style="margin-bottom:10px">
                  <div style="font-weight:700;font-size:.88rem;margin-bottom:4px">${esc(f.name)}</div>
                  ${items.map(it => `
                    <div style="background:#fff;border:1px solid var(--line);border-left:4px solid ${f.border};border-radius:7px;padding:6px 8px;margin-bottom:5px;font-size:.86rem">
                      ${it.factor !== 'science' ? `<span>${it.polarity === 'drawback' ? '⚠️' : '✅'}</span> ` : ''}${esc(it.text)}
                      ${!state.writeLocked ? `<div><button type="button" class="btn mini" style="margin-top:4px;font-size:.76rem;padding:2px 7px" data-quote="${esc(it.text)}">+ Use in answer</button></div>` : ''}
                    </div>`).join('')}
                </div>`;
              }).join('') || '<p style="font-size:.88rem;color:var(--muted)">Tap sentences in the article to start building your evidence board.</p>'}
            </div>
          </div>
        </div>

        <div class="sh-card ${state.writeLocked ? 'is-done' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <strong>Write your real-world impact paragraph</strong>
            <span class="sh-pill ${state.writeLocked ? 'done' : 'todo'}">${state.writeLocked ? '✓ Done' : 'To do'}</span>
          </div>
          <p style="font-weight:600">${esc(cfg.writePrompt)}</p>
          ${cfg.words && scCfg.wordBank ? `
            <div style="font-size:.86rem;color:var(--muted);margin-bottom:4px"><strong>Words to use:</strong></div>
            <div class="q-words">${cfg.words.map(w => `<button type="button" class="q-wchip ${lowResp.includes(w.toLowerCase()) ? 'used' : ''}" data-artins="${esc(w)}" ${state.writeLocked ? 'disabled' : ''}>${lowResp.includes(w.toLowerCase()) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div>` : ''}
          ${visibleStarters.length && !state.writeLocked ? `
            <div class="lit-starters">${visibleStarters.map(s => `<button type="button" class="btn mini soft" data-artins="${esc(s + ' ')}">+ ${esc(s)}</button>`).join('')}</div>` : ''}
          <textarea id="artTA-${cfg.id}" class="lit-textarea" ${state.writeLocked ? 'disabled' : ''} placeholder="Explain how the science is applied, weigh at least one benefit and one drawback across factors, and link to an SDG...">${esc(state.response)}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap;gap:8px">
            <span style="font-size:.84rem;color:var(--muted)">Word count: <strong id="artWC-${cfg.id}">${(state.response.trim().match(/\S+/g) || []).length}</strong></span>
            ${!state.writeLocked
              ? `<button type="button" class="btn primary mini" id="artWriteCheck">Submit & self-check</button>`
              : `<button type="button" class="btn mini" id="artWriteEdit">Edit my answer</button>`}
          </div>
          ${state.writeLocked ? `
            <div class="q-fb info" style="margin-top:10px">
              <strong>Model response:</strong>
              <p style="margin:4px 0 8px">${esc(cfg.model)}</p>
              <strong>Self-check — tick what your answer included:</strong>
              ${(cfg.checklist || [
                'Explained how the science is applied to solve the problem',
                'Included a specific benefit using evidence from the article',
                'Included a drawback or limitation across Environment, Society, or Economy',
                'Linked clearly to a Sustainable Development Goal (SDG)'
              ]).map((c, i) => `
                <label style="display:flex;gap:8px;align-items:flex-start;margin-top:5px;cursor:pointer">
                  <input type="checkbox" data-arttick="${i}" ${(state.ticks || []).includes(i) ? 'checked' : ''}>
                  <span>${esc(c)}</span>
                </label>`).join('')}
            </div>` : ''}
        </div>
      `;

      // Wire factor brushes & polarity
      el.querySelectorAll('[data-af]').forEach(b => b.addEventListener('click', () => { activeFactor = b.dataset.af; draw(); }));
      el.querySelectorAll('[data-pol]').forEach(b => b.addEventListener('click', () => { activePolarity = b.dataset.pol; draw(); }));
      if (!state.checked) {
        el.querySelectorAll('[data-asi]').forEach(sp => sp.addEventListener('click', () => {
          const idx = Number(sp.dataset.asi);
          if (activeFactor === 'none') delete state.tags[idx];
          else state.tags[idx] = { factor: activeFactor, polarity: activeFactor === 'science' ? 'neutral' : activePolarity };
          save(); draw();
        }));
        el.querySelector('#artCheckTags')?.addEventListener('click', () => {
          let matched = 0;
          cfg.sentences.forEach((s, i) => {
            if (s.factor && s.factor !== 'none' && state.tags?.[i]?.factor === s.factor) matched++;
          });
          state.checked = true;
          state.earned = matched;
          save(); draw();
        });
      }

      // Wire response textarea + insert chips + quote buttons
      const ta = el.querySelector(`#artTA-${cfg.id}`);
      ta?.addEventListener('input', () => {
        state.response = ta.value;
        el.querySelector(`#artWC-${cfg.id}`).textContent = (state.response.trim().match(/\S+/g) || []).length;
        save();
      });
      el.querySelectorAll('[data-artins]').forEach(b => b.addEventListener('click', () => {
        if (!ta || state.writeLocked) return;
        const sep = ta.value && !ta.value.endsWith(' ') ? ' ' : '';
        ta.value += sep + b.dataset.artins;
        state.response = ta.value;
        save(); draw();
      }));
      el.querySelectorAll('[data-quote]').forEach(b => b.addEventListener('click', () => {
        if (!ta || state.writeLocked) return;
        const sep = ta.value && !ta.value.endsWith(' ') ? ' ' : '';
        ta.value += sep + 'According to the article, "' + b.dataset.quote + '" ';
        state.response = ta.value;
        save(); draw();
      }));
      el.querySelector('#artWriteCheck')?.addEventListener('click', () => {
        const wc = (state.response.trim().match(/\S+/g) || []).length;
        if (wc < (cfg.minWords || 18)) { WAB.core.toast(`Write at least ${cfg.minWords || 18} words so you explain the science and its impacts.`); return; }
        state.writeLocked = true; save(); draw();
      });
      el.querySelector('#artWriteEdit')?.addEventListener('click', () => { state.writeLocked = false; save(); draw(); });
      el.querySelectorAll('[data-arttick]').forEach(cb => cb.addEventListener('change', () => {
        const i = Number(cb.dataset.arttick);
        const s = new Set(state.ticks || []);
        if (cb.checked) s.add(i); else s.delete(i);
        state.ticks = [...s]; save();
      }));
    }

    draw();
    return { getState: () => state, refresh: draw };
  }

  WAB.literacy = { SDGS, sdgBadgeHTML, FACTOR_LENS, renderCERBuilder, renderArticleReader };
})(window);
