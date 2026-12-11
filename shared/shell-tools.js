/* ==========================================================================
   WAB Science Shared Shell — Calculator (with Formula Triangle) & Glossary
   Exposes window.WAB.tools
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  /* ---- Safe arithmetic parser (never uses eval) ---- */
  function safeEvalExpr(expr) {
    const tokens = [];
    const s = String(expr || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    if (!s) return { ok: false, err: '' };
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if ('0123456789.'.includes(ch)) {
        let num = '';
        while (i < s.length && '0123456789.'.includes(s[i])) num += s[i++];
        if (isNaN(Number(num))) return { ok: false, err: 'Check that number.' };
        tokens.push({ t: 'num', v: Number(num) });
      } else if ('+-*/()'.includes(ch)) {
        tokens.push({ t: ch }); i++;
      } else {
        return { ok: false, err: 'Use numbers and + − × ÷ only.' };
      }
    }
    let pos = 0;
    function parseAdd() {
      let left = parseMul();
      while (pos < tokens.length && (tokens[pos].t === '+' || tokens[pos].t === '-')) {
        const op = tokens[pos++].t;
        const right = parseMul();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseMul() {
      let left = parseUnary();
      while (pos < tokens.length && (tokens[pos].t === '*' || tokens[pos].t === '/')) {
        const op = tokens[pos++].t;
        const right = parseUnary();
        if (op === '/' && right === 0) throw new Error("You can't divide by zero.");
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }
    function parseUnary() {
      if (pos < tokens.length && tokens[pos].t === '-') { pos++; return -parseUnary(); }
      if (pos < tokens.length && tokens[pos].t === '+') { pos++; return parseUnary(); }
      if (pos < tokens.length && tokens[pos].t === '(') {
        pos++;
        const v = parseAdd();
        if (pos >= tokens.length || tokens[pos].t !== ')') throw new Error('Missing a closing bracket ).');
        pos++;
        return v;
      }
      if (pos < tokens.length && tokens[pos].t === 'num') return tokens[pos++].v;
      throw new Error('Check your sum and try again.');
    }
    try {
      const val = parseAdd();
      if (pos < tokens.length || !isFinite(val)) return { ok: false, err: 'Check your sum and try again.' };
      return { ok: true, val: Math.round(val * 1e8) / 1e8 };
    } catch (e) {
      return { ok: false, err: e.message };
    }
  }

  /* ---- Floating Draggable Calculator + Optional Formula Triangles ---- */
  function initCalculator(opts = {}) {
    const { esc, makeDraggable } = WAB.core;
    const triangles = opts.triangles || []; // [{ name: 'Force', top: 'F', left: 'm', right: 'a', note: 'F = m × a' }]
    let expr = '', prev = '', open = false;

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'btn primary sh-calc-fab no-print';
    fab.id = 'shCalcFab';
    fab.innerHTML = '🧮 <span class="sh-calc-label">Calculator</span>';
    document.body.appendChild(fab);

    const layer = document.createElement('div');
    layer.className = 'sh-float-layer no-print';
    layer.innerHTML = `
      <div class="sh-float-box sh-calc-box" id="shCalcBox" hidden>
        <div class="sh-drag-head">
          <span><span class="sh-grip">⠿</span> Calculator</span>
          <button type="button" class="btn mini" id="shCalcClose" style="background:rgba(255,255,255,.2);color:#fff;border-color:transparent">✕</button>
        </div>
        <div class="sh-float-body">
          <div class="sh-calc-disp">
            <div class="sh-calc-prev" id="shCalcPrev"></div>
            <div class="sh-calc-val" id="shCalcVal">0</div>
          </div>
          <div class="sh-calc-grid" id="shCalcKeys">
            ${['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+']
              .map(k => `<button type="button" class="${'÷×−+'.includes(k) ? 'op' : k === '=' ? 'eq' : ''}" data-k="${k}">${k}</button>`).join('')}
          </div>
          ${triangles.length ? `
            <details style="margin-top:10px;font-size:.86rem">
              <summary style="cursor:pointer;font-weight:700;color:var(--accent)">🔺 Formula triangle helper</summary>
              <div style="margin-top:8px;display:grid;gap:8px">
                ${triangles.map(t => `
                  <div style="padding:8px;background:var(--chip);border-radius:8px;text-align:center">
                    <strong>${esc(t.name)}</strong>
                    <div style="font-family:var(--f-num);margin:4px 0">
                      <div style="border-bottom:1.5px solid var(--ink);display:inline-block;padding:0 16px">${esc(t.top)}</div><br>
                      <span>${esc(t.left)} × ${esc(t.right)}</span>
                    </div>
                    <div style="color:var(--muted);font-size:.82rem">${esc(t.note || `${t.top} = ${t.left} × ${t.right}`)}</div>
                  </div>`).join('')}
              </div>
            </details>` : ''}
        </div>
      </div>`;
    document.body.appendChild(layer);

    const box = layer.querySelector('#shCalcBox');
    const prevEl = layer.querySelector('#shCalcPrev');
    const valEl = layer.querySelector('#shCalcVal');
    makeDraggable(box, '.sh-drag-head', 'calc');

    function draw(errMsg) {
      prevEl.textContent = prev;
      valEl.textContent = errMsg || expr || '0';
    }
    function press(k) {
      if (k === 'C') { expr = ''; prev = ''; draw(); return; }
      if (k === '⌫') { expr = expr.slice(0, -1); draw(); return; }
      if (k === '=') {
        if (!expr) return;
        const r = safeEvalExpr(expr);
        if (r.ok) { prev = expr + ' ='; expr = String(r.val); draw(); }
        else { prev = expr; draw(r.err); }
        return;
      }
      expr += k;
      draw();
    }

    fab.addEventListener('click', () => { open = !open; box.hidden = !open; });
    layer.querySelector('#shCalcClose').addEventListener('click', () => { open = false; box.hidden = true; });
    layer.querySelector('#shCalcKeys').addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (b) press(b.dataset.k);
    });
    document.addEventListener('keydown', e => {
      if (!open || document.activeElement?.matches('input,textarea,select')) return;
      if ('0123456789.()'.includes(e.key)) { press(e.key); e.preventDefault(); }
      else if (e.key === '+' || e.key === '-') { press(e.key === '-' ? '−' : '+'); e.preventDefault(); }
      else if (e.key === '*' || e.key.toLowerCase() === 'x') { press('×'); e.preventDefault(); }
      else if (e.key === '/') { press('÷'); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === '=') { press('='); e.preventDefault(); }
      else if (e.key === 'Backspace') { press('⌫'); e.preventDefault(); }
      else if (e.key === 'Escape') { open = false; box.hidden = true; }
    });

    return { open: () => { open = true; box.hidden = false; }, close: () => { open = false; box.hidden = true; }, safeEvalExpr };
  }

  /* ---- Auto-Underlining Glossary (first use per container, touch-safe) ---- */
  function initGlossary(terms, opts = {}) {
    const { esc, clamp } = WAB.core;
    const keys = Object.keys(terms || {}).sort((a, b) => b.length - a.length);
    if (!keys.length) return { scan: () => {} };
    const re = new RegExp(`\\b(${keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
    const lowerMap = {};
    keys.forEach(k => { lowerMap[k.toLowerCase()] = { term: k, def: terms[k] }; });

    let pop = null;
    let lastTap = 0;

    function hidePop() { if (pop) { pop.remove(); pop = null; } }
    function showPop(target) {
      const info = lowerMap[target.dataset.gloss];
      if (!info) return;
      hidePop();
      pop = document.createElement('div');
      pop.className = 'sh-gloss-pop no-print';
      pop.innerHTML = `<strong>${esc(info.term)}</strong>${esc(info.def)}`;
      document.body.appendChild(pop);
      const r = target.getBoundingClientRect();
      const left = clamp(r.left, 8, Math.max(8, window.innerWidth - pop.offsetWidth - 8));
      const top = r.bottom + 8 + pop.offsetHeight < window.innerHeight ? r.bottom + 8 : Math.max(8, r.top - pop.offsetHeight - 8);
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
      if (opts.onTermMet) opts.onTermMet(info.term);
    }

    function scan(root) {
      if (!root) return;
      const seenByBlock = new WeakMap();
      const blockOf = n => n.parentElement?.closest('.q-card, .sh-card, section, main') || root;
      const getSeen = blk => {
        if (!seenByBlock.has(blk)) {
          const s = new Set();
          blk.querySelectorAll('.sh-gloss[data-gloss]').forEach(el => s.add(el.dataset.gloss));
          seenByBlock.set(blk, s);
        }
        return seenByBlock.get(blk);
      };
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          const p = n.parentElement;
          if (!p || p.closest('.sh-gloss, button, a, input, textarea, select, script, style, svg, .sh-gloss-pop, .no-gloss, h1, h2')) return NodeFilter.FILTER_REJECT;
          return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const seen = getSeen(blockOf(node));
        re.lastIndex = 0;
        const text = node.nodeValue;
        let m, last = 0, frag = null;
        while ((m = re.exec(text))) {
          const lk = m[1].toLowerCase();
          if (seen.has(lk)) continue;
          seen.add(lk);
          if (!frag) frag = document.createDocumentFragment();
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          const sp = document.createElement('span');
          sp.className = 'sh-gloss';
          sp.tabIndex = 0;
          sp.dataset.gloss = lk;
          sp.textContent = m[0];
          frag.appendChild(sp);
          last = m.index + m[0].length;
        }
        if (frag) {
          if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
          node.parentNode.replaceChild(frag, node);
        }
      });
    }

    document.addEventListener('mouseover', e => { const g = e.target.closest('.sh-gloss'); if (g) showPop(g); });
    document.addEventListener('mouseout', e => { if (e.target.closest('.sh-gloss')) hidePop(); });
    document.addEventListener('focusin', e => { const g = e.target.closest('.sh-gloss'); if (g) showPop(g); });
    document.addEventListener('focusout', e => { if (e.target.closest('.sh-gloss')) hidePop(); });
    document.addEventListener('click', e => {
      const g = e.target.closest('.sh-gloss');
      if (g) {
        const now = Date.now();
        if (pop && now - lastTap > 250) hidePop();
        else showPop(g);
        lastTap = now;
      } else if (pop) hidePop();
    });

    if (opts.observeRoot) {
      const target = typeof opts.observeRoot === 'string' ? document.querySelector(opts.observeRoot) : opts.observeRoot;
      if (target) {
        scan(target);
        const mo = new MutationObserver(() => {
          mo.disconnect();
          scan(target);
          mo.observe(target, { childList: true, subtree: true });
        });
        mo.observe(target, { childList: true, subtree: true });
      }
    }

    return { scan, hidePop };
  }

  WAB.tools = { safeEvalExpr, initCalculator, initGlossary };
})(window);
