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
    },
    /* ---- Grade 6 Science Chef Academy Kitchen Substances ---- */
    butter: {
      name: 'Kitchen Butter',
      kind: 'physical',
      meltTemp: 35,
      boilTemp: 999,
      minTemp: 5,
      maxTemp: 85,
      defaultTemp: 18,
      legend: [['#fde047', 'Butter particle']],
      describe(T) {
        if (T < 35) return { phase: 'Solid Butter', change: 'Physical · Reversible', note: 'Butter particles stay in neat rows and wiggle gently. Strong pull keeps the stick in shape.' };
        return { phase: 'Melted Butter (Liquid)', change: 'Physical · Reversible', note: 'Heat made the butter particles move faster and slide past each other. Cooling makes it solid again!' };
      }
    },
    air_gas: {
      name: 'Air in a Kitchen Bag',
      kind: 'physical',
      meltTemp: -210,
      boilTemp: -190,
      minTemp: 0,
      maxTemp: 80,
      defaultTemp: 22,
      legend: [['#7dd3fc', 'Air particle']],
      describe(T, st) {
        if ((st.plunger || 0) > 0.25) return { phase: 'Squished Gas (Air)', change: 'Lots of empty space!', note: 'The plunger pushed the air particles closer together by squeezing out the empty space between them!' };
        return { phase: 'Gas (Air)', change: 'Unfixed shape & volume', note: 'Air particles zoom fast in all directions with huge empty spaces between them.' };
      }
    },
    sugar_water: {
      name: 'Sugar Stirred into Water',
      kind: 'mixture',
      meltTemp: 0,
      boilTemp: 100,
      minTemp: 5,
      maxTemp: 95,
      defaultTemp: 22,
      legend: [['#38bdf8', 'Water particle'], ['#f8fafc', 'Sugar particle']],
      describe(T, st) {
        if (st.reacted) return { phase: 'Sugar Dissolved in Water', change: 'Physical · Same total mass', note: 'Sugar particles spread into the spaces between water particles. Nothing disappeared!' };
        return { phase: 'Sugar Sitting at the Bottom', change: 'Ready to stir', note: 'Press Stir to mix the sugar into the water and watch where the particles go.' };
      }
    },
    bread_toast: {
      name: 'Slice of Bread in Toaster',
      kind: 'chemical_heat',
      charTemp: 140,
      minTemp: 20,
      maxTemp: 200,
      defaultTemp: 24,
      legend: [['#fde68a', 'Bread particle'], ['#92400e', 'New toast crust particle']],
      describe(T, st) {
        if (st.burned || T >= 140) return { phase: 'Golden Toast (New Substance!)', change: 'Chemical · Irreversible', note: 'Heat made bread particles break apart and snap into brand-new crunchy brown toast particles!' };
        return { phase: 'Soft White Bread', change: 'Before toasting', note: 'Bread particles wiggle in place. Turn up the toaster heat to see what happens!' };
      }
    },
    apple_air: {
      name: 'Cut Apple Slice in Air',
      kind: 'chemical',
      minTemp: 15,
      maxTemp: 40,
      defaultTemp: 22,
      legend: [['#fef9c3', 'Fresh apple'], ['#ef4444', 'Air (oxygen)'], ['#a16207', 'Brown apple']],
      describe(T, st) {
        if (st.dry) return { phase: 'Wrapped / Lemon-Coated Apple', change: 'Protected from air', note: 'Blocking air keeps oxygen particles away, so the apple stays crisp and pale!' };
        if (st.rustCount > 4) return { phase: 'Browned Apple Slice', change: 'Chemical · Triggered by air', note: 'Oxygen particles in the air reacted with the apple surface to make a new brown substance.' };
        return { phase: 'Fresh Cut Apple in Open Air', change: 'Air reacting slowly...', note: 'Watch oxygen particles from the air bump into the apple surface!' };
      }
    },
    baking_soda_water: {
      name: 'Baking Soda + Plain Water',
      kind: 'chemical',
      minTemp: 15,
      maxTemp: 60,
      defaultTemp: 22,
      legend: [['#f8fafc', 'Baking soda'], ['#38bdf8', 'Plain water']],
      describe(T, st) {
        if (st.reacted) return { phase: 'Mixed — No Fizz!', change: 'Physical · Dissolves only', note: 'Baking soda just spreads into plain water. Without a sour partner, no new gas is made!' };
        return { phase: 'Ready to Mix (Stove OFF)', change: 'No heat', note: 'Press Mix to stir baking soda into plain water and watch carefully.' };
      }
    },
    baking_soda_sour: {
      name: 'Baking Soda + Sour Lemon Juice',
      kind: 'chemical',
      minTemp: 15,
      maxTemp: 60,
      defaultTemp: 22,
      legend: [['#f8fafc', 'Soda'], ['#facc15', 'Sour'], ['#38bdf8', 'CO₂ gas'], ['#34d399', 'New salt']],
      describe(T, st) {
        if (st.reacted) return { phase: 'Cold Fizz! (Particles Rearranged)', change: 'Chemical · Same total particles', note: 'White soda + yellow sour particles collide and rearrange into cyan CO₂ gas bubbles + green dissolved salt — no extra particles appear!' };
        return { phase: 'Ready to Pour (Stove OFF)', change: 'Room temperature', note: 'Pour the sour lemon juice in! Watch white soda and yellow sour particles bump and transform into new products.' };
      }
    },
    baking_powder_water: {
      name: 'Baking Powder + Plain Water',
      kind: 'chemical',
      minTemp: 15,
      maxTemp: 80,
      defaultTemp: 22,
      legend: [['#f8fafc', 'Soda'], ['#facc15', 'Dry sour'], ['#38bdf8', 'CO₂ gas'], ['#34d399', 'New salt']],
      describe(T, st) {
        if (st.reacted) return { phase: 'Instant Fizz in Plain Water!', change: 'Chemical · Same total particles', note: 'Water lets the dry soda and sour partner move, collide, and rearrange into cyan CO₂ gas + green dissolved salt!' };
        return { phase: 'Dry Baking Powder (Wait for Water)', change: 'Dry particles stuck in place', note: 'Both dry powders sit side by side without reacting until you pour plain water in!' };
      }
    },
    yeast_dough: {
      name: 'Yeast + Warm Sugar Water (Stretch)',
      kind: 'chemical',
      minTemp: 4,
      maxTemp: 80,
      defaultTemp: 35,
      legend: [['#d6b384', 'Living yeast'], ['#f8fafc', 'Sugar food'], ['#38bdf8', 'CO₂ gas bubbles']],
      describe(T, st) {
        if (T >= 65) return { phase: 'Too Hot! Yeast Stopped', change: 'Overheated (>65 °C)', note: 'Boiling-hot water stops the tiny living yeast helpers, so no more gas bubbles form!' };
        if (T < 14) return { phase: 'Too Cold — Sleepy Yeast', change: 'Very slow', note: 'Cold water slows the yeast way down, so the dough barely rises.' };
        if (st.reacted) return { phase: 'Warm & Rising! (Slow CO₂ Bubbles)', change: 'Chemical · Biological helper', note: 'Warm living yeast turns sugar into steady carbon dioxide bubbles that puff up pizza dough!' };
        return { phase: 'Ready to Mix Yeast & Sugar', change: 'Warm water works best', note: 'Press Mix to wake up the yeast in warm sugar water.' };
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
    let separatedStart = !!opts.separatedStart;
    let freshDrops = 0;
    let saltRecovered = 0;
    let showAttractions = !!opts.showAttractions;
    let showSpeedTrails = !!opts.showSpeedTrails;
    let emptySpaceProbe = !!opts.emptySpaceProbe;
    let syringeMode = !!opts.syringeMode;
    let zoomMode = opts.zoomMode === 'out' ? 'out' : 'in';
    let hideZoomToggle = !!opts.hideZoomToggle;
    let macroTime = 0;
    let plunger = Math.max(0, Math.min(1, Number(opts.plunger) || 0));
    let onProbeTap = opts.onProbeTap || (() => {});
    let probePing = null; // { x, y, text, isEmpty, t }
    let theme = opts.theme || 'bench';
    let onChange = opts.onChange || (() => {});
    let particles = [];
    let gases = [];
    let reactionFlashes = [];
    let reactionCooldown = 0;
    let rafId = null;
    let lastTime = performance.now();
    let destroyed = false;
    const zoomBtnRect = { x: W - 116, y: H - 30, w: 102, h: 24 };

    function isCompressibleGas() {
      if (subId === 'air_gas' || subId === 'pure_element_o2') return true;
      const spec = SUBSTANCES[subId];
      return !!(spec && spec.boilTemp != null && temp >= spec.boilTemp);
    }

    function effectivePlungerY() {
      const baseTop = syringeMode ? box.y + 30 : box.y;
      if (plunger <= 0.01) return baseTop;
      const maxTravel = isCompressibleGas()
        ? (syringeMode ? (box.h - 46) * 0.62 : box.h * 0.62)
        : (syringeMode ? 3 : box.h * 0.04);
      return baseTop + plunger * maxTravel;
    }

    function initParticles() {
      burned = false;
      reacted = false;
      freshDrops = 0;
      saltRecovered = 0;
      elapsedSec = 0;
      spreadPct = 0;
      probePing = null;
      particles = [];
      gases = [];
      reactionFlashes = [];
      reactionCooldown = 0;
      const cols = 12, rows = 6;
      const sx = box.w * 0.72 / (cols - 1 || 1);
      const x0 = box.x + box.w * 0.14;
      const yBottom = box.y + box.h - 12;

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
      } else if (subId === 'sugar_water') {
        for (let i = 0; i < 28; i++) {
          particles.push({
            kind: 'water', r: 7,
            x: box.x + 22 + Math.random() * (box.w - 44),
            y: box.y + box.h * 0.40 + Math.random() * (box.h * 0.52),
            vx: (Math.random() - 0.5) * 58, vy: (Math.random() - 0.5) * 58
          });
        }
        if (!separatedStart) {
          for (let i = 0; i < 12; i++) {
            const hx = box.x + box.w * 0.34 + (i % 4) * 22;
            const hy = yBottom - Math.floor(i / 4) * 16;
            particles.push({
              kind: 'sugar_cube', r: 6.8,
              x: hx, y: hy, hx, hy,
              vx: (Math.random() - 0.5) * 46, vy: (Math.random() - 0.5) * 46
            });
          }
        }
      } else if (subId === 'baking_soda_water') {
        for (let i = 0; i < 26; i++) {
          particles.push({
            kind: 'water', r: 6.8,
            x: box.x + 22 + Math.random() * (box.w - 44),
            y: box.y + box.h * 0.38 + Math.random() * (box.h * 0.54),
            vx: (Math.random() - 0.5) * 55, vy: (Math.random() - 0.5) * 55
          });
        }
        if (!separatedStart) {
          for (let i = 0; i < 12; i++) {
            const hx = box.x + 56 + (i % 6) * ((box.w - 112) / 5);
            const hy = yBottom - Math.floor(i / 6) * 16;
            particles.push({ kind: 'soda', r: 7.2, x: hx, y: hy, hx, hy, vx: (Math.random() - 0.5) * 44, vy: (Math.random() - 0.5) * 44 });
          }
        }
      } else if (subId === 'baking_soda_acid' || subId === 'baking_soda_sour') {
        for (let i = 0; i < 12; i++) {
          const hx = box.x + 42 + (i % 6) * ((box.w - 84) / 5);
          const hy = yBottom - Math.floor(i / 6) * 16;
          particles.push({
            kind: 'soda', r: 7.5,
            x: hx, y: hy, hx, hy,
            vx: (Math.random() - 0.5) * 62, vy: -32 - Math.random() * 34
          });
        }
        if (!separatedStart) {
          for (let i = 0; i < 12; i++) {
            particles.push({
              kind: subId === 'baking_soda_sour' ? 'sour' : 'acid', r: 6.8,
              x: box.x + 36 + Math.random() * (box.w - 72),
              y: box.y + box.h * 0.40 + Math.random() * (box.h * 0.34),
              vx: (Math.random() - 0.5) * 68, vy: (Math.random() - 0.5) * 62
            });
          }
        }
      } else if (subId === 'baking_powder_water') {
        for (let i = 0; i < 16; i++) {
          const hx = box.x + 40 + (i % 8) * ((box.w - 80) / 7);
          const hy = yBottom - Math.floor(i / 8) * 16;
          particles.push({
            kind: i % 2 === 0 ? 'soda' : 'sour', r: 7.2,
            x: hx, y: hy, hx, hy,
            vx: (Math.random() - 0.5) * 64, vy: -28 - Math.random() * 34
          });
        }
      } else if (subId === 'yeast_dough') {
        for (let i = 0; i < 14; i++) {
          particles.push({
            kind: 'yeast', r: 8,
            x: box.x + 34 + Math.random() * (box.w - 68),
            y: box.y + box.h * 0.42 + Math.random() * (box.h * 0.48),
            vx: (Math.random() - 0.5) * 32, vy: (Math.random() - 0.5) * 32
          });
        }
        if (!separatedStart) {
          for (let i = 0; i < 16; i++) {
            particles.push({
              kind: 'sugar_cube', r: 6,
              x: box.x + 28 + Math.random() * (box.w - 56),
              y: box.y + box.h * 0.40 + Math.random() * (box.h * 0.50),
              vx: (Math.random() - 0.5) * 48, vy: (Math.random() - 0.5) * 48
            });
          }
        }
      } else if (subId === 'apple_air') {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 10; c++) {
            const hx = box.x + 48 + c * ((box.w - 96) / 9);
            const hy = yBottom - r * 17;
            particles.push({ kind: 'apple', r: 8, x: hx, y: hy, hx, hy, vx: 0, vy: 0, rusted: false, topRow: r === 2 });
          }
        }
        for (let i = 0; i < 10; i++) {
          particles.push({
            kind: 'oxygen', r: 5.5,
            x: box.x + 20 + Math.random() * (box.w - 40),
            y: box.y + 20 + Math.random() * (box.h * 0.52),
            vx: (Math.random() - 0.5) * 88, vy: (Math.random() - 0.5) * 88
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
        const chamberTop = syringeMode ? box.y + 38 : box.y + 18;
        if (syringeMode && initGas) {
          // Wide-spaced gas particles filling the full syringe chamber
          const count = 20;
          for (let i = 0; i < count; i++) {
            particles.push({
              kind: subId,
              r: 7.2,
              x: box.x + 28 + Math.random() * (box.w - 56),
              y: chamberTop + 10 + Math.random() * (box.y + box.h - chamberTop - 24),
              hx: box.x + box.w / 2, hy: box.y + box.h / 2,
              vx: (Math.random() - 0.5) * 70,
              vy: (Math.random() - 0.5) * 70,
              phaseOffset: i * 0.65,
              meltFrac: (i % 10) / 10,
              evapFrac: 0,
              meltT: 1,
              gasT: 1
            });
          }
        } else {
          const useRows = syringeMode ? 8 : rows;
          const useCols = syringeMode ? 12 : cols;
          const useX0 = syringeMode ? box.x + 34 : x0;
          const useSx = syringeMode ? (box.w - 68) / (useCols - 1) : sx;
          const useSy = syringeMode ? (yBottom - (chamberTop + 4)) / (useRows - 1) : 13.5;
          let idx = 0;
          for (let r = 0; r < useRows; r++) {
            for (let c = 0; c < useCols; c++) {
              const hx = useX0 + c * useSx + (!syringeMode && r % 2 ? useSx * 0.35 : 0);
              const hy = yBottom - r * useSy;
              particles.push({
                kind: subId,
                r: subId === 'chocolate' || subId === 'wood_fire' ? 6.4 : (syringeMode ? 8.2 : 5.6),
                x: initGas ? box.x + 20 + Math.random() * (box.w - 40) : initMelted ? (syringeMode ? hx + (Math.random() - 0.5) * 10 : box.x + 22 + Math.random() * (box.w - 44)) : hx,
                y: initGas ? box.y + 18 + Math.random() * (box.h - 34) : initMelted ? (syringeMode ? hy + (Math.random() - 0.5) * 10 : box.y + box.h * 0.52 + Math.random() * (box.h * 0.40)) : hy,
                hx, hy,
                vx: (Math.random() - 0.5) * 58,
                vy: (Math.random() - 0.5) * 32,
                phaseOffset: idx * 0.65,
                meltFrac: (idx % 10) / 10,
                evapFrac: ((idx * 7) % 40) / 40,
                meltT: initMelted ? 1 : 0,
                gasT: initGas ? 1 : 0
              });
              idx++;
            }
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
      macroTime += dt;
      const spec = SUBSTANCES[subId] || SUBSTANCES.water;
      const heatFactor = Math.max(0.25, (temp + 30) / 55);

      if (probePing) {
        probePing.t += dt;
        if (probePing.t > 3.6) probePing = null;
      }

      if (subId === 'sugar' && temp >= 185) burned = true;
      if (subId === 'wood_fire' && temp >= 180) burned = true;
      if (subId === 'cooking_egg' && temp >= 65) burned = true;
      if (subId === 'bread_toast' && temp >= 140) burned = true;

      const pCeiling = Math.max(box.y + 12, effectivePlungerY() + 10);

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
      } else if (subId === 'sugar_water' || subId === 'baking_soda_water') {
        const topLiq = box.y + box.h * 0.36;
        particles.forEach(p => {
          if (p.kind === 'water' || reacted) {
            p.vx += (Math.random() - 0.5) * 120 * heatFactor * dt;
            p.vy += (Math.random() - 0.5) * 120 * heatFactor * dt;
            const maxS = 54 * heatFactor;
            p.vx = Math.max(-maxS, Math.min(maxS, p.vx));
            p.vy = Math.max(-maxS, Math.min(maxS, p.vy));
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            if (p.x < box.x + 14) { p.x = box.x + 14; p.vx = Math.abs(p.vx); }
            if (p.x > box.x + box.w - 14) { p.x = box.x + box.w - 14; p.vx = -Math.abs(p.vx); }
            if (p.y < topLiq) { p.y = topLiq; p.vy = Math.abs(p.vy); }
            if (p.y > box.y + box.h - 12) { p.y = box.y + box.h - 12; p.vy = -Math.abs(p.vy); }
          } else {
            p.x = p.hx + (Math.random() - 0.5) * 1.4;
            p.y = p.hy + (Math.random() - 0.5) * 1.4;
          }
        });
      } else if (subId === 'baking_soda_acid' || subId === 'baking_soda_sour' || subId === 'baking_powder_water') {
        const topLiq = box.y + box.h * 0.36;
        const topGas = box.y + 18;
        const gasFloor = box.y + box.h * 0.32;
        reactionCooldown = Math.max(0, reactionCooldown - dt);
        particles.forEach(p => {
          if (!reacted) {
            if (subId === 'baking_powder_water' || p.kind === 'soda') {
              p.x = p.hx + (Math.random() - 0.5) * 1.2;
              p.y = p.hy + (Math.random() - 0.5) * 1.2;
              return;
            }
          }
          p.x += p.vx * heatFactor * dt;
          p.y += p.vy * heatFactor * dt;
          if (p.x < box.x + 16) { p.x = box.x + 16; p.vx = Math.abs(p.vx); }
          if (p.x > box.x + box.w - 16) { p.x = box.x + box.w - 16; p.vx = -Math.abs(p.vx); }
          if (p.kind === 'co2_gas') {
            if (p.y > gasFloor) p.vy -= 140 * dt;
            if (p.y < topGas) { p.y = topGas; p.vy = Math.abs(p.vy) * 0.72; }
            else if (p.y > gasFloor && p.vy > 0 && Math.random() < 0.08) { p.vy = -Math.abs(p.vy); }
            p.vy = Math.max(-95, Math.min(48, p.vy));
          } else {
            if (p.y < topLiq) { p.y = topLiq; p.vy = Math.abs(p.vy); }
            if (p.y > box.y + box.h - 14) { p.y = box.y + box.h - 14; p.vy = -Math.abs(p.vy); }
          }
        });
        if (reacted && reactionCooldown <= 0) {
          let paired = false;
          for (let i = 0; i < particles.length && !paired; i++) {
            const p = particles[i];
            if (p.kind !== 'soda') continue;
            for (let j = 0; j < particles.length && !paired; j++) {
              const q = particles[j];
              if (q.kind !== 'sour' && q.kind !== 'acid') continue;
              const dist = Math.hypot(p.x - q.x, p.y - q.y);
              if (dist < 28) {
                p.kind = 'co2_gas';
                p.r = 7.4;
                p.vx = (Math.random() - 0.5) * 44;
                p.vy = -62 - Math.random() * 34;
                q.kind = 'salt_prod';
                q.r = 6.6;
                q.vx = (Math.random() - 0.5) * 48;
                q.vy = 20 + Math.random() * 30;
                reactionFlashes.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, t: 0 });
                reactionCooldown = 0.22;
                paired = true;
              }
            }
          }
        }
        reactionFlashes.forEach(f => { f.t += dt; });
        reactionFlashes = reactionFlashes.filter(f => f.t < 0.55);
      } else if (subId === 'yeast_dough') {
        const yeastRate = temp >= 65 ? 0 : temp < 14 ? 0.04 : (temp >= 25 && temp <= 45 ? 0.28 : 0.14);
        const topLiq = box.y + box.h * 0.36;
        particles.forEach(p => {
          const sf = temp >= 65 ? 0.15 : Math.max(0.3, heatFactor * 0.75);
          p.x += p.vx * sf * dt;
          p.y += p.vy * sf * dt;
          if (p.x < box.x + 16) { p.x = box.x + 16; p.vx = Math.abs(p.vx); }
          if (p.x > box.x + box.w - 16) { p.x = box.x + box.w - 16; p.vx = -Math.abs(p.vx); }
          if (p.y < topLiq) { p.y = topLiq; p.vy = Math.abs(p.vy); }
          if (p.y > box.y + box.h - 14) { p.y = box.y + box.h - 14; p.vy = -Math.abs(p.vy); }
        });
        if (reacted && yeastRate > 0 && gases.length < 24 && Math.random() < yeastRate) {
          gases.push({
            x: box.x + 36 + Math.random() * (box.w - 72),
            y: box.y + box.h - 24,
            vy: -32 - Math.random() * 26,
            vx: (Math.random() - 0.5) * 16,
            r: 5.5 + Math.random() * 3.5,
            color: '#38bdf8'
          });
        }
        gases.forEach(g => { g.x += g.vx * dt; g.y += g.vy * dt; });
        gases = gases.filter(g => g.y > box.y + 10);
      } else if (subId === 'iron_rust' || subId === 'apple_air') {
        const targetKind = subId === 'apple_air' ? 'apple' : 'iron';
        const solids = particles.filter(p => p.kind === targetKind);
        particles.forEach(p => {
          if (p.kind === 'oxygen') {
            p.x += p.vx * heatFactor * dt;
            p.y += p.vy * heatFactor * dt;
            if (p.x < box.x + 12 || p.x > box.x + box.w - 12) p.vx *= -1;
            if (p.y < box.y + 12 || p.y > box.y + box.h - 28) p.vy *= -1;
            if (!dry && p.y > box.y + box.h - 62) {
              const target = solids.find(s => !s.rusted && Math.hypot(s.x - p.x, s.y - p.y) < 34);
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
        const topLiq = subId === 'pure_element_o2' ? pCeiling : box.y + box.h * 0.34;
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
        const isCharred = (subId === 'sugar' || subId === 'wood_fire' || subId === 'cooking_egg' || subId === 'bread_toast') && burned;
        const baseRef = meltThreshold < 500 ? Math.min(0, meltThreshold - 20) : 0;
        const speedScale = 0.45 + Math.max(0, temp - baseRef) / 140;
        const targetMelt = meltThreshold >= 500 ? 0 : temp < meltThreshold - 2 ? 0 : temp > meltThreshold + 4 ? 1 : (temp - (meltThreshold - 2)) / 6;
        const evapTarget = boilThreshold >= 500 || temp < boilThreshold - 25 ? 0 : temp < boilThreshold ? ((temp - (boilThreshold - 25)) / 24) * 0.48 : 1;

        // First update motion & state per particle
        const liqIdx = [];
        particles.forEach((p, idx) => {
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
            p.gasT = wantsGas ? Math.min(1, (p.gasT || 0) + dt * 1.15) : Math.max(0, (p.gasT || 0) - dt * 0.9);
            const g = p.gasT;
            if (g < 0.5 && !syringeMode) {
              // Real liquid: gravity pools it at the bottom, gentle convection & thermal slide keep it ALIVE & gliding!
              liqIdx.push(idx);
              const nxNorm = (p.x - (box.x + box.w / 2)) / (box.w / 2); // -1..1
              const nyNorm = (p.y - (box.y + box.h * 0.72)) / (box.h * 0.28); // roughly -1..1 in pool
              // Gentle looping twin-eddy current so particles glide over and around each other continuously
              const eddyVx = Math.sin(macroTime * 1.4 + p.phaseOffset * 0.25) * 24 + (-nyNorm) * Math.sin(macroTime * 0.7) * 42;
              const eddyVy = Math.cos(macroTime * 1.2 + nxNorm * 2.5) * 18;
              const thermal = 240 * speedScale * dt;
              p.vx += (Math.random() - 0.5) * thermal + eddyVx * dt * 2.4;
              p.vy += (Math.random() - 0.5) * (thermal * 0.8) + eddyVy * dt * 1.6 + 265 * (1 - g) * dt;
              const damp = Math.pow(0.955, dt * 60);
              p.vx *= damp;
              p.vy *= damp;
              const maxLiqS = 98 * speedScale;
              const spL = Math.hypot(p.vx, p.vy);
              if (spL > maxLiqS) { p.vx = (p.vx / spL) * maxLiqS; p.vy = (p.vy / spL) * maxLiqS; }
            } else {
              // Gas (or tightly packed syringe liquid)
              const jitter = 210 * (1 - g * 0.55) * speedScale * dt;
              p.vx += (Math.random() - 0.5) * jitter;
              p.vy += (Math.random() - 0.5) * jitter;
              if (wantsGas && p.y > box.y + box.h * 0.35 && plunger < 0.1) p.vy -= 140 * dt;
              const maxS = (syringeMode ? 36 : (62 * (1 - g) + 128 * g)) * speedScale;
              const spLen = Math.hypot(p.vx, p.vy);
              if (spLen > maxS) {
                p.vx = (p.vx / spLen) * maxS;
                p.vy = (p.vy / spLen) * maxS;
              } else if (g > 0.35 && spLen < maxS * 0.55) {
                const ang = Math.random() * Math.PI * 2;
                p.vx += Math.cos(ang) * maxS * 0.4;
                p.vy += Math.sin(ang) * maxS * 0.4;
              }
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const leftW = syringeMode ? box.x + 28 : box.x + p.r + 3;
            const rightW = syringeMode ? box.x + box.w - 28 : box.x + box.w - p.r - 3;
            const botW = box.y + box.h - p.r - 3;
            const rawTop = syringeMode ? (box.y + 36) : (box.y + p.r + 3);
            const topBound = Math.max(rawTop, pCeiling);
            if (p.x < leftW) { p.x = leftW; p.vx = Math.abs(p.vx) * (g < 0.5 && !syringeMode ? 0.55 : 1); }
            if (p.x > rightW) { p.x = rightW; p.vx = -Math.abs(p.vx) * (g < 0.5 && !syringeMode ? 0.55 : 1); }
            if (p.y < topBound) { p.y = topBound; p.vy = Math.abs(p.vy); }
            if (p.y > botW) {
              p.y = botW;
              p.vy = g < 0.5 && !syringeMode ? -Math.abs(p.vy) * 0.16 : -Math.abs(p.vy);
            }
          }
        });

        // Pairwise collision, sliding & short-range cohesion for liquid particles (and syringe liquid)
        if (liqIdx.length > 1) {
          for (let pass = 0; pass < 2; pass++) {
            for (let ii = 0; ii < liqIdx.length; ii++) {
              const a = particles[liqIdx[ii]];
              for (let jj = ii + 1; jj < liqIdx.length; jj++) {
                const b = particles[liqIdx[jj]];
                let dx = b.x - a.x;
                let dy = b.y - a.y;
                let dist = Math.hypot(dx, dy);
                if (dist < 0.001) { dx = 0.5; dy = -0.5; dist = Math.hypot(dx, dy); }
                const minD = (a.r + b.r) * 1.16;
                const nx = dx / dist;
                const ny = dy / dist;
                if (dist < minD) {
                  // Push apart so particles don't overlap; exchange normal velocity so they slide past!
                  const push = (minD - dist) * 0.52;
                  a.x -= nx * push;
                  a.y -= ny * push;
                  b.x += nx * push;
                  b.y += ny * push;
                  const rvx = b.vx - a.vx;
                  const rvy = b.vy - a.vy;
                  const vn = rvx * nx + rvy * ny;
                  if (vn < 0) {
                    const imp = -vn * 0.42;
                    a.vx -= imp * nx;
                    a.vy -= imp * ny;
                    b.vx += imp * nx;
                    b.vy += imp * ny;
                  }
                } else if (pass === 0 && dist < minD * 2.15) {
                  // Gentle short-range pull keeps liquid together as a cohesive flowing pool
                  const coh = 26 * dt;
                  a.vx += nx * coh;
                  a.vy += ny * coh;
                  b.vx -= nx * coh;
                  b.vy -= ny * coh;
                }
              }
            }
            // Also keep liquid particles from passing through still-solid particles when melting
            for (let ii = 0; ii < liqIdx.length; ii++) {
              const a = particles[liqIdx[ii]];
              for (let k = 0; k < particles.length; k++) {
                const s = particles[k];
                if (s === a || s.kind === 'oxygen' || (s.meltT || 0) >= 0.5) continue;
                const dx = a.x - s.x;
                const dy = a.y - s.y;
                const dist = Math.hypot(dx, dy) || 0.001;
                const minD = (a.r + s.r) * 1.08;
                if (dist < minD) {
                  const nx = dx / dist;
                  const ny = dy / dist;
                  a.x += nx * (minD - dist);
                  a.y += ny * (minD - dist);
                  const vn = a.vx * nx + a.vy * ny;
                  if (vn < 0) { a.vx -= 1.2 * vn * nx; a.vy -= 1.2 * vn * ny; }
                }
              }
              // Re-clamp to vessel walls after separation
              const lw = box.x + a.r + 3;
              const rw = box.x + box.w - a.r - 3;
              const bw = box.y + box.h - a.r - 3;
              if (a.x < lw) a.x = lw;
              if (a.x > rw) a.x = rw;
              if (a.y > bw) a.y = bw;
              if (a.y < box.y + a.r + 3) a.y = box.y + a.r + 3;
            }
          }
        }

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

    function drawMacroView(spec, desc) {
      const mx = box.x, my = box.y, mw = box.w, mh = box.h;
      const midX = mx + mw / 2;
      const meltT = spec.meltTemp;
      const boilT = spec.boilTemp;
      const isGasOnly = subId === 'air_gas' || subId === 'pure_element_o2';
      const solidAmt = isGasOnly ? 0
        : (meltT == null || meltT >= 500) ? (subId === 'seawater' || subId === 'sugar_water' || subId === 'dye_diffusion' || subId === 'baking_soda_water' || subId === 'baking_soda_sour' || subId === 'baking_powder_water' ? 0 : 1)
        : Math.max(0, Math.min(1, ((meltT + 6) - temp) / 10));
      const gasAmt = isGasOnly ? 1
        : (boilT == null || boilT >= 500) ? 0
        : Math.max(0, Math.min(1, (temp - (boilT - 20)) / 24));
      const liqAmt = Math.max(0, Math.min(1, 1 - solidAmt * 0.9 - gasAmt * 0.72));

      // Gentle light kitchen backdrop inside the container in Zoom Out mode
      ctx.fillStyle = '#0f2738';
      ctx.fillRect(mx, my, mw, mh);

      // Liquid colour by substance
      const liqCol = subId === 'butter' ? '#facc15'
        : subId === 'chocolate' ? '#7c3f1e'
        : subId === 'wax' ? '#fde68a'
        : subId === 'sugar' ? '#d97706'
        : subId === 'baking_soda_sour' ? '#fef08a'
        : subId === 'cooking_egg' ? (burned ? '#fef3c7' : '#fbbf24')
        : '#0ea5e9';
      const solidCol = subId === 'butter' ? '#fde047'
        : subId === 'chocolate' ? '#5c2d16'
        : subId === 'wax' ? '#fef3c7'
        : subId === 'sugar' ? '#f8fafc'
        : subId === 'bread_toast' ? (burned ? '#78350f' : '#e6b87d')
        : subId === 'apple_air' ? (dry ? '#fef9c3' : '#d97706')
        : subId === 'cooking_egg' ? '#fef3c7'
        : '#7dd3fc';

      // Flowing liquid pool at bottom
      if (liqAmt > 0.08 && subId !== 'bread_toast' && subId !== 'apple_air') {
        const poolH = mh * (0.14 + liqAmt * 0.36);
        const topY = my + mh - poolH;
        ctx.save();
        ctx.fillStyle = liqCol;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(mx, my + mh);
        for (let x = mx; x <= mx + mw; x += 14) {
          const wy = topY + Math.sin(macroTime * 2.8 + x * 0.04) * (temp > 50 ? 4 : 2.2);
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(mx + mw, my + mh);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        // Surface highlight
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = mx; x <= mx + mw; x += 14) {
          const wy = topY + Math.sin(macroTime * 2.8 + x * 0.04) * (temp > 50 ? 4 : 2.2);
          if (x === mx) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        // Fizzing / boiling bubbles in macro view
        if ((boilT != null && temp >= boilT - 12) || (reacted && (subId === 'baking_soda_sour' || subId === 'baking_powder_water' || subId === 'yeast_dough'))) {
          for (let i = 0; i < 12; i++) {
            const bx = mx + 26 + ((i * 31) % (mw - 52));
            const by = my + mh - 10 - ((macroTime * 55 + i * 29) % Math.max(20, poolH - 8));
            ctx.fillStyle = 'rgba(255,255,255,0.68)';
            ctx.beginPath();
            ctx.arc(bx, by, 3.5 + (i % 3), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Solid block sitting on bottom (shrinks cleanly into the liquid as it melts!)
      if (solidAmt > 0.05 && !isGasOnly) {
        const bw = mw * (0.28 + solidAmt * 0.34);
        const bh = mh * (0.14 + solidAmt * 0.36);
        const bx = midX - bw / 2;
        const by = my + mh - bh - 4;
        ctx.save();
        ctx.fillStyle = solidCol;
        ctx.strokeStyle = 'rgba(15,23,42,0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, solidAmt < 0.8 ? 16 : 8);
        ctx.fill();
        ctx.stroke();
        // Gloss highlight on solid block
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.beginPath();
        ctx.roundRect(bx + 10, by + 10, bw * 0.38, Math.max(8, bh * 0.16), 5);
        ctx.fill();
        // Label inside block
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        const lbl = subId === 'water' ? 'Solid Ice' : subId === 'butter' ? 'Butter Block' : subId === 'bread_toast' ? (burned ? 'Toast!' : 'Bread') : subId === 'apple_air' ? (dry ? 'Wrapped Apple' : 'Cut Apple') : spec.name.split('(')[0].trim();
        ctx.fillText(lbl, midX, by + bh / 2 + 4);
        ctx.restore();
      }

      // Swirling vapor / gas cloud when gas or hot steam
      if (gasAmt > 0.08) {
        ctx.save();
        for (let i = 0; i < 8; i++) {
          const cx = midX + Math.sin(macroTime * 0.9 + i * 1.1) * (mw * 0.32);
          const cy = my + 30 + ((i * 27 + macroTime * (isGasOnly ? 16 : -28)) % (mh - 60) + (mh - 60)) % (mh - 60);
          ctx.fillStyle = `rgba(224, 242, 254, ${(0.18 + gasAmt * 0.24).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(cx, cy, 24 + (i % 3) * 10, 0, Math.PI * 2);
          ctx.fill();
        }
        if (isGasOnly && plunger > 0.05) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
          ctx.fillRect(mx + 14, my + mh * 0.5, mw - 28, 24);
          ctx.fillStyle = '#86efac';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Squished smaller!', midX, my + mh * 0.5 + 16);
        }
        ctx.restore();
      }

      // Friendly hint pill at top of macro view
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(mx + 10, my + 10, Math.min(mw - 20, 290), 22, 6);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('🔭 1× Real-World View · Tap Zoom In for particles!', mx + 18, my + 25);
      ctx.restore();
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

      if (zoomMode === 'out') {
        drawMacroView(spec, desc);
        ctx.restore();
        // Draw header & footer bar + Zoom button cleanly below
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
        if (!hideZoomToggle) {
          ctx.fillStyle = '#0f766e';
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(zoomBtnRect.x, zoomBtnRect.y, zoomBtnRect.w, zoomBtnRect.h, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔬 Zoom In', zoomBtnRect.x + zoomBtnRect.w / 2, zoomBtnRect.y + 16);
        }
        return;
      }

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
        let topY = isG78Liq ? box.y + box.h * 0.34 : box.y + box.h * 0.44;
        if (!isG78Liq && subId !== 'seawater' && subId !== 'dye_diffusion' && !syringeMode) {
          const liqPs = particles.filter(p => (p.meltT || 0) >= 0.45 && (p.gasT || 0) < 0.5);
          if (liqPs.length) {
            const minPy = Math.min(...liqPs.map(p => p.y - p.r));
            topY = Math.max(box.y + 8, Math.min(box.y + box.h - 14, minPy - 2));
          }
        }
        ctx.fillRect(box.x, topY, box.w, box.y + box.h - topY);
        if (!isG78Liq && subId !== 'seawater' && subId !== 'dye_diffusion' && !syringeMode) {
          ctx.strokeStyle = subId === 'butter' ? `rgba(253, 224, 71, ${(0.35 * a).toFixed(3)})` : `rgba(125, 211, 252, ${(0.38 * a).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(box.x + 2, topY);
          ctx.lineTo(box.x + box.w - 2, topY);
          ctx.stroke();
        }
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

      // Draw attraction pull-lines ("magnet lines") between close particles when enabled
      if (showAttractions) {
        const isGasSub = isCompressibleGas();
        if (!isGasSub) {
          ctx.save();
          for (let i = 0; i < particles.length; i++) {
            const a = particles[i];
            if (a.evap || (a.gasT || 0) > 0.55 || a.kind === 'oxygen') continue;
            for (let j = i + 1; j < particles.length; j++) {
              const b = particles[j];
              if (b.evap || (b.gasT || 0) > 0.55 || b.kind === 'oxygen') continue;
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d < 46) {
                const isSolidPair = (a.meltT || 0) < 0.5 && (b.meltT || 0) < 0.5 && subId !== 'sugar_water' && subId !== 'baking_soda_water';
                ctx.strokeStyle = isSolidPair ? 'rgba(250, 204, 21, 0.72)' : 'rgba(125, 211, 252, 0.42)';
                ctx.lineWidth = isSolidPair ? 2.2 : 1.4;
                ctx.setLineDash(isSolidPair ? [4, 3] : [3, 5]);
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }
          ctx.setLineDash([]);
          ctx.restore();
        }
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

        // Motion speed trails / wiggle brackets when enabled
        if (showSpeedTrails) {
          const sp = Math.hypot(p.vx || 0, p.vy || 0);
          if ((p.meltT || 0) >= 0.5 || subId === 'air_gas' || p.kind === 'water' || p.kind === 'sour' || p.kind === 'acid' || p.kind === 'oxygen') {
            if (sp > 8) {
              const len = Math.min(18, sp * 0.16);
              const nx = (p.vx || 0) / sp, ny = (p.vy || 0) / sp;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(p.x - nx * (p.r + 1), p.y - ny * (p.r + 1));
              ctx.lineTo(p.x - nx * (p.r + 1 + len), p.y - ny * (p.r + 1 + len));
              ctx.stroke();
            }
          } else {
            // Solid wiggle marks so students see solids NEVER stop moving!
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r + 3.2, -0.5, 0.5);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r + 3.2, Math.PI - 0.5, Math.PI + 0.5);
            ctx.stroke();
          }
        }

        let fill = '#3a9bdc';
        let stroke = '#0c4a6e';
        if (p.kind === 'salt' || p.kind === 'sugar_cube') { fill = '#f8fafc'; stroke = '#94a3b8'; }
        else if (p.kind === 'butter') { fill = '#fde047'; stroke = '#a16207'; }
        else if (p.kind === 'air_gas') { fill = '#7dd3fc'; stroke = '#0369a1'; }
        else if (p.kind === 'bread_toast') { fill = burned ? '#92400e' : '#fde68a'; stroke = burned ? '#451a03' : '#b45309'; }
        else if (p.kind === 'apple') { fill = p.rusted ? '#a16207' : '#fef9c3'; stroke = p.rusted ? '#451a03' : '#ca8a04'; }
        else if (p.kind === 'yeast') { fill = temp >= 65 ? '#78716c' : '#d6b384'; stroke = '#57534e'; }
        else if (p.kind === 'chocolate') { fill = '#7c4527'; stroke = '#3f1e0e'; }
        else if (p.kind === 'wax') { fill = '#facc15'; stroke = '#854d0e'; }
        else if (p.kind === 'sugar') {
          fill = burned ? '#1c1917' : temp >= 160 ? '#f59e0b' : '#f8fafc';
          stroke = burned ? '#57534e' : '#94a3b8';
        } else if (p.kind === 'soda') { fill = '#f8fafc'; stroke = '#64748b'; }
        else if (p.kind === 'acid') { fill = '#84cc16'; stroke = '#3f6212'; }
        else if (p.kind === 'sour') { fill = '#facc15'; stroke = '#a16207'; }
        else if (p.kind === 'co2_gas') { fill = '#38bdf8'; stroke = '#0369a1'; }
        else if (p.kind === 'salt_prod') { fill = '#34d399'; stroke = '#065f46'; }
        else if (p.kind === 'water_drop') { fill = 'rgba(125,211,252,0.5)'; stroke = '#0284c7'; }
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

        // Subtle bond mesh on cooked egg or toasted bread
        if ((subId === 'cooking_egg' || subId === 'bread_toast') && burned) {
          ctx.strokeStyle = subId === 'bread_toast' ? 'rgba(146, 64, 14, 0.7)' : 'rgba(254, 243, 199, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.hx + 16, p.hy - 8);
          ctx.stroke();
        }
      });

      // Golden rearrangement rings & conservation count pill for soda/powder reactions
      if (reactionFlashes.length) {
        reactionFlashes.forEach(f => {
          const alpha = Math.max(0, 1 - f.t / 0.55);
          ctx.strokeStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(f.x, f.y, 10 + f.t * 42, 0, Math.PI * 2);
          ctx.stroke();
        });
      }
      if ((subId === 'baking_soda_sour' || subId === 'baking_soda_acid' || subId === 'baking_powder_water') && reacted) {
        const leftCnt = particles.filter(p => p.kind === 'soda' || p.kind === 'sour' || p.kind === 'acid').length;
        const prodCnt = particles.filter(p => p.kind === 'co2_gas' || p.kind === 'salt_prod').length;
        const pill = leftCnt === 0 ? `All rearranged! 0 reactants → ${prodCnt} products` : `Reactants left: ${leftCnt} → New products: ${prodCnt}`;
        ctx.font = 'bold 11px system-ui, sans-serif';
        const pw = ctx.measureText(pill).width + 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath();
        ctx.roundRect(box.x + 10, box.y + 8, pw, 22, 6);
        ctx.fill();
        ctx.fillStyle = leftCnt === 0 ? '#86efac' : '#fde047';
        ctx.textAlign = 'left';
        ctx.fillText(pill, box.x + 19, box.y + 23);
      }

      // Sealed Syringe / Piston illustration (always visible in syringeMode, or when plunger > 0)
      if (syringeMode || plunger > 0.01) {
        const py = effectivePlungerY();
        const wallL = syringeMode ? box.x + 18 : box.x + 2;
        const wallR = syringeMode ? box.x + box.w - 18 : box.x + box.w - 2;
        const wallW = wallR - wallL;
        const midX = box.x + box.w / 2;

        // Syringe barrel walls & mL graduation marks in syringeMode
        if (syringeMode) {
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.78)';
          ctx.lineWidth = 3;
          ctx.strokeRect(wallL, box.y + 24, wallW, box.h - 24);
          // mL tick marks along left wall
          ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.fillStyle = '#cbd5e1';
          ctx.textAlign = 'left';
          [0, 1, 2, 3].forEach(ti => {
            const ty = box.y + 36 + ti * ((box.h - 46) / 3.2);
            ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(wallL, ty); ctx.lineTo(wallL + 10, ty); ctx.stroke();
            ctx.fillText(`${100 - ti * 25}`, wallL + 12, ty + 3);
          });
          // Sealed cap badge on bottom of barrel
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(midX - 54, box.y + box.h - 14, 108, 14, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 9.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔒 SEALED NOZZLE', midX, box.y + box.h - 3.5);
        }

        // Empty space above stopper (pushed down region)
        if (py > box.y + 24) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
          ctx.fillRect(wallL + 1, box.y + 24, wallW - 2, Math.max(0, py - (box.y + 24)));
        }

        // Syringe T-Handle at top + metal piston rod pushing the rubber stopper
        const handleY = Math.max(box.y + 2, py - 28);
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        // Piston rod
        ctx.fillRect(midX - 7, handleY + 7, 14, Math.max(8, py - handleY - 14));
        ctx.strokeRect(midX - 7, handleY + 7, 14, Math.max(8, py - handleY - 14));
        // Wide T-handle grip
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.roundRect(midX - 48, handleY, 96, 11, 5); ctx.fill(); ctx.stroke();
        // Downward push arrow on T-handle when pushing
        if (plunger > 0.05) {
          ctx.fillStyle = isCompressibleGas() ? '#4ade80' : '#f87171';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText('⬇ PUSH', midX + 54, handleY + 9);
        }

        // Thick rubber stopper with two seal rings
        const stopperH = 14;
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.fillRect(wallL + 1, py - stopperH, wallW - 2, stopperH);
        ctx.strokeRect(wallL + 1, py - stopperH, wallW - 2, stopperH);
        // Colour status stripe on rubber stopper (green when squished, red when blocked, grey at rest)
        ctx.fillStyle = plunger <= 0.05 ? '#94a3b8' : (isCompressibleGas() ? '#22c55e' : '#ef4444');
        ctx.fillRect(wallL + 3, py - stopperH + 4, wallW - 6, 5);

        // Status pill when pushing (> 5%)
        if (plunger > 0.05) {
          const msg = isCompressibleGas()
            ? '✓ Squished! Empty space lets gas pack closer'
            : '✗ Won\'t squish! Packed right up to stopper';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
          ctx.beginPath();
          ctx.roundRect(wallL + 10, Math.min(box.y + box.h - 42, py + 6), wallW - 20, 24, 7);
          ctx.fill();
          ctx.fillStyle = isCompressibleGas() ? '#86efac' : '#fca5a5';
          ctx.font = 'bold 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(msg, midX, Math.min(box.y + box.h - 26, py + 22), wallW - 30);
        }
      }

      // Interactive Empty-Space Probe callout
      if (probePing) {
        const rad = 8 + Math.min(20, probePing.t * 28);
        ctx.strokeStyle = probePing.isEmpty ? '#fde047' : '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(probePing.x, probePing.y, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = 'bold 11px system-ui, sans-serif';
        const tw = Math.min(box.w - 16, Math.max(210, ctx.measureText(probePing.text).width + 24));
        const bx = Math.max(box.x + 8, Math.min(box.x + box.w - tw - 8, probePing.x - tw / 2));
        const by = Math.max(box.y + 8, Math.min(box.y + box.h - 36, probePing.y - 38));
        ctx.fillStyle = probePing.isEmpty ? '#fef9c3' : '#e0f2fe';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 28, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(probePing.text, bx + tw / 2, by + 18);
      }

      if (emptySpaceProbe && !probePing && plunger < 0.05) {
        const hint = '👆 Tap a dark gap!';
        ctx.font = 'bold 11px system-ui, sans-serif';
        const hw = ctx.measureText(hint).width + 16;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath();
        ctx.roundRect(box.x + box.w - hw - 8, box.y + 8, hw, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.fillText(hint, box.x + box.w - hw / 2 - 8, box.y + 23);
      }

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
        ctx.font = '11.5px system-ui, sans-serif';
        (spec.legend || []).forEach(([col, lbl]) => {
          if (!hideZoomToggle && lx + 60 > zoomBtnRect.x) return;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(lx + 5, H - 18, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(lbl, lx + 13, H - 14);
          lx += ctx.measureText(lbl).width + 20;
        });

        if (!hideZoomToggle) {
          ctx.fillStyle = '#1e3a5f';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(zoomBtnRect.x, zoomBtnRect.y, zoomBtnRect.w, zoomBtnRect.h, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 11.5px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔭 Zoom Out', zoomBtnRect.x + zoomBtnRect.w / 2, zoomBtnRect.y + 16);
        }
      }
    }

    function probeAt(cx, cy) {
      if (cx < box.x || cx > box.x + box.w || cy < box.y || cy > box.y + box.h) return null;
      const hitParticle = particles.some(p => Math.hypot(p.x - cx, p.y - cy) <= (p.r || 7) + 4);
      const isEmpty = !hitParticle;
      probePing = {
        x: cx,
        y: cy,
        isEmpty,
        t: 0,
        text: isEmpty
          ? 'Nothing here! Just empty space — not air or water!'
          : 'That is a particle! Tap the dark space BETWEEN them.'
      };
      draw();
      onProbeTap({ isEmpty, x: cx, y: cy, substance: subId });
      return probePing;
    }

    function onCanvasPointerDown(ev) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = (ev.clientX - rect.left) * (W / rect.width);
      const cy = (ev.clientY - rect.top) * (H / rect.height);
      if (!hideZoomToggle && cx >= zoomBtnRect.x && cx <= zoomBtnRect.x + zoomBtnRect.w && cy >= zoomBtnRect.y && cy <= zoomBtnRect.y + zoomBtnRect.h) {
        zoomMode = zoomMode === 'in' ? 'out' : 'in';
        draw();
        onChange(getState());
        return;
      }
      if (!emptySpaceProbe || zoomMode === 'out') return;
      probeAt(cx, cy);
    }
    function onCanvasPointerMove(ev) {
      if (hideZoomToggle) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = (ev.clientX - rect.left) * (W / rect.width);
      const cy = (ev.clientY - rect.top) * (H / rect.height);
      const overBtn = cx >= zoomBtnRect.x && cx <= zoomBtnRect.x + zoomBtnRect.w && cy >= zoomBtnRect.y && cy <= zoomBtnRect.y + zoomBtnRect.h;
      canvas.style.cursor = overBtn ? 'pointer' : (emptySpaceProbe && zoomMode === 'in' ? 'crosshair' : 'default');
    }
    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    canvas.addEventListener('pointermove', onCanvasPointerMove);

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
      const rustCount = particles.filter(p => (p.kind === 'iron' || p.kind === 'apple') && p.rusted).length;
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
        showAttractions,
        showSpeedTrails,
        emptySpaceProbe,
        zoomMode,
        plunger,
        compressible: isCompressibleGas(),
        particleCount: particles.length,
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
      setShowAttractions(b) { showAttractions = !!b; draw(); onChange(getState()); },
      setShowSpeedTrails(b) { showSpeedTrails = !!b; draw(); onChange(getState()); },
      setEmptySpaceProbe(b) { emptySpaceProbe = !!b; if (!b) probePing = null; draw(); onChange(getState()); },
      setZoomMode(m) { zoomMode = m === 'out' ? 'out' : 'in'; draw(); onChange(getState()); },
      getZoomMode() { return zoomMode; },
      setPlunger(v) { plunger = Math.max(0, Math.min(1, Number(v) || 0)); step(0.04); draw(); onChange(getState()); },
      triggerProbeAt(cx, cy) { return probeAt(cx != null ? cx : box.x + box.w * 0.5, cy != null ? cy : box.y + 34); },
      setSettleMin(m) { settleMin = Math.max(0, Math.min(30, Number(m) || 0)); step(0.05); draw(); onChange(getState()); },
      triggerReaction() {
        if (separatedStart && !reacted) {
          const spoutX = box.x + box.w * 0.5;
          const pour = (kind, r, n) => {
            for (let i = 0; i < n; i++) {
              particles.push({
                kind, r,
                x: spoutX + (Math.random() - 0.5) * 58,
                y: box.y + 12 + Math.random() * 24,
                vx: (Math.random() - 0.5) * 76,
                vy: 95 + Math.random() * 65
              });
            }
          };
          if (subId === 'sugar_water') pour('sugar_cube', 6.8, 12);
          else if (subId === 'baking_soda_water') pour('soda', 7.2, 12);
          else if (subId === 'baking_soda_sour') pour('sour', 6.8, 12);
          else if (subId === 'baking_soda_acid') pour('acid', 6.8, 12);
          else if (subId === 'baking_powder_water') pour('water_drop', 6.4, 10);
          else if (subId === 'yeast_dough') pour('sugar_cube', 6, 16);
        }
        reacted = true;
        onChange(getState());
      },
      step(dt) { step(dt || 0.05); draw(); onChange(getState()); },
      reset() { initParticles(); draw(); onChange(getState()); },
      getState,
      toDataURL() { draw(); return canvas.toDataURL('image/png'); },
      destroy() {
        destroyed = true;
        canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        canvas.removeEventListener('pointermove', onCanvasPointerMove);
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  WAB.particles = { SUBSTANCES, create };
})(window);
