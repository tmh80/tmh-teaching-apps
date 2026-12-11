/* ==========================================================================
   WAB Science Shared Shell — Unified Particle Engine
   Supports Grade 6 (Stranded: states, phase changes, dissolving, reactions)
   and Grade 7/8 (Poisoned River: elements, compounds, mixtures, diffusion).
   Exposes window.WAB.particles
   ========================================================================== */
(function (global) {
  'use strict';
  const WAB = global.WAB = global.WAB || {};

  const SUBSTANCES = {
    water: {
      name: 'Fresh Water (H₂O)',
      kind: 'physical',
      meltTemp: 0,
      boilTemp: 100,
      minTemp: -20,
      maxTemp: 130,
      defaultTemp: 22,
      legend: [['#3a9bdc', 'Water particle (H₂O)']],
      describe(T) {
        if (T < 0) return { phase: 'Solid (Ice)', change: 'Physical · Reversible', note: 'Water particles sit in a neat grid and vibrate gently in place.' };
        if (T < 75) return { phase: 'Liquid (Water)', change: 'Physical · Reversible', note: 'Water particles stay close together and slide smoothly past one another.' };
        if (T < 100) return { phase: 'Hot Liquid (Evaporating)', change: 'Physical · Reversible', note: 'Particles move faster; the fastest surface particles escape upward as water vapour.' };
        return { phase: 'Boiling → Gas (Steam)', change: 'Physical · Reversible', note: 'Particles have enough energy to separate smoothly and spread across the whole space.' };
      }
    },
    chocolate: {
      name: 'Chocolate Bar',
      kind: 'physical',
      meltTemp: 34,
      boilTemp: 999,
      minTemp: 10,
      maxTemp: 80,
      defaultTemp: 20,
      legend: [['#6b3b23', 'Chocolate particle']],
      describe(T) {
        if (T < 34) return { phase: 'Solid Chocolate', change: 'Physical · Reversible', note: 'Particles are locked tightly in a solid block and vibrate gently.' };
        return { phase: 'Melted Chocolate (Liquid)', change: 'Physical · Reversible', note: 'Heat made the particles slide past each other. Cooling turns it solid again!' };
      }
    },
    wax: {
      name: 'Candle Wax',
      kind: 'physical',
      meltTemp: 55,
      boilTemp: 999,
      minTemp: 15,
      maxTemp: 95,
      defaultTemp: 22,
      legend: [['#e5c86b', 'Wax particle']],
      describe(T) {
        if (T < 55) return { phase: 'Solid Wax', change: 'Physical · Reversible', note: 'Wax particles stay locked in shape inside the mould.' };
        return { phase: 'Melted Wax (Liquid)', change: 'Physical · Reversible', note: 'Wax flows into a new shape and hardens again when cooled.' };
      }
    },
    seawater: {
      name: 'Seawater (Water + Salt)',
      kind: 'mixture',
      meltTemp: 0,
      boilTemp: 100,
      minTemp: 10,
      maxTemp: 120,
      defaultTemp: 24,
      legend: [['#3a9bdc', 'Water particle'], ['#f3f7fa', 'Salt particle']],
      describe(T, st) {
        if (st.waterLeft <= 2) return { phase: 'Dry Salt Crystals', change: 'Physical Separation', note: 'Water evaporated away, leaving the solid salt particles behind!' };
        if (T >= 75) return { phase: 'Evaporating Solution', change: 'Physical · Separates mixture', note: 'Water particles escape as gas while heavier salt particles stay behind.' };
        return { phase: 'Salt Solution (Liquid)', change: 'Physical Mixture', note: 'Salt particles spread evenly between moving water particles — still there!' };
      }
    },
    sugar: {
      name: 'Sugar Crystals',
      kind: 'chemical_heat',
      meltTemp: 160,
      charTemp: 185,
      minTemp: 20,
      maxTemp: 220,
      defaultTemp: 25,
      legend: [['#f4f4f6', 'Sugar particle'], ['#24201f', 'Black carbon'], ['#9ca3af', 'Smoke/gas']],
      describe(T, st) {
        if (st.burned || T >= 185) return { phase: 'Charred Sugar (Carbon + Gas)', change: 'Chemical · Irreversible', note: 'Too much heat broke sugar down into black carbon and smoke. Cannot un-burn!' };
        if (T >= 160) return { phase: 'Melted Sugar Syrup', change: 'Physical · Reversible', note: 'Sugar melted into a liquid syrup, though it is close to burning.' };
        return { phase: 'Solid Sugar Crystals', change: 'Physical', note: 'Neat crystal rows of sugar particles vibrating in place.' };
      }
    },
    baking_soda_acid: {
      name: 'Baking Soda + Lime Juice',
      kind: 'chemical',
      minTemp: 15,
      maxTemp: 180,
      defaultTemp: 24,
      legend: [['#f1f5f9', 'Baking soda'], ['#84cc16', 'Lime acid'], ['#38bdf8', 'CO₂ gas bubble']],
      describe(T, st) {
        if (st.reacted) return { phase: 'Fizzing Reaction (CO₂ Gas)', change: 'Chemical · Irreversible', note: 'Particles rearranged into new substances and rising carbon dioxide gas bubbles!' };
        return { phase: 'Unmixed Reactants', change: 'Ready to mix', note: 'Press Mix / React to mix the baking soda and lime juice and trigger a chemical change.' };
      }
    },
    iron_rust: {
      name: 'Iron Knife in Air',
      kind: 'chemical',
      minTemp: 15,
      maxTemp: 60,
      defaultTemp: 25,
      legend: [['#94a3b8', 'Iron (Fe)'], ['#ef4444', 'Oxygen (O₂)'], ['#d97706', 'Rust (Iron oxide)']],
      describe(T, st) {
        if (st.dry) return { phase: 'Dry Shiny Iron', change: 'Protected (No rust)', note: 'Without water/saltwater, iron particles stay intact and shiny.' };
        if (st.rustCount > 4) return { phase: 'Rusting Iron Tool', change: 'Chemical · Irreversible', note: 'Iron + oxygen + saltwater formed flaky orange rust (a new substance).' };
        return { phase: 'Wet Iron Exposed to Sea Spray', change: 'Rusting starting...', note: 'Oxygen and saltwater slowly react with the surface iron particles.' };
      }
    },
    wood_fire: {
      name: 'Dry Driftwood & Oxygen',
      kind: 'chemical_heat',
      charTemp: 180,
      minTemp: 20,
      maxTemp: 300,
      defaultTemp: 25,
      legend: [['#8b5a2b', 'Wood particles'], ['#ef4444', 'Oxygen (O₂)'], ['#6b7280', 'Ash & smoke']],
      describe(T, st) {
        if (st.burned || T >= 180) return { phase: 'Burning → Ash + Smoke', change: 'Chemical · Irreversible', note: 'Wood reacts with oxygen to form ash, smoke, heat, and light.' };
        return { phase: 'Solid Dry Driftwood', change: 'Before ignition', note: 'Wood particles vibrate in place until heated to ignition temperature.' };
      }
    },
    cooking_egg: {
      name: 'Raw Egg Proteins',
      kind: 'chemical_heat',
      charTemp: 65,
      minTemp: 15,
      maxTemp: 120,
      defaultTemp: 22,
      legend: [['#facc15', 'Protein chain'], ['#fef3c7', 'Cooked solid mesh']],
      describe(T, st) {
        if (st.burned || T >= 65) return { phase: 'Cooked Solid Egg', change: 'Chemical · Irreversible', note: 'Heat uncoiled protein particles and locked them into a solid mesh — cannot uncook!' };
        return { phase: 'Raw Liquid Egg', change: 'Liquid before cooking', note: 'Folded protein particles drift freely through watery liquid.' };
      }
    },
    dye_diffusion: {
      name: 'Pollutant Diffusion (Water)',
      kind: 'diffusion',
      minTemp: 5,
      maxTemp: 80,
      defaultTemp: 20,
      legend: [['#3a9bdc', 'Water particle'], ['#22c55e', 'Dye / pollutant']],
      describe(T) {
        const speed = T >= 45 ? 'rapidly' : T >= 22 ? 'steadily' : 'slowly';
        return { phase: 'Spreading Solution', change: 'Physical Mixing', note: `Dye particles spread ${speed} through collisions with moving water particles.` };
      }
    },
    pure_element_cu: {
      name: 'Copper Metal Flakes (Cu)',
      kind: 'g78_element',
      minTemp: 15,
      maxTemp: 100,
      defaultTemp: 20,
      legend: [['#ea580c', 'Copper atom (Cu)']],
      describe() {
        return { phase: 'Pure Element (Solid Lattice)', change: '1 type of atom only', note: 'Every particle is the exact same copper atom packed in a fixed metallic lattice.' };
      }
    },
    pure_element_o2: {
      name: 'Oxygen Gas (O₂)',
      kind: 'g78_diatomic',
      minTemp: 5,
      maxTemp: 80,
      defaultTemp: 20,
      legend: [['#ef4444', 'Bonded O₂ molecule (same atom type)']],
      describe() {
        return { phase: 'Pure Element (Gas Molecules)', change: '1 type of atom (bonded pairs)', note: 'Each molecule has two identical oxygen atoms chemically joined together — still one element!' };
      }
    },
    pure_compound_h2o: {
      name: 'Pure Distilled Water (H₂O)',
      kind: 'g78_compound_h2o',
      minTemp: 5,
      maxTemp: 90,
      defaultTemp: 20,
      legend: [['#ef4444', 'Oxygen'], ['#e2e8f0', 'Hydrogen (bonded H₂O)']],
      describe() {
        return { phase: 'Pure Compound (Liquid)', change: '2+ atoms chemically bonded', note: 'Every particle is an identical H₂O molecule: one oxygen bonded to two hydrogens in a fixed ratio.' };
      }
    },
    pure_compound_nh4no3: {
      name: 'Farm Fertiliser (NH₄NO₃ Compound)',
      kind: 'g78_compound_fert',
      minTemp: 15,
      maxTemp: 80,
      defaultTemp: 20,
      legend: [['#3b82f6', 'Nitrogen'], ['#ef4444', 'Oxygen'], ['#e2e8f0', 'Hydrogen']],
      describe() {
        return { phase: 'Pure Compound (Crystals)', change: 'Fixed ratio · Chemically bonded', note: 'Different atoms chemically bonded into repeating fertiliser units — a pure compound, unlike the metal flakes.' };
      }
    },
    river_mixture: {
      name: 'Silver River Sample (Mixture)',
      kind: 'g78_mixture',
      minTemp: 10,
      maxTemp: 80,
      defaultTemp: 18,
      legend: [['#38bdf8', 'H₂O molecule'], ['#ea580c', 'Copper flake'], ['#22c55e', 'Green dye particle']],
      describe() {
        return { phase: 'Mixture (Unbonded Substances)', change: 'Physically separable', note: 'Water molecules, copper flakes, and green dye sit side by side without bonding chemically.' };
      }
    },
    suspension_mud: {
      name: 'Construction Mud Runoff (Suspension)',
      kind: 'g78_suspension',
      minTemp: 10,
      maxTemp: 40,
      defaultTemp: 18,
      legend: [['#38bdf8', 'Water'], ['#92400e', 'Large heavy silt grain']],
      describe(T, st) {
        return {
          phase: st.settleMin >= 15 ? 'Settled Mud Suspension' : 'Cloudy Mud Suspension',
          change: 'Heterogeneous · Settles on standing',
          note: st.settleMin >= 15 ? 'Heavy insoluble silt grains sank to the bottom; blocks light before settling and leaves sediment behind.' : 'Large mud particles scatter the light beam heavily and slowly sink under gravity.'
        };
      }
    },
    colloid_tyndall: {
      name: 'Soap / Milk Colloid (Tyndall Test)',
      kind: 'g78_colloid',
      minTemp: 10,
      maxTemp: 40,
      defaultTemp: 18,
      legend: [['#38bdf8', 'Water'], ['#fde047', 'Medium suspended droplet']],
      describe() {
        return { phase: 'Colloid (Stays Suspended)', change: 'Tyndall beam VISIBLE · Never settles', note: 'Medium droplets stay floating indefinitely without settling, scattering a bright Tyndall laser beam.' };
      }
    }
  };

  function create(canvas, opts = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const W = canvas.width || 460;
    const H = canvas.height || 300;
    const isLens = opts.theme === 'brass-lens' && opts.circular !== false;
    const pad = isLens ? { l: 44, r: 44, t: 68, b: 56 } : { l: 24, r: 24, t: 54, b: 44 };
    const box = { x: pad.l, y: pad.t, w: W - pad.l - pad.r, h: H - pad.t - pad.b };

    let subId = opts.substance || 'water';
    let temp = opts.temp != null ? opts.temp : (SUBSTANCES[subId]?.defaultTemp ?? 22);
    let paused = !!opts.paused;
    let condenser = !!opts.condenser;
    let dry = !!opts.dry;
    let beamOn = !!opts.beamOn;
    let settleMin = opts.settleMin || 0;
    let elapsedSec = 0;
    let spreadPct = 0;
    let burned = false;
    let reacted = false;
    let freshDrops = 0;
    let saltRecovered = 0;
    let theme = opts.theme || 'bench';
    let onChange = opts.onChange || (() => {});
    let particles = [];
    let gases = [];
    let rafId = null;
    let lastTime = performance.now();
    let destroyed = false;

    function initParticles() {
      burned = false;
      reacted = false;
      freshDrops = 0;
      saltRecovered = 0;
      elapsedSec = 0;
      spreadPct = 0;
      particles = [];
      gases = [];
      const cols = 8, rows = 5;
      const sx = box.w * 0.66 / (cols - 1 || 1);
      const x0 = box.x + box.w * 0.17;
      const yBottom = box.y + box.h - 14;

      if (subId === 'seawater') {
        for (let i = 0; i < 34; i++) {
          particles.push({
            kind: 'water', r: 7,
            x: box.x + 24 + Math.random() * (box.w - 48),
            y: box.y + box.h * 0.48 + Math.random() * (box.h * 0.44),
            vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60,
            evap: false
          });
        }
        for (let i = 0; i < 12; i++) {
          particles.push({
            kind: 'salt', r: 6.5,
            x: box.x + 30 + Math.random() * (box.w - 60),
            y: box.y + box.h * 0.54 + Math.random() * (box.h * 0.38),
            vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40,
            settled: false
          });
        }
      } else if (subId === 'baking_soda_acid') {
        for (let i = 0; i < 16; i++) {
          particles.push({
            kind: 'soda', r: 7.5,
            x: box.x + 40 + (i % 8) * ((box.w - 80) / 7),
            y: yBottom - Math.floor(i / 8) * 16,
            hx: box.x + 40 + (i % 8) * ((box.w - 80) / 7),
            hy: yBottom - Math.floor(i / 8) * 16,
            vx: 0, vy: 0
          });
        }
        for (let i = 0; i < 16; i++) {
          particles.push({
            kind: 'acid', r: 6.5,
            x: box.x + 32 + Math.random() * (box.w - 64),
            y: box.y + box.h * 0.38 + Math.random() * (box.h * 0.35),
            vx: (Math.random() - 0.5) * 55, vy: (Math.random() - 0.5) * 55
          });
        }
      } else if (subId === 'iron_rust') {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 10; c++) {
            const hx = box.x + 48 + c * ((box.w - 96) / 9);
            const hy = yBottom - r * 17;
            particles.push({ kind: 'iron', r: 8, x: hx, y: hy, hx, hy, vx: 0, vy: 0, rusted: false, topRow: r === 2 });
          }
        }
        for (let i = 0; i < 10; i++) {
          particles.push({
            kind: 'oxygen', r: 5.5,
            x: box.x + 20 + Math.random() * (box.w - 40),
            y: box.y + 20 + Math.random() * (box.h * 0.55),
            vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90
          });
        }
      } else if (subId === 'dye_diffusion') {
        for (let i = 0; i < 32; i++) {
          particles.push({
            kind: 'water', r: 6.5,
            x: box.x + 20 + Math.random() * (box.w - 40),
            y: box.y + 20 + Math.random() * (box.h - 40),
            vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 70
          });
        }
        for (let i = 0; i < 14; i++) {
          particles.push({
            kind: 'dye', r: 7,
            x: box.x + 22 + Math.random() * 24,
            y: box.y + box.h * 0.36 + Math.random() * 38,
            vx: (Math.random() * 0.65 + 0.15) * 48,
            vy: (Math.random() - 0.5) * 42
          });
        }
      } else if (subId === 'pure_element_cu') {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 8; c++) {
            const hx = x0 + c * sx + (r % 2 ? sx * 0.35 : 0);
            const hy = yBottom - r * 18;
            particles.push({ kind: 'copper', r: 7.8, x: hx, y: hy, hx, hy, vx: 0, vy: 0 });
          }
        }
      } else if (subId === 'pure_element_o2') {
        for (let i = 0; i < 12; i++) {
          particles.push({
            kind: 'o2_pair', r: 6.2,
            x: box.x + 28 + Math.random() * (box.w - 56),
            y: box.y + 24 + Math.random() * (box.h - 48),
            vx: (Math.random() - 0.5) * 110, vy: (Math.random() - 0.5) * 110,
            ang: Math.random() * Math.PI * 2
          });
        }
      } else if (subId === 'pure_compound_h2o') {
        for (let i = 0; i < 16; i++) {
          particles.push({
            kind: 'h2o_mol', r: 6.4,
            x: box.x + 28 + Math.random() * (box.w - 56),
            y: box.y + box.h * 0.36 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 58, vy: (Math.random() - 0.5) * 58,
            ang: Math.random() * Math.PI * 2
          });
        }
      } else if (subId === 'pure_compound_nh4no3') {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 5; c++) {
            const hx = box.x + 64 + c * ((box.w - 128) / 4);
            const hy = yBottom - 10 - r * 30;
            particles.push({ kind: 'fert_unit', r: 6.5, x: hx, y: hy, hx, hy, vx: 0, vy: 0 });
          }
        }
      } else if (subId === 'river_mixture') {
        for (let i = 0; i < 14; i++) {
          particles.push({
            kind: 'h2o_mol', r: 5.6,
            x: box.x + 26 + Math.random() * (box.w - 52),
            y: box.y + box.h * 0.36 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 55, vy: (Math.random() - 0.5) * 55,
            ang: Math.random() * Math.PI * 2
          });
        }
        for (let i = 0; i < 7; i++) {
          particles.push({
            kind: 'copper', r: 5.8,
            x: box.x + 32 + Math.random() * (box.w - 64),
            y: yBottom - Math.random() * 24,
            hx: box.x + 32 + Math.random() * (box.w - 64),
            hy: yBottom - Math.random() * 14,
            vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 18
          });
        }
        for (let i = 0; i < 9; i++) {
          particles.push({
            kind: 'dye', r: 6.2,
            x: box.x + 26 + Math.random() * (box.w - 52),
            y: box.y + box.h * 0.36 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60
          });
        }
      } else if (subId === 'suspension_mud') {
        for (let i = 0; i < 20; i++) {
          particles.push({
            kind: 'water', r: 5.5,
            x: box.x + 24 + Math.random() * (box.w - 48),
            y: box.y + box.h * 0.36 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 52, vy: (Math.random() - 0.5) * 52
          });
        }
        for (let i = 0; i < 14; i++) {
          particles.push({
            kind: 'silt', r: 9.5 + (i % 3) * 1.5,
            x: box.x + 32 + Math.random() * (box.w - 64),
            initY: box.y + box.h * 0.36 + (i / 14) * (box.h * 0.45),
            y: box.y + box.h * 0.36 + (i / 14) * (box.h * 0.45),
            vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 12
          });
        }
      } else if (subId === 'colloid_tyndall') {
        for (let i = 0; i < 20; i++) {
          particles.push({
            kind: 'water', r: 5.5,
            x: box.x + 24 + Math.random() * (box.w - 48),
            y: box.y + box.h * 0.36 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 56, vy: (Math.random() - 0.5) * 56
          });
        }
        for (let i = 0; i < 14; i++) {
          particles.push({
            kind: 'colloid', r: 7.4,
            x: box.x + 26 + Math.random() * (box.w - 52),
            y: box.y + box.h * 0.36 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 34, vy: (Math.random() - 0.5) * 34
          });
        }
      } else {
        const spec = SUBSTANCES[subId] || SUBSTANCES.water;
        const initMelted = temp >= (spec.meltTemp ?? 999);
        const initGas = temp >= (spec.boilTemp ?? 999);
        let idx = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const hx = x0 + c * sx + (r % 2 ? sx * 0.35 : 0);
            const hy = yBottom - r * 17;
            particles.push({
              kind: subId,
              r: subId === 'chocolate' || subId === 'wood_fire' ? 8.5 : 7.2,
              x: initGas ? box.x + 20 + Math.random() * (box.w - 40) : initMelted ? box.x + 22 + Math.random() * (box.w - 44) : hx,
              y: initGas ? box.y + 18 + Math.random() * (box.h - 34) : initMelted ? box.y + box.h * 0.5 + Math.random() * (box.h * 0.42) : hy,
              hx, hy,
              vx: (Math.random() - 0.5) * 40,
              vy: (Math.random() - 0.5) * 40,
              phaseOffset: idx * 0.65,
              meltFrac: (idx % 10) / 10,
              evapFrac: ((idx * 7) % 40) / 40,
              meltT: initMelted ? 1 : 0,
              gasT: initGas ? 1 : 0
            });
            idx++;
          }
        }
        if (subId === 'wood_fire') {
          for (let i = 0; i < 8; i++) {
            particles.push({
              kind: 'oxygen', r: 5.5,
              x: box.x + 24 + Math.random() * (box.w - 48),
              y: box.y + 24 + Math.random() * (box.h * 0.45),
              vx: (Math.random() - 0.5) * 110, vy: (Math.random() - 0.5) * 110
            });
          }
        }
      }
    }

    function step(dt) {
      dt = Math.min(0.05, Math.max(0.001, dt || 0.016));
      const spec = SUBSTANCES[subId] || SUBSTANCES.water;
      const heatFactor = Math.max(0.25, (temp + 30) / 55);

      if (subId === 'sugar' && temp >= 185) burned = true;
      if (subId === 'wood_fire' && temp >= 180) burned = true;
      if (subId === 'cooking_egg' && temp >= 65) burned = true;

      if (subId === 'seawater') {
        const waters = particles.filter(p => p.kind === 'water');
        const salts = particles.filter(p => p.kind === 'salt');
        waters.forEach(p => {
          if (p.evap) {
            p.x += p.vx * dt * 1.4;
            p.y += (p.vy - 38) * dt;
            if (p.x < box.x + 12 || p.x > box.x + box.w - 12) p.vx *= -1;
            if (p.y < box.y + 12) {
              if (condenser) {
                freshDrops++;
                p.y = box.y + 16;
                p.x = box.x + box.w - 30;
                p.collected = true;
              } else {
                p.gone = true;
              }
            }
          } else {
            p.vx += (Math.random() - 0.5) * 140 * heatFactor * dt;
            p.vy += (Math.random() - 0.5) * 140 * heatFactor * dt;
            const maxS = 55 * heatFactor;
            p.vx = Math.max(-maxS, Math.min(maxS, p.vx));
            p.vy = Math.max(-maxS, Math.min(maxS, p.vy));
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.x < box.x + 14) { p.x = box.x + 14; p.vx = Math.abs(p.vx); }
            if (p.x > box.x + box.w - 14) { p.x = box.x + box.w - 14; p.vx = -Math.abs(p.vx); }
            const topLiq = box.y + box.h * 0.45;
            if (p.y < topLiq) {
              const evapProb = temp >= 100 ? 0.18 : 0.03 + ((temp - 70) / 30) * 0.11;
              if (temp >= 70 && Math.random() < evapProb) {
                p.evap = true;
                p.vy = -55 - Math.random() * 40;
              } else {
                p.y = topLiq; p.vy = Math.abs(p.vy);
              }
            }
            if (p.y > box.y + box.h - 10) { p.y = box.y + box.h - 10; p.vy = -Math.abs(p.vy); }
          }
        });
        particles = particles.filter(p => !p.gone && !p.collected);
        const activeWater = particles.filter(p => p.kind === 'water' && !p.evap).length;
        saltRecovered = activeWater <= 4 ? salts.length : Math.max(0, Math.round((1 - activeWater / 34) * salts.length));
        salts.forEach((s, i) => {
          if (activeWater <= 6) {
            const tx = box.x + 56 + (i % 6) * 24;
            const ty = box.y + box.h - 12 - Math.floor(i / 6) * 15;
            s.x += (tx - s.x) * 4 * dt;
            s.y += (ty - s.y) * 4 * dt;
          } else {
            s.x += (Math.random() - 0.5) * 45 * heatFactor * dt;
            s.y += (Math.random() - 0.5) * 45 * heatFactor * dt;
            s.x = Math.max(box.x + 16, Math.min(box.x + box.w - 16, s.x));
            s.y = Math.max(box.y + box.h * 0.48, Math.min(box.y + box.h - 12, s.y));
          }
        });
      } else if (subId === 'baking_soda_acid') {
        particles.forEach(p => {
          if (p.kind === 'acid') {
            p.x += p.vx * heatFactor * dt;
            p.y += p.vy * heatFactor * dt;
            if (p.x < box.x + 14 || p.x > box.x + box.w - 14) p.vx *= -1;
            if (p.y < box.y + box.h * 0.35 || p.y > box.y + box.h - 14) p.vy *= -1;
            p.x = Math.max(box.x + 14, Math.min(box.x + box.w - 14, p.x));
            p.y = Math.max(box.y + box.h * 0.35, Math.min(box.y + box.h - 14, p.y));
          } else {
            p.x = p.hx + (Math.random() - 0.5) * (reacted ? 4 : 1.5);
            p.y = p.hy + (Math.random() - 0.5) * (reacted ? 4 : 1.5);
          }
        });
        if (reacted && gases.length < 28 && Math.random() < 0.35 * heatFactor) {
          gases.push({
            x: box.x + 30 + Math.random() * (box.w - 60),
            y: box.y + box.h - 24,
            vy: -55 - Math.random() * 55,
            vx: (Math.random() - 0.5) * 28,
            r: 5 + Math.random() * 3,
            color: '#38bdf8'
          });
        }
        gases.forEach(g => { g.x += g.vx * dt; g.y += g.vy * dt; });
        gases = gases.filter(g => g.y > box.y + 8);
      } else if (subId === 'iron_rust') {
        const irons = particles.filter(p => p.kind === 'iron');
        particles.forEach(p => {
          if (p.kind === 'oxygen') {
            p.x += p.vx * heatFactor * dt;
            p.y += p.vy * heatFactor * dt;
            if (p.x < box.x + 12 || p.x > box.x + box.w - 12) p.vx *= -1;
            if (p.y < box.y + 12 || p.y > box.y + box.h - 28) p.vy *= -1;
            if (!dry && p.y > box.y + box.h - 62) {
              const target = irons.find(fe => !fe.rusted && Math.hypot(fe.x - p.x, fe.y - p.y) < 34);
              if (target && Math.random() < 0.25) target.rusted = true;
            }
          } else {
            p.x = p.hx + (Math.random() - 0.5) * 1.6;
            p.y = p.hy + (Math.random() - 0.5) * 1.6;
          }
        });
      } else if (subId === 'dye_diffusion') {
        elapsedSec += dt;
        const spd = 0.4 + Math.max(0.1, temp / 22);
        let rightFracSum = 0;
        let dyeCount = 0;
        particles.forEach(p => {
          p.x += p.vx * spd * dt;
          p.y += p.vy * spd * dt;
          if (p.x < box.x + 12) { p.x = box.x + 12; p.vx = Math.abs(p.vx); }
          if (p.x > box.x + box.w - 12) { p.x = box.x + box.w - 12; p.vx = -Math.abs(p.vx); }
          if (p.y < box.y + 12) { p.y = box.y + 12; p.vy = Math.abs(p.vy); }
          if (p.y > box.y + box.h - 12) { p.y = box.y + box.h - 12; p.vy = -Math.abs(p.vy); }
          if (p.kind === 'dye') {
            dyeCount++;
            rightFracSum += (p.x - (box.x + 18)) / Math.max(1, box.w - 36);
          }
        });
        const avgPos = dyeCount ? (rightFracSum / dyeCount) * 185 : 0;
        const timeTarget = Math.min(100, elapsedSec * (2.5 + temp * 0.42));
        spreadPct = Math.max(0, Math.min(100, Math.round(Math.max(spreadPct, Math.min(100, avgPos * 0.45 + timeTarget * 0.55)))));
      } else if (subId === 'pure_element_cu' || subId === 'pure_compound_nh4no3') {
        const vib = 0.8 + Math.max(0, temp - 15) * 0.03;
        particles.forEach(p => {
          p.x = p.hx + (Math.random() - 0.5) * vib;
          p.y = p.hy + (Math.random() - 0.5) * vib;
        });
      } else if (subId === 'pure_element_o2' || subId === 'pure_compound_h2o' || subId === 'river_mixture' || subId === 'colloid_tyndall' || subId === 'suspension_mud') {
        const topLiq = subId === 'pure_element_o2' ? box.y + 18 : box.y + box.h * 0.34;
        const sf = subId === 'pure_element_o2' ? Math.max(0.7, temp / 22) : Math.max(0.55, temp / 24);
        const sRatio = Math.max(0, Math.min(1, settleMin / 30));
        particles.forEach(p => {
          if (p.kind === 'silt') {
            const targetY = (p.initY || (box.y + box.h * 0.5)) * (1 - sRatio) + (box.y + box.h - 14 - (p.r % 3) * 4) * sRatio;
            p.x += p.vx * (1 - sRatio * 0.85) * dt;
            p.y += (targetY - p.y) * Math.min(1, 5 * dt) + p.vy * (1 - sRatio * 0.85) * dt;
            if (p.x < box.x + 16) { p.x = box.x + 16; p.vx = Math.abs(p.vx); }
            if (p.x > box.x + box.w - 16) { p.x = box.x + box.w - 16; p.vx = -Math.abs(p.vx); }
            p.y = Math.max(topLiq + 4, Math.min(box.y + box.h - 12, p.y));
          } else {
            p.x += p.vx * sf * dt;
            p.y += p.vy * sf * dt;
            if (p.ang != null) p.ang += 1.4 * sf * dt;
            if (p.x < box.x + 16) { p.x = box.x + 16; p.vx = Math.abs(p.vx); }
            if (p.x > box.x + box.w - 16) { p.x = box.x + box.w - 16; p.vx = -Math.abs(p.vx); }
            if (p.y < topLiq) { p.y = topLiq; p.vy = Math.abs(p.vy); }
            if (p.y > box.y + box.h - 14) { p.y = box.y + box.h - 14; p.vy = -Math.abs(p.vy); }
          }
        });
      } else {
        const meltThreshold = spec.meltTemp ?? 999;
        const boilThreshold = spec.boilTemp ?? 999;
        const isCharred = (subId === 'sugar' || subId === 'wood_fire' || subId === 'cooking_egg') && burned;
        const baseRef = meltThreshold < 500 ? Math.min(0, meltThreshold - 20) : 0;
        const speedScale = 0.45 + Math.max(0, temp - baseRef) / 140;
        const targetMelt = meltThreshold >= 500 ? 0 : temp < meltThreshold - 2 ? 0 : temp > meltThreshold + 4 ? 1 : (temp - (meltThreshold - 2)) / 6;
        const evapTarget = boilThreshold >= 500 || temp < boilThreshold - 25 ? 0 : temp < boilThreshold ? ((temp - (boilThreshold - 25)) / 24) * 0.48 : 1;

        particles.forEach(p => {
          if (p.kind === 'oxygen') {
            p.x += p.vx * heatFactor * dt;
            p.y += p.vy * heatFactor * dt;
            if (p.x < box.x + 12 || p.x > box.x + box.w - 12) p.vx *= -1;
            if (p.y < box.y + 12 || p.y > box.y + box.h - 16) p.vy *= -1;
            return;
          }
          const wantsMelt = !isCharred && targetMelt > (p.meltFrac || 0) * 0.85;
          p.meltT = wantsMelt ? Math.min(1, (p.meltT || 0) + dt * 1.8) : Math.max(0, (p.meltT || 0) - dt * 1.8);

          if (isCharred) {
            p.gasT = Math.max(0, (p.gasT || 0) - dt * 2);
            const j = subId === 'wood_fire' && temp >= 180 ? 4 : 1.5;
            p.x = p.hx + (Math.random() - 0.5) * j;
            p.y = p.hy + (Math.random() - 0.5) * j;
          } else if (p.meltT < 0.5) {
            p.gasT = Math.max(0, (p.gasT || 0) - dt * 2);
            const vib = 1.0 + Math.max(0, (temp - (meltThreshold - 25)) / 18) * 1.4;
            const pull = Math.min(1, 7 * dt);
            p.x += (p.hx - p.x) * pull + (Math.random() - 0.5) * vib * 0.85;
            p.y += (p.hy - p.y) * pull + (Math.random() - 0.5) * vib * 0.85;
          } else {
            const wantsGas = evapTarget > (p.evapFrac || 0);
            p.gasT = wantsGas ? Math.min(1, (p.gasT || 0) + dt * 0.65) : Math.max(0, (p.gasT || 0) - dt * 0.8);
            const g = p.gasT;
            const jitter = 180 * (1 - g * 0.65) * speedScale * dt;
            p.vx += (Math.random() - 0.5) * jitter;
            p.vy += (Math.random() - 0.5) * jitter;
            if (wantsGas && p.y > box.y + box.h * 0.42) p.vy -= 45 * dt;
            if (!wantsGas && p.y < box.y + box.h * 0.48) p.vy += 65 * dt;
            const maxS = (52 * (1 - g) + 92 * g) * speedScale;
            const spLen = Math.hypot(p.vx, p.vy);
            if (spLen > maxS) {
              p.vx = (p.vx / spLen) * maxS;
              p.vy = (p.vy / spLen) * maxS;
            } else if (g > 0.5 && spLen < maxS * 0.45) {
              const ang = Math.random() * Math.PI * 2;
              p.vx += Math.cos(ang) * maxS * 0.35;
              p.vy += Math.sin(ang) * maxS * 0.35;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const topBound = (box.y + box.h * 0.46) * (1 - g) + (box.y + 12) * g;
            if (p.x < box.x + 14) { p.x = box.x + 14; p.vx = Math.abs(p.vx); }
            if (p.x > box.x + box.w - 14) { p.x = box.x + box.w - 14; p.vx = -Math.abs(p.vx); }
            if (p.y < topBound) { p.y = topBound; p.vy = Math.abs(p.vy); }
            if (p.y > box.y + box.h - 10) { p.y = box.y + box.h - 10; p.vy = -Math.abs(p.vy); }
          }
        });

        if (isCharred && (subId === 'sugar' || subId === 'wood_fire') && gases.length < 22 && Math.random() < 0.25) {
          gases.push({
            x: box.x + 50 + Math.random() * (box.w - 100),
            y: box.y + box.h - 42,
            vy: -42 - Math.random() * 40,
            vx: (Math.random() - 0.5) * 26,
            r: 5 + Math.random() * 4,
            color: subId === 'wood_fire' ? '#fb923c' : '#9ca3af'
          });
        }
        gases.forEach(g => { g.x += g.vx * dt; g.y += g.vy * dt; });
        gases = gases.filter(g => g.y > box.y + 8);
      }
    }

    function draw() {
      const spec = SUBSTANCES[subId] || SUBSTANCES.water;
      const stInfo = getState();
      const desc = spec.describe(temp, stInfo);

      // Background
      ctx.fillStyle = (theme === 'noir-lab' || theme === 'forensic-cyan') ? '#0b1220' : '#132632';
      ctx.fillRect(0, 0, W, H);

      // Vessel / Lens interior
      ctx.save();
      ctx.fillStyle = theme === 'forensic-cyan' ? '#0f1b2e' : '#193242';
      ctx.strokeStyle = theme === 'brass-lens' ? '#d4a64a' : theme === 'forensic-cyan' ? '#06b6d4' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.clip();

      // Liquid background tint if liquid / solution (scales smoothly as particles evaporate)
      const isG78Liq = subId === 'pure_compound_h2o' || subId === 'river_mixture' || subId === 'suspension_mud' || subId === 'colloid_tyndall';
      const liqFrac = subId === 'seawater' || subId === 'dye_diffusion' || isG78Liq
        ? 1
        : particles.filter(p => (p.meltT || 0) >= 0.45 && (p.gasT || 0) < 0.65).length / (particles.length || 1);
      if ((subId === 'seawater' || subId === 'dye_diffusion' || isG78Liq || (spec.meltTemp != null && !burned)) && liqFrac > 0.04) {
        const a = Math.max(0, Math.min(1, liqFrac));
        ctx.fillStyle = subId === 'chocolate' ? `rgba(107, 59, 35, ${(0.28 * a).toFixed(3)})`
          : subId === 'wax' ? `rgba(229, 200, 107, ${(0.22 * a).toFixed(3)})`
          : subId === 'sugar' ? `rgba(217, 119, 6, ${(0.25 * a).toFixed(3)})`
          : subId === 'river_mixture' ? `rgba(34, 197, 94, 0.14)`
          : subId === 'suspension_mud' ? `rgba(180, 83, 9, ${settleMin >= 15 ? '0.09' : '0.26'})`
          : subId === 'colloid_tyndall' ? `rgba(250, 204, 21, 0.14)`
          : `rgba(56, 189, 248, ${(0.14 * a).toFixed(3)})`;
        const topY = isG78Liq ? box.y + box.h * 0.34 : box.y + box.h * 0.44;
        ctx.fillRect(box.x, topY, box.w, box.y + box.h - topY);
      }

      // Tyndall laser beam visualization when active
      if (beamOn) {
        const beamY = box.y + box.h * 0.58;
        const scatters = subId === 'colloid_tyndall' || (subId === 'suspension_mud' && settleMin < 15);
        if (scatters) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
          ctx.fillRect(box.x, beamY - 11, box.w, 22);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(box.x, beamY);
          ctx.lineTo(box.x + box.w, beamY);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
          ctx.setLineDash([5, 6]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(box.x, beamY);
          ctx.lineTo(box.x + box.w, beamY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        const tyTxt = scatters ? '⚡ Tyndall beam SCATTERED (visible path)' : '— Solution: Beam passes unseen (no Tyndall cone)';
        ctx.fillStyle = 'rgba(11, 18, 32, 0.88)';
        ctx.fillRect(box.x + 8, box.y + 8, 286, 20);
        ctx.fillStyle = scatters ? '#fde047' : '#94a3b8';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(tyTxt, box.x + 14, box.y + 22);
      }

      // Optional condenser lid for Solar Still
      if (subId === 'seawater' && condenser) {
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(box.x, box.y + 24);
        ctx.lineTo(box.x + box.w * 0.55, box.y + 8);
        ctx.lineTo(box.x + box.w, box.y + 28);
        ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Cool lid · Fresh drops: ${freshDrops}`, box.x + 12, box.y + 42);
      }

      // Heating flame bar at vessel bottom when hot
      if (temp >= 55) {
        const glow = Math.min(0.85, (temp - 40) / 140);
        const grad = ctx.createLinearGradient(0, box.y + box.h - 14, 0, box.y + box.h);
        grad.addColorStop(0, 'rgba(249,115,22,0)');
        grad.addColorStop(1, `rgba(249,115,22,${glow})`);
        ctx.fillStyle = grad;
        ctx.fillRect(box.x, box.y + box.h - 18, box.w, 18);
      }

      // Draw rising gas/smoke particles
      gases.forEach(g => {
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw main particles
      particles.forEach(p => {
        if (p.kind === 'o2_pair') {
          const dx = Math.cos(p.ang || 0) * 5.2, dy = Math.sin(p.ang || 0) * 5.2;
          ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.5;
          [[-dx, -dy], [dx, dy]].forEach(([ox, oy]) => {
            ctx.beginPath(); ctx.arc(p.x + ox, p.y + oy, 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          return;
        }
        if (p.kind === 'h2o_mol') {
          const a = p.ang || 0;
          const h1x = p.x + Math.cos(a + 0.9) * 6.5, h1y = p.y + Math.sin(a + 0.9) * 6.5;
          const h2x = p.x + Math.cos(a - 0.9) * 6.5, h2y = p.y + Math.sin(a - 0.9) * 6.5;
          ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(p.x, p.y, 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.2;
          [[h1x, h1y], [h2x, h2y]].forEach(([hx, hy]) => {
            ctx.beginPath(); ctx.arc(hx, hy, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          return;
        }
        if (p.kind === 'fert_unit') {
          ctx.fillStyle = '#3b82f6'; ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#7f1d1d';
          [[-6.8, 0], [6.8, 0]].forEach(([ox, oy]) => {
            ctx.beginPath(); ctx.arc(p.x + ox, p.y + oy, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#64748b';
          [[0, -6.6], [0, 6.6]].forEach(([ox, oy]) => {
            ctx.beginPath(); ctx.arc(p.x + ox, p.y + oy, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          return;
        }

        let fill = '#3a9bdc';
        let stroke = '#0c4a6e';
        if (p.kind === 'salt') { fill = '#f8fafc'; stroke = '#94a3b8'; }
        else if (p.kind === 'chocolate') { fill = '#7c4527'; stroke = '#3f1e0e'; }
        else if (p.kind === 'wax') { fill = '#facc15'; stroke = '#854d0e'; }
        else if (p.kind === 'sugar') {
          fill = burned ? '#1c1917' : temp >= 160 ? '#f59e0b' : '#f8fafc';
          stroke = burned ? '#57534e' : '#94a3b8';
        } else if (p.kind === 'soda') { fill = reacted ? '#cbd5e1' : '#f8fafc'; stroke = '#64748b'; }
        else if (p.kind === 'acid') { fill = '#84cc16'; stroke = '#3f6212'; }
        else if (p.kind === 'iron') { fill = p.rusted ? '#d97706' : '#94a3b8'; stroke = p.rusted ? '#78350f' : '#475569'; }
        else if (p.kind === 'oxygen') { fill = '#ef4444'; stroke = '#7f1d1d'; }
        else if (p.kind === 'wood_fire') { fill = burned ? '#9ca3af' : '#92400e'; stroke = '#451a03'; }
        else if (p.kind === 'cooking_egg') { fill = burned ? '#fef3c7' : '#facc15'; stroke = burned ? '#d97706' : '#a16207'; }
        else if (p.kind === 'dye') { fill = '#22c55e'; stroke = '#14532d'; }
        else if (p.kind === 'copper') { fill = '#ea580c'; stroke = '#7c2d12'; }
        else if (p.kind === 'silt') { fill = '#92400e'; stroke = '#451a03'; }
        else if (p.kind === 'colloid') { fill = '#fde047'; stroke = '#a16207'; }

        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Subtle bond mesh on cooked egg
        if (subId === 'cooking_egg' && burned) {
          ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.hx + 16, p.hy - 8);
          ctx.stroke();
        }
      });

      ctx.restore();

      // Clamped Top HUD Bar
      if (isLens) {
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${spec.name.split('(')[0].trim()} · ${Math.round(temp)} °C`, W / 2, 34);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11.5px system-ui, sans-serif';
        ctx.fillText(desc.phase, W / 2, 52);

        // Centered Bottom Legend inside circle safe chord
        const leg = spec.legend || [];
        ctx.font = '11px system-ui, sans-serif';
        const items = leg.map(([col, lbl]) => ({ col, lbl: lbl.replace(' particle', ''), w: ctx.measureText(lbl.replace(' particle', '')).width + 20 }));
        const totalW = items.reduce((a, b) => a + b.w, 0);
        let lx = (W - totalW) / 2;
        ctx.textAlign = 'left';
        items.forEach(it => {
          ctx.fillStyle = it.col;
          ctx.beginPath();
          ctx.arc(lx + 5, H - 30, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(it.lbl, lx + 13, H - 26);
          lx += it.w;
        });
      } else {
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(spec.name, 16, 22);

        ctx.fillStyle = '#7dd3fc';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(temp)} °C`, W - 16, 22);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${desc.phase} · ${desc.change}`, 16, 40);

        let lx = 16;
        ctx.font = '12px system-ui, sans-serif';
        (spec.legend || []).forEach(([col, lbl]) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(lx + 6, H - 18, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(lbl, lx + 15, H - 14);
          lx += ctx.measureText(lbl).width + 22;
        });
      }
    }

    function loop(now) {
      if (destroyed) return;
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      if (!paused) step(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    }

    function getState() {
      const waterLeft = particles.filter(p => p.kind === 'water' && !p.evap).length;
      const rustCount = particles.filter(p => p.kind === 'iron' && p.rusted).length;
      const spec = SUBSTANCES[subId] || SUBSTANCES.water;
      const st = {
        substance: subId,
        temp: Math.round(temp),
        paused,
        burned,
        reacted,
        dry,
        condenser,
        beamOn,
        settleMin,
        elapsedSec: Math.round(elapsedSec * 10) / 10,
        spreadPct,
        waterLeft,
        freshDrops,
        saltRecovered,
        rustCount
      };
      st.description = spec.describe(temp, st);
      return st;
    }

    initParticles();
    draw();
    rafId = requestAnimationFrame(loop);

    return {
      setSubstance(id, newTemp) {
        if (!SUBSTANCES[id]) return;
        subId = id;
        temp = newTemp != null ? newTemp : SUBSTANCES[id].defaultTemp;
        initParticles();
        draw();
        onChange(getState());
      },
      setTemp(t) {
        const spec = SUBSTANCES[subId] || SUBSTANCES.water;
        temp = Math.max(spec.minTemp, Math.min(spec.maxTemp, Number(t) || 0));
        onChange(getState());
      },
      setPaused(p) { paused = !!p; draw(); onChange(getState()); },
      setCondenser(c) { condenser = !!c; draw(); onChange(getState()); },
      setDry(d) { dry = !!d; initParticles(); draw(); onChange(getState()); },
      setBeam(b) { beamOn = !!b; draw(); onChange(getState()); },
      setSettleMin(m) { settleMin = Math.max(0, Math.min(30, Number(m) || 0)); step(0.05); draw(); onChange(getState()); },
      triggerReaction() { reacted = true; onChange(getState()); },
      step(dt) { step(dt || 0.05); draw(); onChange(getState()); },
      reset() { initParticles(); draw(); onChange(getState()); },
      getState,
      toDataURL() { draw(); return canvas.toDataURL('image/png'); },
      destroy() { destroyed = true; if (rafId) cancelAnimationFrame(rafId); }
    };
  }

  WAB.particles = { SUBSTANCES, create };
})(window);
