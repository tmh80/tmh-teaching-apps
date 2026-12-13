/* ==========================================================================
   Stranded — Peer Science Mentor (Arthur) Interactive Lessons & Build Blueprints
   Exposes window.STR.teach and window.STR.blueprints
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  function leoAvatarHTML(size = 2) {
    if (STR.sprites && STR.sprites.imgHTML) {
      return STR.sprites.imgHTML('leo_teach', 'Arthur — Class Science Whiz', size);
    }
    return '🧑‍🔬';
  }

  /* ---- Reusable Interactive Step-by-Step Arthur Lesson Widget ---- */
  function renderLeoLesson(container, cfg, opts = {}) {
    const { $, esc } = WAB.core;
    const el = typeof container === 'string' ? $(container) : container;
    if (!el) return;
    const store = opts.store;
    const storeKey = `lesson.${cfg.id}`;
    const defSub = cfg.defaultSub || {};
    const st = store ? store.get(storeKey, { active: 0, visited: { 0: true }, sub: Object.assign({}, defSub) })
      : { active: 0, visited: { 0: true }, sub: Object.assign({}, defSub) };
    if (!st.visited) st.visited = { 0: true };
    if (!st.sub) st.sub = Object.assign({}, defSub);

    function save() {
      if (store) store.set(storeKey, st);
      opts.onUpdate && opts.onUpdate(st);
    }

    function draw() {
      const steps = cfg.steps || [];
      const curIdx = Math.max(0, Math.min(steps.length - 1, st.active || 0));
      const step = steps[curIdx];
      const seenCount = steps.filter((_, i) => !!st.visited[i]).length;
      const allSeen = seenCount === steps.length;
      const rendered = step.render(st.sub, esc);

      el.innerHTML = `
        <div class="leo-lesson" id="leo-${esc(cfg.id)}">
          <div class="leo-head">
            <div class="leo-title">
              ${leoAvatarHTML(2)}
              <div>
                <div>${esc(cfg.title)}</div>
                <div style="font-size:.8rem;font-weight:500;opacity:.9">${esc(cfg.subtitle || 'Explore with Arthur first before you test & answer!')}</div>
              </div>
            </div>
            <span class="sh-pill ${allSeen ? 'done' : 'info'}">${seenCount} of ${steps.length} explored${allSeen ? ' ✓' : ''}</span>
          </div>
          ${steps.length > 1 ? `
            <div class="leo-tabs" role="tablist">
              ${steps.map((s, i) => `
                <button type="button" class="leo-tab ${i === curIdx ? 'on' : ''}" data-leotab="${i}">
                  ${st.visited[i] ? '✓ ' : ''}${esc(s.tab)}
                </button>`).join('')}
            </div>` : ''}
          <div class="leo-body">
            <div class="leo-grid">
              <div>
                <h4 style="margin:0 0 6px;font-size:1.02rem">${esc(step.heading)}</h4>
                ${(step.controls || []).map(ctrl => `
                  <div style="margin-bottom:8px">
                    ${ctrl.label ? `<div style="font-size:.82rem;font-weight:800;color:var(--muted);margin-bottom:4px">${esc(ctrl.label)}</div>` : ''}
                    <div class="leo-demo-btns">
                      ${ctrl.options.map(opt => {
                        const on = (st.sub[ctrl.key] ?? ctrl.defaultVal) === opt.val;
                        return `<button type="button" class="btn mini ${on ? 'primary' : ''}" data-leokey="${esc(ctrl.key)}" data-leoval="${esc(opt.val)}">${esc(opt.text)}</button>`;
                      }).join('')}
                    </div>
                  </div>`).join('')}
                <div style="font-size:.94rem;line-height:1.48">${rendered.textHTML}</div>
                ${rendered.chips && rendered.chips.length ? `
                  <div class="leo-chip-row">
                    ${rendered.chips.map(c => `<span class="leo-chip">${esc(c)}</span>`).join('')}
                  </div>` : ''}
              </div>
              <div class="leo-svg-wrap">${rendered.svg}</div>
            </div>
          </div>
        </div>`;

      el.querySelectorAll('[data-leotab]').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.leotab);
        st.active = idx;
        st.visited[idx] = true;
        save();
        draw();
      }));

      el.querySelectorAll('[data-leokey]').forEach(b => b.addEventListener('click', () => {
        st.sub[b.dataset.leokey] = b.dataset.leoval;
        save();
        draw();
      }));
    }

    draw();
  }

  /* ---- Chapter 1: States of Matter (Shape & Volume) + Physical vs Chemical ---- */
  function ch1Basics(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch1_basics',
      title: "Part 1 · Learn the Basics with Arthur's Notebook",
      subtitle: 'Tap the states and containers to see how solids, liquids, and gases behave before testing on the bench.',
      defaultSub: { state: 'solid', cont: 'jar', proc: 'melt' },
      steps: [
        {
          tab: '1 · Shape & Volume Lab',
          heading: 'How do solids, liquids, and gases handle shape and volume?',
          controls: [
            {
              label: 'Pick a state of matter:',
              key: 'state',
              defaultVal: 'solid',
              options: [
                { val: 'solid', text: '🧱 Solid (Wood Block)' },
                { val: 'liquid', text: '💧 Liquid (100 mL Water)' },
                { val: 'gas', text: '💨 Gas (Water Vapour)' }
              ]
            },
            {
              label: 'Move it into a different container:',
              key: 'cont',
              defaultVal: 'jar',
              options: [
                { val: 'jar', text: '🫙 Tall Narrow Jar' },
                { val: 'bowl', text: '🥣 Wide Shallow Bowl' }
              ]
            }
          ],
          render(sub) {
            const st = sub.state || 'solid';
            const ct = sub.cont || 'jar';
            const isJar = ct === 'jar';
            const contPath = isJar
              ? 'M 125 32 L 125 148 Q 125 154 132 154 L 248 154 Q 255 154 255 148 L 255 32'
              : 'M 55 74 L 78 148 Q 82 154 90 154 L 290 154 Q 298 154 302 148 L 325 74';
            const lidY = isJar ? 32 : 74;
            const labelCont = isJar ? 'Tall Narrow Jar' : 'Wide Shallow Bowl';

            let innerSVG = '';
            let textHTML = '';
            let chips = [];

            if (st === 'solid') {
              innerSVG = `
                <rect x="155" y="102" width="70" height="50" rx="5" fill="#8b5a2b" stroke="#451a03" stroke-width="2.5"/>
                <line x1="165" y1="116" x2="215" y2="116" stroke="#5c3818" stroke-width="2"/>
                <line x1="165" y1="132" x2="215" y2="132" stroke="#5c3818" stroke-width="2"/>
                <text x="190" y="92" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#451a03">100 cm³ Wood Block</text>`;
              textHTML = `<strong>Arthur:</strong> “A <strong>solid</strong> keeps its <strong>fixed shape</strong> AND its <strong>fixed volume</strong>! Even if you move this 100 cm³ wood block from a tall jar into a wide bowl, it does not flatten out or grow bigger.”`;
              chips = ['Shape: FIXED', 'Volume: FIXED', 'Particles: Tight rows vibrating'];
            } else if (st === 'liquid') {
              const liqPath = isJar
                ? 'M 127 94 L 127 148 Q 127 152 132 152 L 248 152 Q 253 152 253 148 L 253 94 Q 190 98 127 94 Z'
                : 'M 73 128 L 79 148 Q 83 152 90 152 L 290 152 Q 297 152 301 148 L 307 128 Q 190 132 73 128 Z';
              const markY = isJar ? 94 : 128;
              const markX = isJar ? 262 : 316;
              innerSVG = `
                <path d="${liqPath}" fill="#60a5fa" opacity="0.72"/>
                <line x1="${isJar ? 127 : 72}" y1="${markY}" x2="${markX}" y2="${markY}" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="4 3"/>
                <text x="${isJar ? 268 : 190}" y="${isJar ? 98 : 119}" text-anchor="${isJar ? 'start' : 'middle'}" font-size="11.5" font-weight="bold" fill="#1e3a8a">Still 100 mL!</text>`;
              textHTML = `<strong>Arthur:</strong> “A <strong>liquid</strong> has a <strong>fixed volume</strong> (still 100 mL!), so it never disappears or expands to fill the top air—but it flows smoothly so its <strong>shape changes</strong> to match the bottom of whichever container holds it.”`;
              chips = ['Shape: Takes container bottom', 'Volume: FIXED (100 mL)', 'Particles: Close & sliding'];
            } else {
              const pts = isJar
                ? [[148, 52], [228, 60], [166, 86], [236, 98], [146, 122], [202, 134], [242, 138], [188, 50], [198, 96]]
                : [[98, 94], [142, 118], [188, 92], [242, 112], [292, 95], [116, 140], [176, 136], [228, 140], [274, 136]];
              innerSVG = pts.map(([x, y], i) => `
                <circle cx="${x}" cy="${y}" r="6.5" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.5"/>
                <line x1="${x}" y1="${y}" x2="${x + (i % 2 ? 12 : -12)}" y2="${y + (i % 3 ? -10 : 10)}" stroke="#0284c7" stroke-width="1.5" stroke-linecap="round"/>
              `).join('') + `<text x="190" y="${lidY - 8}" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0369a1">Spreads out everywhere inside!</text>`;
              textHTML = `<strong>Arthur:</strong> “A <strong>gas</strong> has NO fixed shape and NO fixed volume! Its fast-moving particles bounce apart until the gas <strong>expands to fill the entire shape and volume</strong> of any closed space.”`;
              chips = ['Shape: Fills whole container', 'Volume: Expands to fill space', 'Particles: Far apart & fast'];
            }

            const svg = `
              <svg viewBox="0 0 380 185" role="img" aria-label="Container shape and volume diagram">
                <rect x="0" y="0" width="380" height="185" rx="8" fill="#f8fafc"/>
                <text x="190" y="18" text-anchor="middle" font-size="12" font-weight="bold" fill="#334155">${labelCont}</text>
                ${st === 'gas' ? `<line x1="${isJar ? 123 : 53}" y1="${lidY}" x2="${isJar ? 257 : 327}" y2="${lidY}" stroke="#64748b" stroke-width="4" stroke-dasharray="6 3"/>` : ''}
                ${innerSVG}
                <path d="${contPath}" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
                <rect x="35" y="156" width="310" height="10" rx="3" fill="#cbd5e1"/>
              </svg>`;
            return { textHTML, chips, svg };
          }
        },
        {
          tab: '2 · Physical vs. Chemical',
          heading: 'Same substance (reversible) or brand-new substance (irreversible)?',
          controls: [
            {
              label: 'Test an island process:',
              key: 'proc',
              defaultVal: 'melt',
              options: [
                { val: 'melt', text: '🍫 Melt Chocolate' },
                { val: 'evap', text: '💧 Evaporate Water' },
                { val: 'burn', text: '🔥 Burn Driftwood' }
              ]
            }
          ],
          render(sub) {
            const p = sub.proc || 'melt';
            if (p === 'melt') {
              return {
                textHTML: `<strong>Arthur:</strong> “Melting turns a solid bar into warm liquid chocolate—but every particle is <strong>still chocolate</strong>! Cool it in shade and it turns back into a solid bar. That makes melting a <strong>reversible physical change</strong>.”`,
                chips: ['New substance? NO', 'Reversible? YES (cool it)', 'Physical Change'],
                svg: `<svg viewBox="0 0 380 170">
                  <rect width="380" height="170" rx="8" fill="#f8fafc"/>
                  <rect x="24" y="48" width="94" height="58" rx="6" fill="#7c4527" stroke="#3f1e0e" stroke-width="2.5"/>
                  <text x="71" y="81" text-anchor="middle" font-size="12" font-weight="bold" fill="#fef3c7">Solid Chocolate</text>
                  <path d="M 135 66 L 235 66" stroke="#d97706" stroke-width="3" stroke-linecap="round"/>
                  <polygon points="235,66 226,60 226,72" fill="#d97706"/>
                  <text x="185" y="57" text-anchor="middle" font-size="11" font-weight="bold" fill="#b45309">Heat (38 °C)</text>
                  <path d="M 245 88 L 145 88" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>
                  <polygon points="145,88 154,82 154,94" fill="#0284c7"/>
                  <text x="185" y="105" text-anchor="middle" font-size="11" font-weight="bold" fill="#0369a1">Cool (20 °C)</text>
                  <ellipse cx="305" cy="88" rx="48" ry="18" fill="#7c4527" stroke="#3f1e0e" stroke-width="2.5"/>
                  <text x="305" y="92" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#fef3c7">Melted Liquid</text>
                  <rect x="75" y="128" width="230" height="26" rx="13" fill="#dcfce7" stroke="#16a34a"/>
                  <text x="190" y="145" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#166534">PHYSICAL CHANGE · REVERSIBLE</text>
                </svg>`
              };
            }
            if (p === 'evap') {
              return {
                textHTML: `<strong>Arthur:</strong> “When seawater boils or evaporates, the liquid water just turns into gas vapour—while white salt crystals stay in the pan. Neither substance changed into anything new, so it is a <strong>physical change</strong>!”`,
                chips: ['New substance? NO', 'Reversible? YES (condense)', 'Physical Change'],
                svg: `<svg viewBox="0 0 380 170">
                  <rect width="380" height="170" rx="8" fill="#f8fafc"/>
                  <rect x="26" y="45" width="95" height="62" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
                  <text x="73" y="73" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">Seawater</text>
                  <text x="73" y="90" text-anchor="middle" font-size="11" fill="#1e40af">(Water + Salt)</text>
                  <path d="M 135 76 L 228 76" stroke="#2563eb" stroke-width="3"/>
                  <polygon points="228,76 219,70 219,82" fill="#2563eb"/>
                  <text x="181" y="64" text-anchor="middle" font-size="11" font-weight="bold" fill="#1d4ed8">Heat separates</text>
                  <rect x="242" y="34" width="112" height="36" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
                  <text x="298" y="56" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0369a1">Pure Steam Gas</text>
                  <rect x="242" y="78" width="112" height="34" rx="6" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
                  <text x="298" y="99" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#334155">White Salt Left</text>
                  <rect x="75" y="128" width="230" height="26" rx="13" fill="#dcfce7" stroke="#16a34a"/>
                  <text x="190" y="145" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#166534">PHYSICAL SEPARATION · REVERSIBLE</text>
                </svg>`
              };
            }
            return {
              textHTML: `<strong>Arthur:</strong> “Watch out with fire! Burning wood reacts with oxygen in the air to produce <strong>grey ash, smoke, heat, and light</strong>. Cooling grey ash can NEVER turn it back into wood—that is an <strong>irreversible chemical change</strong>.”`,
              chips: ['New substances? YES (ash + smoke)', 'Reversible? NO (cannot un-burn)', 'Chemical Change'],
              svg: `<svg viewBox="0 0 380 170">
                <rect width="380" height="170" rx="8" fill="#f8fafc"/>
                <rect x="22" y="48" width="96" height="54" rx="6" fill="#8b5a2b" stroke="#451a03" stroke-width="2.5"/>
                <text x="70" y="79" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">Dry Driftwood</text>
                <path d="M 132 75 L 222 75" stroke="#dc2626" stroke-width="3"/>
                <polygon points="222,75 213,69 213,81" fill="#dc2626"/>
                <text x="177" y="63" text-anchor="middle" font-size="11" font-weight="bold" fill="#b91c1c">Burns + O₂</text>
                <rect x="236" y="40" width="120" height="66" rx="6" fill="#475569" stroke="#1e293b" stroke-width="2.5"/>
                <text x="296" y="66" text-anchor="middle" font-size="12" font-weight="bold" fill="#f8fafc">Ash + Smoke</text>
                <text x="296" y="86" text-anchor="middle" font-size="11" fill="#fde047">+ Heat & Light</text>
                <rect x="65" y="128" width="250" height="26" rx="13" fill="#fee2e2" stroke="#dc2626"/>
                <text x="190" y="145" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#991b1b">CHEMICAL CHANGE · IRREVERSIBLE ❌</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 2 Learn: Particles & Golden Rule ---- */
  function ch2Particles(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch2_particles',
      title: "Part 1 · Arthur's Particle Theory Field Guide",
      subtitle: 'See how tiny particles actually arrange and move before zooming in with the Particle Bench.',
      defaultSub: { viewState: 'solid' },
      steps: [
        {
          tab: '1 · How Particles Move',
          heading: 'Zoomed-in view of solids, liquids, and gases',
          controls: [
            {
              label: 'Inspect state:',
              key: 'viewState',
              defaultVal: 'solid',
              options: [
                { val: 'solid', text: '🧊 Solid Ice (−10 °C)' },
                { val: 'liquid', text: '💧 Liquid Water (25 °C)' },
                { val: 'gas', text: '💨 Steam Gas (110 °C)' }
              ]
            }
          ],
          render(sub) {
            const st = sub.viewState || 'solid';
            let dots = '';
            let cap = '';
            let chips = [];
            if (st === 'solid') {
              for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
                const x = 115 + c * 28, y = 78 + r * 26;
                dots += `<circle cx="${x}" cy="${y}" r="10" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="2"/>`;
              }
              cap = '<strong>Arthur:</strong> “Inside a solid, particles touch closely in neat fixed rows. They cannot swap spots—they just <strong>vibrate in place</strong>!”';
              chips = ['Fixed rows', 'Vibrate in place', 'Same particle size'];
            } else if (st === 'liquid') {
              const pts = [[110, 128], [134, 122], [158, 130], [184, 124], [210, 132], [238, 124], [262, 130], [122, 102], [148, 98], [174, 104], [202, 98], [228, 103], [252, 99]];
              pts.forEach(([x, y]) => {
                dots += `<circle cx="${x}" cy="${y}" r="10" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="2"/>`;
              });
              cap = '<strong>Arthur:</strong> “Adding heat lets particles break out of rigid rows. They stay close together at the bottom, <strong>sliding randomly past one another</strong>!”';
              chips = ['Close together', 'Slide past one another', 'Flows cleanly'];
            } else {
              const pts = [[74, 48], [142, 68], [226, 44], [304, 72], [108, 114], [190, 96], [272, 126], [312, 132], [154, 140]];
              pts.forEach(([x, y], i) => {
                dots += `<circle cx="${x}" cy="${y}" r="10" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="2"/>
                  <line x1="${x}" y1="${y}" x2="${x + (i % 2 ? 16 : -16)}" y2="${y - 12}" stroke="#0284c7" stroke-width="2"/>`;
              });
              cap = '<strong>Arthur:</strong> “In steam gas, water particles have high energy—they move very fast and bounce <strong>far apart to fill the whole space</strong>!”';
              chips = ['Far apart', 'Fast speed in all directions', 'Fills container'];
            }
            return {
              textHTML: cap,
              chips,
              svg: `<svg viewBox="0 0 380 170">
                <rect width="380" height="170" rx="8" fill="#0f2330"/>
                <rect x="46" y="20" width="288" height="134" rx="10" fill="#183244" stroke="#60a5fa" stroke-width="2.5"/>
                ${dots}
              </svg>`
            };
          }
        },
        {
          tab: "2 · Arthur's Golden Rule",
          heading: 'Particles NEVER melt, soften, or swell bigger!',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “Big Grade 6 trap alert! When ice melts into liquid and boils into steam, each individual H₂O particle stays the <strong>exact same size and kind</strong>. Heating only changes how <em>fast</em> particles move and how <em>far apart</em> they spread.”`,
              chips: ['Same particle diameter', 'Only speed & spacing change', 'Zero mass lost'],
              svg: `<svg viewBox="0 0 380 170">
                <rect width="380" height="170" rx="8" fill="#f8fafc"/>
                <rect x="14" y="18" width="166" height="134" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
                <text x="97" y="39" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#991b1b">❌ Common Myth</text>
                <circle cx="52" cy="84" r="8" fill="#3a9bdc"/>
                <path d="M 66 84 L 96 84" stroke="#991b1b" stroke-width="2"/>
                <circle cx="132" cy="84" r="22" fill="#93c5fd" stroke="#dc2626" stroke-dasharray="3 2" stroke-width="2"/>
                <text x="97" y="132" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#7f1d1d">Particles swell larger</text>

                <rect x="198" y="18" width="168" height="134" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
                <text x="282" y="39" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#166534">✓ Real Science</text>
                <circle cx="228" cy="84" r="8" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="1.5"/>
                <circle cx="246" cy="84" r="8" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="1.5"/>
                <path d="M 262 84 L 290 84" stroke="#166534" stroke-width="2"/>
                <circle cx="316" cy="64" r="8" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="1.5"/>
                <circle cx="342" cy="100" r="8" fill="#3a9bdc" stroke="#0c4a6e" stroke-width="1.5"/>
                <text x="282" y="132" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#14532d">Same size, more spacing!</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 2 Activity: Interactive Heating Curve Plateau Walkthrough ---- */
  function ch2HeatingCurve(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch2_curve_guide',
      title: "Arthur's Heating Curve Guide · Why Does the Graph Go Flat?",
      subtitle: 'Tap each stage 1–5 along the curve BEFORE answering the graph question below.',
      defaultSub: { stop: '2' },
      steps: [
        {
          tab: 'Interactive Curve',
          heading: 'Where is the campfire heat going during each minute?',
          controls: [
            {
              label: 'Click a stage along the curve:',
              key: 'stop',
              defaultVal: '2',
              options: [
                { val: '1', text: '1 · Solid Ice (0→2m)' },
                { val: '2', text: '2 · Melting Plateau (2→4m)' },
                { val: '3', text: '3 · Liquid Warming (4→8m)' },
                { val: '4', text: '4 · Boiling Plateau (8→10m)' },
                { val: '5', text: '5 · Steam Heating (>10m)' }
              ]
            }
          ],
          render(sub) {
            const st = String(sub.stop || '2');
            const info = {
              '1': { x1: 52, y1: 142, x2: 112, y2: 122, speedPct: 100, breakPct: 0, msg: '<strong>Arthur (Stage 1 · Sloped up):</strong> Fire energy goes straight into making ice particles vibrate faster, so the thermometer rises from −10 °C to 0 °C.' },
              '2': { x1: 112, y1: 122, x2: 172, y2: 122, speedPct: 0, breakPct: 100, msg: '<strong>Arthur (Stage 2 · FLAT Melting Plateau at 0 °C):</strong> Look! Temperature pauses flat at 0 °C even while heating continues—because 100% of heat energy is spent breaking rigid solid holds so particles can slide into liquid!' },
              '3': { x1: 172, y1: 122, x2: 248, y2: 46, speedPct: 100, breakPct: 0, msg: '<strong>Arthur (Stage 3 · Steep slope up):</strong> Once every ice crystal has melted into liquid water, added heat speeds the liquid particles up again from 0 °C to 100 °C.' },
              '4': { x1: 248, y1: 46, x2: 308, y2: 46, speedPct: 0, breakPct: 100, msg: '<strong>Arthur (Stage 4 · FLAT Boiling Plateau at 100 °C):</strong> Even over roaring embers, water stays flat at 100 °C! Heat energy goes into breaking liquid attractions so water particles separate into fast steam gas.' },
              '5': { x1: 308, y1: 46, x2: 348, y2: 26, speedPct: 100, breakPct: 0, msg: '<strong>Arthur (Stage 5 · Sloped up):</strong> After all liquid has boiled into steam gas, extra heat makes the free gas particles fly even faster above 100 °C.' }
            }[st];

            const svg = `
              <svg viewBox="0 0 380 205">
                <rect width="380" height="205" rx="8" fill="#ffffff"/>
                <line x1="48" y1="16" x2="48" y2="152" stroke="#334155" stroke-width="2"/>
                <line x1="48" y1="152" x2="360" y2="152" stroke="#334155" stroke-width="2"/>
                <text x="16" y="49" font-size="10.5" font-weight="bold" fill="#475569">100°</text>
                <text x="24" y="125" font-size="10.5" font-weight="bold" fill="#475569">0°</text>
                <line x1="48" y1="122" x2="352" y2="122" stroke="#e2e8f0" stroke-dasharray="3 3"/>
                <line x1="48" y1="46" x2="352" y2="46" stroke="#e2e8f0" stroke-dasharray="3 3"/>
                <polyline points="52,142 112,122 172,122 248,46 308,46 348,26" fill="none" stroke="#94a3b8" stroke-width="3"/>
                <line x1="${info.x1}" y1="${info.y1}" x2="${info.x2}" y2="${info.y2}" stroke="#d97706" stroke-width="6.5" stroke-linecap="round"/>
                <text x="142" y="114" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f766e">Melting Plateau (0 °C)</text>
                <text x="278" y="38" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f766e">Boiling Plateau (100 °C)</text>

                <rect x="24" y="160" width="332" height="38" rx="6" fill="#f1f5f9" stroke="#cbd5e1"/>
                <text x="34" y="174" font-size="10" font-weight="bold" fill="#1e293b">Heat Energy Use:</text>
                <rect x="132" y="166" width="214" height="9" rx="4" fill="#e2e8f0"/>
                <rect x="132" y="166" width="214" height="9" rx="4" fill="${info.speedPct ? '#2563eb' : '#0f766e'}"/>
                <text x="190" y="191" text-anchor="middle" font-size="9.5" font-weight="bold" fill="${info.speedPct ? '#1d4ed8' : '#0f766e'}">${info.speedPct ? '100% Speeds up particles → Temp RISES' : '100% Separates particles → Temp STAYS FLAT'}</text>
              </svg>`;
            return {
              textHTML: info.msg,
              chips: ['Plateau = state change (flat Temp)', '0 °C = melting point', '100 °C = boiling point'],
              svg
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 3 Learn: Dissolving Conservation + Solar Still Principle ---- */
  function ch3Dissolving(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch3_dissolving',
      title: "Part 1 · Learn Dissolving & Desalination with Arthur",
      subtitle: 'Check the scale and still steps with Arthur before testing seawater on the bench.',
      defaultSub: { stir: 'before', stillStep: '1' },
      steps: [
        {
          tab: '1 · Conservation of Mass',
          heading: 'When salt turns invisible in water, is its mass still there?',
          controls: [
            {
              label: 'Pick beaker view:',
              key: 'stir',
              defaultVal: 'before',
              options: [
                { val: 'before', text: '🥄 Before Stirring (Crystals Visible)' },
                { val: 'after', text: '💧 After Stirring (Dissolved Solution)' }
              ]
            }
          ],
          render(sub) {
            const after = (sub.stir || 'before') === 'after';
            const saltDots = after
              ? [[120, 76], [156, 66], [190, 82], [228, 70], [254, 88], [136, 98], [176, 102], [218, 96], [244, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="#475569" stroke-width="1.5"/>`).join('')
              : [[164, 114], [178, 112], [192, 114], [206, 112], [170, 104], [186, 104], [200, 104]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="8" fill="#fff" stroke="#475569" stroke-width="1.5"/>`).join('');
            return {
              textHTML: after
                ? `<strong>Arthur:</strong> “The solid crystals broke into single <strong>solute</strong> particles hidden between water <strong>solvent</strong> particles! You cannot see them—but the scale still reads <strong>112 g</strong> because every salt particle kept its mass.”`
                : `<strong>Arthur:</strong> “We placed 100 g of fresh water and 12 g of salt grains on the scale. Together they weigh <strong>112 g</strong>. Tap <em>After Stirring</em> to see what happens when it dissolves!”`,
              chips: ['100 g water + 12 g salt = 112 g', 'Salt = Solute · Water = Solvent'],
              svg: `<svg viewBox="0 0 380 175">
                <rect width="380" height="175" rx="8" fill="#f8fafc"/>
                <rect x="96" y="42" width="188" height="82" rx="6" fill="#dbeafe" stroke="#1e293b" stroke-width="2.5"/>
                <rect x="98" y="60" width="184" height="62" fill="#60a5fa" opacity="0.45"/>
                ${saltDots}
                <rect x="70" y="128" width="240" height="34" rx="6" fill="#334155"/>
                <rect x="128" y="135" width="124" height="20" rx="4" fill="#bbf7d0"/>
                <text x="190" y="149" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#14532d">112.0 g</text>
              </svg>`
            };
          }
        },
        {
          tab: '2 · How a Solar Still Works',
          heading: 'Two physical changes turn saltwater into safe drinking water',
          controls: [
            {
              label: 'Trace each step:',
              key: 'stillStep',
              defaultVal: '1',
              options: [
                { val: '1', text: '1 · Sun Evaporates Water' },
                { val: '2', text: '2 · Cool Lid Condenses Drops' },
                { val: '3', text: '3 · Fresh Cup vs Leftover Salt' }
              ]
            }
          ],
          render(sub) {
            const k = sub.stillStep || '1';
            const msg = k === '1'
              ? `<strong>Arthur (Step 1 · Evaporation):</strong> “Sunlight heats seawater inside the pit. Lighter water particles escape into the air as pure gas vapour, while dissolved salt has too high a boiling point and stays behind!”`
              : k === '2'
              ? `<strong>Arthur (Step 2 · Condensation):</strong> “Warm water vapour rises, hits the cooler clear plastic cover, slows down, and <strong>condenses</strong> back into liquid droplets of pure fresh water!”`
              : `<strong>Arthur (Step 3 · Collection):</strong> “A small stone in the centre tilts the plastic sheet like a funnel, guiding every pure fresh drop cleanly into the dry catch cup—zero salt inside!”`;
            return {
              textHTML: msg,
              chips: ['Evaporates: Water only', 'Condenses on cool cover', 'Salt crystals stay in pit'],
              svg: `<svg viewBox="0 0 380 175">
                <rect width="380" height="175" rx="8" fill="#f0f9ff"/>
                <polygon points="30,152 60,96 320,96 350,152" fill="#e2d5b3" stroke="#78350f" stroke-width="2"/>
                <rect x="75" y="114" width="230" height="32" fill="#1e293b"/>
                <rect x="80" y="124" width="220" height="20" fill="${k === '3' ? '#38bdf8' : '#0284c7'}" opacity="0.8"/>
                <rect x="164" y="116" width="52" height="30" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="2"/>
                <line x1="65" y1="68" x2="190" y2="86" stroke="#0369a1" stroke-width="3"/>
                <line x1="315" y1="68" x2="190" y2="86" stroke="#0369a1" stroke-width="3"/>
                <circle cx="190" cy="80" r="6" fill="#64748b"/>
                ${k === '1' ? `<path d="M 110 120 L 110 82 M 270 120 L 270 82" stroke="#f97316" stroke-width="3" stroke-dasharray="4 3"/>` : ''}
                ${k === '2' ? `<circle cx="150" cy="82" r="4" fill="#38bdf8"/><circle cx="174" cy="85" r="4" fill="#38bdf8"/><circle cx="212" cy="85" r="4" fill="#38bdf8"/>` : ''}
                ${k === '3' ? `<rect x="168" y="128" width="44" height="16" fill="#7dd3fc"/><text x="190" y="140" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#0c4a6e">FRESH!</text>` : ''}
                <text x="115" y="140" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#fff">SALT PAN</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 4 Learn: Clues of Chemical Change ---- */
  function ch4Clues(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch4_clues',
      title: "Part 1 · Arthur's Clues for Spotting Chemical Reactions",
      subtitle: 'Tap each island reaction clue with Arthur before running your Campfire & Rust Bench.',
      defaultSub: { clue: 'egg', rule: 'reactants' },
      steps: [
        {
          tab: '1 · 3 Chemical Clues',
          heading: 'How can you tell a brand-new substance formed?',
          controls: [
            {
              label: 'Inspect an island clue:',
              key: 'clue',
              defaultVal: 'egg',
              options: [
                { val: 'egg', text: '🍳 Permanent Colour & Texture' },
                { val: 'fire', text: '🔥 Heat, Light & Smoke' },
                { val: 'rust', text: '🔩 Flaky New Solid (Rust)' }
              ]
            }
          ],
          render(sub) {
            const c = sub.clue || 'egg';
            if (c === 'egg') {
              return {
                textHTML: `<strong>Arthur:</strong> “A raw clear egg turns into a <strong>firm white solid</strong> at 65–85 °C—and cooling never turns it raw again! Heat permanently linked its protein molecules into a new solid mesh.”`,
                chips: ['Clue: Permanent colour/texture change', 'Irreversible chemical change'],
                svg: `<svg viewBox="0 0 380 165">
                  <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                  <ellipse cx="95" cy="84" rx="52" ry="38" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
                  <circle cx="95" cy="84" r="18" fill="#facc15"/>
                  <text x="95" y="142" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#334155">Runny Clear Raw</text>
                  <path d="M 162 84 L 214 84" stroke="#d97706" stroke-width="3"/>
                  <polygon points="214,84 205,78 205,90" fill="#d97706"/>
                  <ellipse cx="285" cy="84" rx="54" ry="40" fill="#ffffff" stroke="#d97706" stroke-width="2.5"/>
                  <circle cx="285" cy="84" r="18" fill="#f59e0b"/>
                  <text x="285" y="142" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#9a3412">Permanent White Solid!</text>
                </svg>`
              };
            }
            if (c === 'fire') {
              return {
                textHTML: `<strong>Arthur:</strong> “Combustion (burning) makes wood <strong>reactants</strong> combine with <strong>oxygen (O₂)</strong> to release heat, bright light, rising smoke gas, and grey ash <strong>products</strong>.”`,
                chips: ['Clue: Heat + light + smoke gas', 'Reactants: Wood + Oxygen'],
                svg: `<svg viewBox="0 0 380 165">
                  <rect width="380" height="165" rx="8" fill="#1e293b"/>
                  <rect x="135" y="106" width="110" height="18" rx="4" fill="#92400e"/>
                  <polygon points="190,34 156,106 224,106" fill="#f97316"/>
                  <polygon points="190,56 170,106 210,106" fill="#fde047"/>
                  <text x="190" y="146" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#f8fafc">Wood + O₂ → Ash + Smoke + Energy</text>
                </svg>`
              };
            }
            return {
              textHTML: `<strong>Arthur:</strong> “That orange crust on our ferry knife is NOT sea mud! Iron metal slowly reacted with <strong>oxygen and salty moisture</strong> to form brittle orange <strong>rust (iron oxide)</strong>. Keep iron clean & dry to block rust!”`,
              chips: ['Rust = New substance (iron oxide)', 'Needs: Iron + Oxygen + Water'],
              svg: `<svg viewBox="0 0 380 165">
                <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                <polygon points="56,66 154,66 142,88 56,88" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
                <rect x="24" y="68" width="32" height="18" rx="3" fill="#78350f"/>
                <text x="96" y="114" text-anchor="middle" font-size="11" font-weight="bold" fill="#334155">Kept Dry = Shiny Iron</text>
                <polygon points="246,66 344,66 332,88 246,88" fill="#d97706" stroke="#78350f" stroke-width="2"/>
                <rect x="214" y="68" width="32" height="18" rx="3" fill="#78350f"/>
                <text x="286" y="114" text-anchor="middle" font-size="11" font-weight="bold" fill="#9a3412">Wet Salt Air = Flaky Rust</text>
              </svg>`
            };
          }
        },
        {
          tab: '2 · Reactants → Products',
          heading: 'Starting materials vs. brand-new substances',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “Every chemical reaction starts with <strong>reactants</strong> (like raw iron + oxygen + water) and rearranges their particles into new <strong>products</strong> (like flaky rust) with completely different properties.”`,
              chips: ['Reactants = what you start with', 'Products = brand-new things made'],
              svg: `<svg viewBox="0 0 380 165">
                <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                <rect x="20" y="34" width="132" height="92" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
                <text x="86" y="66" text-anchor="middle" font-size="12" font-weight="bold" fill="#0369a1">REACTANTS</text>
                <text x="86" y="88" text-anchor="middle" font-size="10.5" fill="#1e293b">Iron + O₂ + Water</text>
                <path d="M 164 80 L 214 80" stroke="#16a34a" stroke-width="3.5"/>
                <polygon points="214,80 204,74 204,86" fill="#16a34a"/>
                <rect x="226" y="34" width="134" height="92" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
                <text x="293" y="66" text-anchor="middle" font-size="12" font-weight="bold" fill="#9a3412">PRODUCT</text>
                <text x="293" y="88" text-anchor="middle" font-size="10.5" fill="#1e293b">Flaky Orange Rust</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 5 Learn: Cold Chemical Fizz vs Boiling + IV/DV/CV ---- */
  function ch5FizzVars(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch5_fizz_vars',
      title: "Part 1 · Arthur's Guide to Gas Reactions & Fair-Test Variables",
      subtitle: 'Learn the difference between boiling and fizzing—plus how IV, DV, and Control Variables work.',
      defaultSub: { mode: 'fizz', vtype: 'iv' },
      steps: [
        {
          tab: '1 · Cold Fizz vs. Boiling',
          heading: 'Why does lime juice + baking soda bubble at cool 24 °C?',
          controls: [
            {
              label: 'Compare bubbling processes:',
              key: 'mode',
              defaultVal: 'fizz',
              options: [
                { val: 'fizz', text: '🍋 Baking Soda + Lime (24 °C)' },
                { val: 'boil', text: '♨️ Boiling Water (100 °C)' }
              ]
            }
          ],
          render(sub) {
            const fizz = (sub.mode || 'fizz') === 'fizz';
            return {
              textHTML: fizz
                ? `<strong>Arthur:</strong> “Wait—this bowl is cool at <strong>24 °C</strong>, nowhere near 100 °C! Those bubbles are NOT steam from boiling; sour lime acid reacts chemically with baking soda to create a brand-new gas: <strong>carbon dioxide (CO₂)</strong>!”`
                : `<strong>Arthur:</strong> “Plain water only bubbles throughout when heated all the way to its <strong>100 °C boiling point</strong> (that is a reversible physical change into water vapour gas).”`,
              chips: fizz ? ['Happens at 24 °C', 'New CO₂ gas product', 'Chemical Reaction'] : ['Requires 100 °C heat', 'Steam (still H₂O)', 'Physical Change'],
              svg: `<svg viewBox="0 0 380 165">
                <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                <rect x="115" y="34" width="150" height="96" rx="8" fill="${fizz ? '#ecfccb' : '#dbeafe'}" stroke="#334155" stroke-width="2.5"/>
                <circle cx="155" cy="96" r="6" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>
                <circle cx="188" cy="76" r="8" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>
                <circle cx="220" cy="58" r="6" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>
                <text x="190" y="148" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#1e293b">${fizz ? '24 °C · CO₂ Gas from Reaction' : '100 °C · Steam from Boiling'}</text>
              </svg>`
            };
          }
        },
        {
          tab: '2 · Meet IV, DV & CVs',
          heading: 'Every baking test uses three clear variable roles',
          controls: [
            {
              label: 'Tap a variable role:',
              key: 'vtype',
              defaultVal: 'iv',
              options: [
                { val: 'iv', text: 'Independent (IV)' },
                { val: 'dv', text: 'Dependent (DV)' },
                { val: 'cv', text: 'Controls (CV)' }
              ]
            }
          ],
          render(sub) {
            const vt = sub.vtype || 'iv';
            const copy = {
              iv: `<strong>Arthur (IV — Independent Variable):</strong> “This is the <strong>ONE factor I deliberately change</strong> across batches: the number of spoons of baking soda (0, 1, 2, or 3 spoons).”`,
              dv: `<strong>Arthur (DV — Dependent Variable):</strong> “This is what <strong>Depends on the test—the result I measure</strong>: the baked loaf height in centimetres (cm) on our zoomed ruler!”`,
              cv: `<strong>Arthur (Control Variables):</strong> “Keep everything else identical—<strong>120 g flour, 30 mL lime juice, 180 °C oven</strong>—so only baking soda can explain why a loaf rises higher!”`
            }[vt];
            return {
              textHTML: copy,
              chips: ['IV = I Change', 'DV = Measured Result', 'CV = Kept Constant'],
              svg: `<svg viewBox="0 0 380 165">
                <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                <rect x="20" y="28" width="106" height="106" rx="8" fill="${vt === 'iv' ? '#dbeafe' : '#f1f5f9'}" stroke="${vt === 'iv' ? '#2563eb' : '#cbd5e1'}" stroke-width="2.5"/>
                <text x="73" y="56" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">IV (Change)</text>
                <text x="73" y="84" text-anchor="middle" font-size="10.5" fill="#1e293b">0, 1, 2, 3 sp</text>
                <text x="73" y="102" text-anchor="middle" font-size="10.5" fill="#1e293b">baking soda</text>

                <rect x="137" y="28" width="106" height="106" rx="8" fill="${vt === 'dv' ? '#dcfce7' : '#f1f5f9'}" stroke="${vt === 'dv' ? '#16a34a' : '#cbd5e1'}" stroke-width="2.5"/>
                <text x="190" y="56" text-anchor="middle" font-size="12" font-weight="bold" fill="#166534">DV (Measure)</text>
                <text x="190" y="84" text-anchor="middle" font-size="10.5" fill="#1e293b">Loaf height</text>
                <text x="190" y="102" text-anchor="middle" font-size="10.5" fill="#1e293b">(cm on ruler)</text>

                <rect x="254" y="28" width="106" height="106" rx="8" fill="${vt === 'cv' ? '#fef3c7' : '#f1f5f9'}" stroke="${vt === 'cv' ? '#d97706' : '#cbd5e1'}" stroke-width="2.5"/>
                <text x="307" y="56" text-anchor="middle" font-size="12" font-weight="bold" fill="#92400e">Controls (Same)</text>
                <text x="307" y="84" text-anchor="middle" font-size="10.5" fill="#1e293b">120 g flour</text>
                <text x="307" y="102" text-anchor="middle" font-size="10.5" fill="#1e293b">30 mL lime · 180°C</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 6 Learn: Fair Testing, Mean & Rate ---- */
  function ch6FairRate(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch6_fair_rate',
      title: "Part 1 · Arthur's Fair-Testing & Average Rate Notes",
      subtitle: 'Review the fair-test rule and worked rate calculation before investigating our upgraded solar still.',
      defaultSub: { testView: 'fair' },
      steps: [
        {
          tab: '1 · Fair vs. Unfair Setup',
          heading: 'Why changing two variables ruins an investigation',
          controls: [
            {
              label: 'Compare test setups:',
              key: 'testView',
              defaultVal: 'fair',
              options: [
                { val: 'unfair', text: '❌ Unfair (2 Changes)' },
                { val: 'fair', text: '✅ Fair (1 Change Only)' }
              ]
            }
          ],
          render(sub) {
            const fair = (sub.testView || 'fair') === 'fair';
            return {
              textHTML: fair
                ? `<strong>Arthur:</strong> “In a <strong>fair test</strong>, we change ONLY surface area (narrow vs. wide tray) and keep temperature at <strong>45 °C for both trays</strong>. Now any extra fresh water must come from wider surface area!”`
                : `<strong>Arthur:</strong> “Watch! If Tray 2 is BOTH wider AND hotter than Tray 1, nobody can prove whether extra evaporation came from width or temperature.”`,
              chips: ['Only 1 IV changes', 'Keep temperature & volume constant'],
              svg: `<svg viewBox="0 0 380 165">
                <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                <rect x="26" y="42" width="136" height="86" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
                <text x="94" y="66" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0c4a6e">Tray 1 · 30 cm²</text>
                <text x="94" y="92" text-anchor="middle" font-size="11" fill="#1e293b">${fair ? '45 °C (Constant)' : '25 °C Cool'}</text>
                <rect x="218" y="42" width="136" height="86" rx="8" fill="${fair ? '#dcfce7' : '#fee2e2'}" stroke="${fair ? '#16a34a' : '#dc2626'}" stroke-width="2"/>
                <text x="286" y="66" text-anchor="middle" font-size="11.5" font-weight="bold" fill="${fair ? '#166534' : '#991b1b'}">Tray 2 · 90 cm²</text>
                <text x="286" y="92" text-anchor="middle" font-size="11" fill="#1e293b">${fair ? '45 °C (Constant ✓)' : '65 °C Hot ❌'}</text>
              </svg>`
            };
          }
        },
        {
          tab: '2 · Mean & Evaporation Rate',
          heading: 'How to average 3 trials and find mL per minute',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “We repeat 3 trials to catch random wind gusts! First add the 3 trials and divide by 3 for the <strong>mean</strong>. Then divide mL by 10 minutes to calculate <strong>evaporation rate</strong> (mL/min).”`,
              chips: ['Mean = (T1 + T2 + T3) ÷ 3', 'Rate = mL ÷ minutes'],
              svg: `<svg viewBox="0 0 380 165">
                <rect width="380" height="165" rx="8" fill="#f8fafc"/>
                <rect x="24" y="24" width="332" height="52" rx="8" fill="#e0f2fe" stroke="#0284c7"/>
                <text x="190" y="45" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0369a1">Example Mean (3 Trials): 12 mL, 15 mL, 12 mL</text>
                <text x="190" y="64" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#1e293b">(12 + 15 + 12) ÷ 3 = 13.0 mL</text>
                <rect x="24" y="88" width="332" height="52" rx="8" fill="#dcfce7" stroke="#16a34a"/>
                <text x="190" y="109" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#166534">Example Evaporation Rate (over 10 minutes):</text>
                <text x="190" y="128" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#14532d">13.0 mL ÷ 10 min = 1.3 mL/min</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Chapter 7 Learn: Complete Island Chemistry Synthesis Recap ---- */
  function ch7Recap(host, store, onUpdate) {
    renderLeoLesson(host, {
      id: 'ch7_recap',
      title: "Part 1 · Arthur's Whole-Unit Chemistry Summary",
      subtitle: 'Quickly review all 4 Grade 6 ideas before prepping the 4 signal stations.',
      steps: [
        {
          tab: '1 · States',
          heading: 'Solids, Liquids & Gases (Shape + Volume)',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “<strong>Solids</strong> keep fixed shape and volume; <strong>liquids</strong> keep fixed volume while flowing to match the bottom of their container; <strong>gases</strong> expand to fill any space.”`,
              chips: ['Fixed shape & vol: Solid', 'Fixed vol only: Liquid', 'Fills space: Gas'],
              svg: `<svg viewBox="0 0 380 140">
                <rect width="380" height="140" rx="8" fill="#f8fafc"/>
                <rect x="20" y="25" width="102" height="90" rx="6" fill="#fef3c7" stroke="#b45309"/><text x="71" y="68" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">SOLID</text><text x="71" y="88" text-anchor="middle" font-size="10" fill="#451a03">Fixed Shape & Vol</text>
                <rect x="139" y="25" width="102" height="90" rx="6" fill="#dbeafe" stroke="#1d4ed8"/><text x="190" y="68" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">LIQUID</text><text x="190" y="88" text-anchor="middle" font-size="10" fill="#1e40af">Flows · Fixed Vol</text>
                <rect x="258" y="25" width="102" height="90" rx="6" fill="#dcfce7" stroke="#16a34a"/><text x="309" y="68" text-anchor="middle" font-size="12" font-weight="bold" fill="#166534">GAS</text><text x="309" y="88" text-anchor="middle" font-size="10" fill="#14532d">Fills Whole Space</text>
              </svg>`
            };
          }
        },
        {
          tab: '2 · Particles',
          heading: 'Same tiny particles moving at different speeds',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “Remember our Golden Rule: heating speeds particles up and pushes them further apart, while cooling slows them down. Individual particles NEVER melt or grow!”`,
              chips: ['Heat → faster movement', '0 °C melt · 100 °C boil plateau'],
              svg: `<svg viewBox="0 0 380 140">
                <rect width="380" height="140" rx="8" fill="#0f2330"/>
                <text x="190" y="56" text-anchor="middle" font-size="13" font-weight="bold" fill="#fef3c7">Vibrate (Solid) ⇄ Slide (Liquid) ⇄ Bounce (Gas)</text>
                <text x="190" y="86" text-anchor="middle" font-size="11.5" fill="#7dd3fc">Particle size stays 100% identical across all states!</text>
              </svg>`
            };
          }
        },
        {
          tab: '3 · Physical Separation',
          heading: 'Same substance · Recoverable (Reversible)',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “Melting wax, dissolving salt, evaporating seawater, and condensing fresh water drops are ALL <strong>physical changes</strong>—nothing new is formed and mass stays conserved!”`,
              chips: ['No new substance', 'Salt stays dissolved (112 g)', 'Reversible'],
              svg: `<svg viewBox="0 0 380 140">
                <rect width="380" height="140" rx="8" fill="#f0f9ff"/>
                <text x="190" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#0369a1">Wax Melt ⇄ Wax Solid · Seawater ⇄ Pure Water + Salt</text>
                <text x="190" y="86" text-anchor="middle" font-size="11" fill="#1e293b">Particles keep their identity — easy to reverse by cooling!</text>
              </svg>`
            };
          }
        },
        {
          tab: '4 · Chemical Reactions',
          heading: 'Particles rearrange into permanent new products',
          render() {
            return {
              textHTML: `<strong>Arthur:</strong> “Burning wood into ash + smoke, cooking raw egg white solid, rusting iron knives, and lime + baking soda creating CO₂ are <strong>irreversible chemical reactions</strong>!”`,
              chips: ['New products formed', 'Clues: heat/light/gas/colour', 'Irreversible'],
              svg: `<svg viewBox="0 0 380 140">
                <rect width="380" height="140" rx="8" fill="#fef2f2"/>
                <text x="190" y="58" text-anchor="middle" font-size="13" font-weight="bold" fill="#991b1b">Cooking Egg · Iron Rusting · Burning Wood · Baking Fizz</text>
                <text x="190" y="86" text-anchor="middle" font-size="11" fill="#7f1d1d">Reactants form brand-new products that cannot un-react by cooling!</text>
              </svg>`
            };
          }
        }
      ]
    }, { store, onUpdate });
  }

  /* ---- Build Challenge Reference Blueprints (Chapters 0–7) ---- */
  function renderBlueprint(id, st = {}) {
    if (id === 'ch0_fieldcard') {
      const pOk = st.particles === 'same_faster';
      const sOk = st.states === 'shape_only';
      const cOk = st.changes === 'new_substances';
      return `<div class="bp-cap">📐 Reference Diagram: Arthur's 3-Rule Chemistry Starter Card</div>
      <svg viewBox="0 0 460 190" role="img" aria-label="Chapter 0 chemistry starter reference blueprint">
        <rect width="460" height="190" rx="8" fill="#162936"/>
        <rect x="18" y="18" width="132" height="154" rx="8" fill="#1e3a4c" stroke="${pOk ? '#22c55e' : '#d4a64a'}" stroke-width="2.5"/>
        <rect x="164" y="18" width="132" height="154" rx="8" fill="#1e3a4c" stroke="${sOk ? '#22c55e' : '#d4a64a'}" stroke-width="2.5"/>
        <rect x="310" y="18" width="132" height="154" rx="8" fill="#1e3a4c" stroke="${cOk ? '#22c55e' : '#d4a64a'}" stroke-width="2.5"/>
        <text x="84" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde047">1. Particle Rule</text>
        <circle cx="62" cy="82" r="10" fill="#3a9bdc" stroke="#fff" stroke-width="1.5"/>
        <circle cx="104" cy="82" r="10" fill="#3a9bdc" stroke="#fff" stroke-width="1.5"/>
        <line x1="76" y1="82" x2="90" y2="82" stroke="#93c5fd" stroke-width="2"/>
        <text x="84" y="120" text-anchor="middle" font-size="9.5" fill="#e2e8f0">Same size always</text>
        <text x="84" y="136" text-anchor="middle" font-size="9.5" fill="#e2e8f0">Heat = faster +</text>
        <text x="84" y="150" text-anchor="middle" font-size="9.5" fill="#93c5fd">wider spacing</text>

        <text x="230" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde047">2. States Rule</text>
        <rect x="184" y="56" width="24" height="36" rx="3" fill="none" stroke="#94a3b8" stroke-width="2"/>
        <rect x="187" y="70" width="18" height="20" fill="#38bdf8"/>
        <rect x="220" y="72" width="60" height="20" rx="3" fill="none" stroke="#94a3b8" stroke-width="2"/>
        <rect x="223" y="81" width="54" height="9" fill="#38bdf8"/>
        <text x="230" y="120" text-anchor="middle" font-size="9.5" fill="#e2e8f0">Solid: fixed shape/vol</text>
        <text x="230" y="136" text-anchor="middle" font-size="9.5" fill="#e2e8f0">Liquid: fixed vol</text>
        <text x="230" y="150" text-anchor="middle" font-size="9.5" fill="#93c5fd">Gas: fills space</text>

        <text x="376" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde047">3. Changes Rule</text>
        <rect x="330" y="56" width="92" height="22" rx="4" fill="#14532d" stroke="#22c55e"/>
        <text x="376" y="71" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#bbf7d0">Physical: Undoable</text>
        <rect x="330" y="86" width="92" height="22" rx="4" fill="#7f1d1d" stroke="#ef4444"/>
        <text x="376" y="101" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#fecaca">Chemical: New!</text>
        <text x="376" y="132" text-anchor="middle" font-size="9.5" fill="#e2e8f0">Physical = same stuff</text>
        <text x="376" y="148" text-anchor="middle" font-size="9.5" fill="#93c5fd">Chemical = new product</text>
      </svg>`;
    }

    if (id === 'ch1_shelter') {
      const hasFrame = st.frame === 'driftwood';
      const hasRoof = st.roof === 'palm';
      const hasShade = st.foodSpot === 'shade';
      return `<div class="bp-cap">📐 Reference Blueprint: Shaded Driftwood Beach Shelter (Keep Structure Solid & Supplies Cool)</div>
      <svg viewBox="0 0 460 215" role="img" aria-label="Shelter reference blueprint">
        <rect width="460" height="215" rx="8" fill="#e6f4fa"/>
        <circle cx="404" cy="40" r="20" fill="#fde047" stroke="#d97706" stroke-width="2"/>
        <text x="404" y="72" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#b45309">38 °C Sun</text>
        <rect x="0" y="166" width="460" height="49" fill="#ecd59a"/>
        <!-- Driftwood Poles -->
        <rect x="115" y="72" width="14" height="98" fill="${hasFrame ? '#7c4527' : '#94a3b8'}" stroke="#1e2420" stroke-width="2"/>
        <rect x="278" y="72" width="14" height="98" fill="${hasFrame ? '#7c4527' : '#94a3b8'}" stroke="#1e2420" stroke-width="2"/>
        <!-- Overlapping Palm Roof -->
        <polygon points="82,76 204,28 328,76" fill="${hasRoof ? '#2e7d47' : '#cbd5e1'}" stroke="#1e2420" stroke-width="2.5"/>
        <line x1="120" y1="62" x2="204" y2="30" stroke="#1e2420" stroke-width="1.5"/>
        <line x1="288" y1="62" x2="204" y2="30" stroke="#1e2420" stroke-width="1.5"/>
        <!-- Cool Shaded Snack Shelf -->
        <rect x="148" y="122" width="110" height="10" rx="2" fill="#8b5a2b" stroke="#1e2420" stroke-width="1.5"/>
        <rect x="166" y="106" width="32" height="16" rx="2" fill="${hasShade ? '#5c3818' : '#cbd5e1'}" stroke="#1e2420" stroke-width="1.5"/>
        <text x="204" y="152" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#1e293b">20 °C Shade Shelf</text>
        <!-- Callout Lines -->
        <text x="12" y="24" font-size="10.5" font-weight="bold" fill="#14532d">Sloped Waterproof Roof</text>
        <line x1="92" y1="28" x2="146" y2="52" stroke="#14532d" stroke-width="1.5"/>
        <text x="12" y="128" font-size="10.5" font-weight="bold" fill="#5c3818">Solid Poles</text>
        <line x1="74" y1="124" x2="112" y2="120" stroke="#5c3818" stroke-width="1.5"/>
      </svg>`;
    }

    if (id === 'ch2_guide') {
      const sOk = st.solid === 'tight_vibrate';
      const lOk = st.liquid === 'close_slide';
      const gOk = st.gas === 'far_fast';
      return `<div class="bp-cap">📐 Reference Diagram: Arthur's 3-Panel Camp Particle Field Guide</div>
      <svg viewBox="0 0 460 190" role="img" aria-label="Particle guide reference blueprint">
        <rect width="460" height="190" rx="8" fill="#162936"/>
        <rect x="18" y="18" width="132" height="154" rx="8" fill="#1e3a4c" stroke="${sOk ? '#22c55e' : '#d4a64a'}" stroke-width="2.5"/>
        <text x="84" y="40" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#fef3c7">1 · SOLID (Ice)</text>
        <circle cx="58" cy="80" r="7" fill="#3a9bdc"/><circle cx="76" cy="80" r="7" fill="#3a9bdc"/><circle cx="94" cy="80" r="7" fill="#3a9bdc"/><circle cx="112" cy="80" r="7" fill="#3a9bdc"/>
        <circle cx="58" cy="98" r="7" fill="#3a9bdc"/><circle cx="76" cy="98" r="7" fill="#3a9bdc"/><circle cx="94" cy="98" r="7" fill="#3a9bdc"/><circle cx="112" cy="98" r="7" fill="#3a9bdc"/>
        <text x="84" y="152" text-anchor="middle" font-size="10" fill="#cbd5e1">Fixed rows · Vibrate</text>

        <rect x="164" y="18" width="132" height="154" rx="8" fill="#1e3a4c" stroke="${lOk ? '#22c55e' : '#d4a64a'}" stroke-width="2.5"/>
        <text x="230" y="40" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#fef3c7">2 · LIQUID (Water)</text>
        <circle cx="192" cy="116" r="7" fill="#3a9bdc"/><circle cx="212" cy="110" r="7" fill="#3a9bdc"/><circle cx="232" cy="118" r="7" fill="#3a9bdc"/><circle cx="252" cy="112" r="7" fill="#3a9bdc"/><circle cx="268" cy="118" r="7" fill="#3a9bdc"/>
        <circle cx="204" cy="96" r="7" fill="#3a9bdc"/><circle cx="226" cy="98" r="7" fill="#3a9bdc"/><circle cx="248" cy="94" r="7" fill="#3a9bdc"/>
        <text x="230" y="152" text-anchor="middle" font-size="10" fill="#cbd5e1">Close · Slide freely</text>

        <rect x="310" y="18" width="132" height="154" rx="8" fill="#1e3a4c" stroke="${gOk ? '#22c55e' : '#d4a64a'}" stroke-width="2.5"/>
        <text x="376" y="40" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#fef3c7">3 · GAS (Steam)</text>
        <circle cx="334" cy="64" r="7" fill="#3a9bdc"/><circle cx="404" cy="70" r="7" fill="#3a9bdc"/><circle cx="364" cy="98" r="7" fill="#3a9bdc"/><circle cx="422" cy="120" r="7" fill="#3a9bdc"/><circle cx="338" cy="126" r="7" fill="#3a9bdc"/>
        <text x="376" y="152" text-anchor="middle" font-size="10" fill="#cbd5e1">Far apart · Fast</text>
      </svg>`;
    }

    if (id === 'ch3_still') {
      return `<div class="bp-cap">📐 Reference Blueprint: Beach Solar Still & Recycled Wax Candle Mould</div>
      <svg viewBox="0 0 460 205" role="img" aria-label="Solar still reference blueprint">
        <rect width="460" height="205" rx="8" fill="#eef9ff"/>
        <circle cx="52" cy="36" r="16" fill="#fde047" stroke="#d97706" stroke-width="2"/>
        <polygon points="36,168 62,102 316,102 342,168" fill="#e5d09c" stroke="#78350f" stroke-width="2"/>
        <rect x="76" y="122" width="224" height="38" fill="#1e293b"/>
        <rect x="80" y="136" width="72" height="22" fill="#0284c7" opacity="0.85"/>
        <rect x="224" y="136" width="72" height="22" fill="#0284c7" opacity="0.85"/>
        <rect x="154" y="122" width="68" height="36" rx="3" fill="#fef3c7" stroke="#78350f" stroke-width="2"/>
        <text x="188" y="144" text-anchor="middle" font-size="10" font-weight="bold" fill="#0369a1">Catch Cup</text>
        <text x="116" y="151" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#ffffff">Seawater</text>
        <line x1="60" y1="68" x2="188" y2="90" stroke="#0284c7" stroke-width="3"/>
        <line x1="316" y1="68" x2="188" y2="90" stroke="#0284c7" stroke-width="3"/>
        <circle cx="188" cy="84" r="6" fill="#475569"/>
        <circle cx="188" cy="104" r="3.5" fill="#0284c7"/>
        <text x="188" y="54" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0c4a6e">Clear Sheet + Centre Pebble</text>
        <text x="188" y="182" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#1e293b">Dark Pit Liner (keeps seawater in)</text>
        <!-- Wax Mould on side -->
        <rect x="356" y="102" width="84" height="66" rx="8" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/>
        <rect x="380" y="116" width="36" height="40" rx="4" fill="#facc15" stroke="#854d0e" stroke-width="2"/>
        <text x="398" y="92" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#854d0e">Wax Mould</text>
        <text x="398" y="182" text-anchor="middle" font-size="10" font-weight="bold" fill="#854d0e">Melt → Pour → Cool</text>
      </svg>`;
    }

    if (id === 'ch4_fire') {
      return `<div class="bp-cap">📐 Reference Blueprint: Stone Fire Pit (Oxygen Airflow) & Covered Dry Tool Rack</div>
      <svg viewBox="0 0 460 195" role="img" aria-label="Fire pit and tool rack blueprint">
        <rect width="460" height="195" rx="8" fill="#f8fafc"/>
        <!-- Fire Pit Left -->
        <rect x="18" y="18" width="230" height="158" rx="8" fill="#fff7ed" stroke="#d97706" stroke-width="2"/>
        <polygon points="133,52 104,118 162,118" fill="#f97316"/>
        <polygon points="133,72 118,118 148,118" fill="#fde047"/>
        <line x1="94" y1="126" x2="172" y2="104" stroke="#7c4527" stroke-width="7" stroke-linecap="round"/>
        <line x1="94" y1="104" x2="172" y2="126" stroke="#7c4527" stroke-width="7" stroke-linecap="round"/>
        <circle cx="80" cy="134" r="10" fill="#64748b"/><circle cx="106" cy="138" r="10" fill="#475569"/><circle cx="133" cy="138" r="10" fill="#64748b"/><circle cx="160" cy="138" r="10" fill="#475569"/><circle cx="186" cy="134" r="10" fill="#64748b"/>
        <text x="133" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#9a3412">River Stone Ring + Open Air Gaps (O₂)</text>
        <text x="133" y="164" text-anchor="middle" font-size="10" font-weight="bold" fill="#7c2d12">Dry Stacked Logs</text>
        <!-- Dry Rack Right -->
        <rect x="264" y="18" width="178" height="158" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
        <polygon points="282,58 353,34 424,58" fill="#2e7d47"/>
        <polygon points="312,96 394,96 382,110 312,110" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
        <rect x="292" y="97" width="20" height="12" fill="#78350f"/>
        <text x="353" y="142" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#166534">Dry Sheltered Rack</text>
        <text x="353" y="158" text-anchor="middle" font-size="10" fill="#14532d">No Saltwater = No Rust</text>
      </svg>`;
    }

    if (id === 'ch5_oven') {
      return `<div class="bp-cap">📐 Reference Blueprint: Fired Riverbank Clay Oven with Top Chimney Vent</div>
      <svg viewBox="0 0 460 195" role="img" aria-label="Clay bread oven blueprint">
        <rect width="460" height="195" rx="8" fill="#fffbeb"/>
        <path d="M 110 156 Q 110 44 230 44 Q 350 44 350 156 Z" fill="#c2410c" stroke="#451a03" stroke-width="3"/>
        <rect x="214" y="24" width="32" height="26" fill="#9a3412" stroke="#451a03" stroke-width="2"/>
        <path d="M 230 22 L 230 8" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="3 2"/>
        <text x="230" y="19" font-size="10.5" font-weight="bold" fill="#7c2d12" text-anchor="start">  Chimney Vent (O₂ airflow)</text>
        <path d="M 185 156 L 185 104 Q 230 82 275 104 L 275 156 Z" fill="#292524"/>
        <ellipse cx="230" cy="140" rx="28" ry="13" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
        <text x="230" y="144" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#451a03">CO₂ Bread</text>
        <text x="64" y="96" font-size="10.5" font-weight="bold" fill="#7c2d12">Fired Clay + Sand</text>
        <line x1="112" y1="92" x2="145" y2="92" stroke="#7c2d12" stroke-width="1.5"/>
        <text x="230" y="178" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#451a03">Fired brick stays waterproof & holds 180 °C oven heat</text>
      </svg>`;
    }

    if (id === 'ch6_multistill') {
      return `<div class="bp-cap">📐 Reference Blueprint: High-Yield Wide-Tray Still (≥ 250 mL/day)</div>
      <svg viewBox="0 0 460 195" role="img" aria-label="High-yield multi-stage still blueprint">
        <rect width="460" height="195" rx="8" fill="#f0f9ff"/>
        <rect x="44" y="140" width="290" height="22" rx="4" fill="#64748b"/>
        <rect x="64" y="122" width="250" height="18" fill="#0f172a" stroke="#1e293b" stroke-width="2"/>
        <rect x="68" y="125" width="242" height="10" fill="#0284c7"/>
        <polygon points="50,90 189,44 328,90 318,96 189,54 60,96" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/>
        <text x="189" y="34" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0369a1">Cooled Dual Clear Lid (Leaf-Shaded Condensation)</text>
        <text x="189" y="114" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0f172a">Wide 90 cm² Black Tray in Sheltered Sun</text>
        <rect x="356" y="88" width="68" height="74" rx="6" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
        <rect x="360" y="106" width="60" height="52" fill="#38bdf8" opacity="0.65"/>
        <text x="390" y="138" text-anchor="middle" font-size="11" font-weight="bold" fill="#0c4a6e">≥250 mL</text>
        <text x="390" y="180" text-anchor="middle" font-size="10" font-weight="bold" fill="#0369a1">Catch Jug</text>
      </svg>`;
    }

    return `<div class="bp-cap">📐 Reference Blueprint: High-Cliff Rescue Smoke & Signal Beacon</div>
    <svg viewBox="0 0 460 195" role="img" aria-label="Cliffside rescue signal beacon blueprint">
      <rect width="460" height="195" rx="8" fill="#1e293b"/>
      <rect x="0" y="142" width="460" height="53" fill="#0c4a6e"/>
      <polygon points="18,162 44,96 208,96 232,162" fill="#475569" stroke="#94a3b8" stroke-width="2"/>
      <rect x="84" y="80" width="84" height="16" rx="3" fill="#64748b"/>
      <polygon points="126,28 100,80 152,80" fill="#f97316"/>
      <polygon points="126,46 112,80 140,80" fill="#fde047"/>
      <path d="M 102 36 Q 126 18 150 36" stroke="#86efac" stroke-width="5" fill="none"/>
      <circle cx="126" cy="18" r="10" fill="#cbd5e1" opacity="0.75"/>
      <text x="126" y="128" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#f8fafc">High Stone Cliff + Dry Logs</text>
      <text x="278" y="34" font-size="10.5" font-weight="bold" fill="#86efac">Green Leaves → Thick Smoke Signal</text>
      <!-- Coastguard Boat -->
      <polygon points="318,136 420,136 408,150 330,150" fill="#f8fafc"/>
      <rect x="350" y="122" width="38" height="14" fill="#ef4444"/>
      <text x="369" y="114" text-anchor="middle" font-size="10" font-weight="bold" fill="#fde047">Coastguard Rescue</text>
    </svg>`;
  }

  STR.teach = {
    renderLeoLesson,
    ch1Basics,
    ch2Particles,
    ch2HeatingCurve,
    ch3Dissolving,
    ch4Clues,
    ch5FizzVars,
    ch6FairRate,
    ch7Recap
  };
  STR.blueprints = { render: renderBlueprint };
})(window);
