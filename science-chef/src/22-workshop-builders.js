/* ==========================================================================
   Science Chef Academy — The Test Kitchen Workshop (Session 3)
   Three Open Builders + 4 Live-Checked Build Tasks + Open Kitchen Investigation:
     1. Particle Box Builder
        - Free Build + Build Task 1 ("Build a Melting Ice Cube")
        - Build Task 2 ("Prove Empty Space & Dissolving")
     2. Kitchen Reaction Station
        - Free Mix & Cook (14 kitchen ingredients + 4 triggers + live X-Ray Lens)
        - Build Task 3 ("Baking Soda vs. Baking Powder Showdown")
        - Build Task 4 ("Heat Trap Detective")
     3. Open Kitchen Investigation
        - 3-tier Research Questions (Foundation / Extension / Mastery)
        - 3-station Kitchen Experiment Bench + 📷 Screenshots
        - Journal with 1-at-a-time Tips + shared/table-graph-maker.js
        - 2-page auto-zoom Evidence Worksheet (student / blank / key)
   Exposes window.SC.workshop + hooks window.__wsParticleBox,
   window.__wsReactionStation, window.__wsInvestigation.
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};

  /* ========================================================================
     SHARED DATA: 14 KITCHEN INGREDIENTS & REACTION MODEL (Builder 2)
     ======================================================================== */
  const INGREDIENTS = [
    { id: 'butter', name: 'Butter', img: 'prop-butter-solid', group: 'food' },
    { id: 'ice', name: 'Ice Cube', img: 'prop-ice-glass', group: 'food' },
    { id: 'water', name: 'Plain Water', img: 'prop-ice-glass', group: 'liquid' },
    { id: 'sugar', name: 'Sugar', img: 'prop-sugar-bowl', group: 'powder' },
    { id: 'salt', name: 'Salt', img: 'prop-sugar-bowl', group: 'powder' },
    { id: 'egg', name: 'Raw Egg', img: 'prop-egg-raw', group: 'food' },
    { id: 'bread', name: 'White Bread', img: 'prop-toast', group: 'food' },
    { id: 'lemon', name: 'Lemon Juice (Sour)', img: 'prop-lemon-vinegar', group: 'sour' },
    { id: 'vinegar', name: 'Vinegar (Sour)', img: 'prop-lemon-vinegar', group: 'sour' },
    { id: 'baking_soda', name: 'Baking Soda', img: 'prop-baking-powders', group: 'powder' },
    { id: 'baking_powder', name: 'Baking Powder', img: 'prop-baking-powders', group: 'powder' },
    { id: 'yeast', name: 'Yeast + Warm Sugar', img: 'prop-yeast-dough', group: 'living' },
    { id: 'apple', name: 'Cut Apple Slice', img: 'prop-apple-halves', group: 'food' },
    { id: 'milk', name: 'Milk', img: 'prop-ice-glass', group: 'liquid' }
  ];

  const TRIGGERS = [
    { id: 'mix', label: '🥣 Mix (Stove OFF · 22 °C)', defaultTemp: 22 },
    { id: 'heat', label: '🔥 Heat (Stove ON)', defaultTemp: 80 },
    { id: 'cool', label: '❄️ Cool (Fridge / Freezer)', defaultTemp: 5 },
    { id: 'air', label: '🌬️ Leave in Open Air', defaultTemp: 22 }
  ];

  /* Pure-function reaction resolver (also tested directly in Node feasibility check) */
  function resolveKitchenReaction(ing1, ing2, trigger, temp) {
    const pair = [ing1, ing2].filter(Boolean);
    const has = id => pair.includes(id);
    const hasAny = ids => ids.some(id => pair.includes(id));
    const T = trigger === 'mix' ? 22 : Number(temp);
    const isSour = hasAny(['lemon', 'vinegar']);
    const hasLiquid = hasAny(['water', 'lemon', 'vinegar', 'milk']);

    // 1. Baking soda + sour liquid (lemon or vinegar) -> instant cold chemical fizz!
    if (has('baking_soda') && isSour) {
      return {
        substance: 'baking_soda_sour',
        img: 'prop-lemon-vinegar',
        temp: T,
        reacted: true,
        fizz: true,
        changeType: 'Chemical change',
        reversible: false,
        title: 'Big Cold Fizz! (Carbon Dioxide Gas)',
        clues: 'Lots of fast gas bubbles + fizzing sound — even with the stove OFF!',
        particleNote: 'Baking soda and sour liquid particles broke apart and snapped into new carbon dioxide gas.',
        afterCool: 'Still reacted — the new gas escaped and cannot turn back into dry baking soda.'
      };
    }

    // 2. Baking powder + any water/liquid -> instant chemical fizz!
    if (has('baking_powder') && hasLiquid) {
      return {
        substance: 'baking_powder_water',
        img: 'prop-baking-powders',
        temp: T,
        reacted: true,
        fizz: true,
        changeType: 'Chemical change',
        reversible: false,
        title: 'Instant Fizz in Liquid! (Baking Powder)',
        clues: 'Immediate bubbles — baking powder already has a dry sour partner packed inside!',
        particleNote: 'Liquid lets the baking soda and dry sour partner move, bump, and make new carbon dioxide gas.',
        afterCool: 'Still reacted — cooling cannot turn the fizzed mixture back into fresh baking powder.'
      };
    }

    // 3. Baking soda + plain water or milk -> dissolves ONLY, NO fizz (physical)
    if (has('baking_soda') && hasAny(['water', 'milk']) && !isSour) {
      return {
        substance: 'baking_soda_water',
        img: 'prop-baking-powders',
        temp: T,
        reacted: true,
        fizz: false,
        changeType: 'Physical change',
        reversible: true,
        title: 'Dissolves Quietly — No Fizz!',
        clues: 'Powder spreads out into the liquid with ZERO gas bubbles.',
        particleNote: 'Baking soda particles spread into empty spaces between water particles. No sour partner means no new substance!',
        afterCool: 'Still baking soda and water — evaporating the water brings the powder back.'
      };
    }

    // 4. Milk + sour liquid (lemon or vinegar) -> curdles (new solid clumps!)
    if (has('milk') && isSour) {
      return {
        substance: 'cooking_egg',
        img: 'prop-lemon-vinegar',
        temp: T,
        reacted: true,
        burned: true,
        fizz: false,
        changeType: 'Chemical change',
        reversible: false,
        title: 'Milk Curdles into Thick Clumps!',
        clues: 'New white solid curds form right away with a tangy smell.',
        particleNote: 'Sour liquid makes milk particles tangle into new solid clumps that cannot pour back into smooth milk.',
        afterCool: 'Stays clumpy — cooling will not turn the curds back into fresh milk.'
      };
    }

    // 5. Yeast + warm water/milk/sugar -> slow rising bubbles (stopped if >= 65 C)
    if (has('yeast')) {
      if (T >= 65) {
        return {
          substance: 'yeast_dough',
          img: 'prop-yeast-dough',
          temp: T,
          reacted: false,
          fizz: false,
          changeType: 'Too hot! Yeast stopped',
          reversible: false,
          title: 'Overheated Yeast — No Rise',
          clues: 'No rising bubbles at ' + T + ' °C because boiling-hot water harms living yeast.',
          particleNote: 'Living yeast helpers stop working above 65 °C, so no new gas bubbles form.',
          afterCool: 'Overheated yeast stays inactive even after cooling down.'
        };
      }
      if (T < 14) {
        return {
          substance: 'yeast_dough',
          img: 'prop-yeast-dough',
          temp: T,
          reacted: false,
          fizz: false,
          changeType: 'Very slow (too cold)',
          reversible: true,
          title: 'Cold Sleepy Yeast — Barely Rises',
          clues: 'Almost no bubbles at ' + T + ' °C.',
          particleNote: 'Cold particles move slowly so yeast barely makes gas until warmed to about 35 °C.',
          afterCool: 'Still sleepy in the cold; warming to 35 °C wakes it up!'
        };
      }
      return {
        substance: 'yeast_dough',
        img: 'prop-yeast-dough',
        temp: T,
        reacted: true,
        fizz: true,
        changeType: 'Chemical change (slow living helper)',
        reversible: false,
        title: 'Warm Dough Puffs Up Slowly!',
        clues: 'Steady carbon dioxide bubbles puff up the dough over time.',
        particleNote: 'Warm yeast turns sugar into new carbon dioxide gas bubbles that stretch the dough.',
        afterCool: 'New gas bubbles already formed from the sugar — cannot undo back into sugar.'
      };
    }

    // 6. Cut apple in air (or lemon protection!)
    if (has('apple')) {
      if (has('lemon')) {
        return {
          substance: 'apple_air',
          img: 'prop-apple-halves',
          temp: T,
          dry: true,
          fizz: false,
          changeType: 'Protected (No browning)',
          reversible: true,
          title: 'Lemon-Coated Apple Stays Pale!',
          clues: 'Lemon juice shields the cut apple surface from oxygen in the air.',
          particleNote: 'Oxygen particles cannot react with the coated apple particles, so no new brown substance forms.',
          afterCool: 'Stays fresh and pale in the fridge.'
        };
      }
      if (trigger === 'air' || T >= 18) {
        return {
          substance: 'apple_air',
          img: 'prop-apple-halves',
          temp: T,
          dry: false,
          fizz: false,
          changeType: 'Chemical change',
          reversible: false,
          title: 'Cut Apple Turns Brown in Open Air!',
          clues: 'Permanent brown coating on the cut surface (triggered by oxygen in air).',
          particleNote: 'Oxygen particles from the air react with apple particles to make a new brown substance.',
          afterCool: 'Still brown — chilling the slice cannot undo the brown chemical change.'
        };
      }
    }

    // 7. Raw egg heated >= 65 C -> chemical irreversible!
    if (has('egg')) {
      if (trigger === 'heat' && T >= 65) {
        return {
          substance: 'cooking_egg',
          img: 'prop-egg-cooked',
          temp: T,
          burned: true,
          fizz: false,
          changeType: 'Chemical change',
          reversible: false,
          title: 'Fried Solid Egg (New Substance!)',
          clues: 'Runny clear egg white turns firm and white permanently.',
          particleNote: 'Heat made the egg particles tangle and lock into a brand-new solid substance.',
          afterCool: 'Stays firm and cooked! Cooling back to 20 °C CANNOT make it raw again.'
        };
      }
      return {
        substance: 'cooking_egg',
        img: 'prop-egg-raw',
        temp: T,
        burned: false,
        fizz: false,
        changeType: 'No chemical change yet',
        reversible: true,
        title: 'Still Raw Liquid Egg (' + T + ' °C)',
        clues: 'Egg stays runny — needs heat of 65 °C or more to cook.',
        particleNote: 'Raw egg particles drift in liquid without snapping into new cooked strands.',
        afterCool: 'Stays raw liquid egg.'
      };
    }

    // 8. Bread heated >= 140 C -> toast (chemical!)
    if (has('bread')) {
      if (trigger === 'heat' && T >= 140) {
        return {
          substance: 'bread_toast',
          img: 'prop-toast',
          temp: T,
          burned: true,
          fizz: false,
          changeType: 'Chemical change',
          reversible: false,
          title: 'Crunchy Brown Toast (New Substance!)',
          clues: 'New brown crust, toasty smell, and crunch that cannot be undone.',
          particleNote: 'High heat broke bread particles apart and snapped them into new brown crust particles.',
          afterCool: 'Stays crunchy brown toast! Cooling back down CANNOT turn toast back into soft white bread.'
        };
      }
      return {
        substance: 'bread_toast',
        img: 'prop-toast',
        temp: T,
        burned: false,
        fizz: false,
        changeType: 'No chemical change yet',
        reversible: true,
        title: 'Warm Soft Bread (' + T + ' °C)',
        clues: 'Bread stays soft and white — turn heat to 140 °C or higher to toast it.',
        particleNote: 'Bread particles wiggle faster when warm, but stay the exact same bread particles.',
        afterCool: 'Still soft white bread.'
      };
    }

    // 9. Butter heated >= 35 C -> melts (physical, reversible!)
    if (has('butter')) {
      if (T >= 35) {
        return {
          substance: 'butter',
          img: 'prop-butter-melted',
          temp: T,
          fizz: false,
          changeType: 'Physical change',
          reversible: true,
          title: 'Melted Liquid Butter (Heat Trap!)',
          clues: 'Solid stick turns into golden liquid puddle — same butter smell and taste.',
          particleNote: 'Butter particles speed up and slide past each other. They are still the EXACT same butter particles!',
          afterCool: 'Turns right back into solid butter when cooled below 35 °C — 100% reversible!'
        };
      }
      return {
        substance: 'butter',
        img: 'prop-butter-solid',
        temp: T,
        fizz: false,
        changeType: 'Physical change',
        reversible: true,
        title: 'Solid Firm Butter (' + T + ' °C)',
        clues: 'Holds its fixed solid block shape.',
        particleNote: 'Butter particles wiggle in neat rows with strong attraction pull.',
        afterCool: 'Stays solid butter.'
      };
    }

    // 10. Sugar heated >= 185 C -> chars black (chemical!)
    if (has('sugar') && trigger === 'heat' && T >= 185 && !hasLiquid) {
      return {
        substance: 'sugar',
        img: 'prop-sugar-bowl',
        temp: T,
        burned: true,
        fizz: false,
        changeType: 'Chemical change',
        reversible: false,
        title: 'Burnt Black Charred Sugar!',
        clues: 'White sugar turns smoky and black with a bitter burnt smell.',
        particleNote: 'High heat broke sugar particles apart into black carbon and smoke — brand-new substances.',
        afterCool: 'Stays hard black char! Cooling cannot turn it back into white sugar.'
      };
    }

    // 11. Sugar or Salt + Water/Liquid -> dissolves (physical, reversible!)
    if (hasAny(['sugar', 'salt']) && hasLiquid) {
      const solute = has('sugar') ? 'Sugar' : 'Salt';
      return {
        substance: has('salt') ? 'seawater' : 'sugar_water',
        img: 'prop-sugar-bowl',
        temp: T,
        reacted: true,
        fizz: false,
        changeType: 'Physical change',
        reversible: true,
        title: solute + ' Dissolves in Liquid',
        clues: solute + ' disappears from sight, but total mass and taste stay the same!',
        particleNote: solute + ' particles spread evenly into the empty spaces between water particles. No new substance!',
        afterCool: 'Still a physical mixture — boiling off the water leaves solid ' + solute.toLowerCase() + ' behind.'
      };
    }

    // 12. Ice / Water state change (physical, reversible!)
    if (hasAny(['ice', 'water'])) {
      if (T >= 100) {
        return {
          substance: 'water',
          img: 'prop-boiling-pot',
          temp: T,
          fizz: true,
          changeType: 'Physical change',
          reversible: true,
          title: 'Boiling Water → Steam (100 °C)',
          clues: 'Steam bubbles form at 100 °C — still water, just turning into gas!',
          particleNote: 'Water particles zoom apart into gas. Cooling steam on a lid condenses it right back into liquid water!',
          afterCool: 'Condenses right back into liquid water (and freezes into ice below 0 °C) — reversible!'
        };
      }
      if (T <= 0) {
        return {
          substance: 'water',
          img: 'prop-ice-glass',
          temp: T,
          fizz: false,
          changeType: 'Physical change',
          reversible: true,
          title: 'Frozen Solid Ice (' + T + ' °C)',
          clues: 'Liquid water locks into a solid ice cube.',
          particleNote: 'Water particles slow down and lock into neat wiggling rows.',
          afterCool: 'Stays frozen solid ice; warming above 0 °C melts it right back!'
        };
      }
      return {
        substance: 'water',
        img: 'prop-ice-glass',
        temp: T,
        fizz: false,
        changeType: 'Physical change',
        reversible: true,
        title: has('ice') ? 'Ice Melted into Liquid Water (' + T + ' °C)' : 'Liquid Water (' + T + ' °C)',
        clues: 'Clear liquid that pours to fit its glass — same water particles.',
        particleNote: 'Water particles slide close past each other. Freezing below 0 °C turns it back into ice!',
        afterCool: 'Freezes right back into solid ice below 0 °C — 100% reversible!'
      };
    }

    // Default safe physical mix
    return {
      substance: 'water',
      img: (INGREDIENTS.find(i => i.id === ing1) || INGREDIENTS[0]).img,
      temp: T,
      fizz: false,
      changeType: 'Physical mixture',
      reversible: true,
      title: 'Simple Kitchen Mixture',
      clues: 'Ingredients sit side by side with no fizz, burning, or new substance.',
      particleNote: 'Each food keeps its own original particles — nothing snapped into a new substance.',
      afterCool: 'No new substance formed — particles stay the same.'
    };
  }

  /* ========================================================================
     4 LIVE-CHECKED BUILD TASKS (Used by Workshop, Teacher Page, Build Sheets)
     ======================================================================== */
  const BUILD_TASKS = [
    {
      id: 'bt1_melting_ice',
      builderId: 'particle_box',
      title: 'Build Task 1 · Build a Melting Ice Cube',
      shortTitle: 'Build a Melting Ice Cube',
      minutes: 15,
      obj: ['Ai', 'Aii', 'Aiii'],
      vocab: ['solid', 'liquid', 'melt', 'particle', 'attraction', 'physical change'],
      goal: 'Build a solid ice cube and melt it into liquid water while proving that particle speed and attraction change but the number of particles stays the same.',
      brief: '1. Put at least 12 water particles in the jar, set Heat to −10 °C or colder and Attraction Pull to 70%+, then press "Log Cold Solid".\n2. Warm the SAME jar to 15–60 °C with medium Attraction Pull (35–65%) without adding or removing particles, then press "Log Warm Liquid".',
      resultsColumns: ['Stage', 'Temperature (°C)', 'Attraction Pull (%)', 'Water Particles', 'State'],
      modelBuild: 'Cold Solid stage: 16 water particles at −12 °C with 85% attraction pull (neat wiggling rows). Warm Liquid stage: the exact same 16 water particles warmed to 25 °C with 50% attraction pull (sliding close together, not boiling).',
      exampleResults: [
        ['Cold Solid', '-12 °C', '85%', '16', 'Solid (Ice)'],
        ['Warm Liquid', '25 °C', '50%', '16', 'Liquid (Water)']
      ],
      evaluate(st) {
        const s = st || {};
        const cold = s.bt1Cold || null;
        const warm = s.bt1Warm || null;
        const c1 = !!(cold && cold.water >= 12 && cold.temp <= -10 && cold.pull >= 70);
        const c2 = !!(warm && warm.water >= 12 && warm.temp >= 15 && warm.temp <= 60 && warm.pull >= 35 && warm.pull <= 65);
        const c3 = !!(cold && warm && cold.water === warm.water && cold.water >= 12);
        const c4 = !!(warm && warm.temp < 100 && warm.pull >= 35);
        return [
          { id: 'cold', label: 'Cold solid logged (≤ −10 °C, pull ≥ 70%, ≥ 12 water particles)', pass: c1 },
          { id: 'warm', label: 'Warm liquid logged (15–60 °C, medium pull 35–65%)', pass: c2 },
          { id: 'same_count', label: 'Exact same water particle count before & after melting', pass: c3 },
          { id: 'liquid_close', label: 'Kept as close sliding liquid (did not turn into gas)', pass: c4 }
        ];
      },
      getResultsRows(st) {
        const rows = [];
        if (st && st.bt1Cold) rows.push(['Cold Solid', `${st.bt1Cold.temp} °C`, `${st.bt1Cold.pull}%`, String(st.bt1Cold.water), 'Solid (Ice)']);
        if (st && st.bt1Warm) rows.push(['Warm Liquid', `${st.bt1Warm.temp} °C`, `${st.bt1Warm.pull}%`, String(st.bt1Warm.water), 'Liquid (Water)']);
        return rows;
      },
      questions: [
        {
          id: 'bt1_q1',
          type: 'pick',
          obj: ['Ai', 'Aii'],
          dir: 'model-to-scenario',
          prompt: 'Choose the right words to describe what changed when your ice cube melted.',
          text: 'When ice melts into liquid water, its particles move {0}, their attraction pull becomes {1}, and the total number of particles {2}.',
          picks: [
            { options: ['faster', 'slower', 'not at all'], answer: 0 },
            { options: ['stronger', 'weaker', 'zero'], answer: 1 },
            { options: ['stays the same', 'gets smaller', 'doubles'], answer: 0 }
          ],
          model: 'faster; weaker; stays the same',
          feedback: 'Adding heat speeds particles up so they overcome some pull and slide past each other, while zero particles are lost or added.'
        },
        {
          id: 'bt1_q2',
          type: 'explain',
          obj: ['Aii', 'Aiii'],
          dir: 'evidence-to-claim',
          prompt: 'Use your logged particle counts and attraction pull numbers to explain why melting ice is a physical change.',
          words: ['particle', 'wiggle', 'slide', 'attraction', 'physical change'],
          checklist: [
            'Uses logged numbers showing the water particle count stayed the same',
            'Explains that particles changed from wiggling in rows to sliding as attraction weakened',
            'States that NO new substance was made, so melting is a reversible physical change'
          ],
          model: 'Melting ice is a physical change because my jar kept the exact same number of water particles before and after warming. Heat made the particles move faster so they went from wiggling in neat rows with strong attraction to sliding past each other with weaker attraction, without making any new substance.'
        }
      ],
      rubric: [
        ['Live Build Checks passed (Cold Solid & Warm Liquid logged with matching particle counts)', 4, ['Ai', 'Aii']],
        ['Q1: Choose the words about melting particles', 3, ['Ai', 'Aii']],
        ['Q2: Written explanation using logged build evidence', 3, ['Aii', 'Aiii']]
      ]
    },
    {
      id: 'bt2_empty_space',
      builderId: 'particle_box',
      title: 'Build Task 2 · Prove Empty Space & Dissolving',
      shortTitle: 'Prove Empty Space & Dissolving',
      minutes: 15,
      obj: ['Ai', 'Aii', 'Aiii'],
      vocab: ['empty space', 'compress', 'gas', 'dissolve', 'mass', 'physical change'],
      goal: 'Prove that gases squish because of empty space between particles, and show sugar particles fitting into spaces between water particles with unchanged total mass.',
      brief: '1. Tap "Preset: Air Bag" (or empty the jar and add ≥ 8 air particles with pull ≤ 15%). Push the Squish Plunger to 60%+, tap an empty gap with Empty-Space Tap ON, and press "Log Gas Squish".\n2. Tap "Preset: Sugar + Water" (≥ 10 water + ≥ 4 sugar at 15–50 °C, pull 25–75%), press "Stir Sugar", and press "Log Sugar Dissolving".',
      resultsColumns: ['Test', 'Particles in Jar', 'Plunger Squish', 'Empty Space / Mass Result'],
      modelBuild: 'Gas Squish test: 12 air particles at 22 °C, pull 5%, plunger pushed to 70%, empty gap probed ("Nothing is here — just empty space"). Sugar Dissolving test: 14 water + 6 sugar particles (20 total) stirred at 22 °C; sugar spreads between water particles and total mass stays identical.',
      exampleResults: [
        ['Gas Squish', '12 air', '70% (squished easily!)', 'Empty gap probed: nothing between particles'],
        ['Sugar Dissolving', '14 water + 6 sugar (20)', '0% (liquid will not squish)', 'Mass unchanged: 20 particles before = 20 after']
      ],
      evaluate(st) {
        const s = st || {};
        const gas = s.bt2Gas || null;
        const sug = s.bt2Sugar || null;
        const c1 = !!(gas && gas.air >= 8 && !(gas.water > 0) && !(gas.sugar > 0) && gas.pull <= 15 && gas.plunger >= 60);
        const c2 = !!(s.probedEmpty || (gas && gas.probedEmpty));
        const c3 = !!(sug && sug.water >= 10 && sug.sugar >= 4 && sug.stirred && sug.temp >= 15 && sug.temp <= 50 && (sug.pull == null || (sug.pull >= 25 && sug.pull <= 75)));
        const c4 = !!(sug && sug.totalBefore === sug.totalAfter && sug.totalAfter >= 14);
        return [
          { id: 'gas_squish', label: 'Gas-only squish logged (≥ 8 air, pull ≤ 15%, plunger ≥ 60%)', pass: c1 },
          { id: 'empty_probe', label: 'Empty space between particles tapped with Empty-Space Probe', pass: c2 },
          { id: 'sugar_mix', label: 'Sugar + water stirred & logged (≥ 10 water + ≥ 4 sugar at 15–50 °C)', pass: c3 },
          { id: 'mass_same', label: 'Total particle count & mass stayed the same after stirring', pass: c4 }
        ];
      },
      getResultsRows(st) {
        const rows = [];
        if (st && st.bt2Gas) rows.push(['Gas Squish', `${st.bt2Gas.air} air`, `${st.bt2Gas.plunger}%`, st.probedEmpty ? 'Empty gap probed: nothing inside' : 'Not probed yet']);
        if (st && st.bt2Sugar) rows.push(['Sugar Dissolving', `${st.bt2Sugar.water} water + ${st.bt2Sugar.sugar} sugar`, `${st.bt2Sugar.plunger}%`, `Total ${st.bt2Sugar.totalBefore} → ${st.bt2Sugar.totalAfter} (same mass)`]);
        return rows;
      },
      questions: [
        {
          id: 'bt2_q1',
          type: 'reason',
          obj: ['Ai', 'Aiii'],
          sure: true,
          dir: 'scenario-to-model',
          prompt: 'You pushed the plunger on a sealed jar of air and it squished easily. What is inside the spaces between the air particles?',
          answers: [
            'Nothing at all — just empty space',
            'Even tinier pieces of invisible air',
            'A thin layer of clear water vapour',
            'A thin layer of invisible kitchen oil'
          ],
          answerIdx: 0,
          reasons: [
            'Gaps between gas particles hold nothing at all, so pushing them closer shrinks those gaps',
            'Extra air particles fill every gap and shrink smaller when the plunger pushes down',
            'Water vapour fills the gaps between gas particles and leaks out through the jar walls',
            'Gas particles themselves flatten like soft sponges when you press the plunger hard'
          ],
          reasonIdx: 0,
          model: 'Answer: Nothing at all — just empty space. Reason: Gaps between gas particles hold nothing at all, so pushing them closer shrinks those gaps.',
          feedback: 'Rule 2 of particle theory: there is empty space — nothing at all — between particles. That is why gases can be compressed!'
        },
        {
          id: 'bt2_q2',
          type: 'explain',
          obj: ['Aii', 'Aiii'],
          dir: 'evidence-to-claim',
          prompt: 'Use your Sugar + Water build to explain why dissolved sugar has NOT disappeared.',
          words: ['empty space', 'dissolve', 'spread', 'mass', 'physical change'],
          checklist: [
            'Explains that sugar particles spread into the empty spaces between water particles',
            'States that the total particle count and mass stayed the same after stirring',
            'Identifies dissolving as a physical change because no new substance was made'
          ],
          model: 'Dissolved sugar has not disappeared. When I stirred the jar, the sugar particles spread out into the empty spaces between the water particles, so the total particle count and mass stayed the same. Because no new substance formed, dissolving is a physical change.'
        }
      ],
      rubric: [
        ['Live Build Checks passed (Gas Squish, Empty-Space Probe, Sugar Dissolving, Mass Same)', 4, ['Ai', 'Aii']],
        ['Q1: Answer & Reason on empty space between gas particles', 2, ['Ai', 'Aiii']],
        ['Q2: Written explanation of dissolving & unchanged mass', 3, ['Aii', 'Aiii']]
      ]
    },
    {
      id: 'bt3_fizz_showdown',
      builderId: 'reaction_station',
      title: 'Build Task 3 · Baking Soda vs. Baking Powder Showdown',
      shortTitle: 'Baking Soda vs. Baking Powder',
      minutes: 15,
      obj: ['Ai', 'Aii', 'Aiii'],
      vocab: ['baking soda', 'baking powder', 'sour liquid', 'carbon dioxide', 'chemical change'],
      goal: 'Prove with the stove OFF why baking powder fizzes in plain water while baking soda needs a sour liquid.',
      brief: '1. Keep the trigger on "Mix (Stove OFF · 22 °C)".\n2. Run and log all 3 tests: Baking Soda + Plain Water, Baking Soda + Lemon Juice (or Vinegar), and Baking Powder + Plain Water.',
      resultsColumns: ['Ingredient 1', 'Ingredient 2', 'Temp (°C)', 'Fizz Bubbles?', 'Change Type'],
      modelBuild: 'All 3 tests run at 22 °C (stove OFF): Baking Soda + Plain Water → NO fizz (physical dissolving); Baking Soda + Lemon Juice (or Vinegar) → BIG fizz (chemical); Baking Powder + Plain Water → INSTANT fizz (chemical, because baking powder already carries a dry sour partner).',
      exampleResults: [
        ['Baking Soda', 'Plain Water', '22 °C', 'No fizz', 'Physical change'],
        ['Baking Soda', 'Lemon Juice (Sour)', '22 °C', 'Big fizz (CO₂)', 'Chemical change'],
        ['Baking Powder', 'Plain Water', '22 °C', 'Instant fizz (CO₂)', 'Chemical change']
      ],
      evaluate(st) {
        const allLogs = (st && Array.isArray(st.logs)) ? st.logs : [];
        // Isolate BT3 logs when tagged (still compatible with untagged Node test logs)
        const logs = allLogs.filter(l => !l.taskId || l.taskId === 'bt3_fizz_showdown');
        const hasPair = (a, bList, coldOnly) => logs.some(l => {
          const ps = [l.ing1, l.ing2];
          const match = ps.includes(a) && bList.some(b => ps.includes(b));
          return match && (!coldOnly || (l.trigger === 'mix' && l.temp === 22));
        });
        const c2 = hasPair('baking_soda', ['water'], true);
        const c3 = hasPair('baking_soda', ['lemon', 'vinegar'], true);
        const c4 = hasPair('baking_powder', ['water'], true);
        const relevant = logs.filter(l => [l.ing1, l.ing2].some(x => x === 'baking_soda' || x === 'baking_powder'));
        const c1 = relevant.length > 0 && relevant.every(l => l.trigger === 'mix' && l.temp === 22);
        return [
          { id: 'stove_off', label: 'Stove kept OFF (Mix at 22 °C) for showdown tests', pass: c1 },
          { id: 'bs_water', label: 'Tested Baking Soda + Plain Water (logged: NO fizz)', pass: c2 },
          { id: 'bs_sour', label: 'Tested Baking Soda + Sour Liquid (logged: BIG fizz)', pass: c3 },
          { id: 'bp_water', label: 'Tested Baking Powder + Plain Water (logged: INSTANT fizz)', pass: c4 }
        ];
      },
      getResultsRows(st) {
        const allLogs = (st && Array.isArray(st.logs)) ? st.logs : [];
        const logs = allLogs.filter(l => !l.taskId || l.taskId === 'bt3_fizz_showdown');
        return logs.filter(l => [l.ing1, l.ing2].some(x => x === 'baking_soda' || x === 'baking_powder')).map(l => [
          l.name1, l.name2, `${l.temp} °C`, l.fizz ? 'Yes — CO₂ fizz' : 'No fizz', l.changeType
        ]);
      },
      questions: [
        {
          id: 'bt3_q1',
          type: 'mcq',
          obj: ['Ai', 'Aii'],
          dir: 'model-to-scenario',
          prompt: 'Why did baking powder fizz right away in plain water with the stove OFF, while baking soda did not?',
          options: [
            'Baking powder already has a dry sour partner packed inside, and water lets the particles mix and react',
            'Baking powder stores trapped boiling heat inside its grains, so plain water starts boiling right away',
            'Baking powder is only made of compressed air bubbles that pop out as soon as water touches them',
            'Baking soda only dissolves in hot water above 80 °C, so room-temperature water cannot touch it'
          ],
          answer: 0,
          model: 'Baking powder already has a dry sour partner packed inside, and water lets the particles mix and react.',
          feedback: 'Baking powder contains baking soda AND a dry sour powder! Adding water lets both kinds of particles move, bump, and make new carbon dioxide gas.'
        },
        {
          id: 'bt3_q2',
          type: 'explain',
          obj: ['Aii', 'Aiii'],
          dir: 'evidence-to-claim',
          prompt: 'Use your three 22 °C tests to explain whether chemical changes always need heat.',
          words: ['baking powder', 'dry sour partner', 'water', 'carbon dioxide', 'chemical change'],
          checklist: [
            'States clearly that chemical changes do NOT always need heat (stove was OFF at 22 °C)',
            'Contrasts baking soda + plain water (no fizz) with baking soda + sour liquid OR baking powder + water (fizz)',
            'Explains that new carbon dioxide gas formed when the right partner particles met in liquid'
          ],
          model: 'Chemical changes do not always need heat. With the stove OFF at 22 °C, baking soda in plain water only dissolved with no fizz, but baking soda with sour lemon juice and baking powder with water both fizzed. Baking powder already has a dry sour partner inside, so adding water let the particles react and make new carbon dioxide gas.'
        }
      ],
      rubric: [
        ['Live Build Checks passed (Stove OFF + all 3 showdown tests logged)', 4, ['Ai', 'Aii']],
        ['Q1: Explain why baking powder fizzes in plain water', 1, ['Ai', 'Aii']],
        ['Q2: Written explanation using cold-bowl test evidence', 3, ['Aii', 'Aiii']]
      ]
    },
    {
      id: 'bt4_heat_trap',
      builderId: 'reaction_station',
      title: 'Build Task 4 · Heat Trap Detective',
      shortTitle: 'Heat Trap Detective',
      minutes: 15,
      obj: ['Ai', 'Aii', 'Aiii'],
      vocab: ['heat', 'reversible', 'irreversible', 'physical change', 'chemical change'],
      goal: 'Run one heated physical change and one heated chemical change, cool both back down, and prove why heat alone does not mean a chemical change.',
      brief: '1. Set Ingredient 2 to "— None —" and Trigger to "Heat". Test a PHYSICAL heat change (Butter at 60 °C or Ice at 40 °C), press "Run Test & Log Result", then press "Cool Back Down (Undo Test)".\n2. Next test a CHEMICAL heat change (Raw Egg ≥ 65 °C, Bread ≥ 140 °C, or dry Sugar ≥ 185 °C with Ingredient 2 = None), press "Run Test & Log Result", then press "Cool Back Down (Undo Test)".',
      resultsColumns: ['Food Tested', 'Heated To (°C)', 'Heated Result', 'After Cooling Down', 'Change Type'],
      modelBuild: 'Physical heat test: Butter heated to 60 °C (melts into liquid) → cooled back down → turns solid butter again (reversible!). Chemical heat test: Raw Egg heated to 80 °C (cooks into firm white solid) → cooled back down → stays cooked solid (irreversible new substance!).',
      exampleResults: [
        ['Butter', '60 °C', 'Melted liquid butter', 'Turned back into solid butter!', 'Physical change'],
        ['Raw Egg', '80 °C', 'Fried solid egg', 'Stayed cooked solid — cannot uncook!', 'Chemical change']
      ],
      evaluate(st) {
        const allLogs = (st && Array.isArray(st.logs)) ? st.logs : [];
        const logs = allLogs.filter(l => !l.taskId || l.taskId === 'bt4_heat_trap');
        const heatedPhys = logs.find(l => l.trigger === 'heat' && l.changeType === 'Physical change');
        const heatedPhysCooled = logs.find(l => l.trigger === 'heat' && l.changeType === 'Physical change' && l.cooled);
        const heatedChem = logs.find(l => l.trigger === 'heat' && l.changeType === 'Chemical change');
        const heatedChemCooled = logs.find(l => l.trigger === 'heat' && l.changeType === 'Chemical change' && l.cooled);
        return [
          { id: 'h_phys', label: 'Heated physical change tested (e.g., Butter or Ice melted)', pass: !!heatedPhys },
          { id: 'h_phys_cool', label: 'Heated physical food cooled back down (proved reversible)', pass: !!heatedPhysCooled },
          { id: 'h_chem', label: 'Heated chemical change tested (e.g., Egg, Bread, or Charred Sugar)', pass: !!heatedChem },
          { id: 'h_chem_cool', label: 'Heated chemical food cooled back down (proved irreversible)', pass: !!heatedChemCooled }
        ];
      },
      getResultsRows(st) {
        const allLogs = (st && Array.isArray(st.logs)) ? st.logs : [];
        const logs = allLogs.filter(l => !l.taskId || l.taskId === 'bt4_heat_trap');
        return logs.filter(l => l.trigger === 'heat').map(l => [
          l.name2 && l.name2 !== 'None' ? `${l.name1} + ${l.name2}` : l.name1,
          `${l.temp} °C`,
          l.title,
          l.cooled ? l.afterCool : 'Not cooled down yet',
          l.changeType
        ]);
      },
      questions: [
        {
          id: 'bt4_q1',
          type: 'sort',
          obj: ['Ai', 'Aiii'],
          dir: 'scenario-to-model',
          prompt: 'Sort each heated kitchen change into Physical (reversible) or Chemical (new substance).',
          groups: ['Physical change', 'Chemical change'],
          items: [
            { text: 'Melting butter in a warm pan at 55 °C', group: 0 },
            { text: 'Frying a raw egg firm at 85 °C', group: 1 },
            { text: 'Boiling pasta water into steam at 100 °C', group: 0 },
            { text: 'Toasting white bread brown at 160 °C', group: 1 }
          ],
          model: 'Physical: melting butter, boiling water. Chemical: frying an egg, toasting bread.',
          feedback: 'Heat can cause BOTH physical changes (same particles moving faster) and chemical changes (particles snapping into new substances).'
        },
        {
          id: 'bt4_q2',
          type: 'explain',
          obj: ['Aii', 'Aiii'],
          dir: 'claim-to-evidence',
          prompt: 'A friend says: "Anything changed by a hot stove is a chemical change." Use your two cooled-down tests to prove them wrong.',
          words: ['heat', 'reversible', 'irreversible', 'new substance', 'particle'],
          checklist: [
            'Names the heated physical food (e.g., butter or ice) and notes it returned to its original state when cooled (reversible)',
            'Names the heated chemical food (e.g., egg, bread, or charred sugar) and notes it stayed changed when cooled (irreversible)',
            'Explains that chemical changes make new substances with rearranged particles, while physical changes keep the same particles'
          ],
          model: 'My friend is wrong because heat can cause a reversible physical change too. When I heated butter it melted, and when I cooled it back down it turned solid again because the butter particles stayed the same. When I heated a raw egg it cooked solid and stayed irreversible after cooling because its particles formed a new substance.'
        }
      ],
      rubric: [
        ['Live Build Checks passed (Both heated tests run and cooled back down)', 4, ['Ai', 'Aii']],
        ['Q1: Sort 4 heated kitchen changes', 4, ['Ai', 'Aiii']],
        ['Q2: Written rebuttal using cooled-down evidence', 3, ['Aii', 'Aiii']]
      ]
    }
  ];

  /* ========================================================================
     OPEN KITCHEN INVESTIGATION DATA (§4f — 3-Tier Research Questions)
     ======================================================================== */
  const RESEARCH_QUESTIONS = [
    {
      id: 'rq_sugar_temp',
      tier: '🌱 Foundation',
      title: 'Does warmer water dissolve sugar faster?',
      question: 'Does warmer water dissolve sugar faster — and how do particle speed and empty space explain your results?',
      station: 'sugar_timer',
      words: ['temperature', 'water', 'sugar', 'particles', 'faster', 'dissolve', 'empty space'],
      ideas: [
        'States clearly that hotter water dissolves sugar in fewer seconds than cold water',
        'Quotes at least two specific measurements with units (°C and s) from your table or graph',
        'Explains that heat makes water particles move faster and bump into sugar more often',
        'States that sugar particles spread into the empty spaces between water particles',
        'Notes that dissolving is a physical change and no sugar disappears'
      ],
      model: 'Warmer water dissolves sugar much faster than cold water. In my tests, sugar took about 68 s to dissolve at 10 °C, 42 s at 25 °C, and only 13 s at 70 °C. Adding heat makes water particles move faster, so they bump into the sugar crystals harder and pull sugar particles into the empty spaces between water particles much more quickly. Nothing disappears — dissolving is a physical change.',
      tips: [
        { text: 'Open the 🍬 Sugar Timer station and test cold water first (try 10 °C). Press "＋ Make a table" to record temperature and time.', station: 'sugar_timer' },
        { text: 'Test at least 4 different water temperatures (like 10 °C, 25 °C, 50 °C, and 70 °C) while keeping the spoonful of sugar the same.', station: 'sugar_timer' },
        { text: 'Take a 📷 Screenshot of a cold test and a hot test so you can compare how fast the X-Ray water particles move.', station: 'sugar_timer' },
        { text: 'Press "＋ Make a graph" and build a scatter graph with Water Temp (°C) on the x-axis and Dissolve Time (s) on the y-axis.', station: null },
        { text: 'Think: why does faster water particle movement pull sugar crystals apart more quickly? Use Rule 4 (heat makes particles move faster) and Rule 2 (empty space).', station: null }
      ]
    },
    {
      id: 'rq_pancake_rise',
      tier: '🔭 Extension',
      title: 'Baking soda vs. baking powder pancake rise',
      question: 'How does baking soda compared to baking powder change how high pancake batter rises in plain water versus sour buttermilk?',
      station: 'pancake_rise',
      words: ['baking soda', 'baking powder', 'sour liquid', 'carbon dioxide', 'fair test', 'evidence'],
      ideas: [
        'Compares baking soda in plain water (~1.4 cm) vs. sour buttermilk (~4.4 cm)',
        'Shows baking powder rises high (~4.6–4.9 cm) in BOTH plain water and sour buttermilk',
        'Quotes measurements in cm from a table or bar graph as evidence',
        'Explains that baking powder already has a dry sour partner packed inside',
        'States that both rising batters make new carbon dioxide gas bubbles (chemical change)'
      ],
      model: 'Baking soda only makes pancakes rise high when mixed with a sour liquid like buttermilk (about 4.4 cm), whereas in plain water it barely rises (about 1.4 cm, close to plain batter at 1.2 cm). Baking powder rises high in BOTH plain water (about 4.6 cm) and sour buttermilk (about 4.9 cm) because it already has a dry sour partner packed inside. When wet, the particles react to make carbon dioxide gas bubbles that puff up the batter.',
      tips: [
        { text: 'Open the 🥞 Pancake Rise station and test Baking Soda with Plain Water first, then Baking Soda with Sour Buttermilk.', station: 'pancake_rise' },
        { text: 'Now test Baking Powder with Plain Water and with Sour Buttermilk, plus Plain (No Powder) as your comparison.', station: 'pancake_rise' },
        { text: 'Press "＋ Make a table" to record each batter and rise height (cm), then press "＋ Make a graph" to build a Bar Graph.', station: null },
        { text: 'Take a 📷 Screenshot of Baking Soda + Plain Water vs. Baking Powder + Plain Water to show the difference in gas bubbles.', station: 'pancake_rise' },
        { text: 'Think: why did Baking Powder fizz and rise even without buttermilk? Remember what is packed inside baking powder!', station: null }
      ]
    },
    {
      id: 'rq_yeast_temp',
      tier: '🚀 Mastery (Yeast Stretch)',
      title: 'Water temperature & yeast pizza dough rise',
      question: 'How does water temperature affect how fast tiny living yeast makes pizza dough rise — and why does boiling-hot water stop it?',
      station: 'yeast_lab',
      words: ['yeast', 'temperature', 'carbon dioxide', 'dough', 'warm', 'too hot', 'evidence'],
      ideas: [
        'Shows dough barely rises in cold water (e.g., 5 °C → ~0.5 cm)',
        'Identifies warm water around 35 °C as the best temperature (~5.6 cm peak rise)',
        'Shows very hot water (65–75 °C → ~0.2–0.4 cm) stops the dough from rising',
        'Plots the up-then-down curve on a scatter graph and quotes specific numbers (°C and cm)',
        'Explains that yeast are tiny living helpers making carbon dioxide bubbles that work best warm and are stopped/harmed by boiling-hot water'
      ],
      model: 'Yeast makes pizza dough rise best in warm water around 35 °C, where my dough rose about 5.6 cm. In cold 5 °C water the rise was only about 0.5 cm because the yeast worked very slowly. Above 65 °C the rise dropped sharply to about 0.2–0.4 cm! Unlike simple dissolving, yeast are tiny living helpers that turn sugar into carbon dioxide gas bubbles — warm water helps them work fast, while boiling-hot water harms them and stops the reaction.',
      tips: [
        { text: 'Open the 🍕 Yeast Dough station and test a cold water temperature first (try 5 °C or 10 °C).', station: 'yeast_lab' },
        { text: 'Test several temperatures across the whole range: try 5 °C, 20 °C, 35 °C, 50 °C, 65 °C, and 75 °C!', station: 'yeast_lab' },
        { text: 'Record Water Temp (°C) and Dough Rise (cm) using "＋ Make a table", then press "＋ Make a graph" for a scatter graph with a curve of best fit.', station: null },
        { text: 'Take a 📷 Screenshot at 35 °C and another at 75 °C to show the active bubbles vs. stopped yeast.', station: 'yeast_lab' },
        { text: 'Think: why does this graph go UP and then crash back DOWN instead of going up forever like sugar dissolving?', station: null }
      ]
    }
  ];

  const HOW_IT_WORKS_CARDS = [
    { title: '1 · Choose a Question 🎯', body: 'Pick a <strong>Foundation</strong>, <strong>Extension</strong>, or <strong>Mastery</strong> kitchen research question to investigate.' },
    { title: '2 · Run Kitchen Experiments 🔬', body: 'Use the 3 experiment stations on the left. Change one variable at a time and read the live measurements yourself!' },
    { title: '3 · Ask for Tips One at a Time 💡', body: 'Stuck? Press <strong>Ask for a tip</strong> in your journal. Tips unlock one by one, and the count prints on your worksheet.' },
    { title: '4 · Collect Up to 5 Pieces of Evidence 📷', body: 'Press <strong>📷 Screenshot</strong> on any station, or tick your tables and graphs to choose up to <strong>5 pieces of evidence</strong> with captions.' },
    { title: '5 · Make Tables & Drag-to-Plot Graphs 📊', body: 'Press <strong>＋ Make a table</strong> to type your numbers beside the experiment, then press <strong>＋ Make a graph</strong> to drag each point or bar onto the graph.' },
    { title: '6 · Write & Check Your Answer ✍️', body: 'Use the <strong>Words to use</strong> chips to write a strong answer (at least 12 words), then check it against the ideas list.' },
    { title: '7 · Save Your 2-Page Evidence Sheet 📄', body: 'Press <strong>📄 Make 2-Page Evidence Worksheet</strong> to preview your auto-fitted 2-page PDF and save it for Toddle!' }
  ];

  /* Calibrated deterministic-plus-tiny-jitter physics for the 3 Investigation Stations */
  function sugarDissolveSeconds(tempC, trialIdx) {
    const t = Math.max(5, Math.min(95, Number(tempC) || 25));
    // Calibrated smooth decay: 10C->68s, 25C->42s, 50C->22s, 70C->13s, 85C->9s
    const base = 92 * Math.exp(-0.0295 * t) + 1.5;
    const jitter = ((trialIdx % 3) - 1) * 0.8;
    return Math.max(5, Math.round((base + jitter) * 10) / 10);
  }
  function pancakeRiseCm(powder, liquid, trialIdx) {
    const key = `${powder}_${liquid}`;
    const baseMap = {
      plain_water: 1.2,
      plain_sour: 1.3,
      soda_water: 1.4,
      soda_sour: 4.4,
      powder_water: 4.6,
      powder_sour: 4.9
    };
    const base = baseMap[key] || 1.2;
    const jitter = ((trialIdx % 3) - 1) * 0.1;
    return Math.round((base + jitter) * 10) / 10;
  }
  function yeastRiseCm(tempC, trialIdx) {
    const t = Math.max(4, Math.min(80, Number(tempC) || 35));
    let base;
    if (t >= 65) base = 0.2 + Math.max(0, (75 - t) * 0.02);
    else base = 0.3 + 5.3 * Math.exp(-Math.pow((t - 35) / 18, 2));
    const jitter = ((trialIdx % 3) - 1) * 0.1;
    return Math.max(0.1, Math.round((base + jitter) * 10) / 10);
  }

  /* ========================================================================
     BUILD SHEET PDF GENERATOR (Student / Blank / Key — §4e & §4b)
     ======================================================================== */
  function openBuildSheet(task, mode, ctx) {
    const { esc, slugFile, toast } = WAB.core;
    const store = ctx.store;
    const identity = ctx.identity;
    const user = identity.getUser();
    mode = mode || 'student';

    if (mode === 'student' && !user.teacher && (!user.name || !user.cls)) {
      toast('No name, no worksheet! Enter your name and class first.', 'bad');
      return;
    }

    const bState = task.builderId === 'particle_box'
      ? store.get('ws.pbox', {})
      : store.get('ws.rstation', {});
    const checks = task.evaluate(bState);
    const checksPassed = checks.filter(c => c.pass).length;
    const rows = task.getResultsRows(bState);
    const qPrefix = `ws_${task.id}`;
    const snapImg = store.get(`ws.snap.${task.id}`, '') || (ctx.getLiveSnapshot ? ctx.getLiveSnapshot(task.builderId) : '');

    const suffix = mode === 'blank' ? 'Blank template' : mode === 'key' ? 'Answer key' : (user.name || 'Student');
    const fileTitle = slugFile(`${task.shortTitle} - Build sheet - ${suffix}`);

    let earnedQ = 0, availQ = 0;
    const certainWrong = [];
    const wsSeed = (q, salt) => WAB.core.shuffleSeed(mode === 'student' ? store : null, `q.${q.id}:${salt}`);

    const qBlocks = (task.questions || []).map((q, idx) => {
      const st = store ? store.get(`${qPrefix}.${q.id}`, {}) : {};
      const maxPts = WAB.questions.qMarks(q);
      availQ += maxPts;
      if (st.locked) earnedQ += (st.earned || 0);
      if (q.sure && st.sure === 'Certain' && st.locked && (st.earned || 0) < maxPts) certainWrong.push(`Q${idx + 1}`);

      let body = '';
      if (q.type === 'mcq') {
        const order = WAB.core.shuffled((q.options || []).map((o, i) => ({ o, i })), wsSeed(q, 'mcq'));
        body = `<ul style="list-style:none;padding:0;margin:4px 0">${order.map(({ o, i }, oi) => {
          const picked = mode === 'student' && st.val === i;
          const isKey = mode === 'key' && i === q.answer;
          return `<li style="margin:3px 0">${picked ? '<span class="ws-blue">☑</span>' : isKey ? '<strong style="color:var(--good)">☑</strong>' : '☐'} <strong>${String.fromCharCode(65 + oi)}.</strong> <span class="${picked ? 'ws-blue' : ''}">${esc(o)}</span></li>`;
        }).join('')}</ul>`;
      } else if (q.type === 'pick') {
        const picks = (q.picks || []).map(WAB.questions.normPick);
        const vals = Array.isArray(st.val) ? st.val : [];
        let html = esc(q.text);
        picks.forEach((pk, pi) => {
          const rep = mode === 'blank'
            ? `<strong>(${WAB.core.shuffled(pk.options, wsSeed(q, `pick:${pi}`)).map(esc).join(' / ')})</strong>`
            : mode === 'key'
            ? `<strong style="color:var(--good)">${esc(pk.options[pk.answer])}</strong>`
            : `<span class="ws-blue">${esc(vals[pi] !== '' && vals[pi] != null ? pk.options[Number(vals[pi])] : '_____')}</span>`;
          html = html.replace(`{${pi}}`, rep);
        });
        body = `<p>${html}</p>`;
      } else if (q.type === 'sort') {
        const groups = q.groups || [];
        const items = q.items || [];
        const vals = Array.isArray(st.val) ? st.val : [];
        const order = WAB.core.shuffled(items.map((it, i) => ({ it, i })), wsSeed(q, 'sort'));
        body = `<table style="width:100%;border-collapse:collapse;font-size:.86rem;margin:6px 0">
          <thead><tr style="background:#eef3f5"><th style="text-align:left;padding:5px 7px;border:1px solid #ccd">Item</th>${groups.map(g => `<th style="text-align:center;padding:5px 7px;border:1px solid #ccd">${esc(g)}</th>`).join('')}</tr></thead>
          <tbody>${order.map(({ it, i }) => {
            const exp = WAB.questions.resolveSortGroup(it, groups);
            return `<tr><td style="padding:5px 7px;border:1px solid #ccd">${esc(it.text)}</td>${groups.map((_, gi) => {
              const mark = mode === 'student' && vals[i] === gi ? '<span class="ws-blue">✓</span>'
                : mode === 'key' && exp === gi ? '<strong style="color:var(--good)">✓</strong>' : '☐';
              return `<td style="text-align:center;padding:5px 7px;border:1px solid #ccd">${mark}</td>`;
            }).join('')}</tr>`;
          }).join('')}</tbody></table>`;
      } else if (q.type === 'reason') {
        const v = st.val || {};
        const aOrder = WAB.core.shuffled(q.answers.map((o, i) => ({ o, i })), wsSeed(q, 'ra'));
        const rOrder = WAB.core.shuffled(q.reasons.map((o, i) => ({ o, i })), wsSeed(q, 'rr'));
        body = `<div style="margin:4px 0"><strong>Answer:</strong> ${aOrder.map(({ o, i }, ai) => {
          const picked = mode === 'student' && v.a === i;
          const isKey = mode === 'key' && i === q.answerIdx;
          return `<div style="margin:2px 0">${picked ? '<span class="ws-blue">☑</span>' : isKey ? '<strong style="color:var(--good)">☑</strong>' : '☐'} ${String.fromCharCode(65 + ai)}. <span class="${picked ? 'ws-blue' : ''}">${esc(o)}</span></div>`;
        }).join('')}</div>
        <div style="margin:4px 0"><strong>Reason:</strong> ${rOrder.map(({ o, i }, ri) => {
          const picked = mode === 'student' && v.r === i;
          const isKey = mode === 'key' && i === q.reasonIdx;
          return `<div style="margin:2px 0">${picked ? '<span class="ws-blue">☑</span>' : isKey ? '<strong style="color:var(--good)">☑</strong>' : '☐'} ${ri + 1}. <span class="${picked ? 'ws-blue' : ''}">${esc(o)}</span></div>`;
        }).join('')}</div>`;
      } else if (q.type === 'explain') {
        body = `${q.words ? `<div style="font-size:.84rem;color:#555;margin-bottom:4px">Words to use: ${esc(q.words.join(', '))}</div>` : ''}` +
          (mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
            : mode === 'key' ? `<div style="color:var(--good)"><strong>Model:</strong> ${esc(q.model)}</div>${q.checklist ? `<ul style="margin:4px 0 0;font-size:.86rem">${q.checklist.map(c => `<li>Look for: ${esc(c)}</li>`).join('')}</ul>` : ''}`
            : `<div class="ws-blue" style="white-space:pre-wrap;padding:6px 8px;border:1px solid #d4dfee;border-radius:6px">${esc(st.val || '(Not answered yet)')}</div>${WAB.worksheet.renderSelfCheckHTML(q.checklist, st.ticks, st.locked)}`);
      }
      const strandNote = mode === 'key' && Array.isArray(q.obj) && q.obj.length
        ? ` <span style="font-size:.78rem;color:#666">[Year 1 Criteria: ${q.obj.join(', ')}]</span>` : '';
      return `<div class="ws-block">
        <div style="font-weight:700;margin-bottom:4px">Q${idx + 1}. ${esc(q.prompt)} <span style="font-weight:400;color:#555">(${maxPts} ${maxPts === 1 ? 'mark' : 'marks'})</span>${strandNote}</div>
        ${body}
      </div>`;
    }).join('');

    const buildVisualHTML = mode === 'blank'
      ? `<div style="border:2px dashed #99a;border-radius:10px;height:150px;display:flex;align-items:center;justify-content:center;color:#667;font-size:.9rem">Paste a screenshot or draw your build here</div>`
      : mode === 'key'
      ? `<div style="background:#e6f6ed;border:1.5px solid #1f7a4c;border-radius:8px;padding:10px 12px;color:#14532d"><strong>Model Build:</strong> ${esc(task.modelBuild)}</div>`
      : (snapImg
        ? `<div style="text-align:center"><img src="${snapImg}" alt="Student Build Snapshot" style="max-width:420px;width:100%;border:2px solid var(--student-blue);border-radius:10px"></div>`
        : `<div style="border:2px dashed #99a;border-radius:10px;padding:18px;text-align:center;color:#667">No build snapshot captured yet.</div>`);

    const checklistHTML = `<ul style="list-style:none;padding:0;margin:6px 0;display:grid;gap:4px">
      ${checks.map(c => {
        const box = mode === 'blank' ? '☐'
          : mode === 'key' ? '<strong style="color:var(--good)">☑</strong>'
          : (c.pass ? '<span class="ws-blue">☑</span>' : '☐');
        return `<li>${box} <span class="${mode === 'student' && c.pass ? 'ws-blue' : ''}">${esc(c.label)}</span></li>`;
      }).join('')}
    </ul>`;

    const tableRows = mode === 'blank'
      ? [0, 1, 2].map(() => task.resultsColumns.map(() => '&nbsp;'))
      : mode === 'key'
      ? task.exampleResults
      : (rows.length ? rows : [task.resultsColumns.map(() => '—')]);

    const resultsTableHTML = `
      ${mode === 'key' ? `<p style="font-size:.82rem;color:#555;margin:0 0 4px"><em>Example results — students' numbers will differ.</em></p>` : ''}
      <table style="width:100%;border-collapse:collapse;font-size:.86rem">
        <thead><tr style="background:#eef3f5">${task.resultsColumns.map(c => `<th style="text-align:left;padding:5px 7px;border:1px solid #ccd">${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${tableRows.map(r => `<tr>${r.map(v => `<td style="padding:5px 7px;border:1px solid #ccd" class="${mode === 'student' ? 'ws-blue' : ''}">${mode === 'blank' ? v : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;

    const rubricHTML = mode === 'key' ? `
      <div class="ws-block" style="background:#f6f9fb;padding:10px 12px;border-radius:8px;border:1px solid #ccd">
        <h3 style="margin:0 0 6px">Marking Rubric (MYP Year 1 Criteria: ${task.obj.join(', ')})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:.86rem">
          <thead><tr style="background:#e6eef2"><th style="text-align:left;padding:5px 7px;border:1px solid #ccd">Criterion</th><th style="text-align:center;padding:5px 7px;border:1px solid #ccd">Strands</th><th style="text-align:center;padding:5px 7px;border:1px solid #ccd">Marks</th></tr></thead>
          <tbody>
            ${task.rubric.map(r => `<tr><td style="padding:5px 7px;border:1px solid #ccd">${esc(r[0])}</td><td style="text-align:center;padding:5px 7px;border:1px solid #ccd">${(r[2] || task.obj).join(', ')}</td><td style="text-align:center;padding:5px 7px;border:1px solid #ccd">${r[1]}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>` : '';

    const totalAvail = checks.length + availQ;
    const totalEarned = checksPassed + earnedQ;

    const feedbackPage = mode === 'student' ? `
      <div class="ws-page-break">
        <h2>Build Sheet Feedback Summary</h2>
        <p><strong>Live Build Checks Passed:</strong> <span class="ws-blue">${checksPassed} of ${checks.length}</span></p>
        <p><strong>Build Questions Points:</strong> <span class="ws-blue">${earnedQ} of ${availQ}</span> · <strong>Total:</strong> <span class="ws-blue">${totalEarned} of ${totalAvail}</span></p>
        ${certainWrong.length ? `<p style="color:var(--bad)"><strong>Certain but wrong (worth revisiting):</strong> ${esc(certainWrong.join(', '))}</p>` : ''}
        <table style="width:100%;border-collapse:collapse;font-size:.88rem;margin-top:8px">
          <thead><tr style="background:#eef3f5"><th style="text-align:left;padding:6px;border:1px solid #ccd">Part</th><th style="text-align:left;padding:6px;border:1px solid #ccd">Status</th><th style="text-align:left;padding:6px;border:1px solid #ccd">Points</th></tr></thead>
          <tbody>
            <tr><td style="padding:5px 6px;border:1px solid #ccd">Live Build Checks</td><td style="padding:5px 6px;border:1px solid #ccd">${checksPassed === checks.length ? 'All passed' : 'In progress'}</td><td style="padding:5px 6px;border:1px solid #ccd" class="ws-blue">${checksPassed} / ${checks.length}</td></tr>
            ${(task.questions || []).map((q, i) => {
              const st = store ? store.get(`${qPrefix}.${q.id}`, {}) : {};
              return `<tr><td style="padding:5px 6px;border:1px solid #ccd">Q${i + 1} (${esc(WAB.questions.QLABEL[q.type] || q.type)})</td><td style="padding:5px 6px;border:1px solid #ccd">${st.locked ? (q.type === 'explain' ? 'Self-marked' : 'Completed') : 'Not finished'}</td><td style="padding:5px 6px;border:1px solid #ccd" class="ws-blue">${st.earned || 0} / ${WAB.questions.qMarks(q)}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>` : '';

    const overlay = document.createElement('div');
    overlay.className = 'ws-overlay';
    overlay.innerHTML = `
      <div class="ws-bar no-print">
        <div><strong>${esc(fileTitle)}</strong></div>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn primary mini" id="wsPrintBtn">🖨️ Print or Save as PDF</button>
          <button type="button" class="btn mini" id="wsCloseBtn" style="background:#fff;color:#111">Close ✕</button>
        </div>
      </div>
      <div class="ws-sheet" id="wsSheetInner">
        <div class="ws-header">
          <div>
            <div style="font-size:.82rem;font-weight:700;color:var(--accent);text-transform:uppercase">Science Chef Academy · Build Sheet</div>
            <h1 style="margin:2px 0 0;font-size:1.4rem">${esc(task.title)} ${mode === 'blank' ? '(Blank Template)' : mode === 'key' ? '(Answer Key — Teacher Only)' : ''}</h1>
          </div>
          <div style="text-align:right;font-size:.9rem">
            <div>Name: ${mode === 'student' ? `<span class="ws-blue">${esc(user.name)}</span>` : '__________________'}</div>
            <div>Class: ${mode === 'student' ? `<span class="ws-blue">${esc(user.cls)}</span>` : '________'} · Date: ${new Date().toLocaleDateString('en-GB')}</div>
          </div>
        </div>
        ${mode === 'student' ? `<p style="font-size:.84rem;color:#445;margin:-6px 0 10px"><em>Everything printed in <span class="ws-blue">blue</span> was added by the student in the sim.</em></p>` : ''}
        <div class="ws-block"><strong>Goal:</strong> ${esc(task.goal)}</div>
        <div class="ws-block"><h3>1. Build Snapshot</h3>${buildVisualHTML}</div>
        <div class="ws-block"><h3>2. Live Build Checks</h3>${checklistHTML}</div>
        <div class="ws-block"><h3>3. Logged Build Results</h3>${resultsTableHTML}</div>
        <div class="ws-block"><h3>4. Build Questions</h3>${qBlocks}</div>
        ${rubricHTML}
        ${feedbackPage}
      </div>`;

    document.body.dataset.ws = '1';
    document.body.appendChild(overlay);

    overlay.querySelector('#wsCloseBtn').addEventListener('click', () => {
      delete document.body.dataset.ws;
      overlay.remove();
    });
    overlay.querySelector('#wsPrintBtn').addEventListener('click', () => {
      const oldTitle = document.title;
      document.title = fileTitle;
      const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
      window.addEventListener('afterprint', restore);
      window.print();
      setTimeout(restore, 1500);
    });
  }

  function confirmOrOpenBuildSheet(task, bState, ctx) {
    const { esc } = WAB.core;
    const checks = task.evaluate(bState);
    const unfinished = [];
    checks.filter(c => !c.pass).forEach(c => unfinished.push({ label: `Build check: ${c.label}`, target: 'checks' }));
    const qPrefix = `ws_${task.id}`;
    (task.questions || []).forEach((q, i) => {
      if (!ctx.store.get(`${qPrefix}.${q.id}.locked`, false)) {
        unfinished.push({ label: `Question ${i + 1} (${WAB.questions.QLABEL[q.type] || q.type})`, target: `qcard-${q.id}` });
      }
    });
    if (!unfinished.length || ctx.identity.isTeacher()) {
      openBuildSheet(task, 'student', ctx);
      return;
    }
    const bg = document.createElement('div');
    bg.className = 'sh-modal-bg';
    bg.innerHTML = `<div class="sh-modal" role="dialog" aria-modal="true">
      <h2 style="margin:0 0 6px">Almost ready for your Build Sheet!</h2>
      <p style="color:var(--muted);margin:0 0 10px">You still have ${unfinished.length} item${unfinished.length === 1 ? '' : 's'} to finish:</p>
      <ul style="list-style:none;padding:0;margin:0 0 14px;display:grid;gap:6px">
        ${unfinished.map((u, idx) => `<li style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;background:var(--warn-soft);border-radius:8px;font-size:.88rem">
          <span>○ ${esc(u.label)}</span>
          <button type="button" class="btn mini" data-goto="${esc(u.target)}">Go to →</button>
        </li>`).join('')}
      </ul>
      <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" id="bsGoBack">Keep working</button>
        <button type="button" class="btn primary" id="bsAnyway">Make it anyway</button>
      </div>
    </div>`;
    document.body.appendChild(bg);
    bg.querySelector('#bsGoBack').addEventListener('click', () => bg.remove());
    bg.querySelector('#bsAnyway').addEventListener('click', () => { bg.remove(); openBuildSheet(task, 'student', ctx); });
    bg.querySelectorAll('[data-goto]').forEach(btn => btn.addEventListener('click', () => {
      const tgt = btn.dataset.goto;
      bg.remove();
      const el = tgt === 'checks'
        ? (document.querySelector('#pbChecksBox') || document.querySelector('#rsChecksBox'))
        : document.getElementById(tgt);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
  }

  /* ========================================================================
     BUILDER 1: PARTICLE BOX BUILDER (Drag, Tap Context Menu, Tune Heat/Pull)
     ======================================================================== */
  function renderParticleBoxBuilder(host, ctx) {
    const { esc, clamp, toast } = WAB.core;
    const store = ctx.store;

    const saved = store.get('ws.pbox', null);
    const state = Object.assign({
      activeTaskId: 'free', // 'free' | 'bt1_melting_ice' | 'bt2_empty_space'
      temp: -12,
      pull: 80,
      plunger: 0,
      showPull: true,
      showSpeed: true,
      showProbe: true,
      stirred: false,
      probedEmpty: false,
      particles: null,
      bt1Cold: null,
      bt1Warm: null,
      bt2Gas: null,
      bt2Sugar: null
    }, saved || {});

    const W = 480, H = 310;
    const BOX = { x: 24, y: 46, w: W - 48, h: H - 70 };

    function makeParticles(counts) {
      const list = [];
      const addKind = (kind, n) => {
        for (let i = 0; i < n; i++) {
          const cols = Math.max(4, Math.ceil(Math.sqrt(n + 2)));
          const r = Math.floor(i / cols), c = i % cols;
          const x = BOX.x + 36 + c * 28 + (kind === 'sugar' ? 140 : 0);
          const y = BOX.y + BOX.h - 24 - r * 26;
          list.push({
            id: `${kind}_${i}_${Math.random().toString(36).slice(2, 6)}`,
            kind,
            x: clamp(x, BOX.x + 16, BOX.x + BOX.w - 16),
            y: clamp(y, BOX.y + 16, BOX.y + BOX.h - 16),
            hx: clamp(x, BOX.x + 16, BOX.x + BOX.w - 16),
            hy: clamp(y, BOX.y + 16, BOX.y + BOX.h - 16),
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4
          });
        }
      };
      addKind('water', counts.water || 0);
      addKind('sugar', counts.sugar || 0);
      addKind('air', counts.air || 0);
      return list;
    }

    if (!Array.isArray(state.particles) || !state.particles.length) {
      state.particles = makeParticles({ water: 16, sugar: 0, air: 0 });
    }

    function countKind(kind) {
      return state.particles.filter(p => p.kind === kind).length;
    }

    function saveState() {
      store.set('ws.pbox', state);
    }

    let rafId = null;
    let probePing = null;
    let dragParticle = null;
    let tapMenu = null; // { pid, px, py }
    let canvasEl = null;

    function getSnapshotDataURL() {
      if (!canvasEl) return '';
      try { return canvasEl.toDataURL('image/png'); } catch (_) { return ''; }
    }

    function destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    function computeStateLabel() {
      const nw = countKind('water'), ns = countKind('sugar'), na = countKind('air');
      if (na > 0 && nw === 0 && ns === 0) return state.plunger >= 40 ? 'Squished Gas (Air)' : 'Gas (Air)';
      if (ns > 0 && nw > 0) return state.stirred ? 'Dissolved Sugar + Water' : 'Unstirred Sugar + Water';
      if (state.temp <= 0 && state.pull >= 65) return 'Solid (Ice)';
      if (state.temp >= 100 || state.pull <= 20) return 'Gas (Steam / Zooming)';
      return 'Liquid (Water)';
    }

    function render() {
      destroy();
      const activeTask = BUILD_TASKS.find(t => t.id === state.activeTaskId) || null;
      const checks = activeTask ? activeTask.evaluate(state) : [];

      host.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pipGoggles', 'Welcome to the <strong>Particle Box Builder</strong>! Add particles, drag them around, tune <strong>Heat</strong> and <strong>Attraction Pull</strong>, or pick a <strong>Build Task</strong> to test your model live.')}

          <div class="sc-toggle-row" style="margin-bottom:12px">
            <button type="button" class="sc-stage-btn ${state.activeTaskId === 'free' ? 'active' : ''}" data-pbt="free">🧪 Free Build</button>
            <button type="button" class="sc-stage-btn ${state.activeTaskId === 'bt1_melting_ice' ? 'active' : ''}" data-pbt="bt1_melting_ice">🧊 Build Task 1: Melting Ice Cube</button>
            <button type="button" class="sc-stage-btn ${state.activeTaskId === 'bt2_empty_space' ? 'active' : ''}" data-pbt="bt2_empty_space">🫧 Build Task 2: Empty Space & Dissolving</button>
          </div>

          ${activeTask ? `
            <div class="sc-key-box" style="margin-top:0">
              <h3>🎯 ${esc(activeTask.title)} <span style="font-weight:600;font-size:.86rem">(approx. ${activeTask.minutes} min)</span></h3>
              <p style="margin:4px 0 8px"><strong>Goal:</strong> ${esc(activeTask.goal)}</p>
              <p style="margin:0 0 10px;font-size:.92rem;white-space:pre-line">${esc(activeTask.brief)}</p>
              <div class="sc-live-checks" id="pbChecksBox">
                ${checks.map(c => `<span class="sh-pill ${c.pass ? 'done' : 'todo'}">${c.pass ? '✓' : '○'} ${esc(c.label)}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <div class="sc-bench">
            <div style="position:relative">
              <div style="position:relative;display:inline-block;width:100%;max-width:480px">
                <canvas id="pbCanvas" class="sc-canvas" width="${W}" height="${H}"></canvas>
                <div id="pbTapMenu" class="sc-tap-menu" hidden></div>
              </div>
              <p style="font-size:.84rem;color:var(--muted);margin:6px 0 8px">Tap a particle to change or remove it, drag to move it, or tap an empty gap to probe empty space.</p>
              <div id="pbReadout" class="q-fb info" style="margin:6px 0"></div>

              ${activeTask && activeTask.id === 'bt1_melting_ice' ? `
                <div class="sc-toggle-row" style="margin-top:10px">
                  <button type="button" class="btn primary" id="pbLogCold">📸 Log Cold Solid</button>
                  <button type="button" class="btn primary" id="pbLogWarm">📸 Log Warm Liquid</button>
                  <button type="button" class="btn mini" id="pbClearLogs">↺ Clear Logs</button>
                </div>
              ` : ''}
              ${activeTask && activeTask.id === 'bt2_empty_space' ? `
                <div class="sc-toggle-row" style="margin-top:10px">
                  <button type="button" class="btn primary" id="pbLogGas">📸 Log Gas Squish</button>
                  <button type="button" class="btn primary" id="pbLogSugar">📸 Log Sugar Dissolving</button>
                  <button type="button" class="btn mini" id="pbClearLogs">↺ Clear Logs</button>
                </div>
              ` : ''}
            </div>

            <div>
              <div style="background:#fffdf5;border:2px solid var(--cartoon-ink);border-radius:12px;padding:12px;margin-bottom:10px">
                <div style="font-weight:800;margin-bottom:6px">1. Particles in Your Jar (Total: <span id="pbTotalCnt">${state.particles.length}</span>)</div>
                <div style="font-size:.86rem;color:var(--muted);margin-bottom:8px">
                  💧 Water: <strong id="pbWaterCnt">${countKind('water')}</strong> ·
                  ⬜ Sugar: <strong id="pbSugarCnt">${countKind('sugar')}</strong> ·
                  💨 Air: <strong id="pbAirCnt">${countKind('air')}</strong>
                </div>
                <div class="sc-toggle-row">
                  <button type="button" class="btn mini" id="pbAddWater">＋ Water (×4)</button>
                  <button type="button" class="btn mini" id="pbAddSugar">＋ Sugar (×2)</button>
                  <button type="button" class="btn mini" id="pbAddAir">＋ Air (×4)</button>
                  <button type="button" class="btn mini" id="pbStirBtn">🥄 Stir Sugar</button>
                </div>
                <div class="sc-toggle-row" style="margin-top:6px">
                  <button type="button" class="btn mini soft" data-pbpre="ice">Preset: Ice Jar</button>
                  <button type="button" class="btn mini soft" data-pbpre="air">Preset: Air Bag</button>
                  <button type="button" class="btn mini soft" data-pbpre="sugar">Preset: Sugar + Water</button>
                  <button type="button" class="btn mini" id="pbResetBtn">↺ Empty Jar</button>
                </div>
              </div>

              <div style="background:#fffdf5;border:2px solid var(--cartoon-ink);border-radius:12px;padding:12px;margin-bottom:10px">
                <label style="font-weight:800">🌡️ Heat / Temperature (−20 °C to 120 °C):</label>
                <div class="sc-slider-row">
                  <input type="range" id="pbTempR" min="-20" max="120" value="${state.temp}">
                  <input type="number" class="sc-num-input" id="pbTempN" min="-20" max="120" value="${state.temp}">
                  <span style="font-weight:800">°C</span>
                </div>

                <label style="font-weight:800">🧲 Attraction Pull (0% to 100%):</label>
                <div class="sc-slider-row">
                  <input type="range" id="pbPullR" min="0" max="100" value="${state.pull}">
                  <input type="number" class="sc-num-input" id="pbPullN" min="0" max="100" value="${state.pull}">
                  <span style="font-weight:800">%</span>
                </div>

                <label style="font-weight:800">💉 Push Sealed Syringe (Squish Plunger, 0%–100%):</label>
                <div class="sc-slider-row">
                  <input type="range" id="pbPlungeR" min="0" max="100" value="${state.plunger}">
                  <input type="number" class="sc-num-input" id="pbPlungeN" min="0" max="100" value="${state.plunger}">
                  <span style="font-weight:800">%</span>
                </div>

                <div class="sc-toggle-row" style="margin-top:8px">
                  <button type="button" class="sc-toggle ${state.showPull ? 'on' : ''}" id="pbTogPull">🧲 Pull-Lines: ${state.showPull ? 'ON' : 'OFF'}</button>
                  <button type="button" class="sc-toggle ${state.showSpeed ? 'on' : ''}" id="pbTogSpeed">💨 Speed Trails: ${state.showSpeed ? 'ON' : 'OFF'}</button>
                  <button type="button" class="sc-toggle ${state.showProbe ? 'on' : ''}" id="pbTogProbe">👆 Empty-Space Tap: ${state.showProbe ? 'ON' : 'OFF'}</button>
                </div>
              </div>
            </div>
          </div>

          ${activeTask ? `
            <div style="margin-top:14px">
              <h3>📋 Your Logged Build Results</h3>
              <div id="pbResultsWrap"></div>
              <h3 style="margin-top:16px">✍️ Build Task Questions</h3>
              <div id="pbQuestionsWrap"></div>
              <div class="sc-footer-nav">
                <button type="button" class="btn primary" id="pbMakeSheet">📄 Make my build sheet</button>
                <button type="button" class="btn" id="pbBlankSheet">📄 Blank copy</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      canvasEl = host.querySelector('#pbCanvas');
      const menuEl = host.querySelector('#pbTapMenu');
      const readoutEl = host.querySelector('#pbReadout');

      function updateReadout() {
        const lbl = computeStateLabel();
        const nw = countKind('water'), ns = countKind('sugar'), na = countKind('air');
        if (readoutEl) {
          readoutEl.innerHTML = `<strong>${esc(lbl)}</strong> · ${state.temp} °C · Pull ${state.pull}% · Particles: ${nw} water, ${ns} sugar, ${na} air${state.probedEmpty ? ' · <span style="color:var(--good)">✓ Empty space probed</span>' : ''}`;
        }
        const tc = host.querySelector('#pbTotalCnt');
        if (tc) tc.textContent = String(state.particles.length);
        const wc = host.querySelector('#pbWaterCnt');
        if (wc) wc.textContent = String(nw);
        const sc = host.querySelector('#pbSugarCnt');
        if (sc) sc.textContent = String(ns);
        const ac = host.querySelector('#pbAirCnt');
        if (ac) ac.textContent = String(na);
        refreshTaskUI();
      }

      function refreshTaskUI() {
        if (!activeTask) return;
        const cks = activeTask.evaluate(state);
        const cb = host.querySelector('#pbChecksBox');
        if (cb) {
          cb.innerHTML = cks.map(c => `<span class="sh-pill ${c.pass ? 'done' : 'todo'}">${c.pass ? '✓' : '○'} ${esc(c.label)}</span>`).join('');
        }
        const rw = host.querySelector('#pbResultsWrap');
        if (rw) {
          const rows = activeTask.getResultsRows(state);
          rw.innerHTML = rows.length
            ? `<table class="sh-data-table" style="max-width:100%"><thead><tr>${activeTask.resultsColumns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
            : `<p style="color:var(--muted);font-size:.9rem">Nothing logged yet — build your jar above and press the Log buttons!</p>`;
        }
      }

      if (activeTask) {
        const qWrap = host.querySelector('#pbQuestionsWrap');
        activeTask.questions.forEach(q => {
          const card = WAB.questions.renderQuestionCard(q, {
            store,
            storePrefix: `ws_${activeTask.id}`,
            onUpdate: () => { if (ctx.onProgressChange) ctx.onProgressChange(); }
          });
          qWrap.appendChild(card);
        });
      }

      // Tap context menu helper (actions appear where you tap!)
      function showTapMenu(p, clientX, clientY) {
        if (!menuEl || !canvasEl) return;
        const rect = canvasEl.getBoundingClientRect();
        const x = clamp(clientX - rect.left, 8, Math.max(8, rect.width - 175));
        const y = clamp(clientY - rect.top, 8, Math.max(8, rect.height - 125));
        tapMenu = p.id;
        menuEl.style.left = x + 'px';
        menuEl.style.top = y + 'px';
        menuEl.hidden = false;
        menuEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-weight:800;font-size:.82rem">
            <span>Particle (${esc(p.kind)})</span>
            <button type="button" class="btn mini" data-tm="close" style="padding:1px 6px">✕</button>
          </div>
          <div style="display:grid;gap:4px">
            <button type="button" class="btn mini" data-tm="water">💧 Make Water</button>
            <button type="button" class="btn mini" data-tm="sugar">⬜ Make Sugar</button>
            <button type="button" class="btn mini" data-tm="air">💨 Make Air</button>
            <button type="button" class="btn mini danger" data-tm="remove">🗑 Remove</button>
          </div>
        `;
      }
      function hideTapMenu() {
        tapMenu = null;
        if (menuEl) menuEl.hidden = true;
      }
      menuEl?.addEventListener('click', e => {
        const b = e.target.closest('[data-tm]');
        if (!b || !tapMenu) return;
        const act = b.dataset.tm;
        if (act === 'close') { hideTapMenu(); return; }
        if (act === 'remove') {
          state.particles = state.particles.filter(p => p.id !== tapMenu);
        } else {
          const p = state.particles.find(x => x.id === tapMenu);
          if (p) p.kind = act;
        }
        hideTapMenu();
        saveState();
        updateReadout();
      });

      // Canvas pointer interaction (drag particle, tap particle for menu, or tap empty space!)
      function canvasXY(ev) {
        const r = canvasEl.getBoundingClientRect();
        return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
      }
      let downPt = null;
      canvasEl.addEventListener('pointerdown', ev => {
        hideTapMenu();
        const pt = canvasXY(ev);
        downPt = { x: pt.x, y: pt.y, cx: ev.clientX, cy: ev.clientY, moved: false };
        const hit = state.particles.find(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 14);
        if (hit) {
          dragParticle = hit;
          try { canvasEl.setPointerCapture(ev.pointerId); } catch (_) {}
          ev.preventDefault();
        } else if (state.showProbe && pt.x > BOX.x && pt.x < BOX.x + BOX.w && pt.y > BOX.y && pt.y < BOX.y + BOX.h) {
          state.probedEmpty = true;
          probePing = { x: pt.x, y: pt.y, t: 110, text: 'Nothing is here! Just empty space.' };
          saveState();
          updateReadout();
        }
      });
      canvasEl.addEventListener('pointermove', ev => {
        if (!dragParticle) return;
        const pt = canvasXY(ev);
        if (downPt && Math.hypot(pt.x - downPt.x, pt.y - downPt.y) > 5) downPt.moved = true;
        dragParticle.x = clamp(pt.x, BOX.x + 12, BOX.x + BOX.w - 12);
        dragParticle.y = clamp(pt.y, BOX.y + 12, BOX.y + BOX.h - 12);
        dragParticle.hx = dragParticle.x;
        dragParticle.hy = dragParticle.y;
      });
      canvasEl.addEventListener('pointerup', ev => {
        if (dragParticle && downPt && !downPt.moved) {
          showTapMenu(dragParticle, ev.clientX, ev.clientY);
        }
        dragParticle = null;
        downPt = null;
        saveState();
      });

      // Physics animation loop
      const c2d = canvasEl.getContext('2d');
      function stepAnim() {
        // Effective ceiling with Squish Plunger (only gas squishes smoothly; liquid/solid bounces back)
        const onlyAir = state.particles.length > 0 && state.particles.every(p => p.kind === 'air');
        const maxSquish = onlyAir ? 0.62 : 0.08;
        const effPlunge = (state.plunger / 100) * maxSquish;
        const ceilY = BOX.y + effPlunge * BOX.h;

        const speedScale = clamp((state.temp + 25) / 45, 0.25, 3.2);
        const pullFactor = state.pull / 100;
        const isSolidLike = pullFactor >= 0.68 && state.temp <= 15 && !onlyAir;

        // Update particles
        for (let i = 0; i < state.particles.length; i++) {
          const p = state.particles[i];
          if (p === dragParticle) continue;
          if (p.kind === 'air' || pullFactor < 0.22 || state.temp >= 100) {
            p.vx += (Math.random() - 0.5) * 0.45 * speedScale;
            p.vy += (Math.random() - 0.5) * 0.45 * speedScale;
            const sp = Math.hypot(p.vx, p.vy) || 1;
            const tgt = 1.6 * speedScale;
            p.vx = p.vx / sp * tgt;
            p.vy = p.vy / sp * tgt;
            p.x += p.vx;
            p.y += p.vy;
          } else if (isSolidLike && p.kind !== 'air') {
            // Wiggle around home spot
            p.x = p.hx + (Math.random() - 0.5) * 2.2 * speedScale;
            p.y = p.hy + (Math.random() - 0.5) * 2.2 * speedScale;
          } else {
            // Liquid sliding near bottom half
            p.vx += (Math.random() - 0.5) * 0.35 * speedScale;
            p.vy += (Math.random() - 0.5) * 0.35 * speedScale + 0.08;
            p.vx *= 0.94; p.vy *= 0.94;
            p.x += p.vx;
            p.y += p.vy;
            const liqTop = Math.max(ceilY + 12, BOX.y + BOX.h * (state.stirred ? 0.36 : 0.45));
            if (p.y < liqTop) { p.y = liqTop; p.vy = Math.abs(p.vy) * 0.5; }
            if (p.kind === 'sugar' && !state.stirred) {
              p.y = Math.max(p.y, BOX.y + BOX.h - 46);
            }
          }
          // Keep inside walls
          if (p.x < BOX.x + 12) { p.x = BOX.x + 12; p.vx = Math.abs(p.vx); }
          if (p.x > BOX.x + BOX.w - 12) { p.x = BOX.x + BOX.w - 12; p.vx = -Math.abs(p.vx); }
          if (p.y < ceilY + 12) { p.y = ceilY + 12; p.vy = Math.abs(p.vy); }
          if (p.y > BOX.y + BOX.h - 12) { p.y = BOX.y + BOX.h - 12; p.vy = -Math.abs(p.vy); }
        }

        // Draw background & jar
        c2d.fillStyle = '#0f2230';
        c2d.fillRect(0, 0, W, H);
        c2d.fillStyle = '#fef0b3';
        c2d.font = 'bold 14px system-ui, sans-serif';
        c2d.textAlign = 'left';
        c2d.fillText(`X-Ray Particle Jar · ${computeStateLabel()}`, 24, 28);
        c2d.textAlign = 'right';
        c2d.fillStyle = '#7dd3fc';
        c2d.fillText(`${state.temp} °C · Pull ${state.pull}%`, W - 24, 28);

        // Jar frame
        c2d.strokeStyle = '#94a3b8';
        c2d.lineWidth = 3;
        c2d.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);

        // Plunger bar
        if (state.plunger > 0) {
          c2d.fillStyle = '#cbd5e1';
          c2d.fillRect(BOX.x + 2, BOX.y, BOX.w - 4, Math.max(6, ceilY - BOX.y));
          c2d.fillStyle = '#e11d48';
          c2d.fillRect(BOX.x + 2, ceilY - 6, BOX.w - 4, 6);
          if (!onlyAir && state.plunger > 25) {
            c2d.fillStyle = '#fecaca';
            c2d.font = 'bold 12px system-ui, sans-serif';
            c2d.textAlign = 'center';
            c2d.fillText('Blocked! Solids & liquids have almost no squish room!', W / 2, BOX.y + 22);
          }
        }

        // Pull-lines
        if (state.showPull && pullFactor > 0.15) {
          c2d.save();
          c2d.setLineDash([4, 4]);
          c2d.strokeStyle = pullFactor >= 0.65 ? 'rgba(250, 204, 21, 0.72)' : 'rgba(125, 211, 252, 0.45)';
          c2d.lineWidth = pullFactor >= 0.65 ? 2 : 1.3;
          for (let i = 0; i < state.particles.length; i++) {
            for (let j = i + 1; j < state.particles.length; j++) {
              const a = state.particles[i], b = state.particles[j];
              if (a.kind === 'air' || b.kind === 'air') continue;
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d < 46) {
                c2d.beginPath(); c2d.moveTo(a.x, a.y); c2d.lineTo(b.x, b.y); c2d.stroke();
              }
            }
          }
          c2d.restore();
        }

        // Draw particles + speed trails
        for (const p of state.particles) {
          if (state.showSpeed) {
            c2d.strokeStyle = 'rgba(255,255,255,0.45)';
            c2d.lineWidth = 1.6;
            c2d.beginPath();
            if (isSolidLike && p.kind !== 'air') {
              c2d.arc(p.x, p.y, 13, -0.5, 0.5);
              c2d.moveTo(p.x - 13, p.y - 5);
              c2d.arc(p.x, p.y, 13, Math.PI - 0.5, Math.PI + 0.5);
            } else {
              c2d.moveTo(p.x, p.y);
              c2d.lineTo(p.x - p.vx * 5, p.y - p.vy * 5);
            }
            c2d.stroke();
          }
          const col = p.kind === 'water' ? '#38bdf8' : p.kind === 'sugar' ? '#fef9c3' : '#a7f3d0';
          c2d.fillStyle = col;
          c2d.strokeStyle = '#0f172a';
          c2d.lineWidth = 2;
          c2d.beginPath();
          if (p.kind === 'sugar') {
            c2d.rect(p.x - 8, p.y - 8, 16, 16);
          } else {
            c2d.arc(p.x, p.y, p.kind === 'air' ? 7 : 9, 0, Math.PI * 2);
          }
          c2d.fill(); c2d.stroke();
        }

        // Probe ping pill (clamped inside canvas!)
        if (probePing && probePing.t > 0) {
          probePing.t--;
          const txt = probePing.text;
          c2d.font = 'bold 12px system-ui, sans-serif';
          const tw = c2d.measureText(txt).width + 18;
          const px = clamp(probePing.x - tw / 2, 10, W - tw - 10);
          const py = clamp(probePing.y - 34, 48, H - 36);
          c2d.fillStyle = '#fef0b3';
          c2d.strokeStyle = '#241c15';
          c2d.lineWidth = 2;
          c2d.fillRect(px, py, tw, 26);
          c2d.strokeRect(px, py, tw, 26);
          c2d.fillStyle = '#241c15';
          c2d.textAlign = 'left';
          c2d.fillText(txt, px + 9, py + 17);
        }

        rafId = requestAnimationFrame(stepAnim);
      }
      stepAnim();
      updateReadout();

      // Wire controls
      host.querySelectorAll('[data-pbt]').forEach(b => b.addEventListener('click', () => {
        state.activeTaskId = b.dataset.pbt;
        saveState();
        render();
      }));

      host.querySelector('#pbAddWater')?.addEventListener('click', () => {
        if (state.particles.length >= 40) { toast('Jar is full (max 40 particles).'); return; }
        state.particles.push(...makeParticles({ water: 4 }));
        saveState(); updateReadout();
      });
      host.querySelector('#pbAddSugar')?.addEventListener('click', () => {
        if (state.particles.length >= 40) { toast('Jar is full (max 40 particles).'); return; }
        state.particles.push(...makeParticles({ sugar: 2 }));
        state.stirred = false;
        saveState(); updateReadout();
      });
      host.querySelector('#pbAddAir')?.addEventListener('click', () => {
        if (state.particles.length >= 40) { toast('Jar is full (max 40 particles).'); return; }
        state.particles.push(...makeParticles({ air: 4 }));
        saveState(); updateReadout();
      });
      host.querySelector('#pbStirBtn')?.addEventListener('click', () => {
        state.stirred = true;
        state.particles.forEach(p => {
          if (p.kind === 'sugar') {
            p.x = BOX.x + 28 + Math.random() * (BOX.w - 56);
            p.y = BOX.y + BOX.h * 0.48 + Math.random() * (BOX.h * 0.42);
            p.hx = p.x; p.hy = p.y;
          }
        });
        toast('Stirred! Sugar particles spread into the spaces between water particles.', 'good');
        saveState(); updateReadout();
      });
      host.querySelector('#pbResetBtn')?.addEventListener('click', () => {
        state.particles = [];
        state.stirred = false;
        saveState(); updateReadout();
      });
      host.querySelectorAll('[data-pbpre]').forEach(b => b.addEventListener('click', () => {
        const pre = b.dataset.pbpre;
        if (pre === 'ice') { state.particles = makeParticles({ water: 16 }); state.temp = -12; state.pull = 85; state.plunger = 0; state.stirred = false; }
        if (pre === 'air') { state.particles = makeParticles({ air: 12 }); state.temp = 22; state.pull = 5; state.plunger = 0; state.stirred = false; }
        if (pre === 'sugar') { state.particles = makeParticles({ water: 14, sugar: 6 }); state.temp = 22; state.pull = 50; state.plunger = 0; state.stirred = false; }
        saveState(); render();
      }));

      function bindPair(rId, nId, min, max, key) {
        const r = host.querySelector(rId), n = host.querySelector(nId);
        const apply = v => {
          const c = clamp(Number(v) || 0, min, max);
          state[key] = c;
          if (r) r.value = c;
          if (n) n.value = c;
          saveState(); updateReadout();
        };
        r?.addEventListener('input', e => apply(e.target.value));
        n?.addEventListener('change', e => apply(e.target.value));
        n?.addEventListener('keydown', e => { if (e.key === 'Enter') apply(e.target.value); });
      }
      bindPair('#pbTempR', '#pbTempN', -20, 120, 'temp');
      bindPair('#pbPullR', '#pbPullN', 0, 100, 'pull');
      bindPair('#pbPlungeR', '#pbPlungeN', 0, 100, 'plunger');

      host.querySelector('#pbTogPull')?.addEventListener('click', () => { state.showPull = !state.showPull; saveState(); render(); });
      host.querySelector('#pbTogSpeed')?.addEventListener('click', () => { state.showSpeed = !state.showSpeed; saveState(); render(); });
      host.querySelector('#pbTogProbe')?.addEventListener('click', () => { state.showProbe = !state.showProbe; saveState(); render(); });

      // Task Logging buttons (give clear feedback if a setting still misses the check!)
      host.querySelector('#pbLogCold')?.addEventListener('click', () => {
        const nw = countKind('water');
        state.bt1Cold = { water: nw, temp: state.temp, pull: state.pull };
        store.set('ws.snap.bt1_melting_ice', getSnapshotDataURL());
        saveState(); updateReadout();
        if (nw < 12) toast('Logged, but add at least 12 water particles first!', 'bad');
        else if (state.temp > -10) toast('Logged, but cool the jar to −10 °C or colder for solid ice!', 'bad');
        else if (state.pull < 70) toast('Logged, but turn Attraction Pull up to 70% or higher for a solid!', 'bad');
        else toast('Cold Solid stage logged — check passed!', 'good');
      });
      host.querySelector('#pbLogWarm')?.addEventListener('click', () => {
        const nw = countKind('water');
        state.bt1Warm = { water: nw, temp: state.temp, pull: state.pull };
        store.set('ws.snap.bt1_melting_ice', getSnapshotDataURL());
        saveState(); updateReadout();
        if (state.temp < 15 || state.temp > 60) toast('Logged, but set Heat between 15 °C and 60 °C for liquid water!', 'bad');
        else if (state.pull < 35 || state.pull > 65) toast('Logged, but set Attraction Pull to medium (35–65%) for liquid!', 'bad');
        else if (state.bt1Cold && state.bt1Cold.water !== nw) toast(`Logged, but particle count changed (${state.bt1Cold.water} → ${nw}) — keep the same number!`, 'bad');
        else toast('Warm Liquid stage logged — check passed!', 'good');
      });
      host.querySelector('#pbLogGas')?.addEventListener('click', () => {
        const nw = countKind('water'), ns = countKind('sugar'), na = countKind('air');
        state.bt2Gas = { air: na, water: nw, sugar: ns, pull: state.pull, plunger: state.plunger, probedEmpty: state.probedEmpty };
        store.set('ws.snap.bt2_empty_space', getSnapshotDataURL());
        saveState(); updateReadout();
        if (nw > 0 || ns > 0) toast('Logged, but empty out water/sugar first (or tap "Preset: Air Bag") so only air is in the jar!', 'bad');
        else if (na < 8) toast('Logged, but add at least 8 air particles!', 'bad');
        else if (state.pull > 15) toast('Logged, but lower Attraction Pull to 15% or less for gas!', 'bad');
        else if (state.plunger < 60) toast('Logged, but push the Squish Plunger to 60% or higher!', 'bad');
        else toast('Gas Squish test logged — check passed!', 'good');
      });
      host.querySelector('#pbLogSugar')?.addEventListener('click', () => {
        const nw = countKind('water'), ns = countKind('sugar');
        state.bt2Sugar = { water: nw, sugar: ns, stirred: state.stirred, temp: state.temp, pull: state.pull, plunger: state.plunger, totalBefore: nw + ns, totalAfter: nw + ns };
        store.set('ws.snap.bt2_empty_space', getSnapshotDataURL());
        saveState(); updateReadout();
        if (nw < 10 || ns < 4) toast('Logged, but add at least 10 water + 4 sugar particles (or tap "Preset: Sugar + Water")!', 'bad');
        else if (!state.stirred) toast('Logged, but press "🥄 Stir Sugar" first so the sugar dissolves!', 'bad');
        else if (state.temp < 15 || state.temp > 50) toast('Logged, but keep temperature between 15 °C and 50 °C!', 'bad');
        else toast('Sugar Dissolving test logged — check passed!', 'good');
      });
      host.querySelector('#pbClearLogs')?.addEventListener('click', () => {
        if (state.activeTaskId === 'bt1_melting_ice') { state.bt1Cold = null; state.bt1Warm = null; }
        if (state.activeTaskId === 'bt2_empty_space') { state.bt2Gas = null; state.bt2Sugar = null; }
        saveState(); updateReadout();
        toast('Logged runs cleared.');
      });

      host.querySelector('#pbMakeSheet')?.addEventListener('click', () => {
        if (!activeTask) return;
        store.set(`ws.snap.${activeTask.id}`, getSnapshotDataURL());
        confirmOrOpenBuildSheet(activeTask, state, { store, identity: ctx.identity, getLiveSnapshot: getSnapshotDataURL });
      });
      host.querySelector('#pbBlankSheet')?.addEventListener('click', () => {
        if (!activeTask) return;
        openBuildSheet(activeTask, 'blank', { store, identity: ctx.identity });
      });
    }

    render();

    const api = {
      destroy,
      getState: () => state,
      setState: patch => { Object.assign(state, patch); saveState(); render(); },
      selectTask: tid => { state.activeTaskId = tid; saveState(); render(); },
      probeEmpty: () => { state.probedEmpty = true; saveState(); render(); },
      getSnapshot: getSnapshotDataURL
    };
    global.__wsParticleBox = api;
    return api;
  }

  /* ========================================================================
     BUILDER 2: KITCHEN REACTION STATION (14 Ingredients + 4 Triggers + Lens)
     ======================================================================== */
  function renderReactionStation(host, ctx) {
    const { esc, clamp, toast } = WAB.core;
    const store = ctx.store;

    const saved = store.get('ws.rstation', null);
    const state = Object.assign({
      activeTaskId: 'free', // 'free' | 'bt3_fizz_showdown' | 'bt4_heat_trap'
      ing1: 'baking_soda',
      ing2: 'water',
      trigger: 'mix',
      temp: 22,
      logs: []
    }, saved || {});

    let engine = null;
    let canvasEl = null;

    function destroy() {
      if (engine) { try { engine.destroy(); } catch (_) {} engine = null; }
    }
    function saveState() {
      store.set('ws.rstation', state);
    }
    function getSnapshotDataURL() {
      if (!canvasEl) return '';
      try { return canvasEl.toDataURL('image/png'); } catch (_) { return ''; }
    }

    function render() {
      destroy();
      const activeTask = BUILD_TASKS.find(t => t.id === state.activeTaskId) || null;
      const checks = activeTask ? activeTask.evaluate(state) : [];
      const res = resolveKitchenReaction(state.ing1, state.ing2, state.trigger, state.temp);
      const ing1Obj = INGREDIENTS.find(i => i.id === state.ing1) || INGREDIENTS[0];
      const ing2Obj = INGREDIENTS.find(i => i.id === state.ing2) || null;

      host.innerHTML = `
        <div class="sc-card">
          ${SC.ui.speechHTML('pat', 'Step up to the <strong>Kitchen Reaction Station</strong>! Pick any two kitchen ingredients, choose a trigger (<strong>Mix with Stove OFF</strong>, <strong>Heat</strong>, <strong>Cool</strong>, or <strong>Air</strong>), and compare the cartoon food with the live <strong>X-Ray Lens</strong>!')}

          <div class="sc-toggle-row" style="margin-bottom:12px">
            <button type="button" class="sc-stage-btn ${state.activeTaskId === 'free' ? 'active' : ''}" data-rst="free">🍳 Free Kitchen Station</button>
            <button type="button" class="sc-stage-btn ${state.activeTaskId === 'bt3_fizz_showdown' ? 'active' : ''}" data-rst="bt3_fizz_showdown">🫧 Build Task 3: Soda vs. Powder Showdown</button>
            <button type="button" class="sc-stage-btn ${state.activeTaskId === 'bt4_heat_trap' ? 'active' : ''}" data-rst="bt4_heat_trap">🔥 Build Task 4: Heat Trap Detective</button>
          </div>

          ${activeTask ? `
            <div class="sc-key-box" style="margin-top:0">
              <h3>🎯 ${esc(activeTask.title)} <span style="font-weight:600;font-size:.86rem">(approx. ${activeTask.minutes} min)</span></h3>
              <p style="margin:4px 0 8px"><strong>Goal:</strong> ${esc(activeTask.goal)}</p>
              <p style="margin:0 0 10px;font-size:.92rem;white-space:pre-line">${esc(activeTask.brief)}</p>
              <div class="sc-live-checks" id="rsChecksBox">
                ${checks.map(c => `<span class="sh-pill ${c.pass ? 'done' : 'todo'}">${c.pass ? '✓' : '○'} ${esc(c.label)}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <div class="sc-bench">
            <div>
              <div style="background:#fffdf5;border:2px solid var(--cartoon-ink);border-radius:12px;padding:12px;margin-bottom:10px">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                  <label style="font-weight:800;font-size:.9rem">Ingredient 1<br>
                    <select id="rsIng1" style="width:100%;padding:7px;border:2px solid var(--cartoon-ink);border-radius:8px;margin-top:4px;background:#fff">
                      ${INGREDIENTS.map(i => `<option value="${i.id}" ${state.ing1 === i.id ? 'selected' : ''}>${esc(i.name)}</option>`).join('')}
                    </select>
                  </label>
                  <label style="font-weight:800;font-size:.9rem">Ingredient 2 (optional)<br>
                    <select id="rsIng2" style="width:100%;padding:7px;border:2px solid var(--cartoon-ink);border-radius:8px;margin-top:4px;background:#fff">
                      <option value="" ${!state.ing2 ? 'selected' : ''}>— None (just Ingredient 1) —</option>
                      ${INGREDIENTS.map(i => `<option value="${i.id}" ${state.ing2 === i.id ? 'selected' : ''}>${esc(i.name)}</option>`).join('')}
                    </select>
                  </label>
                </div>

                <div style="margin-top:10px">
                  <div style="font-weight:800;font-size:.9rem;margin-bottom:5px">Trigger:</div>
                  <div class="sc-toggle-row">
                    ${TRIGGERS.map(tr => `<button type="button" class="sc-toggle ${state.trigger === tr.id ? 'on' : ''}" data-rstrig="${tr.id}">${esc(tr.label)}</button>`).join('')}
                  </div>
                </div>

                <div style="margin-top:8px">
                  <label style="font-weight:800;font-size:.9rem">🌡️ Temperature (${state.trigger === 'mix' ? 'Stove OFF · locked at 22 °C' : '−10 °C to 200 °C'}):</label>
                  <div class="sc-slider-row">
                    <input type="range" id="rsTempR" min="-10" max="200" value="${state.trigger === 'mix' ? 22 : state.temp}" ${state.trigger === 'mix' ? 'disabled' : ''}>
                    <input type="number" class="sc-num-input" id="rsTempN" min="-10" max="200" value="${state.trigger === 'mix' ? 22 : state.temp}" ${state.trigger === 'mix' ? 'disabled' : ''}>
                    <span style="font-weight:800">°C</span>
                  </div>
                </div>
              </div>

              <div class="sc-reaction-card">
                <img src="${SC.art(res.img)}" alt="${esc(res.title)}">
                <div>
                  <span class="sh-pill ${res.changeType.includes('Chemical') ? 'bad' : 'done'}" style="margin-bottom:4px">${esc(res.changeType)}</span>
                  <h3 style="margin:4px 0">${esc(res.title)}</h3>
                  <p style="margin:0 0 4px;font-size:.9rem"><strong>Clues:</strong> ${esc(res.clues)}</p>
                  <p style="margin:0;font-size:.86rem;color:var(--muted)"><strong>Particles:</strong> ${esc(res.particleNote)}</p>
                </div>
              </div>

              <div class="sc-toggle-row" style="margin-top:10px">
                <button type="button" class="btn primary" id="rsRunLogBtn">▶ Run Test & Log Result</button>
                <button type="button" class="btn" id="rsCoolUndoBtn">❄️ Cool Back Down (Undo Test)</button>
                <button type="button" class="btn mini" id="rsClearLogsBtn">↺ Clear Station Log</button>
              </div>
              <div id="rsCoolBanner" style="margin-top:8px"></div>
            </div>

            <div>
              <canvas id="rsCanvas" class="sc-canvas" width="480" height="310"></canvas>
              <div class="q-fb info" style="margin-top:8px">
                <strong>Live X-Ray Lens:</strong> ${esc(ing1Obj.name)}${ing2Obj ? ' + ' + esc(ing2Obj.name) : ''} at <strong>${res.temp} °C</strong>
              </div>
            </div>
          </div>

          <div style="margin-top:14px">
            <h3>📋 Logged Kitchen Station Tests (${state.logs.length})</h3>
            <div id="rsLogTableWrap"></div>
          </div>

          ${activeTask ? `
            <div style="margin-top:16px">
              <h3>✍️ Build Task Questions</h3>
              <div id="rsQuestionsWrap"></div>
              <div class="sc-footer-nav">
                <button type="button" class="btn primary" id="rsMakeSheet">📄 Make my build sheet</button>
                <button type="button" class="btn" id="rsBlankSheet">📄 Blank copy</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;

      canvasEl = host.querySelector('#rsCanvas');
      engine = WAB.particles.create(canvasEl, {
        substance: res.substance,
        temp: res.temp,
        showAttractions: true,
        showSpeedTrails: true,
        emptySpaceProbe: true,
        dry: !!res.dry
      });
      if (res.reacted) engine.triggerReaction();
      SC._workshopReactionEngine = engine;

      function renderLogs() {
        const w = host.querySelector('#rsLogTableWrap');
        if (!w) return;
        if (!state.logs.length) {
          w.innerHTML = `<p style="color:var(--muted);font-size:.9rem">Press <strong>▶ Run Test & Log Result</strong> above to record your tests.</p>`;
        } else {
          w.innerHTML = `<table class="sh-data-table" style="max-width:100%">
            <thead><tr><th>#</th><th>Ingredients</th><th>Temp (°C)</th><th>Result</th><th>Cooled Back Down?</th><th>Change Type</th></tr></thead>
            <tbody>${state.logs.map((l, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${esc(l.name1)}${l.name2 && l.name2 !== 'None' ? ' + ' + esc(l.name2) : ''}</td>
                <td>${l.temp} °C</td>
                <td>${esc(l.title)}</td>
                <td>${l.cooled ? esc(l.afterCool) : '—'}</td>
                <td><strong>${esc(l.changeType)}</strong></td>
              </tr>`).join('')}
            </tbody>
          </table>`;
        }
        if (activeTask) {
          const cb = host.querySelector('#rsChecksBox');
          const cks = activeTask.evaluate(state);
          if (cb) cb.innerHTML = cks.map(c => `<span class="sh-pill ${c.pass ? 'done' : 'todo'}">${c.pass ? '✓' : '○'} ${esc(c.label)}</span>`).join('');
        }
      }
      renderLogs();

      if (activeTask) {
        const qw = host.querySelector('#rsQuestionsWrap');
        activeTask.questions.forEach(q => {
          const card = WAB.questions.renderQuestionCard(q, {
            store,
            storePrefix: `ws_${activeTask.id}`,
            onUpdate: () => { if (ctx.onProgressChange) ctx.onProgressChange(); }
          });
          qw.appendChild(card);
        });
      }

      // Wire controls
      host.querySelectorAll('[data-rst]').forEach(b => b.addEventListener('click', () => {
        state.activeTaskId = b.dataset.rst;
        if (state.activeTaskId === 'bt3_fizz_showdown') {
          state.trigger = 'mix'; state.temp = 22;
          if (!state.ing2) state.ing2 = 'water';
        } else if (state.activeTaskId === 'bt4_heat_trap') {
          state.trigger = 'heat'; state.ing2 = '';
          if (state.temp < 40) state.temp = 60;
        }
        saveState(); render();
      }));
      host.querySelector('#rsIng1')?.addEventListener('change', e => { state.ing1 = e.target.value; saveState(); render(); });
      host.querySelector('#rsIng2')?.addEventListener('change', e => { state.ing2 = e.target.value; saveState(); render(); });
      host.querySelectorAll('[data-rstrig]').forEach(b => b.addEventListener('click', () => {
        const tr = TRIGGERS.find(t => t.id === b.dataset.rstrig);
        state.trigger = b.dataset.rstrig;
        if (tr) state.temp = tr.defaultTemp;
        saveState(); render();
      }));

      const tR = host.querySelector('#rsTempR'), tN = host.querySelector('#rsTempN');
      const setT = v => {
        state.temp = clamp(Number(v) || 22, -10, 200);
        saveState(); render();
      };
      tR?.addEventListener('input', e => {
        const v = clamp(Number(e.target.value) || 22, -10, 200);
        if (tN) tN.value = v;
        if (engine) engine.setTemp(v);
      });
      tR?.addEventListener('change', e => setT(e.target.value));
      tN?.addEventListener('change', e => setT(e.target.value));
      tN?.addEventListener('keydown', e => { if (e.key === 'Enter') setT(e.target.value); });

      host.querySelector('#rsRunLogBtn')?.addEventListener('click', () => {
        const entry = {
          taskId: state.activeTaskId,
          ing1: state.ing1,
          ing2: state.ing2,
          name1: ing1Obj.name,
          name2: ing2Obj ? ing2Obj.name : 'None',
          trigger: state.trigger,
          temp: res.temp,
          title: res.title,
          fizz: !!res.fizz,
          changeType: res.changeType,
          reversible: !!res.reversible,
          afterCool: res.afterCool,
          cooled: false
        };
        state.logs.push(entry);
        if (state.logs.length > 24) state.logs.shift();
        if (activeTask) store.set(`ws.snap.${activeTask.id}`, getSnapshotDataURL());
        saveState();
        renderLogs();
        toast(`Logged: ${res.title}`, 'good');
      });

      host.querySelector('#rsCoolUndoBtn')?.addEventListener('click', () => {
        // Cool back down the most recent matching log (or log it first if none yet)
        let last = state.logs[state.logs.length - 1];
        if (!last || last.ing1 !== state.ing1 || last.ing2 !== state.ing2 || last.taskId !== state.activeTaskId) {
          last = {
            taskId: state.activeTaskId,
            ing1: state.ing1, ing2: state.ing2, name1: ing1Obj.name, name2: ing2Obj ? ing2Obj.name : 'None',
            trigger: state.trigger, temp: res.temp, title: res.title, fizz: !!res.fizz,
            changeType: res.changeType, reversible: !!res.reversible, afterCool: res.afterCool, cooled: true
          };
          state.logs.push(last);
        } else {
          last.cooled = true;
        }
        if (activeTask) store.set(`ws.snap.${activeTask.id}`, getSnapshotDataURL());
        saveState();
        renderLogs();
        const cb = host.querySelector('#rsCoolBanner');
        if (cb) {
          cb.innerHTML = `<div class="q-fb ${res.reversible ? 'good' : 'bad'}">❄️ <strong>Cool-Down Result:</strong> ${esc(res.afterCool)}</div>`;
        }
        if (engine) engine.setTemp(12);
      });

      host.querySelector('#rsClearLogsBtn')?.addEventListener('click', () => {
        state.logs = state.logs.filter(l => l.taskId && l.taskId !== state.activeTaskId);
        saveState(); renderLogs();
        toast('Cleared logs for this station.');
      });

      host.querySelector('#rsMakeSheet')?.addEventListener('click', () => {
        if (!activeTask) return;
        store.set(`ws.snap.${activeTask.id}`, getSnapshotDataURL());
        confirmOrOpenBuildSheet(activeTask, state, { store, identity: ctx.identity, getLiveSnapshot: getSnapshotDataURL });
      });
      host.querySelector('#rsBlankSheet')?.addEventListener('click', () => {
        if (!activeTask) return;
        openBuildSheet(activeTask, 'blank', { store, identity: ctx.identity });
      });
    }

    render();

    const api = {
      destroy,
      getState: () => state,
      setState: patch => { Object.assign(state, patch); saveState(); render(); },
      selectTask: tid => { state.activeTaskId = tid; saveState(); render(); },
      runAndLog: () => {
        const btn = host.querySelector('#rsRunLogBtn');
        if (btn) btn.click();
      },
      coolLast: () => {
        const btn = host.querySelector('#rsCoolUndoBtn');
        if (btn) btn.click();
      },
      getSnapshot: getSnapshotDataURL
    };
    global.__wsReactionStation = api;
    return api;
  }

  /* ========================================================================
     BUILDER 3: OPEN KITCHEN INVESTIGATION (§4f — Table & Graph Maker + 2-Page PDF)
     ======================================================================== */
  function renderOpenInvestigation(host, ctx) {
    const { esc, clamp, toast, slugFile } = WAB.core;
    const store = ctx.store;
    const identity = ctx.identity;

    const MAXEV = 5;
    const MAXSHOTS = 12;

    const saved = store.get('ws.inv', null);
    const RQ = Object.assign({
      cur: RESEARCH_QUESTIONS[0].id,
      station: 'sugar_timer', // 'sugar_timer' | 'pancake_rise' | 'yeast_lab'
      sugarTemp: 25,
      sugarTrial: 0,
      sugarLast: null,
      panPowder: 'powder',
      panLiquid: 'water',
      panTrial: 0,
      panLast: null,
      yeastTemp: 35,
      yeastTrial: 0,
      yeastLast: null,
      shots: [],
      tables: [],
      graphs: [],
      qs: {},
      hideIntro: false
    }, saved || {});

    function rqSt(id) {
      if (!RQ.qs[id]) RQ.qs[id] = { tips: 0, notes: '', ev: [], ans: '', locked: false, ideas: [] };
      return RQ.qs[id];
    }
    const rqShot = id => RQ.shots.find(s => s.id === id);

    function saveSoon() {
      store.set('ws.inv', RQ);
    }

    // Create scoped Table & Graph Maker directly from shared/table-graph-maker.js!
    const tgm = global.SC_createTableGraphMaker({
      $: id => document.getElementById(id),
      esc,
      toast,
      saveSoon,
      store,
      RQ,
      rqSt,
      rqShot,
      MAXEV,
      renderRq: () => renderJournalOnly(),
      getNB: () => true,
      getNBV: () => 'rq',
      quickHeadings: [
        'Water Temp (°C)', 'Dissolve Time (s)', 'Batter Type', 'Powder',
        'Liquid', 'Rise Height (cm)', 'Trial 1', 'Trial 2', 'Mean (cm)'
      ]
    });

    // Clean any loaded tables/graphs
    RQ.tables = (RQ.tables || []).map(tgm.cleanTable).filter(Boolean);
    RQ.graphs = (RQ.graphs || []).map(tgm.cleanGraph).filter(Boolean);

    let stationEngine = null;
    let stationCanvas = null;

    function destroy() {
      if (stationEngine) { try { stationEngine.destroy(); } catch (_) {} stationEngine = null; }
      try { tgm.gmClose(); } catch (_) {}
    }

    function countUsedWords(text, words) {
      const low = String(text || '').toLowerCase();
      return (words || []).filter(w => low.includes(w.toLowerCase()));
    }

    /* ---- Capture 540px JPEG Screenshot with Title Band (§4f) ---- */
    function captureStationScreenshot() {
      if (!stationCanvas) return;
      if (RQ.shots.length >= MAXSHOTS) {
        toast(`You can keep up to ${MAXSHOTS} screenshots. Delete one to take another.`);
        return;
      }
      const c = document.createElement('canvas');
      const W = 540, bandH = 44, H = 350 + bandH;
      c.width = W; c.height = H;
      const g = c.getContext('2d');
      g.fillStyle = '#274c3c';
      g.fillRect(0, 0, W, bandH);
      g.fillStyle = '#fef0b3';
      g.font = 'bold 14px system-ui, sans-serif';
      const PAN_POW = { plain: 'Plain (No Powder)', soda: 'Baking Soda', powder: 'Baking Powder' };
      const PAN_LIQ = { water: 'Plain Water', sour: 'Sour Buttermilk' };
      let titleText = '';
      if (RQ.station === 'sugar_timer') {
        titleText = `Sugar Dissolving · ${RQ.sugarTemp} °C · ${RQ.sugarLast ? RQ.sugarLast + ' s' : 'Ready'}`;
      } else if (RQ.station === 'pancake_rise') {
        titleText = `Pancake Rise · ${PAN_POW[RQ.panPowder] || RQ.panPowder} + ${PAN_LIQ[RQ.panLiquid] || RQ.panLiquid} · ${RQ.panLast ? RQ.panLast + ' cm' : 'Ready'}`;
      } else {
        titleText = `Yeast Dough · ${RQ.yeastTemp} °C · ${RQ.yeastLast ? RQ.yeastLast + ' cm rise' : 'Ready'}`;
      }
      g.fillText(titleText, 12, 27);
      g.drawImage(stationCanvas, 0, bandH, W, H - bandH);
      const img = c.toDataURL('image/jpeg', 0.68);
      const shot = { id: 's' + Date.now().toString(36) + Math.floor(Math.random() * 999), title: titleText, img, cap: '' };
      RQ.shots.push(shot);
      const st = rqSt(RQ.cur);
      if (st.ev.length < MAXEV) st.ev.push(shot.id);
      saveSoon();
      renderJournalOnly();
      toast('📷 Screenshot saved to your Evidence Journal!', 'good');
    }

    /* ---- 7-Card "How it works" Pop-up Stepper (§4f) ---- */
    function openHowItWorks(force) {
      if (!force && RQ.hideIntro) return;
      let idx = 0;
      const bg = document.createElement('div');
      bg.className = 'sh-modal-bg';
      bg.id = 'invHowModal';
      function drawCard() {
        const card = HOW_IT_WORKS_CARDS[idx];
        bg.innerHTML = `<div class="sh-modal" role="dialog" aria-modal="true">
          <div style="font-size:.82rem;font-weight:800;color:var(--accent)">Open Kitchen Investigation · Step ${idx + 1} of ${HOW_IT_WORKS_CARDS.length}</div>
          <h2 style="margin:6px 0 8px">${card.title}</h2>
          <p style="font-size:1.02rem;line-height:1.5">${card.body}</p>
          <label style="display:flex;align-items:center;gap:6px;font-size:.86rem;color:var(--muted);margin:10px 0">
            <input type="checkbox" id="invNoShow" ${RQ.hideIntro ? 'checked' : ''}> Do not show this again
          </label>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px">
            <button type="button" class="btn mini" id="invHowSkip">Skip</button>
            <div style="display:flex;gap:6px">
              ${idx > 0 ? `<button type="button" class="btn mini" id="invHowBack">← Back</button>` : ''}
              <button type="button" class="btn primary mini" id="invHowNext">${idx + 1 < HOW_IT_WORKS_CARDS.length ? 'Next →' : 'Start investigating!'}</button>
            </div>
          </div>
        </div>`;
        bg.querySelector('#invNoShow')?.addEventListener('change', e => { RQ.hideIntro = e.target.checked; saveSoon(); });
        bg.querySelector('#invHowSkip')?.addEventListener('click', () => bg.remove());
        bg.querySelector('#invHowBack')?.addEventListener('click', () => { idx--; drawCard(); });
        bg.querySelector('#invHowNext')?.addEventListener('click', () => {
          if (idx + 1 < HOW_IT_WORKS_CARDS.length) { idx++; drawCard(); }
          else bg.remove();
        });
      }
      document.body.appendChild(bg);
      drawCard();
    }

    /* ---- 2-Page Auto-Zoom Evidence Worksheet (§4f) ---- */
    function openInvestigationWorksheet(mode) {
      mode = mode || 'student';
      const user = identity.getUser();
      if (mode === 'student' && !user.teacher && (!user.name || !user.cls)) {
        toast('No name, no worksheet! Enter your name and class first.', 'bad');
        return;
      }
      const q = RESEARCH_QUESTIONS.find(x => x.id === RQ.cur) || RESEARCH_QUESTIONS[0];
      const st = rqSt(q.id);
      const usedWords = countUsedWords(st.ans, q.words);
      const evIds = st.ev.filter(id => tgm.rqItem(id));
      const suffix = mode === 'blank' ? 'Blank template' : mode === 'key' ? 'Answer key' : (user.name || 'Student');
      const fileTitle = slugFile(`${q.title} - Evidence worksheet - ${suffix}`);

      const evHTML = mode === 'blank'
        ? `<div style="border:2px dashed #99a;border-radius:8px;padding:18px;text-align:center;color:#667;font-size:.88rem">Paste screenshots, tables, or graphs here (up to 5 pieces of evidence) with a short caption under each.</div>`
        : mode === 'key'
        ? `<p style="font-size:.86rem;color:#445"><em>Students attach up to 5 pieces of evidence (screenshots, tables, and drag-to-plot graphs) from their own runs. Look for clear captions naming the pattern and units.</em></p>`
        : (evIds.length
          ? `<div class="rqevg">${evIds.map((id, i) => tgm.evFigHTML(id, i + 1)).join('')}</div>`
          : `<p style="color:#667;font-size:.88rem">(No evidence selected yet.)</p>`);

      const stripHTML = `
        <div class="ws-block" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;background:#f4f8fa;border:1px solid #cbd7dc;border-radius:8px;padding:7px 10px;font-size:.82rem">
          <div><strong>Tips used:</strong> ${mode === 'student' ? `<span class="ws-blue">${st.tips}</span>` : mode === 'key' ? '0–5' : '___'}</div>
          <div><strong>Evidence:</strong> ${mode === 'student' ? `<span class="ws-blue">${evIds.length} of ${MAXEV}</span>` : mode === 'key' ? 'Up to 5' : '___ / 5'}</div>
          <div><strong>Key words:</strong> ${mode === 'student' ? `<span class="ws-blue">${usedWords.length} of ${q.words.length}</span>` : mode === 'key' ? `${q.words.length}/${q.words.length}` : '___'}</div>
          <div><strong>Ideas ticked:</strong> ${mode === 'student' ? `<span class="ws-blue">${(st.ideas || []).length} of ${q.ideas.length}</span>` : mode === 'key' ? `${q.ideas.length}/${q.ideas.length}` : '___'}</div>
        </div>`;

      const overlay = document.createElement('div');
      overlay.className = 'ws-overlay';
      overlay.innerHTML = `
        <div class="ws-bar no-print">
          <div><strong>${esc(fileTitle)}</strong> <span style="font-size:.82rem;opacity:.85">(Auto-fitted to 2 A4 pages)</span></div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn primary mini" id="wsPrintBtn">🖨️ Print or Save as PDF</button>
            <button type="button" class="btn mini" id="wsCloseBtn" style="background:#fff;color:#111">Close ✕</button>
          </div>
        </div>
        <div class="ws-sheet wsdoc" id="wsSheetInner">
          <div class="ws-header" style="margin-bottom:8px;padding-bottom:6px">
            <div>
              <div style="font-size:.78rem;font-weight:700;color:var(--accent);text-transform:uppercase">Science Chef Academy · Open Kitchen Investigation</div>
              <h1 style="margin:2px 0 0;font-size:1.25rem">${esc(q.tier)} · ${esc(q.title)} ${mode === 'blank' ? '(Blank)' : mode === 'key' ? '(Answer Key)' : ''}</h1>
            </div>
            <div style="text-align:right;font-size:.84rem">
              <div>Name: ${mode === 'student' ? `<span class="ws-blue">${esc(user.name)}</span>` : '__________________'}</div>
              <div>Class: ${mode === 'student' ? `<span class="ws-blue">${esc(user.cls)}</span>` : '________'} · Date: ${new Date().toLocaleDateString('en-GB')}</div>
            </div>
          </div>
          ${mode === 'student' ? `<p style="font-size:.8rem;color:#445;margin:-2px 0 8px"><em>Everything printed in <span class="ws-blue">blue</span> was added by the student in the sim.</em></p>` : ''}
          <div class="ws-block" style="margin-bottom:8px"><strong>Research Question:</strong> ${esc(q.question)}</div>
          ${stripHTML}
          <div class="ws-block" style="margin-bottom:8px">
            <h3 style="font-size:.98rem;margin:0 0 4px">My Notes</h3>
            ${mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
              : mode === 'key' ? `<p style="font-size:.84rem;color:#445;margin:0"><em>Students jot quick observations and rough measurements here.</em></p>`
              : `<div class="ws-blue" style="white-space:pre-wrap;font-size:.86rem;padding:5px 7px;border:1px solid #d4dfee;border-radius:6px">${esc(st.notes || '(No notes written)')}</div>`}
          </div>
          <div style="margin-bottom:8px">
            <h3 style="font-size:.98rem;margin:0 0 4px">My Evidence</h3>
            ${evHTML}
          </div>
          <div class="ws-block" style="margin-bottom:8px">
            <h3 style="font-size:.98rem;margin:0 0 4px">My Answer</h3>
            <div style="font-size:.8rem;color:#555;margin-bottom:4px">Words to use: ${esc(q.words.join(', '))}</div>
            ${mode === 'blank' ? '<div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div><div class="ws-blank-lines"></div>'
              : mode === 'key' ? `<div style="color:var(--good);font-size:.88rem"><strong>One Possible Strong Answer:</strong> ${esc(q.model)}</div>`
              : `<div class="ws-blue" style="white-space:pre-wrap;font-size:.88rem;padding:6px 8px;border:1px solid #d4dfee;border-radius:6px">${esc(st.ans || '(Not written yet)')}</div>`}
          </div>
          <div class="ws-block" style="margin-bottom:0">
            <h3 style="font-size:.95rem;margin:0 0 4px">Did I Include These Ideas?</h3>
            <ul style="list-style:none;padding:0;margin:0;display:grid;gap:2px;font-size:.82rem">
              ${q.ideas.map((idea, i) => {
                const ticked = mode === 'student' && (st.ideas || []).includes(i);
                const box = mode === 'key' ? '<strong style="color:var(--good)">☑</strong>' : ticked ? '<span class="ws-blue">☑</span>' : '☐';
                return `<li>${box} ${esc(idea)}</li>`;
              }).join('')}
            </ul>
          </div>
        </div>`;

      document.body.dataset.ws = '1';
      document.body.appendChild(overlay);

      // Strict 2-page auto-zoom measurement (A4 minus 12mm margins ≈ 703px wide × 1032px/page)
      const sheet = overlay.querySelector('#wsSheetInner');
      function fitToTwoPages() {
        const prevMax = sheet.style.maxWidth;
        const prevW = sheet.style.width;
        const prevPad = sheet.style.padding;
        sheet.style.maxWidth = 'none';
        sheet.style.padding = '0px';
        const PAGE_H = 1020;
        const MAX_H = PAGE_H * 2 * 0.92;
        let z = 1;
        while (z > 0.42) {
          sheet.style.width = Math.round(703 / z) + 'px';
          sheet.style.setProperty('--ws-zoom', String(z));
          const sr = sheet.getBoundingClientRect();
          let effH = sr.height;
          // Add page-edge gap lost whenever an indivisible block/figure straddles Page 1 -> Page 2
          const blocks = sheet.querySelectorAll('.ws-block, figure.gfig, figure:not(.wide)');
          let pushed = 0;
          blocks.forEach(el => {
            const br = el.getBoundingClientRect();
            const top = br.top - sr.top + pushed;
            const bot = top + br.height;
            if (top < PAGE_H && bot > PAGE_H && br.height < PAGE_H * 0.9) {
              const gap = PAGE_H - top;
              pushed += gap;
              effH += gap;
            }
          });
          if (effH <= MAX_H) break;
          z = Math.round((z - 0.03) * 100) / 100;
        }
        sheet.style.maxWidth = prevMax;
        sheet.style.width = prevW;
        sheet.style.padding = prevPad;
        sheet.style.setProperty('--ws-zoom', String(z));
      }
      // Run fit now and once images finish decoding
      fitToTwoPages();
      const imgs = [...sheet.querySelectorAll('img')];
      imgs.forEach(img => { if (!img.complete) img.addEventListener('load', fitToTwoPages, { once: true }); });

      overlay.querySelector('#wsCloseBtn').addEventListener('click', () => {
        delete document.body.dataset.ws;
        overlay.remove();
      });
      overlay.querySelector('#wsPrintBtn').addEventListener('click', () => {
        const oldTitle = document.title;
        document.title = fileTitle;
        const restore = () => { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
        window.addEventListener('afterprint', restore);
        window.print();
        setTimeout(restore, 1500);
      });
    }

    function renderStationOnly() {
      const benchEl = host.querySelector('#invBenchPane');
      if (!benchEl) return;
      if (stationEngine) { try { stationEngine.destroy(); } catch (_) {} stationEngine = null; }

      let ctrlHTML = '', subId = 'sugar_water', subTemp = RQ.sugarTemp, readoutHTML = '';
      if (RQ.station === 'sugar_timer') {
        subId = 'sugar_water'; subTemp = RQ.sugarTemp;
        ctrlHTML = `
          <label style="font-weight:800">🌡️ Water Temperature (10 °C to 90 °C):</label>
          <div class="sc-slider-row">
            <input type="range" id="invSugR" min="10" max="90" value="${RQ.sugarTemp}">
            <input type="number" class="sc-num-input" id="invSugN" min="10" max="90" value="${RQ.sugarTemp}">
            <span style="font-weight:800">°C</span>
          </div>
          <div class="sc-toggle-row">
            <button type="button" class="btn primary" id="invRunSug">⏱ Drop Sugar & Time It</button>
            <button type="button" class="btn" id="invShotBtn">📷 Screenshot</button>
          </div>`;
        readoutHTML = RQ.sugarLast != null
          ? `<strong>Timer Reading:</strong> At <strong>${RQ.sugarTemp} °C</strong>, 1 spoon of sugar dissolved in <strong>${RQ.sugarLast} s</strong>! Type this into your table on the right.`
          : `Pick a water temperature and press <strong>Drop Sugar & Time It</strong> to measure the dissolving time.`;
      } else if (RQ.station === 'pancake_rise') {
        subId = RQ.panPowder === 'powder' ? 'baking_powder_water' : (RQ.panPowder === 'soda' && RQ.panLiquid === 'sour' ? 'baking_soda_sour' : 'baking_soda_water');
        subTemp = 22;
        ctrlHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
            <label style="font-weight:800;font-size:.88rem">Powder<br>
              <select id="invPanPow" style="width:100%;padding:6px;border:2px solid var(--cartoon-ink);border-radius:8px;margin-top:3px">
                <option value="plain" ${RQ.panPowder === 'plain' ? 'selected' : ''}>Plain (No Powder)</option>
                <option value="soda" ${RQ.panPowder === 'soda' ? 'selected' : ''}>Baking Soda</option>
                <option value="powder" ${RQ.panPowder === 'powder' ? 'selected' : ''}>Baking Powder</option>
              </select>
            </label>
            <label style="font-weight:800;font-size:.88rem">Liquid<br>
              <select id="invPanLiq" style="width:100%;padding:6px;border:2px solid var(--cartoon-ink);border-radius:8px;margin-top:3px">
                <option value="water" ${RQ.panLiquid === 'water' ? 'selected' : ''}>Plain Water</option>
                <option value="sour" ${RQ.panLiquid === 'sour' ? 'selected' : ''}>Sour Buttermilk</option>
              </select>
            </label>
          </div>
          <div class="sc-toggle-row">
            <button type="button" class="btn primary" id="invRunPan">🥞 Cook Pancake & Measure Rise</button>
            <button type="button" class="btn" id="invShotBtn">📷 Screenshot</button>
          </div>`;
        const PAN_POW = { plain: 'Plain (No Powder)', soda: 'Baking Soda', powder: 'Baking Powder' };
        const PAN_LIQ = { water: 'Plain Water', sour: 'Sour Buttermilk' };
        readoutHTML = RQ.panLast != null
          ? `<strong>Ruler Reading:</strong> <strong>${esc(PAN_POW[RQ.panPowder] || RQ.panPowder)}</strong> + <strong>${esc(PAN_LIQ[RQ.panLiquid] || RQ.panLiquid)}</strong> rose to <strong>${RQ.panLast} cm</strong>! Record this in your table.`
          : `Choose a powder and a liquid, then cook a pancake to measure how high it rises.`;
      } else {
        subId = 'yeast_dough'; subTemp = RQ.yeastTemp;
        ctrlHTML = `
          <label style="font-weight:800">🌡️ Water Temperature (5 °C to 80 °C):</label>
          <div class="sc-slider-row">
            <input type="range" id="invYstR" min="5" max="80" value="${RQ.yeastTemp}">
            <input type="number" class="sc-num-input" id="invYstN" min="5" max="80" value="${RQ.yeastTemp}">
            <span style="font-weight:800">°C</span>
          </div>
          <div class="sc-toggle-row">
            <button type="button" class="btn primary" id="invRunYst">🍕 Mix Yeast & Measure 30-min Rise</button>
            <button type="button" class="btn" id="invShotBtn">📷 Screenshot</button>
          </div>`;
        readoutHTML = RQ.yeastLast != null
          ? `<strong>Dough Ruler:</strong> At <strong>${RQ.yeastTemp} °C</strong>, pizza dough rose by <strong>${RQ.yeastLast} cm</strong> in 30 min! Record this in your table.`
          : `Pick a water temperature (try cold, warm, and very hot!) and measure the 30-minute dough rise.`;
      }

      benchEl.innerHTML = `
        <div class="sc-toggle-row" style="margin-bottom:8px">
          <button type="button" class="sc-toggle ${RQ.station === 'sugar_timer' ? 'on' : ''}" data-ist="sugar_timer">🍬 Sugar Timer</button>
          <button type="button" class="sc-toggle ${RQ.station === 'pancake_rise' ? 'on' : ''}" data-ist="pancake_rise">🥞 Pancake Rise</button>
          <button type="button" class="sc-toggle ${RQ.station === 'yeast_lab' ? 'on' : ''}" data-ist="yeast_lab">🍕 Yeast Dough</button>
        </div>
        <canvas id="invCanvas" class="sc-canvas" width="480" height="310"></canvas>
        <div class="q-fb info" id="invReadout" style="margin:8px 0">${readoutHTML}</div>
        <div style="background:#fffdf5;border:2px solid var(--cartoon-ink);border-radius:12px;padding:12px">${ctrlHTML}</div>
      `;

      stationCanvas = benchEl.querySelector('#invCanvas');
      stationEngine = WAB.particles.create(stationCanvas, {
        substance: subId,
        temp: subTemp,
        showAttractions: true,
        showSpeedTrails: true
      });
      if ((RQ.station === 'sugar_timer' && RQ.sugarLast != null) ||
          (RQ.station === 'pancake_rise' && RQ.panLast != null) ||
          (RQ.station === 'yeast_lab' && RQ.yeastLast != null && RQ.yeastTemp < 65 && RQ.yeastTemp >= 14)) {
        stationEngine.triggerReaction();
      }

      benchEl.querySelectorAll('[data-ist]').forEach(b => b.addEventListener('click', () => {
        RQ.station = b.dataset.ist;
        saveSoon(); renderStationOnly();
      }));

      // Sugar controls (clear stale reading whenever temperature changes!)
      const sR = benchEl.querySelector('#invSugR'), sN = benchEl.querySelector('#invSugN');
      const setSugT = v => {
        const nextT = clamp(Number(v) || 25, 10, 90);
        if (nextT !== RQ.sugarTemp) {
          RQ.sugarTemp = nextT;
          RQ.sugarLast = null;
          const ro = benchEl.querySelector('#invReadout');
          if (ro) ro.innerHTML = `Temperature set to <strong>${RQ.sugarTemp} °C</strong>. Press <strong>⏱ Drop Sugar & Time It</strong> to measure this temperature.`;
        }
        if (sR) sR.value = RQ.sugarTemp;
        if (sN) sN.value = RQ.sugarTemp;
        stationEngine.setTemp(RQ.sugarTemp);
        saveSoon();
      };
      sR?.addEventListener('input', e => setSugT(e.target.value));
      sN?.addEventListener('change', e => setSugT(e.target.value));
      benchEl.querySelector('#invRunSug')?.addEventListener('click', () => {
        RQ.sugarTrial++;
        RQ.sugarLast = sugarDissolveSeconds(RQ.sugarTemp, RQ.sugarTrial);
        saveSoon(); renderStationOnly();
      });

      // Pancake controls
      benchEl.querySelector('#invPanPow')?.addEventListener('change', e => { RQ.panPowder = e.target.value; RQ.panLast = null; saveSoon(); renderStationOnly(); });
      benchEl.querySelector('#invPanLiq')?.addEventListener('change', e => { RQ.panLiquid = e.target.value; RQ.panLast = null; saveSoon(); renderStationOnly(); });
      benchEl.querySelector('#invRunPan')?.addEventListener('click', () => {
        RQ.panTrial++;
        RQ.panLast = pancakeRiseCm(RQ.panPowder, RQ.panLiquid, RQ.panTrial);
        saveSoon(); renderStationOnly();
      });

      // Yeast controls (clear stale reading whenever temperature changes!)
      const yR = benchEl.querySelector('#invYstR'), yN = benchEl.querySelector('#invYstN');
      const setYstT = v => {
        const nextT = clamp(Number(v) || 35, 5, 80);
        if (nextT !== RQ.yeastTemp) {
          RQ.yeastTemp = nextT;
          RQ.yeastLast = null;
          const ro = benchEl.querySelector('#invReadout');
          if (ro) ro.innerHTML = `Temperature set to <strong>${RQ.yeastTemp} °C</strong>. Press <strong>🍕 Mix Yeast & Measure 30-min Rise</strong> to measure this temperature.`;
        }
        if (yR) yR.value = RQ.yeastTemp;
        if (yN) yN.value = RQ.yeastTemp;
        stationEngine.setTemp(RQ.yeastTemp);
        saveSoon();
      };
      yR?.addEventListener('input', e => setYstT(e.target.value));
      yN?.addEventListener('change', e => setYstT(e.target.value));
      benchEl.querySelector('#invRunYst')?.addEventListener('click', () => {
        RQ.yeastTrial++;
        RQ.yeastLast = yeastRiseCm(RQ.yeastTemp, RQ.yeastTrial);
        saveSoon(); renderStationOnly();
      });

      benchEl.querySelector('#invShotBtn')?.addEventListener('click', captureStationScreenshot);
    }

    let SHOT_DEL = null;
    function renderJournalOnly() {
      const nb = host.querySelector('#nb');
      if (!nb) return;
      const q = RESEARCH_QUESTIONS.find(x => x.id === RQ.cur) || RESEARCH_QUESTIONS[0];
      const st = rqSt(q.id);
      st.ev = (st.ev || []).filter(id => tgm.rqItem(id));
      const usedWords = countUsedWords(st.ans, q.words);
      const wordCount = (st.ans || '').trim().split(/\s+/).filter(Boolean).length;

      nb.innerHTML = `
        <div class="inv-sticky-strip">
          <span>💡 Tips: <strong>${st.tips}</strong>/${q.tips.length}</span>
          <span>📎 Evidence: <strong>${st.ev.length}</strong>/${MAXEV}</span>
          <span>✍️ Answer: <strong>${st.locked ? '✓ Checked' : 'Draft'}</strong></span>
        </div>

        <section class="inv-sec">
          <h4>💡 Need a tip?</h4>
          ${q.tips.slice(0, st.tips).map((tp, i) => `
            <div class="q-fb info" style="margin:5px 0;font-size:.88rem">
              <strong>Tip ${i + 1}:</strong> ${esc(tp.text)}
              ${tp.station ? `<div style="margin-top:4px"><button type="button" class="btn mini" data-showst="${tp.station}">🔬 Show this station</button></div>` : ''}
            </div>`).join('')}
          ${st.tips < q.tips.length
            ? `<button type="button" class="btn mini" id="invAskTipBtn">💡 Ask for a tip (${st.tips}/${q.tips.length})</button>`
            : `<p style="font-size:.84rem;color:var(--muted);margin:4px 0">All ${q.tips.length} tips shown.</p>`}
        </section>

        <section class="inv-sec">
          <h4>📝 My Notes (<span id="invNotesCnt">${(st.notes || '').length}</span>/600)</h4>
          <textarea id="invNotesTA" class="lit-textarea" rows="3" maxlength="600" style="min-height:70px" placeholder="Jot down patterns or quick observations here...">${esc(st.notes || '')}</textarea>
        </section>

        <section class="inv-sec">
          <h4>📷 My Screenshots (${RQ.shots.length}/${MAXSHOTS})</h4>
          ${RQ.shots.length ? `<div class="rqshots">${RQ.shots.map(sh => {
            const on = st.ev.includes(sh.id);
            return `<div class="rqgr ${on ? 'on' : ''}">
              <img src="${sh.img}" alt="${esc(sh.title)}">
              <label class="rqevlab"><input type="checkbox" data-shev="${sh.id}" ${on ? 'checked' : ''}> Use as evidence</label>
              <textarea rows="2" maxlength="160" data-shcap="${sh.id}" placeholder="What does this show?">${esc(sh.cap || '')}</textarea>
              <button type="button" class="mini rqdel" data-shdel="${sh.id}">Delete screenshot</button>
            </div>`;
          }).join('')}</div>` : `<p class="note">No screenshots yet. Press <strong>📷 Screenshot</strong> on any experiment station.</p>`}
        </section>

        <div class="inv-sec">${tgm.makerHTML(st)}</div>

        <section class="inv-sec">
          <h4>✍️ My Answer (<span id="invAnsCnt">${(st.ans || '').length}</span>/900)</h4>
          <div class="q-words" id="invWordChips">
            ${q.words.map(w => `<span class="q-wchip ${usedWords.includes(w) ? 'used' : ''}" data-invkw="${esc(w)}">${esc(w)}</span>`).join('')}
          </div>
          <textarea id="invAnsTA" class="lit-textarea" rows="4" maxlength="900" ${st.locked ? 'disabled' : ''} placeholder="Write your answer using your evidence and the key words above (at least 12 words)...">${esc(st.ans || '')}</textarea>
          ${!st.locked ? `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
              <span style="font-size:.82rem;color:var(--muted)" id="invWordCnt">${wordCount} words (min 12)</span>
              <button type="button" class="btn primary mini" id="invCheckAnsBtn">Check my answer</button>
            </div>
          ` : `
            <div class="q-fb good" style="margin-top:8px">
              <strong>Key words used (${usedWords.length}/${q.words.length}):</strong> ${usedWords.length ? esc(usedWords.join(', ')) : 'Try adding more key words!'}
            </div>
            <div class="q-fb info" style="margin-top:6px">
              <strong>One possible strong answer:</strong> ${esc(q.model)}
            </div>
            <div style="margin-top:8px">
              <strong style="font-size:.88rem">Did you include…? (tick what is in your answer)</strong>
              <ul style="list-style:none;padding:0;margin:4px 0;display:grid;gap:4px;font-size:.86rem">
                ${q.ideas.map((idea, i) => `<li><label style="display:flex;gap:6px;align-items:flex-start;cursor:pointer"><input type="checkbox" data-invidea="${i}" ${(st.ideas || []).includes(i) ? 'checked' : ''}><span>${esc(idea)}</span></label></li>`).join('')}
              </ul>
              <button type="button" class="btn mini" id="invEditAnsBtn" style="margin-top:6px">✏️ Edit my answer</button>
            </div>
          `}
        </section>

        <div class="sc-footer-nav" style="margin-top:10px">
          <button type="button" class="btn primary" id="invMakeWsBtn">📄 Make 2-Page Evidence Worksheet</button>
          <button type="button" class="btn mini" id="invBlankWsBtn">📄 Blank copy</button>
          ${identity.isTeacher() ? `<button type="button" class="btn mini" id="invKeyWsBtn">🔑 Answer key</button>` : ''}
        </div>
      `;
    }

    function renderShell() {
      const q = RESEARCH_QUESTIONS.find(x => x.id === RQ.cur) || RESEARCH_QUESTIONS[0];
      host.innerHTML = `
        <div class="sc-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <h2 style="margin:0">🔬 Open Kitchen Investigation</h2>
            <button type="button" class="btn mini" id="invHowBtn">❓ How it works</button>
          </div>
          ${SC.ui.speechHTML('pip', 'Choose a kitchen research question below! Run your own fair tests, type your measurements into a <strong>Table</strong>, drag-and-plot a <strong>Graph</strong>, and save your <strong>2-Page Evidence Worksheet</strong>.')}

          <div class="sc-grid-3" style="margin-bottom:14px">
            ${RESEARCH_QUESTIONS.map(item => `
              <button type="button" class="sc-class-card ${item.id === RQ.cur ? 'active-rq' : ''}" data-pickrq="${item.id}" style="text-align:left;cursor:pointer">
                <span class="sh-pill ${item.id === RQ.cur ? 'done' : 'info'}">${esc(item.tier)}</span>
                <strong style="font-size:.95rem">${esc(item.title)}</strong>
                <span style="font-size:.82rem;color:var(--muted)">${esc(item.question)}</span>
              </button>`).join('')}
          </div>

          <div class="sc-key-box" style="margin-top:0">
            <h3>🎯 Your Research Question (${esc(q.tier)})</h3>
            <div class="sc-key-rule" style="margin-bottom:0">${esc(q.question)}</div>
          </div>

          <div class="inv-split">
            <div id="invBenchPane"></div>
            <div id="nb" class="inv-journal"></div>
          </div>
        </div>
      `;

      renderStationOnly();
      renderJournalOnly();

      host.querySelector('#invHowBtn')?.addEventListener('click', () => openHowItWorks(true));
      host.querySelectorAll('[data-pickrq]').forEach(b => b.addEventListener('click', () => {
        RQ.cur = b.dataset.pickrq;
        const nextQ = RESEARCH_QUESTIONS.find(x => x.id === RQ.cur);
        if (nextQ && nextQ.station) RQ.station = nextQ.station;
        saveSoon(); renderShell();
      }));

      // Delegated events inside #nb (journal + table/graph maker!)
      const nb = host.querySelector('#nb');
      nb.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        const d = b.dataset;
        if (tgm.tbAction(d) || tgm.grAction(d)) return;

        if (b.id === 'invAskTipBtn') {
          const curQ = RESEARCH_QUESTIONS.find(x => x.id === RQ.cur);
          const st = rqSt(RQ.cur);
          if (st.tips < curQ.tips.length) { st.tips++; saveSoon(); renderJournalOnly(); }
          return;
        }
        if (d.showst) {
          RQ.station = d.showst; saveSoon(); renderStationOnly();
          toast('Switched experiment station!', 'info');
          return;
        }
        if (d.shdel) {
          if (SHOT_DEL !== d.shdel) {
            SHOT_DEL = d.shdel;
            toast('Press Delete screenshot again to remove it.');
            setTimeout(() => { if (SHOT_DEL === d.shdel) SHOT_DEL = null; }, 3500);
            return;
          }
          SHOT_DEL = null;
          RQ.shots = RQ.shots.filter(s => s.id !== d.shdel);
          Object.values(RQ.qs).forEach(z => { z.ev = (z.ev || []).filter(i => i !== d.shdel); });
          saveSoon(); renderJournalOnly();
          return;
        }
        if (b.id === 'invCheckAnsBtn') {
          const st = rqSt(RQ.cur);
          const wc = (st.ans || '').trim().split(/\s+/).filter(Boolean).length;
          if (wc < 12) { toast('Write at least 12 words before checking your answer.', 'bad'); return; }
          st.locked = true; saveSoon(); renderJournalOnly();
          return;
        }
        if (b.id === 'invEditAnsBtn') {
          const st = rqSt(RQ.cur);
          st.locked = false; saveSoon(); renderJournalOnly();
          return;
        }
        if (b.id === 'invMakeWsBtn') { openInvestigationWorksheet('student'); return; }
        if (b.id === 'invBlankWsBtn') { openInvestigationWorksheet('blank'); return; }
        if (b.id === 'invKeyWsBtn') { openInvestigationWorksheet('key'); return; }
      });

      nb.addEventListener('input', e => {
        const t = e.target;
        if (tgm.tbInput(t)) return;
        if (t.id === 'invNotesTA') {
          rqSt(RQ.cur).notes = t.value;
          const nc = nb.querySelector('#invNotesCnt');
          if (nc) nc.textContent = String(t.value.length);
          saveSoon(); return;
        }
        if (t.id === 'invAnsTA') {
          rqSt(RQ.cur).ans = t.value;
          const ac = nb.querySelector('#invAnsCnt');
          if (ac) ac.textContent = String(t.value.length);
          const wc = t.value.trim().split(/\s+/).filter(Boolean).length;
          const wEl = nb.querySelector('#invWordCnt');
          if (wEl) wEl.textContent = `${wc} words (min 12)`;
          const low = t.value.toLowerCase();
          nb.querySelectorAll('[data-invkw]').forEach(ch => {
            ch.classList.toggle('used', low.includes(ch.dataset.invkw.toLowerCase()));
          });
          saveSoon(); return;
        }
        if (t.dataset.shcap) {
          const item = tgm.rqItem(t.dataset.shcap);
          if (item) { item.cap = t.value; saveSoon(); }
        }
      });

      nb.addEventListener('change', e => {
        const t = e.target;
        if (t.dataset.shev) {
          const id = t.dataset.shev;
          const st = rqSt(RQ.cur);
          if (t.checked) {
            if (!st.ev.includes(id)) {
              if (st.ev.length >= MAXEV) {
                t.checked = false;
                toast(`You can choose up to ${MAXEV} pieces of evidence. Untick one first.`, 'bad');
                return;
              }
              st.ev.push(id);
            }
          } else {
            st.ev = st.ev.filter(x => x !== id);
          }
          saveSoon(); renderJournalOnly();
        }
        if (t.dataset.invidea !== undefined) {
          const idx = Number(t.dataset.invidea);
          const st = rqSt(RQ.cur);
          st.ideas = Array.isArray(st.ideas) ? st.ideas : [];
          if (t.checked && !st.ideas.includes(idx)) st.ideas.push(idx);
          if (!t.checked) st.ideas = st.ideas.filter(x => x !== idx);
          saveSoon();
        }
      });
    }

    renderShell();
    if (!RQ.hideIntro) openHowItWorks(false);

    const api = {
      destroy,
      getState: () => RQ,
      tgm,
      openHowItWorks,
      openWorksheet: openInvestigationWorksheet,
      captureScreenshot: captureStationScreenshot,
      refresh: () => { renderStationOnly(); renderJournalOnly(); }
    };
    global.__wsInvestigation = api;
    return api;
  }

  /* ========================================================================
     WORKSHOP SHELL (3 Tabs: Particle Box / Reaction Station / Open Investigation)
     ======================================================================== */
  function renderWorkshop(host, ctx) {
    const { esc } = WAB.core;
    const store = ctx.store;
    let activeTab = store.get('ws.activeTab', 'particle_box');
    let activeSubCtrl = null;

    function destroy() {
      if (activeSubCtrl && activeSubCtrl.destroy) {
        try { activeSubCtrl.destroy(); } catch (_) {}
      }
      activeSubCtrl = null;
    }

    function openBuildTaskCoach(force) {
      if (!WAB.coach) return null;
      return WAB.coach.open({
        id: 'ws_build_tasks',
        store,
        force,
        kicker: 'QUICK TRY-IT · WORKSHOP BUILD TASKS',
        title: 'How a Live-Checked Build Task works',
        subtitle: 'Mix inside the jar to turn all 4 checks green — then save your Build Sheet PDF!',
        initialStatus: '👆 Try turning the last grey check green: tap <strong>🔥 Turn Stove ON (demo)</strong>!',
        renderBody: (chHost, api) => {
          let melted = false;
          const paint = () => {
            chHost.innerHTML = `
              <div class="wab-coach-steps">
                <div class="wab-cstep done"><span>1</span> Build in the jar</div>
                <div class="wab-cstep ${melted ? 'done' : 'cur'}"><span>2</span> 4 green live checks</div>
                <div class="wab-cstep ${melted ? 'cur' : ''}"><span>3</span> Build Sheet PDF</div>
              </div>
              <div class="wab-coach-demo-box">
                <div style="display:grid;gap:6px;margin-bottom:10px;font-size:.95rem">
                  <div style="padding:6px 10px;border-radius:8px;background:var(--good-soft);color:#14532d;font-weight:700">✓ Same number of particles kept</div>
                  <div style="padding:6px 10px;border-radius:8px;background:var(--good-soft);color:#14532d;font-weight:700">✓ Used Empty-Space Tap probe</div>
                  <div style="padding:6px 10px;border-radius:8px;background:${melted ? 'var(--good-soft)' : '#f1f5f9'};color:${melted ? '#14532d' : '#475569'};font-weight:700">${melted ? '✓' : '○'} Heated the ice cube until it melted</div>
                </div>
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
                  <button type="button" class="btn ${melted ? 'good' : 'primary wab-step-pulse'}" id="wsBtDemoHeat" ${melted ? 'disabled' : ''}>${melted ? '✓ All Checks Green!' : '🔥 Turn Stove ON (demo)'}</button>
                  <span class="sh-pill ${melted ? 'done' : 'todo'}" style="font-size:.88rem">${melted ? '📄 Build Sheet Ready!' : '🔒 Complete checks first'}</span>
                </div>
                ${melted ? '<div class="wab-demo-note good"><strong>That’s it!</strong> In <strong>Particle Box</strong> and <strong>Reaction Station</strong>, pick a Build Task (1–4), watch the checklist turn green as you test, then press <strong>📄 Make my build sheet</strong> to export your PDF for Toddle!</div>' : ''}
              </div>`;
            chHost.querySelector('#wsBtDemoHeat')?.addEventListener('click', () => {
              melted = true;
              api.setDone(true, '✅ All checks green! You’re ready to build — press <strong>Got it — start!</strong>');
              paint();
            });
          };
          paint();
        }
      });
    }

    function draw() {
      destroy();
      host.innerHTML = `
        <div class="sc-stage-bar">
          <div>
            <h1 style="margin:0;font-size:1.45rem">🧰 The Test Kitchen Workshop</h1>
            <div style="font-size:.95rem;color:#334155">3 open builders, 4 live-checked Build Tasks, and Open Kitchen Investigations</div>
          </div>
          <div class="sc-stage-tabs">
            <button type="button" class="sc-stage-btn ${activeTab === 'particle_box' ? 'active' : ''}" data-wtab="particle_box">🧪 1. Particle Box</button>
            <button type="button" class="sc-stage-btn ${activeTab === 'reaction_station' ? 'active' : ''}" data-wtab="reaction_station">🍳 2. Reaction Station</button>
            <button type="button" class="sc-stage-btn ${activeTab === 'open_investigation' ? 'active' : ''}" data-wtab="open_investigation">🔬 3. Open Investigation</button>
            <button type="button" class="btn soft mini lit-help-btn" id="wsHowBtn">? How to do this</button>
          </div>
        </div>
        <div id="wsBodyHost"></div>
      `;

      host.querySelectorAll('[data-wtab]').forEach(b => b.addEventListener('click', () => {
        activeTab = b.dataset.wtab;
        store.set('ws.activeTab', activeTab);
        draw();
      }));
      host.querySelector('#wsHowBtn')?.addEventListener('click', () => openBuildTaskCoach(true));

      const body = host.querySelector('#wsBodyHost');
      if (activeTab === 'particle_box') activeSubCtrl = renderParticleBoxBuilder(body, ctx);
      else if (activeTab === 'reaction_station') activeSubCtrl = renderReactionStation(body, ctx);
      else activeSubCtrl = renderOpenInvestigation(body, ctx);

      if ((activeTab === 'particle_box' || activeTab === 'reaction_station') && host.isConnected) {
        setTimeout(() => { if (host.isConnected && activeTab !== 'open_investigation') openBuildTaskCoach(false); }, 140);
      }
    }

    draw();
    return {
      destroy,
      openBuildTaskCoach,
      switchTab: tab => { activeTab = tab; store.set('ws.activeTab', activeTab); draw(); }
    };
  }

  SC.workshop = {
    INGREDIENTS,
    TRIGGERS,
    BUILD_TASKS,
    RESEARCH_QUESTIONS,
    resolveKitchenReaction,
    sugarDissolveSeconds,
    pancakeRiseCm,
    yeastRiseCm,
    evaluateBuildTask: (taskId, state) => {
      const t = BUILD_TASKS.find(x => x.id === taskId);
      return t ? t.evaluate(state) : [];
    },
    openBuildSheet,
    confirmOrOpenBuildSheet,
    render: renderWorkshop
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SC.workshop;
  }
})(typeof window !== 'undefined' ? window : globalThis);
