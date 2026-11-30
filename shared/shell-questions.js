/* ==========================================================================
   WAB Science Shared Shell — Reusable Question Engine + Graph-Pick (Two-Way)
   Supports: mcq, graph-pick, tick, gap (with synonyms), pick, sort, order,
   reason (2-tier & concept cartoons), fix (spot the mistake), num, explain.
   Includes: one-go lock, "How sure are you?", scaffold integration, print HTML,
   and automated Two-Way Skill Rule validator.
   Exposes window.WAB.questions
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  /* ---- Shared Synonym Groups (case-insensitive, strips punctuation & leading a/an/the) ---- */
  const SYNONYM_GROUPS = [
    ['bigger', 'more', 'larger', 'greater', 'higher', 'stronger'],
    ['smaller', 'less', 'lower', 'weaker', 'fewer'],
    ['increases', 'increase', 'goes up', 'rises', 'rise', 'grows', 'grow'],
    ['decreases', 'decrease', 'goes down', 'falls', 'fall', 'drops', 'drop', 'shrinks'],
    ['stays the same', 'constant', 'unchanged', 'same', 'steady', 'levels off', 'flat'],
    ['centre', 'center', 'middle'],
    ['against', 'opposite', 'opposing'],
    ['newtons', 'newton', 'n'],
    ['metres', 'meters', 'm'],
    ['seconds', 'second', 's', 'sec'],
    ['kilograms', 'kilogram', 'kg'],
    ['grams', 'gram', 'g'],
    ['volts', 'volt', 'v'],
    ['amps', 'amperes', 'ampere', 'a']
  ];

  function normWord(s) {
    return String(s == null ? '' : s).toLowerCase().trim()
      .replace(/^(a|an|the)\s+/i, '')
      .replace(/[.,!?;:'"()]/g, '')
      .replace(/\s+/g, ' ');
  }
  function expandSynonyms(acceptedList) {
    const set = new Set();
    (Array.isArray(acceptedList) ? acceptedList : [acceptedList]).forEach(w => {
      const nw = normWord(w);
      if (!nw) return;
      set.add(nw);
      SYNONYM_GROUPS.forEach(grp => {
        if (grp.includes(nw)) grp.forEach(g => set.add(g));
      });
    });
    return set;
  }
  function matchSynonym(studentInput, acceptedList) {
    const ns = normWord(studentInput);
    if (!ns) return false;
    return expandSynonyms(acceptedList).has(ns);
  }

  /* ---- Mini-Graph SVG Renderer for graph-pick (Words -> Graph) ---- */
  function renderMiniGraphSVG(spec, axes) {
    const { esc } = WAB.core;
    const W = 280, H = 175, padL = 44, padR = 14, padT = 14, padB = 34;
    const pw = W - padL - padR, ph = H - padT - padB;
    const xLabel = (spec.xLabel || axes?.xLabel || 'X');
    const yLabel = (spec.yLabel || axes?.yLabel || 'Y');
    const xTicks = spec.xTicks || axes?.xTicks || ['0', '', 'Max'];
    const yTicks = spec.yTicks || axes?.yTicks || ['0', '', 'Max'];
    const kind = spec.kind || 'line'; // 'line' | 'scatter' | 'bar'
    const pts = spec.points || [[0, 0], [0.5, 0.5], [1, 1]]; // normalised 0..1 coordinates

    const sx = u => padL + u * pw;
    const sy = v => padT + (1 - v) * ph;

    let grid = '';
    for (let i = 1; i <= 4; i++) {
      const y = padT + (ph * i) / 4;
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e5edf1" stroke-width="1"/>`;
    }

    let series = '';
    if (kind === 'bar') {
      const n = pts.length;
      const bw = (pw / n) * 0.58;
      const gap = pw / n;
      pts.forEach((p, i) => {
        const val = Array.isArray(p) ? p[1] : p.y;
        const bx = padL + i * gap + (gap - bw) / 2;
        const by = sy(val);
        const bh = Math.max(2, (padT + ph) - by);
        series += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="#1f5f8b" opacity=".88"/>`;
        if (p.label) {
          series += `<text x="${(bx + bw / 2).toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="9.5" fill="#445">${esc(p.label)}</text>`;
        }
      });
    } else if (kind === 'scatter') {
      pts.forEach(([x, y]) => {
        series += `<circle cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="3.6" fill="#1f5f8b"/>`;
      });
    } else {
      // smooth polyline / curve
      const d = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ');
      series = `<path d="${d}" fill="none" stroke="#1f5f8b" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (spec.dots !== false) {
        pts.forEach(([x, y]) => {
          series += `<circle cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="3" fill="#1f5f8b"/>`;
        });
      }
    }

    const xTickEls = kind === 'bar' ? '' : xTicks.map((t, i) => {
      const u = xTicks.length > 1 ? i / (xTicks.length - 1) : 0;
      return t ? `<text x="${sx(u).toFixed(1)}" y="${H - 18}" text-anchor="middle" font-size="9.5" fill="#526570">${esc(t)}</text>` : '';
    }).join('');
    const yTickEls = yTicks.map((t, i) => {
      const v = yTicks.length > 1 ? i / (yTicks.length - 1) : 0;
      return t ? `<text x="${padL - 5}" y="${(sy(v) + 3).toFixed(1)}" text-anchor="end" font-size="9.5" fill="#526570">${esc(t)}</text>` : '';
    }).join('');

    return `<svg viewBox="0 0 ${W} ${H}" aria-label="${esc(spec.alt || 'Graph option')}">
      ${grid}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ph}" stroke="#13212a" stroke-width="1.6"/>
      <line x1="${padL}" y1="${padT + ph}" x2="${W - padR}" y2="${padT + ph}" stroke="#13212a" stroke-width="1.6"/>
      ${series}
      ${xTickEls}
      ${yTickEls}
      <text x="${(padL + pw / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#13212a">${esc(xLabel)}</text>
      <text x="12" y="${(padT + ph / 2).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#13212a" transform="rotate(-90 12 ${(padT + ph / 2).toFixed(1)})">${esc(yLabel)}</text>
    </svg>`;
  }

  const QLABEL = {
    mcq: 'Choose one',
    'graph-pick': 'Match the graph',
    tick: 'Tick all that apply',
    gap: 'Fill the gaps',
    pick: 'Choose the words',
    sort: 'Sort it',
    order: 'Put in order',
    reason: 'Answer and reason',
    fix: 'Spot the mistake',
    num: 'Calculate',
    explain: 'Explain it'
  };

  function qMarks(q) {
    switch (q.type) {
      case 'mcq': case 'graph-pick': return 1;
      case 'tick': case 'order': case 'reason': case 'fix': return 2;
      case 'num': return q.paperMarks || 2;
      case 'gap': return (q.gaps || []).length || 1;
      case 'pick': return (q.picks || []).length || 1;
      case 'sort': return (q.items || []).length || 1;
      case 'explain': return (q.checklist || []).length || 2;
      default: return 1;
    }
  }

  function renderDataTableHTML(dt) {
    if (!dt || !Array.isArray(dt.cols) || !Array.isArray(dt.rows)) return '';
    const { esc } = WAB.core;
    return `<div class="sh-data-table-wrap">
      <table class="sh-data-table">
        ${dt.title ? `<caption>${esc(dt.title)}</caption>` : ''}
        <thead><tr>${dt.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${dt.rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>`;
  }

  /* ---- Render a single interactive question card (one-go lock) ---- */
  function renderQuestionCard(q, opts) {
    const { esc, shuffled, parseNum, near } = WAB.core;
    const store = opts.store;
    const storePrefix = opts.storePrefix || 'q';
    const seed = opts.seed || 101;
    const scaffold = opts.scaffold || null; // optional scaffold controller
    const onUpdate = opts.onUpdate || (() => {});

    const key = `${storePrefix}.${q.id}`;
    const st = store.get(key, { locked: false, val: null, sure: null, earned: 0, ticks: [] });
    const card = document.createElement('div');
    card.className = 'q-card' + (st.locked ? ' done' : '');
    card.id = 'qcard-' + q.id;

    function saveState(next) {
      Object.assign(st, next);
      store.set(key, st);
      draw();
      onUpdate(q, st);
    }

    function draw() {
      const maxPts = qMarks(q);
      const pill = st.locked
        ? `<span class="sh-pill done">✓ Done · ${st.earned} of ${maxPts} pts</span>`
        : `<span class="sh-pill todo">To do · ${maxPts} ${maxPts === 1 ? 'pt' : 'pts'}</span>`;
      const scCfg = scaffold ? scaffold.getConfig() : { frames: false, starters: true, wordBank: true, hints: true, checkMyAnswer: 'detailed' };

      let inner = '';

      if (q.type === 'mcq') {
        const order = shuffled(q.options.map((o, i) => ({ o, i })), seed + q.id.length * 17);
        inner = `<div class="q-opts">${order.map(({ o, i }, idx) => {
          const sel = st.val === i;
          let cls = sel ? 'selected' : '';
          if (st.locked) {
            if (sel && i === q.answer) cls = 'right';
            else if (sel && i !== q.answer) cls = 'wrong';
            else if (i === q.answer) cls = 'reveal-right';
          }
          return `<button type="button" class="q-opt ${cls}" data-opt="${i}" ${st.locked ? 'disabled' : ''}>
            <strong>${String.fromCharCode(65 + idx)}.</strong> <span>${esc(o)}</span>
          </button>`;
        }).join('')}</div>`;
      } else if (q.type === 'graph-pick') {
        const order = shuffled(q.graphs.map((g, i) => ({ g, i })), seed + q.id.length * 29);
        inner = `<div class="q-graph-grid">${order.map(({ g, i }, idx) => {
          const sel = st.val === i;
          let cls = sel ? 'selected' : '';
          if (st.locked) {
            if (sel && i === q.answer) cls = 'right';
            else if (sel && i !== q.answer) cls = 'wrong';
            else if (i === q.answer) cls = 'reveal-right';
          }
          return `<button type="button" class="q-graph-opt ${cls}" data-opt="${i}" ${st.locked ? 'disabled' : ''}>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong>Graph ${String.fromCharCode(65 + idx)}</strong>
              ${st.locked && i === q.answer ? '<span class="sh-pill done">✓ Best fit</span>' : ''}
            </div>
            ${renderMiniGraphSVG(g, q.axes)}
          </button>`;
        }).join('')}</div>`;
      } else if (q.type === 'gap') {
        const vals = Array.isArray(st.val) ? st.val : q.gaps.map(() => '');
        let html = esc(q.text);
        q.gaps.forEach((g, i) => {
          const v = vals[i] || '';
          const ok = st.locked && matchSynonym(v, g.accept);
          const tag = st.locked && !ok ? ` <span style="color:var(--good);font-weight:700">→ ${esc(g.accept[0])}</span>` : '';
          const inp = `<input type="text" data-gap="${i}" value="${esc(v)}" ${st.locked ? 'disabled' : ''} placeholder="..." style="width:130px;padding:3px 7px;border:1.5px solid ${st.locked ? (ok ? 'var(--good)' : 'var(--bad)') : 'var(--accent)'};border-radius:6px;margin:0 3px">${tag}`;
          html = html.replace(`{${i}}`, inp);
        });
        inner = `<p style="line-height:2.1">${html}</p>`;
      } else if (q.type === 'reason') {
        const v = st.val || { a: null, r: null };
        const aOrder = shuffled(q.answers.map((o, i) => ({ o, i })), seed + 11);
        const rOrder = shuffled(q.reasons.map((o, i) => ({ o, i })), seed + 23);
        inner = `
          ${q.voices ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin:10px 0">${q.voices.map(vc => `<div style="padding:10px;border-radius:10px;background:var(--chip);border:1.5px solid var(--line)"><strong>${esc(vc.name)}:</strong> “${esc(vc.say)}”</div>`).join('')}</div>` : ''}
          <div style="margin-top:8px"><strong>1. Choose the answer:</strong></div>
          <div class="q-opts">${aOrder.map(({ o, i }) => {
            const sel = v.a === i;
            let cls = sel ? 'selected' : '';
            if (st.locked) cls = sel ? (i === q.answerIdx ? 'right' : 'wrong') : (i === q.answerIdx ? 'reveal-right' : '');
            return `<button type="button" class="q-opt ${cls}" data-ra="${i}" ${st.locked ? 'disabled' : ''}>${esc(o)}</button>`;
          }).join('')}</div>
          <div style="margin-top:8px"><strong>2. Choose the reason:</strong></div>
          <div class="q-opts">${rOrder.map(({ o, i }) => {
            const sel = v.r === i;
            let cls = sel ? 'selected' : '';
            if (st.locked) cls = sel ? (i === q.reasonIdx ? 'right' : 'wrong') : (i === q.reasonIdx ? 'reveal-right' : '');
            return `<button type="button" class="q-opt ${cls}" data-rr="${i}" ${st.locked ? 'disabled' : ''}>${esc(o)}</button>`;
          }).join('')}</div>`;
      } else if (q.type === 'fix') {
        const v = st.val || { line: null, fix: '' };
        inner = `
          <div style="margin:8px 0;display:grid;gap:6px">${q.lines.map((ln, i) => {
            const sel = v.line === i;
            let cls = sel ? 'selected' : '';
            if (st.locked) cls = sel ? (i === q.wrongLine ? 'right' : 'wrong') : (i === q.wrongLine ? 'reveal-right' : '');
            return `<button type="button" class="q-opt ${cls}" data-fl="${i}" ${st.locked ? 'disabled' : ''}><strong>Line ${i + 1}:</strong> ${esc(ln)}</button>`;
          }).join('')}</div>
          <label style="display:block;margin-top:8px"><strong>Write the corrected line:</strong>
            <input type="text" id="qFixTxt-${q.id}" value="${esc(v.fix || '')}" ${st.locked ? 'disabled' : ''} placeholder="Type the corrected sentence or calculation..." style="width:100%;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;margin-top:4px">
          </label>`;
      } else if (q.type === 'num') {
        const v = st.val || { n: '', u: q.units ? q.units[0] : (q.unit || '') };
        inner = `
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0">
            <input type="text" id="qNum-${q.id}" value="${esc(v.n || '')}" ${st.locked ? 'disabled' : ''} placeholder="Type number..." style="width:140px;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;font-family:var(--f-num)">
            ${q.units ? `<select id="qUnit-${q.id}" ${st.locked ? 'disabled' : ''} style="padding:8px 10px;border:1.5px solid var(--line);border-radius:8px">${q.units.map(u => `<option value="${esc(u)}" ${v.u === u ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select>` : `<span style="font-weight:700">${esc(q.unit || '')}</span>`}
          </div>
          ${q.clue && scCfg.hints ? `<details style="margin:6px 0;font-size:.9rem"><summary style="cursor:pointer;color:var(--accent);font-weight:700">💡 Need a clue?</summary><p style="margin:6px 0 0;color:var(--muted)">${esc(q.clue)}</p></details>` : ''}`;
      } else if (q.type === 'explain') {
        const txt = typeof st.val === 'string' ? st.val : '';
        const low = txt.toLowerCase();
        const wordsHtml = (q.words && scCfg.wordBank) ? `
          <div style="font-size:.86rem;color:var(--muted);margin-bottom:4px"><strong>Words to use:</strong> (tap to insert)</div>
          <div class="q-words">${q.words.map(w => `<button type="button" class="q-wchip ${low.includes(w.toLowerCase()) ? 'used' : ''}" data-ins="${esc(w)}" ${st.locked ? 'disabled' : ''}>${low.includes(w.toLowerCase()) ? '✓ ' : ''}${esc(w)}</button>`).join('')}</div>` : '';
        const startersHtml = (q.starters && scCfg.starters && !st.locked) ? `
          <div class="lit-starters">${(scCfg.frames ? q.starters : q.starters.slice(0, 1)).map(s => `<button type="button" class="btn mini soft" data-ins="${esc(s + ' ')}">+ ${esc(s)}</button>`).join('')}</div>` : '';
        inner = `
          ${wordsHtml}
          ${startersHtml}
          <textarea id="qExp-${q.id}" class="lit-textarea" ${st.locked ? 'disabled' : ''} placeholder="Write your scientific explanation here...">${esc(txt)}</textarea>
          ${st.locked ? `
            <div class="q-fb info" style="margin-top:10px">
              <strong>Model answer:</strong> ${esc(q.model)}
              <div style="margin-top:8px"><strong>Self-check — tick each idea your answer included:</strong></div>
              ${(q.checklist || []).map((c, i) => `
                <label style="display:flex;gap:8px;align-items:flex-start;margin-top:5px;cursor:pointer">
                  <input type="checkbox" data-chk="${i}" ${(st.ticks || []).includes(i) ? 'checked' : ''}>
                  <span>${esc(c)}</span>
                </label>`).join('')}
            </div>` : ''}`;
      }

      const sureHtml = q.sure ? `
        <div class="q-sure">
          <span><strong>How sure are you?</strong></span>
          ${['Guessing', 'Fairly sure', 'Certain'].map(lvl => `<button type="button" class="${st.sure === lvl ? 'on' : ''}" data-sure="${lvl}" ${st.locked ? 'disabled' : ''}>${lvl}</button>`).join('')}
        </div>` : '';

      const fbHtml = st.locked && q.type !== 'explain' ? `
        <div class="q-fb ${st.earned === maxPts ? 'good' : 'bad'}">
          <strong>${st.earned === maxPts ? 'Spot on!' : 'Not quite — check why:'}</strong> ${esc(q.feedback || q.model || '')}
        </div>` : '';

      card.className = 'q-card' + (st.locked ? ' done' : '');
      card.innerHTML = `
        <div class="q-head">
          <span class="q-type">${esc(QLABEL[q.type] || q.type)}</span>
          ${pill}
        </div>
        <div style="font-size:1.03rem;font-weight:600;margin-bottom:8px">${q.prompt}</div>
        ${renderDataTableHTML(q.dataTable)}
        ${inner}
        ${sureHtml}
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">
          <span style="font-size:.82rem;color:var(--muted)">${st.locked ? 'Answer locked.' : 'You get one go, so check your answer carefully before pressing Check.'}</span>
          ${!st.locked ? `<button type="button" class="btn primary mini" id="qCheck-${q.id}">Check answer</button>` : (q.type === 'explain' ? `<button type="button" class="btn mini" id="qEdit-${q.id}">Edit my answer</button>` : '')}
        </div>
        ${fbHtml}`;

      // Wire events
      card.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => saveState({ val: Number(b.dataset.opt) })));
      card.querySelectorAll('[data-gap]').forEach(inp => inp.addEventListener('input', () => {
        const vals = Array.isArray(st.val) ? st.val.slice() : q.gaps.map(() => '');
        vals[Number(inp.dataset.gap)] = inp.value;
        st.val = vals; store.set(key, st);
      }));
      card.querySelectorAll('[data-ra]').forEach(b => b.addEventListener('click', () => saveState({ val: { ...(st.val || {}), a: Number(b.dataset.ra) } })));
      card.querySelectorAll('[data-rr]').forEach(b => b.addEventListener('click', () => saveState({ val: { ...(st.val || {}), r: Number(b.dataset.rr) } })));
      card.querySelectorAll('[data-fl]').forEach(b => b.addEventListener('click', () => saveState({ val: { ...(st.val || {}), line: Number(b.dataset.fl) } })));
      card.querySelector(`#qFixTxt-${q.id}`)?.addEventListener('input', e => { st.val = { ...(st.val || {}), fix: e.target.value }; store.set(key, st); });
      card.querySelector(`#qNum-${q.id}`)?.addEventListener('input', e => { st.val = { ...(st.val || { u: q.units ? q.units[0] : (q.unit || '') }), n: e.target.value }; store.set(key, st); });
      card.querySelector(`#qUnit-${q.id}`)?.addEventListener('change', e => { st.val = { ...(st.val || { n: '' }), u: e.target.value }; store.set(key, st); });
      card.querySelector(`#qExp-${q.id}`)?.addEventListener('input', e => { st.val = e.target.value; store.set(key, st); });
      card.querySelectorAll('[data-ins]').forEach(b => b.addEventListener('click', () => {
        const ta = card.querySelector(`#qExp-${q.id}`);
        if (!ta) return;
        const sep = ta.value && !ta.value.endsWith(' ') ? ' ' : '';
        ta.value += sep + b.dataset.ins;
        st.val = ta.value; store.set(key, st);
        ta.focus();
      }));
      card.querySelectorAll('[data-sure]').forEach(b => b.addEventListener('click', () => saveState({ sure: b.dataset.sure })));
      card.querySelectorAll('[data-chk]').forEach(cb => cb.addEventListener('change', () => {
        const i = Number(cb.dataset.chk);
        const set = new Set(st.ticks || []);
        if (cb.checked) set.add(i); else set.delete(i);
        saveState({ ticks: [...set], earned: set.size });
      }));
      card.querySelector(`#qEdit-${q.id}`)?.addEventListener('click', () => saveState({ locked: false }));

      card.querySelector(`#qCheck-${q.id}`)?.addEventListener('click', () => {
        if (q.sure && !st.sure) { WAB.core.toast('Pick how sure you are first!'); return; }
        let earned = 0;
        if (q.type === 'mcq' || q.type === 'graph-pick') {
          if (st.val == null) { WAB.core.toast('Choose an option first.'); return; }
          earned = st.val === q.answer ? 1 : 0;
        } else if (q.type === 'gap') {
          const vals = Array.isArray(st.val) ? st.val : [];
          if (!vals.some(v => v && v.trim())) { WAB.core.toast('Type at least one word first.'); return; }
          q.gaps.forEach((g, i) => { if (matchSynonym(vals[i], g.accept)) earned++; });
        } else if (q.type === 'reason') {
          if (!st.val || st.val.a == null || st.val.r == null) { WAB.core.toast('Pick both an answer and a reason.'); return; }
          if (st.val.a === q.answerIdx) earned++;
          if (st.val.r === q.reasonIdx) earned++;
        } else if (q.type === 'fix') {
          if (!st.val || st.val.line == null || !String(st.val.fix || '').trim()) { WAB.core.toast('Tap the wrong line and type your fix.'); return; }
          if (st.val.line === q.wrongLine) earned++;
          if (q.acceptFix ? q.acceptFix.some(k => String(st.val.fix).toLowerCase().includes(k.toLowerCase())) : String(st.val.fix).trim().length >= 8) earned++;
        } else if (q.type === 'num') {
          const n = parseNum(st.val?.n);
          if (isNaN(n)) { WAB.core.toast('Type a number first.'); return; }
          const unitOk = !q.units || st.val.u === q.answerUnit;
          earned = near(n, q.answer, q.tol) && unitOk ? qMarks(q) : 0;
        } else if (q.type === 'explain') {
          const wc = String(st.val || '').trim().split(/\s+/).filter(Boolean).length;
          if (wc < (q.minWords || 6)) { WAB.core.toast(`Write at least ${q.minWords || 6} words before checking.`); return; }
          earned = (st.ticks || []).length;
        }
        saveState({ locked: true, earned });
      });
    }

    draw();
    return card;
  }

  /* ---- Two-Way Skill Rule & Question Plan Validator ---- */
  const TWO_WAY_PAIRS = [
    ['data-to-text', 'text-to-data', 'Data/Graphs: pair interpreting a graph (data-to-text) with matching/sketching a graph from words (text-to-data)'],
    ['claim-to-evidence', 'evidence-to-claim', 'CER/Arguments: pair building a claim from evidence with picking valid evidence for a given claim'],
    ['question-to-method', 'method-to-variables', 'Inquiry design: pair planning a method with deducing IV/DV/question from a given method or table'],
    ['article-to-factors', 'claim-to-factors', 'Criterion D: pair tagging an article for impacts with choosing evidence that supports a decision/claim'],
    ['scenario-to-model', 'model-to-scenario', 'Models/Diagrams: pair modelling a scenario with matching a real-world story to a given diagram/model']
  ];

  function validateQuestionPlan(sections, opts = {}) {
    const errors = [];
    const warnings = [];
    const minTypes = opts.minTypes || 5;

    sections.forEach(sec => {
      const qs = sec.questions || [];
      const types = new Set(qs.map(q => q.type));
      const dirs = new Set(qs.map(q => q.dir).filter(Boolean));
      const mcqCount = qs.filter(q => q.type === 'mcq').length;

      if (qs.length >= minTypes && types.size < minTypes) {
        errors.push(`[${sec.id}] Only ${types.size} question types used (minimum ${minTypes}).`);
      }
      if (mcqCount > 2) {
        errors.push(`[${sec.id}] Has ${mcqCount} plain choose-one (mcq) items (max 2).`);
      }
      for (let i = 1; i < qs.length; i++) {
        if (qs[i].type === qs[i - 1].type) {
          errors.push(`[${sec.id}] Two "${qs[i].type}" questions in a row (${qs[i - 1].id}, ${qs[i].id}).`);
        }
      }
      qs.forEach(q => {
        if (!Array.isArray(q.obj) || !q.obj.length) errors.push(`[${sec.id}/${q.id}] Missing MYP strand tag (obj:[...]).`);
        if (!q.model && !q.feedback) errors.push(`[${sec.id}/${q.id}] Missing model answer / feedback.`);
        if (!q.dir) warnings.push(`[${sec.id}/${q.id}] Missing direction tag (dir) for Two-Way Skill check.`);
      });

      // Enforce Two-Way Skill Rule: if one direction of a pair is used in this section, the reverse should also be present
      TWO_WAY_PAIRS.forEach(([a, b, msg]) => {
        if ((dirs.has(a) && !dirs.has(b)) || (dirs.has(b) && !dirs.has(a))) {
          errors.push(`[${sec.id}] Two-Way Skill Rule: found "${dirs.has(a) ? a : b}" without its reverse "${dirs.has(a) ? b : a}". ${msg}`);
        }
      });
    });

    return { ok: errors.length === 0, errors, warnings };
  }

  WAB.questions = {
    SYNONYM_GROUPS, normWord, expandSynonyms, matchSynonym,
    renderMiniGraphSVG, renderDataTableHTML, QLABEL, qMarks, renderQuestionCard,
    TWO_WAY_PAIRS, validateQuestionPlan
  };
})(window);
