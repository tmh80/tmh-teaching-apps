#!/usr/bin/env node
/* ==========================================================================
   Builds standalone offline Art Bible: stranded/model-sheet.html
   Displays: 1. Character sprites, 2. Camp stages (0-7) + Dawn/Day/Dusk/Night,
   3. UI components (meters, parchment, wood panel, Brass Lens, sans-serif Q),
   4. Benchmark scene: Island Camp at Dusk with Particle Lens active.
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SHARED = path.join(ROOT, 'shared');
const SRC = path.join(__dirname, 'src');

const css = fs.readFileSync(path.join(SHARED, 'shell-tokens.css'), 'utf8')
  + '\n' + fs.readFileSync(path.join(SRC, 'style.css'), 'utf8');

const js = [
  fs.readFileSync(path.join(SHARED, 'shell-core.js'), 'utf8'),
  fs.readFileSync(path.join(SHARED, 'particle-engine.js'), 'utf8'),
  fs.readFileSync(path.join(SRC, '00-sprites.js'), 'utf8'),
  fs.readFileSync(path.join(SRC, '02-camp-canvas.js'), 'utf8')
].join('\n\n');

const html = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Stranded — Art Bible & Model Sheet</title>
<style>
${css}
.ms-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 10px; }
.ms-tile {
  background: var(--chip); border: 1.5px solid var(--line); border-radius: 10px;
  padding: 10px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px;
}
.ms-stages { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
</style>
</head>
<body>
<header class="sh-topbar str-topbar">
  <div class="sh-brand">🏝️ Stranded — Art Bible & Model Sheet (Phase 1)</div>
  <div class="sh-top-actions">
    <button type="button" class="btn mini" id="msThemeBtn">🌙 Dusk Dark Mode</button>
  </div>
</header>

<main class="sh-main">
  <section class="wood-panel">
    <div class="wood-head"><span>1. Explorer Character & Pixel Sprite Atlas (16×16 strict integer scaling)</span></div>
    <div class="wood-body">
      <h3>Maya Expressions</h3>
      <div class="ms-grid" id="msMayaGrid" style="margin-bottom:14px"></div>
      <h3>Camp Structures & Washed-Up Items</h3>
      <div class="ms-grid" id="msItemGrid"></div>
    </div>
  </section>

  <section class="wood-panel">
    <div class="wood-head">
      <span>2. Island Camp Environment Progression (Stages 0–7) & Lighting Cycle</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap" id="msLightBtns">
        <button type="button" class="btn mini" data-lt="dawn">🌅 Dawn</button>
        <button type="button" class="btn mini primary" data-lt="day">☀️ Day</button>
        <button type="button" class="btn mini" data-lt="dusk">🌇 Dusk</button>
        <button type="button" class="btn mini" data-lt="night">🌙 Night</button>
      </div>
    </div>
    <div class="wood-body">
      <div class="ms-stages" id="msStages"></div>
    </div>
  </section>

  <section class="wood-panel">
    <div class="wood-head"><span>3. UI Components & Universal Readability Showcase (Clean Sans-Serif)</span></div>
    <div class="wood-body">
      <div class="meter-row">
        <div class="meter-box"><strong>💧 Fresh Water: 78%</strong><div class="meter-track"><div class="meter-fill" style="width:78%;background:#2b8cbe"></div></div></div>
        <div class="meter-box"><strong>🍞 Food: 65%</strong><div class="meter-track"><div class="meter-fill" style="width:65%;background:#d97706"></div></div></div>
        <div class="meter-box"><strong>⚡ Energy: 90%</strong><div class="meter-track"><div class="meter-fill" style="width:90%;background:#217a47"></div></div></div>
      </div>
      <div class="parchment-box">
        <div class="parchment-title">📜 Washed-Up Bottle Message (Clean Sans-Serif Readability)</div>
        <p>Day 1 on the island. My chocolate bar melted in the hot sand, then turned solid again inside the cool cave. The driftwood I burned for warmth stayed black ash forever.</p>
      </div>
      <div class="q-card">
        <div class="q-head"><span class="q-type">Data Table Sample</span><span class="sh-pill info">Clean Sans-Serif</span></div>
        <div class="sh-data-table-wrap">
          <table class="sh-data-table">
            <thead><tr><th>Substance</th><th>Temperature (°C)</th><th>State Observed</th></tr></thead>
            <tbody>
              <tr><td>Chocolate</td><td>38</td><td>Liquid</td></tr>
              <tr><td>Water</td><td>100</td><td>Gas (boiling)</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <section class="wood-panel">
    <div class="wood-head"><span>4. Benchmark Scene: Island Camp at Dusk + Brass Particle Lens Active</span></div>
    <div class="wood-body">
      <div class="bench-grid">
        <div class="camp-canvas-wrap">
          <canvas id="msBenchCamp" class="camp-canvas px-art" width="640" height="360"></canvas>
          <div class="camp-bar"><span>Camp at Dusk · Stages 1–7 Unlocked · Rescue Beacon Lit</span></div>
        </div>
        <div class="sh-card" style="margin:0;text-align:center">
          <h3 style="margin-bottom:6px">🔍 Brass Particle Lens (Seawater Evaporation)</h3>
          <div class="brass-lens-frame">
            <canvas id="msBenchLens" width="320" height="320"></canvas>
          </div>
          <p style="font-size:.88rem;color:var(--muted);margin:6px 0 0">Water particles escape upward as vapour while heavier salt particles stay behind to crystallise.</p>
        </div>
      </div>
    </div>
  </section>
</main>

<script>
${js}

(function () {
  const mayaNames = ['maya_happy', 'maya_curious', 'maya_thinking', 'maya_celebrating'];
  const allNames = Object.keys(STR.sprites.GRIDS).filter(n => !mayaNames.includes(n));

  document.getElementById('msMayaGrid').innerHTML = mayaNames.map(n =>
    '<div class="ms-tile">' + STR.sprites.imgHTML(n, n, 4) + '<small>' + n.replace('maya_', '') + '</small></div>'
  ).join('');

  document.getElementById('msItemGrid').innerHTML = allNames.map(n =>
    '<div class="ms-tile">' + STR.sprites.imgHTML(n, n, 3) + '<small>' + n.replace(/_/g, ' ') + '</small></div>'
  ).join('');

  const stageCtrls = [];
  const stagesEl = document.getElementById('msStages');
  for (let s = 0; s <= 7; s++) {
    const wrap = document.createElement('div');
    wrap.className = 'camp-canvas-wrap';
    wrap.innerHTML = '<canvas class="camp-canvas px-art" width="640" height="360"></canvas>' +
      '<div class="camp-bar"><strong>Stage ' + s + (s === 0 ? ' (Castaway)' : ' (+Ch ' + s + ')') + '</strong></div>';
    stagesEl.appendChild(wrap);
    const unlocked = {};
    for (let k = 1; k <= 7; k++) unlocked[k] = k <= s;
    stageCtrls.push(STR.camp.create(wrap.querySelector('canvas'), { unlocked, lighting: 'day' }));
  }

  document.getElementById('msLightBtns').addEventListener('click', e => {
    const b = e.target.closest('[data-lt]');
    if (!b) return;
    document.querySelectorAll('#msLightBtns button').forEach(x => x.classList.remove('primary'));
    b.classList.add('primary');
    stageCtrls.forEach(c => c.setState({ lighting: b.dataset.lt }));
  });

  STR.camp.create(document.getElementById('msBenchCamp'), {
    unlocked: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true },
    lighting: 'dusk',
    rescued: true
  });

  const lens = WAB.particles.create(document.getElementById('msBenchLens'), {
    substance: 'seawater', temp: 96, condenser: true, theme: 'brass-lens'
  });
  for (let i = 0; i < 45; i++) lens.step(0.03);

  document.getElementById('msThemeBtn').addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.dataset.theme === 'dark';
    html.dataset.theme = isDark ? 'light' : 'dark';
    document.getElementById('msThemeBtn').textContent = isDark ? '🌙 Dusk Dark Mode' : '☀️ Warm Sand Light';
  });
})();
</script>
</body>
</html>`;

const out = path.join(__dirname, 'model-sheet.html');
fs.writeFileSync(out, html, 'utf8');
console.log('Built Art Bible:', out, (fs.statSync(out).size / 1024).toFixed(1), 'KB');
