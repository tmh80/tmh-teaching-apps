/* ==========================================================================
   Case File: The Poisoned River — Interactive Lab Briefings (Dr. Elena Vance)
   & Labeled Reference Blueprints
   Teach-Before-Doing interactive Part 1 lessons for all 7 chapters + Side File,
   plus crisp SVG reference blueprints for every Solve & Evidence stage.
   Zero external URLs or xmlns links so offline checks & SVG glossary stay clean.
   Exposes window.RIV.teach & window.RIV.blueprints
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};

  function renderVanceLesson(host, opts) {
    const store = opts.store;
    const steps = opts.steps || [];
    const key = `vance.${opts.id}`;
    const saved = store.get(key, { seen: [0] });
    const seen = new Set(Array.isArray(saved.seen) ? saved.seen : [0]);
    let cur = 0;

    function save() {
      store.set(key, { seen: [...seen] });
      if (opts.onExplore && seen.size === steps.length) opts.onExplore();
    }

    function draw() {
      const s = steps[cur] || steps[0];
      const info = typeof s.render === 'function' ? s.render() : s;
      host.innerHTML = `
        <div class="vance-lesson" id="vance-${opts.id}">
          <div class="vance-head">
            <div style="display:flex;align-items:center;gap:10px">
              <div style="width:40px;height:40px;border-radius:8px;overflow:hidden;border:1.5px solid #67e8f9;flex-shrink:0">
                ${RIV.art ? RIV.art.portraitSVG('vance', 'teach') : ''}
              </div>
              <div>
                <div style="font-weight:800;font-size:.98rem">Part 1 · Dr. Elena Vance's Lab Briefing</div>
                <div style="font-size:.82rem;opacity:.92">${WAB.core.esc(opts.subtitle || 'Explore each concept tab before testing samples.')}</div>
              </div>
            </div>
            <span class="sh-pill ${seen.size >= steps.length ? 'done' : 'info'}">${seen.size} of ${steps.length} studied</span>
          </div>
          <div class="vance-body">
            <div class="vance-tabs">
              ${steps.map((st, i) => `
                <button type="button" class="vance-tab ${i === cur ? 'on' : ''}" data-vt="${i}">
                  ${seen.has(i) ? '✓ ' : ''}${WAB.core.esc(st.tab)}
                </button>`).join('')}
            </div>
            <div class="vance-grid">
              <div>
                <div style="font-weight:800;font-size:1.02rem;margin-bottom:6px">${WAB.core.esc(s.title)}</div>
                <div style="line-height:1.55;margin-bottom:8px">${info.textHTML || ''}</div>
                ${info.chips ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${info.chips.map(c => `<span class="sh-pill done">${WAB.core.esc(c)}</span>`).join('')}</div>` : ''}
              </div>
              <div class="vance-svg-wrap">${info.svgHTML || ''}</div>
            </div>
          </div>
        </div>`;

      host.querySelectorAll('[data-vt]').forEach(b => b.addEventListener('click', () => {
        cur = Number(b.dataset.vt);
        seen.add(cur);
        save();
        draw();
      }));
    }
    draw();
  }

  function ch1MatterClasses(host, store) {
    renderVanceLesson(host, {
      id: 'ch1_matter',
      store,
      subtitle: 'Tap Element, Compound, and Mixture to see how particles are bonded.',
      steps: [
        {
          tab: '1 · Pure Element',
          title: 'Only ONE Type of Atom',
          textHTML: 'An <strong>element</strong> is a pure substance made of only one kind of atom — whether single atoms packed in metal (like copper <strong>Cu</strong>) or identical bonded pairs (like oxygen gas <strong>O₂</strong>).',
          chips: ['1 atom type only', 'Pure substance', 'Cannot split chemically'],
          svgHTML: `<svg viewBox="0 0 360 190" role="img" aria-label="Pure Element copper atoms vs oxygen molecules">
            <rect width="360" height="190" rx="8" fill="#f8fafc"/>
            <rect x="12" y="14" width="160" height="142" rx="8" fill="#0f172a"/>
            <text x="92" y="34" text-anchor="middle" font-size="11" font-weight="bold" fill="#fdba74">Copper Metal (Cu)</text>
            ${[0,1,2].map(r=>[0,1,2,3].map(c=>`<circle cx="${52+c*26}" cy="${68+r*26}" r="10" fill="#ea580c" stroke="#fed7aa" stroke-width="1.5"/>`).join('')).join('')}
            <rect x="188" y="14" width="160" height="142" rx="8" fill="#0f172a"/>
            <text x="268" y="34" text-anchor="middle" font-size="11" font-weight="bold" fill="#fca5a5">Oxygen Gas (O₂)</text>
            ${[[236,68],[296,92],[244,126],[304,64]].map(([x,y])=>`
              <circle cx="${x-8}" cy="${y}" r="8" fill="#ef4444" stroke="#fee2e2" stroke-width="1.5"/>
              <circle cx="${x+8}" cy="${y}" r="8" fill="#ef4444" stroke="#fee2e2" stroke-width="1.5"/>`).join('')}
            <text x="180" y="178" text-anchor="middle" font-size="11" font-weight="bold" fill="#0e7490">Same colour &amp; atom kind everywhere = Pure Element</text>
          </svg>`
        },
        {
          tab: '2 · Pure Compound',
          title: '2+ Different Atoms Chemically Bonded',
          textHTML: 'A <strong>compound</strong> is still a pure substance, but each unit contains two or more <em>different</em> elements chemically bonded in a fixed ratio (like <strong>H₂O</strong> or farm nitrate fertiliser).',
          chips: ['Fixed ratio', 'Chemically bonded', 'Uniform units throughout'],
          svgHTML: `<svg viewBox="0 0 360 190" role="img" aria-label="Pure Compound H2O and Fertiliser units">
            <rect width="360" height="190" rx="8" fill="#f8fafc"/>
            <rect x="16" y="14" width="328" height="142" rx="8" fill="#0f172a"/>
            <text x="180" y="36" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#67e8f9">Identical H₂O Compound Molecules (Fixed 2:1 Ratio)</text>
            ${[[76,74],[164,66],[252,78],[116,122],[214,124],[294,118]].map(([x,y])=>`
              <circle cx="${x}" cy="${y}" r="11" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>
              <circle cx="${x-12}" cy="${y+9}" r="6.5" fill="#f8fafc" stroke="#94a3b8"/>
              <circle cx="${x+12}" cy="${y+9}" r="6.5" fill="#f8fafc" stroke="#94a3b8"/>`).join('')}
            <text x="180" y="178" text-anchor="middle" font-size="11" font-weight="bold" fill="#0e7490">Every molecule matches 2 H bonded to 1 O = Pure Compound</text>
          </svg>`
        },
        {
          tab: '3 · Mixture',
          title: 'Unbonded Substances Together',
          textHTML: 'A <strong>mixture</strong> combines two or more elements or compounds side by side <em>without</em> chemical bonds. Our Silver River water holds H₂O, copper specks, and green dye — separable by physical methods!',
          chips: ['Not bonded', 'Variable ratio', 'Physically separable'],
          svgHTML: `<svg viewBox="0 0 360 190" role="img" aria-label="Mixture showing unbonded H2O, Cu, and dye particles">
            <rect width="360" height="190" rx="8" fill="#f8fafc"/>
            <rect x="16" y="14" width="328" height="142" rx="8" fill="#0f172a"/>
            <text x="180" y="36" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#86efac">Silver River Sample = Unbonded Mixture</text>
            ${[[74,76],[168,112],[252,68]].map(([x,y])=>`
              <circle cx="${x}" cy="${y}" r="9" fill="#ef4444"/><circle cx="${x-10}" cy="${y+8}" r="5.5" fill="#fff"/><circle cx="${x+10}" cy="${y+8}" r="5.5" fill="#fff"/>`).join('')}
            <circle cx="118" cy="126" r="10" fill="#ea580c" stroke="#fed7aa" stroke-width="1.5"/>
            <circle cx="294" cy="122" r="10" fill="#ea580c" stroke="#fed7aa" stroke-width="1.5"/>
            <circle cx="136" cy="68" r="8" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.5"/>
            <circle cx="212" cy="82" r="8" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.5"/>
            <circle cx="292" cy="74" r="8" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.5"/>
            <text x="180" y="178" text-anchor="middle" font-size="11" font-weight="bold" fill="#0e7490">Different unbonded particles mixed physically = Mixture</text>
          </svg>`
        }
      ]
    });
  }

  function ch2MixtureTypes(host, store) {
    renderVanceLesson(host, {
      id: 'ch2_mixtures',
      store,
      subtitle: 'Compare Solution vs. Suspension vs. Colloid vs. Alloy before testing river vials.',
      steps: [
        {
          tab: '1 · Solution',
          title: 'Dissolved Uniform Mixture (No Beam Scatter)',
          textHTML: 'In a <strong>solution</strong> (like green dye dissolved in river water), solute particles are too tiny (&lt;1 nm) to settle out or scatter light — a laser beam passes straight through invisibly!',
          chips: ['Stays mixed forever', 'Passes filter paper', 'Zero Tyndall beam'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="65" y="28" width="230" height="118" rx="10" fill="#0f293a" stroke="#06b6d4" stroke-width="2.5"/>
            <line x1="20" y1="88" x2="340" y2="88" stroke="#fde047" stroke-width="2" stroke-dasharray="4 5" opacity="0.45"/>
            ${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${90+i*25}" cy="${58+((i*37)%68)}" r="4" fill="#22c55e"/>`).join('')}
            <text x="180" y="166" text-anchor="middle" font-size="11" font-weight="bold" fill="#67e8f9">Tiny dissolved dye particles — Beam UNSEEN inside liquid</text>
          </svg>`
        },
        {
          tab: '2 · Suspension',
          title: 'Heavy Undissolved Grains Settle Out',
          textHTML: 'A <strong>suspension</strong> (like construction mud runoff) has large insoluble grains (&gt;1000 nm). They make water cloudy, block/scatter light at first, and <strong>settle to the bottom</strong> when left standing.',
          chips: ['Heterogeneous', 'Settles in minutes', 'Trapped by filter paper'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="65" y="28" width="230" height="118" rx="10" fill="#291d14" stroke="#f59e0b" stroke-width="2.5"/>
            ${[0,1,2,3,4,5,6,7,8].map(i=>`<circle cx="${86+i*24}" cy="${128+(i%2)*8}" r="7.5" fill="#92400e" stroke="#fde68a"/>`).join('')}
            <text x="180" y="76" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde68a">Heavy silt sinks to bottom (sediment layer)</text>
            <text x="180" y="166" text-anchor="middle" font-size="11" font-weight="bold" fill="#fbbf24">Large insoluble grains settle cleanly by gravity</text>
          </svg>`
        },
        {
          tab: '3 · Colloid (Tyndall Effect)',
          title: 'Medium Droplets Float & Scatter Laser Light',
          textHTML: 'A <strong>colloid</strong> (milk or soap droplets in water) has medium-sized particles (1–1000 nm): light enough to <strong>never settle</strong>, yet large enough to scatter a bright laser path called the <strong>Tyndall effect</strong>!',
          chips: ['Never settles', 'Bright Tyndall cone', 'Medium particles'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="65" y="28" width="230" height="118" rx="10" fill="#1e293b" stroke="#fde047" stroke-width="2.5"/>
            <rect x="65" y="78" width="230" height="22" fill="#fde047" opacity="0.28"/>
            <line x1="20" y1="89" x2="340" y2="89" stroke="#fde047" stroke-width="4.5"/>
            ${[0,1,2,3,4,5,6].map(i=>`<circle cx="${90+i*28}" cy="${60+((i*29)%62)}" r="6" fill="#fef08a"/>`).join('')}
            <text x="180" y="166" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde047">Tyndall Effect: glowing visible beam + stays suspended</text>
          </svg>`
        },
        {
          tab: '4 · Alloy',
          title: 'Solid Solution of Two or More Metals',
          textHTML: 'An <strong>alloy</strong> (like brass pipe fittings = copper + zinc) is a uniform solid mixture of metals melted together and cooled — stronger and harder than pure copper alone.',
          chips: ['Solid mixture', 'Metal + metal', 'Unbonded atoms'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="65" y="28" width="230" height="118" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2.5"/>
            ${[0,1,2].map(r=>[0,1,2,3,4,5].map(c=>`<circle cx="${95+c*34}" cy="${56+r*30}" r="10.5" fill="${(r+c)%3===0?'#94a3b8':'#d97706'}" stroke="#fef3c7"/>`).join('')).join('')}
            <text x="180" y="166" text-anchor="middle" font-size="11" font-weight="bold" fill="#cbd5e1">Brass Alloy: Copper + Zinc mixed throughout a solid</text>
          </svg>`
        }
      ]
    });
  }

  function ch3SolubilityGuide(host, store) {
    renderVanceLesson(host, {
      id: 'ch3_solubility',
      store,
      subtitle: 'Learn how cooling a warm saturated solution forces extra solute out as crystals.',
      steps: [
        {
          tab: '1 · Below vs On Curve',
          title: 'Unsaturated vs Saturated Solution',
          textHTML: 'Any point <strong>on</strong> the solubility curve is <strong>saturated</strong> (holding maximum solute at that temperature). Points <strong>below</strong> the curve are <strong>unsaturated</strong> (more solid can still dissolve).',
          chips: ['On line = Saturated', 'Below line = Unsaturated', 'Measured per 100 g water'],
          svgHTML: `<svg viewBox="0 0 360 185"><rect width="360" height="185" rx="8" fill="#f8fafc"/>
            <line x1="48" y1="145" x2="325" y2="145" stroke="#0f172a" stroke-width="2"/>
            <line x1="48" y1="145" x2="48" y2="20" stroke="#0f172a" stroke-width="2"/>
            <path d="M52 128 Q180 112 315 32" fill="none" stroke="#0891b2" stroke-width="3.5"/>
            <circle cx="220" cy="78" r="6" fill="#d97706"/><text x="230" y="76" font-size="10.5" font-weight="bold" fill="#b45309">On Curve = Saturated</text>
            <circle cx="220" cy="118" r="6" fill="#16a34a"/><text x="230" y="122" font-size="10.5" font-weight="bold" fill="#15803d">Below = Unsaturated</text>
            <text x="186" y="170" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0f172a">Temperature (°C) →</text>
          </svg>`
        },
        {
          tab: '2 · Cooling = Crystals',
          title: 'How Crystallization Happens When Cooling',
          textHTML: 'If warm laundry outflow dissolves <strong>48 g</strong> at 50 °C and cools to 15 °C where solubility drops to <strong>18 g</strong>, the extra <strong>48 − 18 = 30 g</strong> can no longer fit between water particles and forms solid crystals!',
          chips: ['Mass crystals = Hot limit − Cold limit', 'Cold holds less', 'Physical separation'],
          svgHTML: `<svg viewBox="0 0 360 185"><rect width="360" height="185" rx="8" fill="#f8fafc"/>
            <line x1="48" y1="145" x2="325" y2="145" stroke="#0f172a" stroke-width="2"/>
            <line x1="48" y1="145" x2="48" y2="20" stroke="#0f172a" stroke-width="2"/>
            <path d="M52 128 Q180 112 315 32" fill="none" stroke="#0891b2" stroke-width="3.5"/>
            <circle cx="278" cy="54" r="6" fill="#dc2626"/>
            <circle cx="132" cy="116" r="6" fill="#0891b2"/>
            <line x1="278" y1="54" x2="132" y2="54" stroke="#dc2626" stroke-dasharray="4 3" stroke-width="2"/>
            <line x1="132" y1="54" x2="132" y2="116" stroke="#16a34a" stroke-width="3"/>
            <text x="195" y="47" text-anchor="middle" font-size="10" font-weight="bold" fill="#dc2626">Cools 50 °C → 15 °C</text>
            <text x="206" y="92" font-size="10.5" font-weight="bold" fill="#15803d">30 g Crystals Precipitate!</text>
            <text x="186" y="170" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0f172a">Drop in Solubility = Mass Crystallized</text>
          </svg>`
        }
      ]
    });
  }

  function ch4SeparationRfGuide(host, store) {
    renderVanceLesson(host, {
      id: 'ch4_rf',
      store,
      subtitle: 'Master physical separation tools and how Rf = spot distance ÷ solvent front works.',
      steps: [
        {
          tab: '1 · Separation Toolkit',
          title: 'Match Each Technique to Particle Property',
          textHTML: 'Pick the right separator: <strong>Magnetism</strong> pulls magnetic metals; <strong>Filtration</strong> traps insoluble solids (residue) while passing liquid/solution (filtrate); <strong>Evaporation/Distillation</strong> recovers dissolved solvent; <strong>Chromatography</strong> splits soluble dyes.',
          chips: ['Magnet = iron/steel', 'Filter = insoluble grains', 'Distillation = collects liquid'],
          svgHTML: `<svg viewBox="0 0 360 185"><rect width="360" height="185" rx="8" fill="#f8fafc"/>
            <rect x="14" y="20" width="98" height="135" rx="8" fill="#0f172a"/>
            <text x="63" y="42" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#f59e0b">1. Magnet</text>
            <text x="63" y="88" text-anchor="middle" font-size="10" fill="#f8fafc">Pulls iron/steel</text>
            <text x="63" y="106" text-anchor="middle" font-size="9.5" fill="#94a3b8">(leaves copper!)</text>
            <rect x="128" y="20" width="104" height="135" rx="8" fill="#0f172a"/>
            <text x="180" y="42" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#06b6d4">2. Filter Paper</text>
            <text x="180" y="88" text-anchor="middle" font-size="10" fill="#f8fafc">Traps Cu flakes</text>
            <text x="180" y="106" text-anchor="middle" font-size="9.5" fill="#67e8f9">Filtrate passes</text>
            <rect x="248" y="20" width="98" height="135" rx="8" fill="#0f172a"/>
            <text x="297" y="42" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#22c55e">3. Chromatog.</text>
            <text x="297" y="88" text-anchor="middle" font-size="10" fill="#f8fafc">Separates dyes</text>
            <text x="297" y="106" text-anchor="middle" font-size="9.5" fill="#86efac">Measures Rf</text>
          </svg>`
        },
        {
          tab: '2 · Measuring Rf',
          title: 'How Rf Values Match Unknown Pigments',
          textHTML: 'Measure from the pencil baseline to the dye spot centre (<em>d</em><sub>spot</sub>) and from baseline to the top water edge (<em>d</em><sub>solvent</sub>). Then divide: <strong>Rf = d_spot ÷ d_solvent</strong>. Because it is a ratio, Rf stays between 0 and 1 even on longer strips!',
          chips: ['Rf = spot ÷ solvent', 'Always < 1.0', 'Pencil baseline only'],
          svgHTML: `<svg viewBox="0 0 360 185"><rect width="360" height="185" rx="8" fill="#0b1220"/>
            <rect x="65" y="18" width="95" height="150" rx="4" fill="#faf7ef" stroke="#94a3b8" stroke-width="2"/>
            <line x1="68" y1="146" x2="157" y2="146" stroke="#334155" stroke-width="1.5"/>
            <line x1="68" y1="30" x2="157" y2="30" stroke="#06b6d4" stroke-dasharray="4 3" stroke-width="2"/>
            <circle cx="112" cy="70" r="9" fill="#22c55e"/>
            <text x="174" y="34" font-size="10.5" font-weight="bold" fill="#67e8f9">Solvent front = 8.0 cm</text>
            <text x="174" y="74" font-size="10.5" font-weight="bold" fill="#86efac">Dye spot = 5.2 cm</text>
            <text x="174" y="108" font-size="11.5" font-weight="bold" fill="#fde047">Rf = 5.2 ÷ 8.0 = 0.65</text>
            <text x="174" y="150" font-size="10" fill="#cbd5e1">Pencil baseline (0 cm)</text>
          </svg>`
        }
      ]
    });
  }

  function ch5DiffusionKinetic(host, store) {
    renderVanceLesson(host, {
      id: 'ch5_diffusion',
      store,
      subtitle: 'Understand why warmer water speeds particle collisions & diffusion before timing trials.',
      steps: [
        {
          tab: '1 · Kinetic Energy',
          title: 'Temperature Controls Particle Speed',
          textHTML: 'All fluid particles move randomly and collide. Heating water gives H₂O molecules higher <strong>kinetic energy</strong>, so they knock dye particles outward much faster — shrinking diffusion time!',
          chips: ['Higher Temp → Faster diffusion', 'Shorter spread time', 'Random collisions'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="18" y="20" width="150" height="130" rx="8" fill="#13263a" stroke="#38bdf8" stroke-width="2"/>
            <text x="93" y="40" text-anchor="middle" font-size="11" font-weight="bold" fill="#7dd3fc">Cold Water (8 °C)</text>
            <circle cx="52" cy="95" r="16" fill="#22c55e" opacity="0.7"/>
            <text x="93" y="138" text-anchor="middle" font-size="10" fill="#cbd5e1">Slow collisions · Slow spread</text>
            <rect x="192" y="20" width="150" height="130" rx="8" fill="#2a1612" stroke="#f59e0b" stroke-width="2"/>
            <text x="267" y="40" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde047">Warm Water (40 °C)</text>
            ${[0,1,2,3,4,5].map(i=>`<circle cx="${214+i*21}" cy="${74+((i*23)%40)}" r="7" fill="#22c55e"/>`).join('')}
            <text x="267" y="138" text-anchor="middle" font-size="10" fill="#fde68a">Fast collisions · Rapid spread</text>
          </svg>`
        },
        {
          tab: '2 · Plume Timeline',
          title: 'Back-Calculating When Dumping Occurred',
          textHTML: 'At Silver River’s night temperature (14 °C) and current speed (<strong>36 m/hr</strong>), a plume found <strong>180 m</strong> downstream at 06:00 AM travelled for <strong>180 ÷ 36 = 5 hours</strong> → released at <strong>01:00 AM</strong>!',
          chips: ['Time = Distance ÷ Speed', 'Control Temp strictly', 'Check logs'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0f172a"/>
            <line x1="42" y1="88" x2="318" y2="88" stroke="#22c55e" stroke-width="6"/>
            <circle cx="42" cy="88" r="9" fill="#f59e0b"/><text x="42" y="64" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#fde047">Outfall (01:00 AM)</text>
            <circle cx="318" cy="88" r="9" fill="#06b6d4"/><text x="305" y="64" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#67e8f9">Sample (06:00 AM)</text>
            <text x="180" y="122" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#86efac">180 m downstream ÷ 36 m/hr = 5.0 hours travel</text>
          </svg>`
        }
      ]
    });
  }

  function ch6FiltrationCVs(host, store) {
    renderVanceLesson(host, {
      id: 'ch6_filtration',
      store,
      subtitle: 'Understand pore size, adsorption, and how to control variables in filtration trials.',
      steps: [
        {
          tab: '1 · Pore Size vs Dye',
          title: 'Why Sand Stops Mud But NOT Dissolved Dye',
          textHTML: 'Coarse gravel and fine sand trap insoluble grains (lowering <strong>turbidity NTU</strong>), but dissolved dye ions pass right through sand gaps. Only <strong>activated carbon</strong> (adsorption) or <strong>distillation</strong> removes dissolved dye!',
          chips: ['Gravel + Sand = Lowers NTU', 'Activated Carbon = Adsorbs dye', 'Correct layer order'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#f8fafc"/>
            <rect x="44" y="20" width="90" height="36" fill="#94a3b8" stroke="#1e293b"/><text x="89" y="42" text-anchor="middle" font-size="10.5" font-weight="bold">Coarse Gravel</text>
            <rect x="44" y="60" width="90" height="36" fill="#fde68a" stroke="#1e293b"/><text x="89" y="82" text-anchor="middle" font-size="10.5" font-weight="bold">Fine Sand</text>
            <rect x="44" y="100" width="90" height="40" fill="#1e293b" stroke="#0f172a"/><text x="89" y="124" text-anchor="middle" font-size="10" font-weight="bold" fill="#67e8f9">Activated Carbon</text>
            <text x="242" y="42" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#0f172a">Traps leaves &amp; twigs</text>
            <text x="242" y="82" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#b45309">Traps fine mud (↓ NTU)</text>
            <text x="242" y="124" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#15803d">Adsorbs emerald dye (↓ ppm)</text>
          </svg>`
        },
        {
          tab: '2 · Holding CVs Steady',
          title: 'HOW Do Engineers Maintain Control Variables?',
          textHTML: 'Naming a control variable is not enough — engineers state <strong>how</strong> it is kept identical: pour an exact <strong>250 mL</strong> using a graduated cylinder, mix the stock tank before each scoop for <strong>85 NTU</strong>, and clamp funnels vertically.',
          chips: ['Measure exact 250 mL', 'Stir stock before pouring', 'Use identical bed depth'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="26" y="26" width="308" height="128" rx="8" fill="#131c2e" stroke="#06b6d4" stroke-width="2"/>
            <text x="180" y="54" text-anchor="middle" font-size="12" font-weight="bold" fill="#67e8f9">Fair-Test Engineering Checklist</text>
            <text x="180" y="84" text-anchor="middle" font-size="10.5" fill="#f8fafc">✓ Same sample volume: measure 250 mL in graduated cylinder</text>
            <text x="180" y="108" text-anchor="middle" font-size="10.5" fill="#f8fafc">✓ Same starting pollution: stir stock to keep 85 NTU &amp; 45 ppm</text>
            <text x="180" y="132" text-anchor="middle" font-size="10.5" fill="#86efac">✓ Same column width &amp; pour height on every test run</text>
          </svg>`
        }
      ]
    });
  }

  function sideDImpactsGuide(host, store) {
    renderVanceLesson(host, {
      id: 'side_d_impacts',
      store,
      subtitle: 'See how real-world chemists weigh Environment, Society, Economy, and UN SDGs.',
      steps: [
        {
          tab: '1 · UN SDGs',
          title: 'Connecting River Chemistry to UN SDGs',
          textHTML: 'Clean river remediation supports <strong>SDG 6 (Clean Water &amp; Sanitation)</strong> and <strong>SDG 14 (Life Below Water)</strong>, while closed-loop recycling protects factory jobs for <strong>SDG 8</strong> and <strong>SDG 12</strong>.',
          chips: ['SDG 6 Clean Water', 'SDG 8 Decent Work', 'SDG 12 & 14'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#0b1220"/>
            <rect x="22" y="24" width="146" height="58" rx="8" fill="#0e7490"/><text x="95" y="50" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">SDG 6 · Clean Water</text><text x="95" y="68" text-anchor="middle" font-size="9.5" fill="#cffafe">Safe town drinking supply</text>
            <rect x="192" y="24" width="146" height="58" rx="8" fill="#0369a1"/><text x="265" y="50" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">SDG 14 · Below Water</text><text x="265" y="68" text-anchor="middle" font-size="9.5" fill="#e0f2fe">Silver trout habitat</text>
            <rect x="22" y="98" width="146" height="58" rx="8" fill="#a21942"/><text x="95" y="124" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">SDG 8 · Local Jobs</text><text x="95" y="142" text-anchor="middle" font-size="9.5" fill="#fce7f3">85 town workers kept safe</text>
            <rect x="192" y="98" width="146" height="58" rx="8" fill="#bf8b2e"/><text x="265" y="124" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">SDG 12 · Closed Loop</text><text x="265" y="142" text-anchor="middle" font-size="9.5" fill="#fef3c7">Recycle dye instead of dumping</text>
          </svg>`
        },
        {
          tab: '2 · Weighing Trade-Offs',
          title: 'Balancing Benefits and Drawbacks',
          textHTML: 'A strong real-world evaluation weighs <strong>both benefits and drawbacks</strong> across Environment, Society, and Economy — rather than picking one-sided shutdown or ignoring waste.',
          chips: ['Environment', 'Society & Jobs', 'Economy & Cost'],
          svgHTML: `<svg viewBox="0 0 360 180"><rect width="360" height="180" rx="8" fill="#f8fafc"/>
            <line x1="65" y1="142" x2="295" y2="142" stroke="#0f172a" stroke-width="4"/>
            <polygon points="180,142 168,162 192,162" fill="#0f172a"/>
            <rect x="40" y="58" width="120" height="62" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
            <text x="100" y="84" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#15803d">River Health</text>
            <text x="100" y="102" text-anchor="middle" font-size="9.5" fill="#14532d">Zero toxic outflow</text>
            <rect x="200" y="58" width="120" height="62" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
            <text x="260" y="84" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#b45309">Town Livelihoods</text>
            <text x="260" y="102" text-anchor="middle" font-size="9.5" fill="#78350f">Jobs + Retrofit cost</text>
            <text x="180" y="34" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0f172a">Closed-Loop Carbon Filter Solves Both</text>
          </svg>`
        }
      ]
    });
  }

  function ch7SynthesisGuide(host, store) {
    renderVanceLesson(host, {
      id: 'ch7_synthesis',
      store,
      subtitle: 'Review the complete forensic chain eliminating 4 innocent suspects.',
      steps: [
        {
          tab: '1 · Full Evidence Chain',
          title: 'How All 6 Labs Converged on One Culprit',
          textHTML: 'Every test excluded one suspect until only <strong>Emerald Textile Dye Works</strong> matched both the chemical fingerprint (<strong>Rf = 0.65</strong>) and the midnight plume timing (<strong>01:00 AM</strong>).',
          chips: ['Ch1: Cu vs NH₄NO₃', 'Ch2–3: Dissolved Dye', 'Ch4–5: Rf 0.65 @ 01:00'],
          svgHTML: `<svg viewBox="0 0 360 185"><rect width="360" height="185" rx="8" fill="#0b1220"/>
            <text x="180" y="26" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#f59e0b">FORENSIC CONVERGENCE TIMELINE</text>
            <text x="24" y="54" font-size="10" font-weight="bold" fill="#67e8f9">Ch 1 (Element/Comp): Cu specks rule out The Farm</text>
            <text x="24" y="78" font-size="10" font-weight="bold" fill="#67e8f9">Ch 2 (Tyndall/Settling): True solution rules out Construction</text>
            <text x="24" y="102" font-size="10" font-weight="bold" fill="#67e8f9">Ch 3 (Solubility): No 15 °C crystals rules out Laundry</text>
            <text x="24" y="126" font-size="10" font-weight="bold" fill="#67e8f9">Ch 4 (Rf = 0.65): Matches Dye Works; rules out Recycler (0.85)</text>
            <text x="24" y="150" font-size="10" font-weight="bold" fill="#86efac">Ch 5–6 (01:00 AM Plume + Carbon Clean): Convicts Dye Works!</text>
          </svg>`
        }
      ]
    });
  }

  function blueprintSVG(id) {
    if (id === 'ch1_board') {
      return `<div class="bp-cap">📐 Evidence Blueprint: Classifying Particles at Outfall #1</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Chapter 1 evidence classification blueprint">
        <rect width="460" height="165" rx="8" fill="#f8fafc"/>
        <rect x="16" y="20" width="132" height="122" rx="8" fill="#0f172a" stroke="#ea580c" stroke-width="2"/>
        <text x="82" y="42" text-anchor="middle" font-size="11" font-weight="bold" fill="#fdba74">Copper Specks (Cu)</text>
        <text x="82" y="74" text-anchor="middle" font-size="10.5" fill="#fff">1 atom type only</text>
        <text x="82" y="124" text-anchor="middle" font-size="11" font-weight="bold" fill="#fde047">= PURE ELEMENT</text>
        <rect x="164" y="20" width="132" height="122" rx="8" fill="#0f172a" stroke="#3b82f6" stroke-width="2"/>
        <text x="230" y="42" text-anchor="middle" font-size="11" font-weight="bold" fill="#93c5fd">Farm NH₄NO₃</text>
        <text x="230" y="74" text-anchor="middle" font-size="10.5" fill="#fff">Bonded N+H+O salt</text>
        <text x="230" y="124" text-anchor="middle" font-size="11" font-weight="bold" fill="#67e8f9">= PURE COMPOUND</text>
        <rect x="312" y="20" width="132" height="122" rx="8" fill="#0f172a" stroke="#22c55e" stroke-width="2"/>
        <text x="378" y="42" text-anchor="middle" font-size="11" font-weight="bold" fill="#86efac">River Sample</text>
        <text x="378" y="74" text-anchor="middle" font-size="10.5" fill="#fff">H₂O + Cu + Green dye</text>
        <text x="378" y="124" text-anchor="middle" font-size="11" font-weight="bold" fill="#4ade80">= MIXTURE</text>
      </svg>`;
    }
    if (id === 'ch2_tyndall') {
      return `<div class="bp-cap">📐 Evidence Blueprint: Optical Tyndall Laser &amp; 30-Min Settling Comparison</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Chapter 2 Tyndall and settling blueprint">
        <rect width="460" height="165" rx="8" fill="#0b1220"/>
        <rect x="18" y="22" width="132" height="118" rx="8" fill="#112233" stroke="#22c55e" stroke-width="2"/>
        <text x="84" y="44" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#86efac">River Dye Solution</text>
        <line x1="26" y1="88" x2="142" y2="88" stroke="#fde047" stroke-dasharray="4 4" opacity="0.45"/>
        <text x="84" y="122" text-anchor="middle" font-size="10" fill="#cbd5e1">0 settling · No beam</text>
        <rect x="164" y="22" width="132" height="118" rx="8" fill="#291d14" stroke="#f59e0b" stroke-width="2"/>
        <text x="230" y="44" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#fde047">Construction Silt</text>
        <rect x="176" y="104" width="108" height="14" rx="3" fill="#92400e"/>
        <text x="230" y="84" text-anchor="middle" font-size="10" fill="#fde68a">Heavy grains sink</text>
        <rect x="310" y="22" width="132" height="118" rx="8" fill="#1e293b" stroke="#06b6d4" stroke-width="2"/>
        <text x="376" y="44" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#fde047">Colloid Standard</text>
        <line x1="316" y1="88" x2="436" y2="88" stroke="#fde047" stroke-width="4"/>
        <text x="376" y="122" text-anchor="middle" font-size="10" fill="#fef08a">Bright Tyndall path</text>
      </svg>`;
    }
    if (id === 'ch3_outflow') {
      return `<div class="bp-cap">📐 Evidence Blueprint: Warm Outflow Cooling Trap (50 °C → 15 °C)</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Chapter 3 cooling crystallization blueprint">
        <rect width="460" height="165" rx="8" fill="#f8fafc"/>
        <rect x="20" y="22" width="180" height="116" rx="8" fill="#0f172a" stroke="#06b6d4" stroke-width="2"/>
        <text x="110" y="44" text-anchor="middle" font-size="11" font-weight="bold" fill="#67e8f9">Laundry Detergent (15 °C)</text>
        <rect x="44" y="102" width="132" height="18" rx="4" fill="#f8fafc"/>
        <text x="110" y="80" text-anchor="middle" font-size="10" fill="#cbd5e1">Exceeds cold solubility limit</text>
        <text x="110" y="115" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f172a">White Crystals Precipitate</text>
        <text x="230" y="86" text-anchor="middle" font-size="13" font-weight="bold" fill="#0f172a">vs.</text>
        <rect x="260" y="22" width="180" height="116" rx="8" fill="#0f172a" stroke="#22c55e" stroke-width="2"/>
        <text x="350" y="44" text-anchor="middle" font-size="11" font-weight="bold" fill="#86efac">River Emerald Dye (15 °C)</text>
        <rect x="284" y="64" width="132" height="54" rx="4" fill="#14532d"/>
        <text x="350" y="95" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#bbf7d0">Stays 100% Dissolved!</text>
      </svg>`;
    }
    if (id === 'ch4_forensic_chain') {
      return `<div class="bp-cap">📐 Evidence Blueprint: Multi-Step Separation Chain &amp; Rf Match</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Chapter 4 separation chain blueprint">
        <rect width="460" height="165" rx="8" fill="#f8fafc"/>
        ${[
          ['1. Filter Mesh', 'Traps insoluble Cu', '#0f172a', '#fdba74'],
          ['2. Concentrate', 'Gently reduces H₂O', '#0f172a', '#67e8f9'],
          ['3. Spot on Paper', 'Pencil line baseline', '#0f172a', '#fde047'],
          ['4. Match Rf 0.65', 'Dye Works culprit!', '#14532d', '#86efac']
        ].map(([t, s, bg, fg], i) => `
          <rect x="${14 + i * 110}" y="28" width="96" height="106" rx="8" fill="${bg}" stroke="#06b6d4" stroke-width="1.8"/>
          <text x="${62 + i * 110}" y="66" text-anchor="middle" font-size="10.5" font-weight="bold" fill="${fg}">${t}</text>
          <text x="${62 + i * 110}" y="96" text-anchor="middle" font-size="9.5" fill="#f8fafc">${s}</text>
        `).join('')}
      </svg>`;
    }
    if (id === 'ch5_plume_clock') {
      return `<div class="bp-cap">📐 Evidence Blueprint: Diffusion Plume Back-Calculation Clock</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Chapter 5 plume timeline blueprint">
        <rect width="460" height="165" rx="8" fill="#0b1220"/>
        <line x1="56" y1="84" x2="404" y2="84" stroke="#22c55e" stroke-width="7"/>
        <circle cx="56" cy="84" r="10" fill="#f59e0b"/>
        <text x="64" y="54" font-size="11" font-weight="bold" fill="#fde047">Release: 01:00 AM</text>
        <text x="64" y="114" font-size="10" fill="#cbd5e1">Dye Works Outfall (0 m)</text>
        <circle cx="404" cy="84" r="10" fill="#06b6d4"/>
        <text x="396" y="54" text-anchor="end" font-size="11" font-weight="bold" fill="#67e8f9">Detected: 06:00 AM</text>
        <text x="396" y="114" text-anchor="end" font-size="10" fill="#cbd5e1">Town Intake (180 m)</text>
        <text x="230" y="144" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#86efac">180 m ÷ 36 m/hr = 5.0 hours downstream flow</text>
      </svg>`;
    }
    if (id === 'ch6_treatment_plant') {
      return `<div class="bp-cap">📐 Evidence Blueprint: 3-Stage River Remediation Tower (SDG 6)</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Chapter 6 remediation plant blueprint">
        <rect width="460" height="165" rx="8" fill="#f8fafc"/>
        <rect x="26" y="20" width="408" height="34" rx="6" fill="#94a3b8" stroke="#0f172a"/><text x="230" y="42" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#0f172a">Stage 1 · Coarse Gravel (Removes large debris)</text>
        <rect x="26" y="62" width="408" height="34" rx="6" fill="#fde68a" stroke="#0f172a"/><text x="230" y="84" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#78350f">Stage 2 · Fine Sand Bed (Drops turbidity &le; 2 NTU)</text>
        <rect x="26" y="104" width="408" height="38" rx="6" fill="#0f172a" stroke="#06b6d4" stroke-width="2"/><text x="230" y="128" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#86efac">Stage 3 · Activated Carbon (Adsorbs dissolved dye &lt; 1 ppm)</text>
      </svg>`;
    }
    if (id === 'side_d_policy') {
      return `<div class="bp-cap">📐 Evidence Blueprint: Closed-Loop Dye Treatment Policy Comparison</div>
      <svg viewBox="0 0 460 165" role="img" aria-label="Policy impact comparison blueprint">
        <rect width="460" height="165" rx="8" fill="#f8fafc"/>
        <rect x="18" y="22" width="132" height="118" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="84" y="46" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#991b1b">Fine &amp; Keep Dumping</text>
        <text x="84" y="84" text-anchor="middle" font-size="9.5" fill="#7f1d1d">Trout still die (SDG 6 fails)</text>
        <rect x="164" y="22" width="132" height="118" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="230" y="46" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#92400e">Permanent Shutdown</text>
        <text x="230" y="84" text-anchor="middle" font-size="9.5" fill="#78350f">85 local jobs lost (SDG 8 hurt)</text>
        <rect x="310" y="22" width="132" height="118" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="376" y="46" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#14532d">Closed-Loop Filter</text>
        <text x="376" y="84" text-anchor="middle" font-size="9.5" fill="#14532d">Pure river + 85 jobs kept!</text>
      </svg>`;
    }
    return `<div class="bp-cap">📐 Evidence Blueprint: Tribunal Verdict Dossier</div>
    <svg viewBox="0 0 460 165" role="img" aria-label="Tribunal verdict blueprint">
      <rect width="460" height="165" rx="8" fill="#0b1220"/>
      <rect x="22" y="20" width="416" height="124" rx="8" fill="#131c2e" stroke="#f59e0b" stroke-width="2"/>
      <text x="230" y="48" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#fde047">CASE FILE: THE POISONED RIVER · TRIBUNAL SUMMARY</text>
      <text x="230" y="78" text-anchor="middle" font-size="10.5" fill="#67e8f9">Cleared: The Farm, Construction Site, Laundry, Metal Recycler</text>
      <text x="230" y="102" text-anchor="middle" font-size="11" font-weight="bold" fill="#fca5a5">Convicted: Emerald Textile Dye Works (Rf = 0.65 @ 01:00 AM)</text>
      <text x="230" y="126" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#86efac">Remedy: Closed-Loop Carbon Filtration + River Restored</text>
    </svg>`;
  }

  RIV.teach = {
    renderVanceLesson,
    ch1MatterClasses,
    ch2MixtureTypes,
    ch3SolubilityGuide,
    ch4SeparationRfGuide,
    ch5DiffusionKinetic,
    ch6FiltrationCVs,
    sideDImpactsGuide,
    ch7SynthesisGuide
  };
  RIV.blueprints = { render: blueprintSVG };
})(window);
