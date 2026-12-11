#!/usr/bin/env node
/* ==========================================================================
   Builds standalone offline Art Bible: poisoned-river/model-sheet.html
   Displays Phase 1 Noir Deliverables:
     1. Character Portraits & Suspect Cards (Investigator, Dr. Vance, 5 Suspects)
     2. Interactive Silver River Environment (Active Toxic Plume & Restored States)
     3. UI Components (Noir Panels, Newsprint Gazette, Cold-Cyan Particle Viewer,
        Clean Sans-Serif Data Table)
     4. Rendered Benchmark 4-Panel Opening Noir Comic Strip
   Zero external URLs or CDN links.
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
  fs.readFileSync(path.join(SRC, '00-noir-art.js'), 'utf8'),
  fs.readFileSync(path.join(SRC, '02-river-map.js'), 'utf8')
].join('\n\n');

const html = `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Case File: The Poisoned River — Noir Art Bible & Model Sheet</title>
<style>
${css}
.ms-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.ms-tile {
  background: var(--chip); border: 2px solid var(--line); border-radius: 10px;
  padding: 10px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px;
}
</style>
</head>
<body>
<header class="sh-topbar noir-topbar">
  <div class="sh-brand">🕵️ Case File: The Poisoned River — Art Bible (Phase 1)</div>
  <div class="sh-top-actions">
    <button type="button" class="btn mini" id="msThemeBtn">🌧️ Midnight Noir Mode</button>
  </div>
</header>

<main class="sh-main">
  <section class="noir-panel">
    <div class="noir-head"><span>1. Inked Noir Portraits & 5 Upstream Suspects</span><span>G7/8 Chemistry</span></div>
    <div class="noir-body">
      <div class="ms-grid" id="msPortraits"></div>
    </div>
  </section>

  <section class="noir-panel">
    <div class="noir-head">
      <span>2. Interactive Silver River Crime Map & States</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button type="button" class="btn mini" id="msRiverToxBtn">☣️ Active Investigation</button>
        <button type="button" class="btn mini" id="msRiverCleanBtn">💧 Case Closed (Restored)</button>
      </div>
    </div>
    <div class="noir-body">
      <canvas id="msRiverCanvas" class="river-canvas" width="580" height="265"></canvas>
    </div>
  </section>

  <section class="noir-panel">
    <div class="noir-head"><span>3. Newsprint Gazette, Cold-Cyan Particle Engine & Clean Sans-Serif Table</span></div>
    <div class="noir-body" style="display:grid;gap:14px">
      <div class="gazette-box">
        <div class="gazette-masthead">SILVER RIVER GAZETTE · MIDNIGHT EDITION</div>
        <div class="gazette-meta">Universal Readability Rule: Clean Sans-Serif Body Text on Off-White Newsprint</div>
        <p style="margin:0">Laboratory water monitors detected an emerald pollutant plume entering Silver River after midnight. Dr. Elena Vance confirmed traces of unbonded copper specks alongside a green dissolved solute that passes straight through gravel filtration.</p>
      </div>

      <div class="lab-split">
        <div>
          <canvas id="msPartCanvas" class="lab-canvas" width="460" height="290"></canvas>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
            <button type="button" class="btn mini" data-psub="pure_element_cu">Pure Element (Cu)</button>
            <button type="button" class="btn mini" data-psub="pure_compound_h2o">Compound (H₂O)</button>
            <button type="button" class="btn mini primary" data-psub="river_mixture">River Mixture</button>
            <button type="button" class="btn mini" data-psub="colloid_tyndall">Colloid (Tyndall)</button>
          </div>
        </div>
        <div class="sh-data-table-wrap">
          <table class="sh-data-table">
            <thead><tr><th>Sample Vial</th><th>Settling (30 min)</th><th>Tyndall Beam</th></tr></thead>
            <tbody>
              <tr><td>Silver River Dye</td><td>None (stays mixed)</td><td>No cone visible</td></tr>
              <tr><td>Construction Silt</td><td>Settles to bottom</td><td>Blocks / scatters</td></tr>
              <tr><td>Milk-Water Colloid</td><td>Never settles</td><td>Bright cone visible</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <section class="noir-panel">
    <div class="noir-head"><span>4. Benchmark Scene — Rainy River Opening Comic Strip</span></div>
    <div class="noir-body">
      <div class="comic-strip" id="msComicStrip"></div>
    </div>
  </section>
</main>

<script>
${js}
(function () {
  const { art, riverMap } = window.RIV;
  const portraits = [
    { key: 'investigator', title: 'Investigator (You)', sub: 'Forensic Trainee', svg: art.portraitSVG('investigator') },
    { key: 'vance', title: 'Dr. Elena Vance', sub: 'Lead Chemist (Mentor)', svg: art.portraitSVG('vance', 'teach') },
    ...art.SUSPECTS.map(s => ({ key: s.id, title: s.name, sub: s.owner, svg: art.portraitSVG(s.id) }))
  ];
  document.getElementById('msPortraits').innerHTML = portraits.map(p => \`
    <div class="ms-tile">
      <div style="width:76px;height:76px;border-radius:10px;overflow:hidden;border:2px solid #0f172a">\${p.svg}</div>
      <strong style="font-size:.9rem">\${p.title}</strong>
      <span style="font-size:.8rem;color:var(--muted)">\${p.sub}</span>
    </div>\`).join('');

  const mapCtrl = riverMap.create(document.getElementById('msRiverCanvas'), {
    cleared: { farm: true, construction: true }
  });
  document.getElementById('msRiverToxBtn').addEventListener('click', () => mapCtrl.setState({ cleared: { farm: true }, convicted: false, restored: false }));
  document.getElementById('msRiverCleanBtn').addEventListener('click', () => mapCtrl.setState({ cleared: { farm: true, construction: true, laundry: true, recycler: true }, convicted: true, restored: true }));

  const pv = window.WAB.particles.create(document.getElementById('msPartCanvas'), {
    substance: 'river_mixture', theme: 'forensic-cyan', beamOn: true
  });
  document.querySelectorAll('[data-psub]').forEach(b => b.addEventListener('click', () => {
    pv.setSubstance(b.dataset.psub);
    pv.setBeam(b.dataset.psub === 'colloid_tyndall');
  }));

  const caps = [
    'Panel 1: Midnight toxic discharge flows into rainy Silver River.',
    'Panel 2: Dawn Gazette breaks the story after trout die near intake.',
    'Panel 3: Dr. Elena Vance briefs your forensic team at HQ.',
    'Panel 4: Suspect dossier lists all 5 upstream businesses.'
  ];
  document.getElementById('msComicStrip').innerHTML = [0, 1, 2, 3].map(i => \`
    <div class="comic-panel">
      \${art.comicPanelSVG(i)}
      <div class="comic-cap">\${caps[i]}</div>
    </div>\`).join('');

  document.getElementById('msThemeBtn').addEventListener('click', () => {
    const htmlEl = document.documentElement;
    const isNoir = htmlEl.getAttribute('data-theme') === 'noir';
    htmlEl.setAttribute('data-theme', isNoir ? 'light' : 'noir');
    document.getElementById('msThemeBtn').textContent = isNoir ? '🌧️ Midnight Noir Mode' : '☀️ Daylight Lab Mode';
  });
})();
</script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, 'model-sheet.html'), html, 'utf8');
console.log('Built', path.join(__dirname, 'model-sheet.html'), '(' + (html.length / 1024).toFixed(1) + ' KB)');
