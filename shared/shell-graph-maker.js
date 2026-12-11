/* ==========================================================================
   WAB Science Shared Shell — Reusable Drag-to-Plot Graph Maker
   Self-contained module modeled on Paper Plane Lab & Tilt Lab graph tools.
   Supports scatter + bar graphs, pointer drag + tap-to-place, line/curve of
   best fit, green/red accuracy rings (3.5%), live checklist, and PNG export.
   Exposes window.WAB.graphMaker
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  const GMW = 1000, GMH = 560, GML = 180, GMR = 36, GMT = 60, GMB = 92;

  function gmNum(v) {
    const n = parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(n) ? n : NaN;
  }
  function niceStep(range, target) {
    const raw = (range || 1) / (target || 5);
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  }
  function gmTicks(min, max, step) {
    const out = [];
    if (!(step > 0) || !(max > min)) return out;
    let n = 0;
    for (let v = min; v <= max + step * 1e-6 && n < 50; v += step, n++) {
      out.push(Math.round(v * 1e6) / 1e6);
    }
    return out;
  }
  function gmFmt(v) { return String(Math.round(v * 1000) / 1000); }
  function gmWrap(c, text, maxW) {
    const ws = String(text || '').split(/\s+/), lines = [];
    let cur = '';
    ws.forEach(w => {
      const t = cur ? cur + ' ' + w : w;
      if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = t;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function defaultState(initialTable) {
    const t = initialTable || { cols: ['Time (min)', 'Temperature (°C)'], rows: [['0', '20'], ['2', '42'], ['4', '65'], ['6', '88']] };
    return {
      cols: t.cols.slice(),
      rows: t.rows.map(r => r.slice()),
      xc: 0,
      yc: Math.min(1, t.cols.length - 1),
      type: t.defaultType || '',
      title: '',
      xl: '',
      yl: '',
      xmin: '', xmax: '', xstep: '',
      ymin: '', ymax: '', ystep: '',
      pts: {},
      slots: [],
      bars: {},
      fit: null,
      join: false
    };
  }

  function gmRows(g) {
    return (g.rows || []).map((r, i) => {
      const xs = String(r[g.xc] == null ? '' : r[g.xc]).trim();
      const ys = String(r[g.yc] == null ? '' : r[g.yc]).trim();
      const x = gmNum(xs), y = gmNum(ys);
      return { key: String(i), label: xs, x: isNaN(x) ? null : x, y: isNaN(y) ? null : y, ok: !isNaN(y) && (g.type === 'bar' ? xs !== '' : !isNaN(x)) };
    });
  }

  function gmValid(g) {
    if (!g.type) return false;
    const yOk = gmNum(g.ymax) > gmNum(g.ymin) && gmNum(g.ystep) > 0 && gmTicks(gmNum(g.ymin), gmNum(g.ymax), gmNum(g.ystep)).length <= 40;
    const xOk = g.type !== 'scatter' || (gmNum(g.xmax) > gmNum(g.xmin) && gmNum(g.xstep) > 0 && gmTicks(gmNum(g.xmin), gmNum(g.xmax), gmNum(g.xstep)).length <= 40);
    return yOk && xOk;
  }

  function gmMap(g) {
    const L = GML, R = GMW - GMR, T = GMT, B = GMH - GMB;
    const ymin = gmNum(g.ymin), ymax = gmNum(g.ymax), xmin = gmNum(g.xmin), xmax = gmNum(g.xmax);
    const n = Math.max(1, (g.slots || []).length || gmRows(g).filter(r => r.ok).length);
    return {
      L, R, T, B, ymin, ymax, xmin, xmax, n,
      px: x => L + (x - xmin) / ((xmax - xmin) || 1) * (R - L),
      py: y => B - (y - ymin) / ((ymax - ymin) || 1) * (B - T),
      vx: p => xmin + (p - L) / (R - L) * (xmax - xmin),
      vy: p => ymin + (B - p) / (B - T) * (ymax - ymin),
      slotX: i => L + (R - L) * (i + 0.5) / n,
      slotW: (R - L) / n
    };
  }

  function evalGraph(g) {
    const rows = gmRows(g).filter(r => r.ok);
    const r = {
      type: !!g.type,
      title: !!String(g.title || '').trim(),
      xl: !!(String(g.xl || '').trim() && (/\(.+\)/.test(g.xl) || g.type === 'bar')),
      yl: !!(String(g.yl || '').trim() && /\(.+\)/.test(g.yl)),
      valid: gmValid(g),
      total: rows.length,
      fits: false,
      placed: 0,
      accurate: 0
    };
    if (r.valid && rows.length) {
      const m = gmMap(g);
      r.fits = rows.every(q => q.y >= m.ymin && q.y <= m.ymax && (g.type !== 'scatter' || (q.x >= m.xmin && q.x <= m.xmax)));
      rows.forEach(q => {
        if (g.type === 'scatter') {
          const pt = g.pts[q.key];
          if (pt) {
            r.placed++;
            if (Math.abs(pt.x - q.x) <= (m.xmax - m.xmin) * 0.035 && Math.abs(pt.y - q.y) <= (m.ymax - m.ymin) * 0.035) r.accurate++;
          }
        } else if (g.slots.includes(q.key) && g.bars[q.key] != null) {
          r.placed++;
          if (Math.abs(g.bars[q.key] - q.y) <= (m.ymax - m.ymin) * 0.035) r.accurate++;
        }
      });
    }
    r.allDone = r.type && r.title && r.xl && r.yl && r.valid && r.fits && r.total > 0 && r.placed === r.total && r.accurate === r.total;
    return r;
  }

  function drawGraph(c, g, o = {}) {
    const W = GMW, H = GMH, L = GML, R = W - GMR, T = GMT, B = H - GMB;
    const valid = gmValid(g), m = valid ? gmMap(g) : null, isNum = g.type === 'scatter';
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, H);
    c.textBaseline = 'alphabetic';
    c.textAlign = 'center';

    if (g.title) {
      c.fillStyle = '#14202e';
      c.font = 'bold 24px system-ui, sans-serif';
      c.fillText(g.title, (L + R) / 2, 36);
    } else if (o.inter) {
      c.fillStyle = '#9aa7b6';
      c.font = 'italic 20px system-ui, sans-serif';
      c.fillText('Type a graph title on the left', (L + R) / 2, 36);
    }

    // Axis labels
    c.fillStyle = '#14202e';
    c.font = 'bold 20px system-ui, sans-serif';
    if (g.yl) {
      c.textAlign = 'left';
      const lines = gmWrap(c, g.yl, L - 70), y0 = (T + B) / 2 - (lines.length - 1) * 12;
      lines.forEach((ln, i) => c.fillText(ln, 12, y0 + i * 24));
    }
    c.textAlign = 'center';
    if (g.xl) c.fillText(g.xl, (L + R) / 2, H - 16);

    if (!valid) {
      c.fillStyle = '#5a6878';
      c.font = '19px system-ui, sans-serif';
      c.fillText(g.type ? 'Set axis numbers (or press Suggest numbers).' : 'Choose Scatter or Bar graph to begin.', (L + R) / 2, (T + B) / 2);
      c.strokeStyle = '#14202e'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(L, T); c.lineTo(L, B); c.lineTo(R, B); c.stroke();
      return;
    }

    c.font = '18px system-ui, sans-serif';
    c.lineWidth = 1;
    gmTicks(m.ymin, m.ymax, gmNum(g.ystep)).forEach(v => {
      const y = m.py(v);
      c.strokeStyle = '#dfe5ec'; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke();
      c.fillStyle = '#14202e'; c.textAlign = 'right'; c.fillText(gmFmt(v), L - 10, y + 6);
    });
    if (isNum) {
      gmTicks(m.xmin, m.xmax, gmNum(g.xstep)).forEach(v => {
        const x = m.px(v);
        c.strokeStyle = '#eef1f5'; c.beginPath(); c.moveTo(x, T); c.lineTo(x, B); c.stroke();
        c.fillStyle = '#14202e'; c.textAlign = 'center'; c.fillText(gmFmt(v), x, B + 26);
      });
    }

    c.strokeStyle = '#14202e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(L, T); c.lineTo(L, B); c.lineTo(R, B); c.stroke();

    const rows = gmRows(g).filter(r => r.ok);
    if (o.inter && isNum && !Object.keys(g.pts).length) {
      c.fillStyle = 'rgba(194,112,12,.10)';
      c.fillRect(L + 28, (T + B) / 2 - 44, R - L - 56, 84);
      c.strokeStyle = '#c2700c'; c.lineWidth = 2; c.setLineDash([8, 6]);
      c.strokeRect(L + 28, (T + B) / 2 - 44, R - L - 56, 84); c.setLineDash([]);
      c.fillStyle = '#8a4f06'; c.textAlign = 'center'; c.font = 'bold 22px system-ui, sans-serif';
      c.fillText('Drag each blue chip onto the graph (or tap chip then tap graph)', (L + R) / 2, (T + B) / 2 + 6);
    }

    if (isNum) {
      const placed = rows.filter(r => g.pts[r.key]).map(r => ({ r, pt: g.pts[r.key] }));
      if (g.join && placed.length > 1) {
        const s2 = placed.slice().sort((a, b) => a.pt.x - b.pt.x);
        c.strokeStyle = '#1b7ea6'; c.lineWidth = 3; c.beginPath();
        s2.forEach((p, i) => { const X = m.px(p.pt.x), Y = m.py(p.pt.y); i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
        c.stroke();
      }
      if (g.fit) {
        const f = g.fit;
        c.strokeStyle = '#c2700c'; c.lineWidth = 3; c.setLineDash([10, 6]); c.beginPath();
        c.moveTo(m.px(f.x1), m.py(f.y1)); c.lineTo(m.px(f.x2), m.py(f.y2)); c.stroke(); c.setLineDash([]);
        if (o.inter) {
          [[f.x1, f.y1], [f.x2, f.y2]].forEach(p => {
            c.fillStyle = '#fff'; c.strokeStyle = '#c2700c'; c.lineWidth = 3;
            c.beginPath(); c.arc(m.px(p[0]), m.py(p[1]), 9, 0, Math.PI * 2); c.fill(); c.stroke();
          });
        }
      }
      placed.forEach(({ r, pt }) => {
        const X = m.px(pt.x), Y = m.py(pt.y);
        if (o.inter) {
          const ok = Math.abs(pt.x - r.x) <= (m.xmax - m.xmin) * 0.035 && Math.abs(pt.y - r.y) <= (m.ymax - m.ymin) * 0.035;
          c.strokeStyle = ok ? '#2e7d4f' : '#b3301e'; c.lineWidth = 4;
          c.beginPath(); c.arc(X, Y, 14, 0, Math.PI * 2); c.stroke();
        }
        c.fillStyle = '#1b7ea6'; c.strokeStyle = '#0d4a63'; c.lineWidth = 2;
        c.beginPath(); c.arc(X, Y, 8, 0, Math.PI * 2); c.fill(); c.stroke();
      });
    } else {
      const bw = m.slotW * 0.5;
      g.slots.forEach((key, i) => {
        const cxp = m.slotX(i);
        if (key == null) {
          if (o.inter) {
            c.setLineDash([6, 5]); c.strokeStyle = '#9aa7b6'; c.lineWidth = 2;
            c.strokeRect(cxp - m.slotW * 0.4, B + 8, m.slotW * 0.8, 36); c.setLineDash([]);
          }
          return;
        }
        const h = g.bars[key], val = h == null ? m.ymin : h, y = m.py(Math.max(m.ymin, Math.min(m.ymax, val)));
        c.fillStyle = '#8cc3dc'; c.strokeStyle = '#0d4a63'; c.lineWidth = 2;
        c.fillRect(cxp - bw / 2, y, bw, B - y); c.strokeRect(cxp - bw / 2, y, bw, B - y);
        const r = rows.find(q => q.key === key);
        if (o.inter) {
          const ok = r && Math.abs(val - r.y) <= (m.ymax - m.ymin) * 0.035;
          c.fillStyle = '#fff'; c.strokeStyle = h == null ? '#c2700c' : ok ? '#2e7d4f' : '#b3301e';
          c.lineWidth = 4; c.beginPath(); c.arc(cxp, y, 11, 0, Math.PI * 2); c.fill(); c.stroke();
        }
        c.fillStyle = '#14202e'; c.font = 'bold 18px system-ui, sans-serif'; c.textAlign = 'center';
        gmWrap(c, r ? r.label : '', m.slotW * 0.9).forEach((ln, j) => c.fillText(ln, cxp, B + 26 + j * 20));
      });
    }
  }

  function renderGraphToDataURL(g) {
    if (!g) return '';
    try {
      const cv = document.createElement('canvas');
      cv.width = GMW; cv.height = GMH;
      drawGraph(cv.getContext('2d'), g, { inter: false });
      return cv.toDataURL('image/png');
    } catch (e) { return ''; }
  }

  function create(container, opts = {}) {
    const { $, esc, toast } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return null;
    const store = opts.store;
    const storeKey = opts.storeKey || 'graphMaker.g1';
    const onUpdate = opts.onUpdate || (() => {});

    let g = store ? store.get(storeKey, null) : null;
    if (!g) {
      g = defaultState(opts.initialTable);
      if (store) store.set(storeKey, g);
    } else if (opts.syncTable && opts.initialTable) {
      g.cols = opts.initialTable.cols.slice();
      g.rows = opts.initialTable.rows.map(r => r.slice());
    }

    let selectedChip = null;
    let dragMode = null;
    let ghostEl = null;

    function syncSlots() {
      const ok = gmRows(g).filter(r => r.ok), keys = ok.map(r => r.key);
      if (g.type === 'bar') {
        g.slots = (g.slots || []).map(k => (k != null && keys.includes(k)) ? k : null);
        while (g.slots.length < keys.length) g.slots.push(null);
        if (g.slots.length > keys.length) g.slots = g.slots.slice(0, keys.length);
      }
      Object.keys(g.pts).forEach(k => { if (!keys.includes(k)) delete g.pts[k]; });
    }

    function save() {
      syncSlots();
      if (store) store.set(storeKey, g);
      onUpdate(g, evalGraph(g));
    }

    function suggestNumbers() {
      const R = gmRows(g).filter(r => r.ok);
      if (!R.length) { toast('Fill in your data table first.', 'bad'); return; }
      const ys = R.map(r => r.y), mx = Math.max(...ys), mn = Math.min(...ys), lo = mn < 0 ? mn : 0;
      const st = niceStep((mx - lo) || 1, 5);
      g.ymin = String(Math.floor(lo / st) * st);
      let hi = Math.ceil(mx / st) * st;
      if (hi - mx < st * 0.15) hi += st;
      if (hi <= Math.floor(lo / st) * st) hi = Math.floor(lo / st) * st + st;
      g.ymax = String(Math.round(hi * 1e6) / 1e6);
      g.ystep = String(st);
      if (g.type === 'scatter') {
        const xs = R.map(r => r.x), a = Math.min(...xs), b = Math.max(...xs), sx = niceStep((b - a) || 1, 5);
        g.xstep = String(sx);
        let x0 = Math.floor((a - sx * 0.5) / sx) * sx;
        if (a >= 0 && x0 < 0) x0 = 0;
        g.xmin = String(x0);
        g.xmax = String(Math.ceil((b + sx * 0.5) / sx) * sx);
      }
      save(); render();
    }

    function putPoint(key, x, y) {
      const m = gmMap(g), r = gmRows(g).find(q => q.key === key);
      if (r && r.ok && Math.abs(x - r.x) <= (m.xmax - m.xmin) * 0.07 && Math.abs(y - r.y) <= (m.ymax - m.ymin) * 0.07) {
        x = r.x; y = r.y;
      }
      g.pts[key] = { x, y };
      selectedChip = null;
      save(); render();
    }

    function setBar(key, y) {
      const m = gmMap(g), r = gmRows(g).find(q => q.key === key);
      y = Math.max(m.ymin, Math.min(m.ymax, y));
      if (r && r.ok && Math.abs(y - r.y) <= (m.ymax - m.ymin) * 0.07) y = r.y;
      g.bars[key] = y;
    }

    function drawCanvasOnly() {
      const cv = el.querySelector('#gmCanvas');
      if (cv) drawGraph(cv.getContext('2d'), g, { inter: true });
      const chk = el.querySelector('#gmChecklist');
      if (chk) chk.innerHTML = checklistHTML(evalGraph(g));
    }

    function checklistHTML(e) {
      const li = (ok, txt) => `<li class="${ok ? 'yes' : 'no'}">${ok ? '✓' : '○'} ${esc(txt)}</li>`;
      return [
        li(e.type, 'Graph type chosen'),
        li(e.title, 'Graph has a title'),
        li(e.xl, g.type === 'bar' ? 'x-axis has a label' : 'x-axis label includes units in parentheses ( ) e.g. (unit)'),
        li(e.yl, 'y-axis label includes units in parentheses ( ) e.g. (unit)'),
        li(e.valid && e.fits && e.total > 0, 'All data fits on the axes'),
        li(e.total > 0 && e.placed === e.total, `All data plotted (${e.placed} of ${e.total})`),
        li(e.total > 0 && e.accurate === e.total, 'Every point/bar is accurate (green ring)')
      ].join('');
    }

    function render() {
      syncSlots();
      const rows = gmRows(g).filter(r => r.ok);
      const isNum = g.type === 'scatter';
      const ev = evalGraph(g);

      el.innerHTML = `
        <div class="gm-wrap">
          <div>
            <div class="gm-step">
              <h4>1 · Type of graph</h4>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn mini ${isNum ? 'primary' : ''}" data-gmtype="scatter">Scatter graph</button>
                <button type="button" class="btn mini ${g.type === 'bar' ? 'primary' : ''}" data-gmtype="bar">Bar graph</button>
              </div>
            </div>
            <div class="gm-step">
              <h4>2 · Title and axis labels</h4>
              <input class="gm-inp" data-gmf="title" value="${esc(g.title)}" placeholder="Write a clear graph title (Y vs X)" style="margin-bottom:6px">
              <div class="gm-row2">
                <input class="gm-inp" data-gmf="xl" value="${esc(g.xl)}" placeholder="x-axis label (unit)">
                <input class="gm-inp" data-gmf="yl" value="${esc(g.yl)}" placeholder="y-axis label (unit)">
              </div>
              <button type="button" class="btn mini soft" id="gmUseCols" style="margin-top:6px">Use column headings</button>
            </div>
            ${g.type ? `
              <div class="gm-step">
                <h4>3 · Axis numbers</h4>
                <div class="gm-row3" style="margin-bottom:6px">
                  <label style="font-size:.78rem">Y min<input type="number" class="gm-inp" data-gmf="ymin" value="${esc(g.ymin)}"></label>
                  <label style="font-size:.78rem">Y max<input type="number" class="gm-inp" data-gmf="ymax" value="${esc(g.ymax)}"></label>
                  <label style="font-size:.78rem">Y gap<input type="number" class="gm-inp" data-gmf="ystep" value="${esc(g.ystep)}"></label>
                </div>
                ${isNum ? `
                  <div class="gm-row3" style="margin-bottom:6px">
                    <label style="font-size:.78rem">X min<input type="number" class="gm-inp" data-gmf="xmin" value="${esc(g.xmin)}"></label>
                    <label style="font-size:.78rem">X max<input type="number" class="gm-inp" data-gmf="xmax" value="${esc(g.xmax)}"></label>
                    <label style="font-size:.78rem">X gap<input type="number" class="gm-inp" data-gmf="xstep" value="${esc(g.xstep)}"></label>
                  </div>` : ''}
                <button type="button" class="btn mini" id="gmSuggest">Suggest numbers for me</button>
              </div>
              <div class="gm-step">
                <h4>4 · Drag data onto the graph</h4>
                <p style="font-size:.82rem;color:var(--muted);margin:0 0 6px">${isNum ? 'Drag a blue chip onto the graph (or tap a chip, then tap where it belongs on the graph).' : 'Drag an orange chip into a box under the graph, then drag the dot at the top of the bar.'}</p>
                <div class="gm-tray">
                  ${rows.map(r => {
                    const placed = isNum ? !!g.pts[r.key] : g.slots.includes(r.key);
                    return `<div class="gm-chip ${isNum ? '' : 'cat'} ${placed ? 'placed' : ''} ${selectedChip === r.key ? 'selected' : ''}" data-gmchip="${r.key}" tabindex="0">⠿ ${esc(r.label)}, ${esc(gmFmt(r.y))}${placed ? ' ✓' : ''}</div>`;
                  }).join('')}
                </div>
                ${isNum ? `
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
                    <button type="button" class="btn mini" id="gmJoin">${g.join ? 'Stop joining points' : 'Join the points'}</button>
                    <button type="button" class="btn mini" id="gmFit">${g.fit ? 'Remove best-fit line' : 'Line of best fit'}</button>
                  </div>` : ''}
              </div>` : ''}
          </div>
          <div class="gm-right">
            <div class="gm-canvas-box">
              <canvas id="gmCanvas" class="gm-canvas" width="${GMW}" height="${GMH}" aria-label="Interactive graph"></canvas>
            </div>
            <div class="gm-step" style="margin-top:10px">
              <h4>Graph Checklist ${ev.allDone ? '<span class="sh-pill done">✓ Complete</span>' : '<span class="sh-pill todo">To do</span>'}</h4>
              <ul class="gm-checklist" id="gmChecklist">${checklistHTML(ev)}</ul>
            </div>
          </div>
        </div>`;

      drawCanvasOnly();

      el.querySelectorAll('[data-gmtype]').forEach(b => b.addEventListener('click', () => {
        g.type = b.dataset.gmtype;
        g.pts = {}; g.slots = []; g.bars = {}; g.fit = null;
        save(); render();
      }));
      el.querySelectorAll('[data-gmf]').forEach(inp => inp.addEventListener('input', () => {
        g[inp.dataset.gmf] = inp.value;
        save(); drawCanvasOnly();
      }));
      el.querySelector('#gmUseCols')?.addEventListener('click', () => {
        g.xl = g.cols[g.xc] || ''; g.yl = g.cols[g.yc] || '';
        save(); render();
      });
      el.querySelector('#gmSuggest')?.addEventListener('click', suggestNumbers);
      el.querySelector('#gmJoin')?.addEventListener('click', () => { g.join = !g.join; save(); render(); });
      el.querySelector('#gmFit')?.addEventListener('click', () => {
        if (g.fit) g.fit = null;
        else if (gmValid(g)) {
          const m = gmMap(g), R = rows;
          const my = R.length ? R.reduce((a, r) => a + r.y, 0) / R.length : (m.ymin + m.ymax) / 2;
          g.fit = { x1: m.xmin + (m.xmax - m.xmin) * 0.1, y1: my, x2: m.xmax - (m.xmax - m.xmin) * 0.1, y2: my };
        }
        save(); render();
      });

      // Chip drag & click-to-select
      el.querySelectorAll('[data-gmchip]').forEach(chip => {
        chip.addEventListener('pointerdown', e => {
          if (!gmValid(g)) { toast('Choose a graph type and axis numbers first.', 'bad'); return; }
          const key = chip.dataset.gmchip;
          selectedChip = key;
          if (e.pointerType === 'mouse' || e.pointerType === 'touch' || e.pointerType === 'pen') {
            dragMode = { kind: 'chip', key, startX: e.clientX, startY: e.clientY, moved: false };
            ghostEl = document.createElement('div');
            ghostEl.className = 'gm-ghost';
            ghostEl.textContent = chip.textContent.replace('✓', '').replace('⠿', '').trim();
            ghostEl.style.left = e.clientX + 'px';
            ghostEl.style.top = e.clientY + 'px';
            document.body.appendChild(ghostEl);
          }
          drawCanvasOnly();
        });
      });

      const cv = el.querySelector('#gmCanvas');
      if (cv) {
        cv.addEventListener('pointerdown', e => {
          if (!gmValid(g)) return;
          const r = cv.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width * GMW;
          const y = (e.clientY - r.top) / r.height * GMH;
          const m = gmMap(g);

          if (g.type === 'scatter') {
            if (g.fit) {
              for (const [k, fx, fy] of [['1', g.fit.x1, g.fit.y1], ['2', g.fit.x2, g.fit.y2]]) {
                if (Math.hypot(x - m.px(fx), y - m.py(fy)) < 20) {
                  dragMode = { kind: 'fit', k };
                  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
                  return;
                }
              }
            }
            for (const q of rows) {
              const pt = g.pts[q.key];
              if (pt && Math.hypot(x - m.px(pt.x), y - m.py(pt.y)) < 18) {
                dragMode = { kind: 'pt', key: q.key };
                try { cv.setPointerCapture(e.pointerId); } catch (_) {}
                return;
              }
            }
            if (selectedChip != null && x >= m.L - 8 && x <= m.R + 8 && y >= m.T - 8 && y <= m.B + 8) {
              putPoint(selectedChip, m.vx(x), m.vy(y));
            }
          } else {
            for (let i = 0; i < g.slots.length; i++) {
              const key = g.slots[i];
              if (key == null) continue;
              const cxp = m.slotX(i), h = g.bars[key], val = h == null ? m.ymin : h, py = m.py(val);
              if (Math.hypot(x - cxp, y - py) < 20) {
                dragMode = { kind: 'bar', key };
                try { cv.setPointerCapture(e.pointerId); } catch (_) {}
                return;
              }
            }
            if (selectedChip != null) {
              const slot = Math.max(0, Math.min(m.n - 1, Math.floor((x - m.L) / m.slotW)));
              const old = g.slots.indexOf(selectedChip);
              if (old >= 0) g.slots[old] = g.slots[slot];
              g.slots[slot] = selectedChip;
              if (y >= m.T && y <= m.B) setBar(selectedChip, m.vy(y));
              selectedChip = null;
              save(); render();
            }
          }
        });
      }
    }

    const onWinMove = e => {
      if (!dragMode) return;
      if (ghostEl) {
        ghostEl.style.left = e.clientX + 'px';
        ghostEl.style.top = e.clientY + 'px';
        if (Math.hypot(e.clientX - dragMode.startX, e.clientY - dragMode.startY) > 6) dragMode.moved = true;
      }
      const cv = el.querySelector('#gmCanvas');
      if (!cv || !gmValid(g)) return;
      const r = cv.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * GMW;
      const y = (e.clientY - r.top) / r.height * GMH;
      const m = gmMap(g);
      const cl = (v, a, b) => Math.max(a, Math.min(b, v));
      if (dragMode.kind === 'pt') {
        g.pts[dragMode.key] = { x: cl(m.vx(x), m.xmin, m.xmax), y: cl(m.vy(y), m.ymin, m.ymax) };
        drawCanvasOnly();
      } else if (dragMode.kind === 'bar') {
        g.bars[dragMode.key] = cl(m.vy(y), m.ymin, m.ymax);
        drawCanvasOnly();
      } else if (dragMode.kind === 'fit' && g.fit) {
        g.fit['x' + dragMode.k] = cl(m.vx(x), m.xmin, m.xmax);
        g.fit['y' + dragMode.k] = cl(m.vy(y), m.ymin, m.ymax);
        drawCanvasOnly();
      }
    };

    const onWinUp = e => {
      if (!dragMode) return;
      const d = dragMode; dragMode = null;
      if (ghostEl) { ghostEl.remove(); ghostEl = null; }
      const cv = el.querySelector('#gmCanvas');
      if (cv && gmValid(g)) {
        const r = cv.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        const x = (e.clientX - r.left) / r.width * GMW;
        const y = (e.clientY - r.top) / r.height * GMH;
        const m = gmMap(g);
        if (d.kind === 'chip' && inside && d.moved) {
          if (g.type === 'scatter' && x >= m.L - 8 && x <= m.R + 8 && y >= m.T - 8 && y <= m.B + 8) {
            putPoint(d.key, m.vx(x), m.vy(y));
            return;
          } else if (g.type === 'bar') {
            const slot = Math.max(0, Math.min(m.n - 1, Math.floor((x - m.L) / m.slotW)));
            const old = g.slots.indexOf(d.key);
            if (old >= 0) g.slots[old] = g.slots[slot];
            g.slots[slot] = d.key;
            selectedChip = null;
            save(); render();
            return;
          }
        } else if (d.kind === 'pt' && g.pts[d.key]) {
          putPoint(d.key, g.pts[d.key].x, g.pts[d.key].y);
          return;
        } else if (d.kind === 'bar') {
          setBar(d.key, g.bars[d.key]);
          save(); render();
          return;
        } else if (d.kind === 'fit') {
          save(); render();
          return;
        }
      }
      render();
    };

    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);

    render();
    return {
      getState: () => g,
      eval: () => evalGraph(g),
      isDone: () => evalGraph(g).allDone,
      getDataURL: () => renderGraphToDataURL(g),
      updateTable(newTable) {
        g.cols = newTable.cols.slice();
        g.rows = newTable.rows.map(r => r.slice());
        save(); render();
      },
      refresh: render,
      destroy() {
        window.removeEventListener('pointermove', onWinMove);
        window.removeEventListener('pointerup', onWinUp);
      }
    };
  }

  WAB.graphMaker = { create, renderGraphToDataURL, evalGraph };
})(window);
