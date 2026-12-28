/* ==========================================================================
   Science Chef Academy — Chef Pat's Secret Bistro Data & Science Engine
   Self-contained, zero-DOM module (runs in both browser and Node sanity tests).
   Strict Grade 6 Language Charter: everyday words first, no adult jargon
   (no pH, acid/base, thermal/kinetic energy, oxidation, combustion, plateau).
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};

  /* ---- Stations (unlock across Classes 1–4) ---- */
  const STATIONS = [
    { id: 'board', label: 'Chopping Board', emoji: '🔪', icon: 'bistro-st-board',        liveSprite: 'bistro-st-board',      unlockClass: 1, usesHeat: false, sfx: 'chop',   desc: 'Chop, slice, or mash food. No heat!' },
    { id: 'air',   label: 'Countertop',     emoji: '🌬️', icon: null,                     liveSprite: 'bistro-plate',         unlockClass: 1, usesHeat: false, sfx: 'tick',   desc: 'Let food sit out in the open air.' },
    { id: 'pan',   label: 'Frying Pan',     emoji: '🍳', icon: 'bistro-app-pan-top',     liveSprite: 'bistro-app-pan-top',   unlockClass: 1, usesHeat: true,  sfx: 'sizzle', desc: 'Fast, hot dry-heat cooking straight on the pan.' },
    { id: 'pot',   label: 'Boiling Pot',    emoji: '🍲', icon: 'bistro-pot-cutaway',     liveSprite: 'bistro-pot-cutaway',   unlockClass: 2, usesHeat: true,  sfx: 'boil',   desc: 'Hot water capped at 100 °C — boils, melts & soaks, never chars!' },
    { id: 'bowl',  label: 'Mixer Bowl',     emoji: '🥣', icon: 'bistro-mixer-cutaway',   liveSprite: 'bistro-mixer-cutaway', unlockClass: 3, usesHeat: false, sfx: 'fizz',   desc: 'Drop ingredients in & press Start to mix with stove OFF.' },
    { id: 'oven',  label: 'Oven (Bake)',    emoji: '🔥', icon: 'bistro-st-oven',         liveSprite: 'bistro-app-oven-open', unlockClass: 4, usesHeat: true,  sfx: 'oven',   desc: 'Open door, slide dish inside, close & bake!' }
  ];

  const PREPS = [
    { id: 'whole',   label: 'Whole',   emoji: '⬤',  speedMult: 1.0, note: 'Left in one big piece.' },
    { id: 'chopped', label: 'Chopped', emoji: '🔪', speedMult: 1.45, note: 'Cut smaller — more surface touches heat or air!' },
    { id: 'mashed',  label: 'Mashed',  emoji: '🥄', speedMult: 1.35, note: 'Squished flat — softer texture, same particles.' },
    { id: 'mixed',   label: 'Mixed',   emoji: '🌀', speedMult: 1.25, note: 'Stirred together evenly.' }
  ];

  const HELPERS = [
    { id: 'none',    label: 'None',                emoji: '🚫', unlockClass: 1, isSour: false, isWater: false, desc: 'Just the food by itself.' },
    { id: 'oil',     label: 'Cooking Oil',         emoji: '🫗', unlockClass: 1, isSour: false, isWater: false, desc: 'Helps heat spread evenly for crispy edges.' },
    { id: 'salt',    label: 'Pinch of Salt',       emoji: '🧂', unlockClass: 1, isSour: false, isWater: false, desc: 'Seasoning! Mostly dissolves into wet food.' },
    { id: 'water',   label: 'Plain Water',         emoji: '💧', unlockClass: 3, isSour: false, isWater: true,  desc: 'Wet helper for dissolving or waking up dry powders.' },
    { id: 'lemon',   label: 'Lemon Juice',         emoji: '🍋', unlockClass: 5, isSour: true,  isWater: true,  desc: 'A sour liquid! Guards apples & wakes baking soda.' },
    { id: 'vinegar', label: 'Vinegar',             emoji: '🫙', unlockClass: 5, isSour: true,  isWater: true,  desc: 'A strong sour liquid! Big fizz with baking soda.' },
    { id: 'soda',    label: 'Baking Soda',         emoji: '🥄', unlockClass: 5, isSour: false, isWater: false, desc: 'Needs a sour liquid partner to fizz.' },
    { id: 'powder',  label: 'Baking Powder',       emoji: '🧁', unlockClass: 5, isSour: false, isWater: false, desc: 'Has its dry sour partner packed inside! Only needs water.' },
    { id: 'yeast',   label: 'Yeast + Sugar',       emoji: '🫧', unlockClass: 6, isSour: false, isWater: true,  desc: 'Tiny living helpers! Love warm water, stop if boiled.' }
  ];

  const HEATS = [
    { id: 'off',    label: 'Off',    tempC: 20,  mult: 0.0, emoji: '❄️' },
    { id: 'low',    label: 'Low',    tempC: 85,  mult: 0.6, emoji: '🌡️' },
    { id: 'medium', label: 'Medium', tempC: 155, mult: 1.0, emoji: '🔥' },
    { id: 'high',   label: 'High',   tempC: 225, mult: 1.65, emoji: '🔥🔥' }
  ];

  const TIMES = [
    { id: '10',   sec: 10,   label: '10 sec', minMult: 0.25 },
    { id: '60',   sec: 60,   label: '1 min',  minMult: 0.6  },
    { id: '300',  sec: 300,  label: '5 min',  minMult: 1.1  },
    { id: '900',  sec: 900,  label: '15 min', minMult: 1.9  },
    { id: '1800', sec: 1800, label: '30 min', minMult: 2.9  }
  ];

  /* ---- 16 Foods: 9 Mains (meat, veg, vegan) + 7 Sides (veg, vegan) ---- */
  const FOODS = [
    /* --- MAINS --- */
    {
      id: 'egg', name: 'Egg', role: 'main', diet: 'veg', emoji: '🥚', unlockClass: 1,
      baseMassG: 55, particleKind: 'protein',
      sprites: { raw: 'bistro-egg-raw', prepped: 'bistro-egg-prepped', cooked: 'bistro-egg-cooked', burnt: 'bistro-egg-burnt' },
      prepOptions: ['whole', 'mixed'],
      idealStations: ['pan', 'pot', 'oven'],
      tagline: 'Clear runny liquid that snaps into a firm white solid with heat.',
      cookRange: [0.55, 2.0]
    },
    {
      id: 'bread', name: 'Bread Slice', role: 'main', diet: 'vegan', emoji: '🍞', unlockClass: 1,
      baseMassG: 35, particleKind: 'dough',
      sprites: { raw: 'bistro-bread-raw', prepped: 'bistro-bread-prepped', cooked: 'bistro-bread-cooked', burnt: 'bistro-bread-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'oven'],
      tagline: 'Pale soft starch turns crisp golden toast — and can never un-toast.',
      cookRange: [0.5, 1.8]
    },
    {
      id: 'potato', name: 'Potato', role: 'main', diet: 'vegan', emoji: '🥔', unlockClass: 1,
      baseMassG: 140, particleKind: 'solid',
      sprites: { raw: 'bistro-potato-raw', prepped: 'bistro-potato-prepped', cooked: 'bistro-potato-cooked', burnt: 'bistro-potato-burnt' },
      prepOptions: ['whole', 'chopped', 'mashed'],
      idealStations: ['pan', 'oven', 'pot'],
      tagline: 'Chop it into wedges to cook way faster! Same inside, crispy outside.',
      cookRange: [0.85, 2.4]
    },
    {
      id: 'cheese', name: 'Cheese Block', role: 'main', diet: 'veg', emoji: '🧀', unlockClass: 2,
      baseMassG: 70, particleKind: 'solid',
      sprites: { raw: 'bistro-cheese-raw', prepped: 'bistro-cheese-prepped', cooked: 'bistro-cheese-cooked', burnt: 'bistro-cheese-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'oven'],
      tagline: 'Gentle heat only melts it (physical). High heat blisters it brown (chemical)!',
      cookRange: [0.4, 1.45]
    },
    {
      id: 'tofu', name: 'Tofu Block', role: 'main', diet: 'vegan', emoji: '🧊', unlockClass: 3,
      baseMassG: 110, particleKind: 'protein',
      sprites: { raw: 'bistro-tofu-raw', prepped: 'bistro-tofu-prepped', cooked: 'bistro-tofu-cooked', burnt: 'bistro-tofu-burnt' },
      prepOptions: ['whole', 'chopped', 'mashed'],
      idealStations: ['pan', 'oven'],
      tagline: 'Soft plant-protein cubes turn crunchy golden-brown with heat and oil.',
      cookRange: [0.65, 2.0]
    },
    {
      id: 'burger', name: 'Beef Patty', role: 'main', diet: 'meat', emoji: '🍔', unlockClass: 4,
      baseMassG: 130, particleKind: 'protein',
      sprites: { raw: 'bistro-burger-raw', prepped: 'bistro-burger-prepped', cooked: 'bistro-burger-cooked', burnt: 'bistro-burger-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'oven'],
      tagline: 'Pink raw meat browns and firms into a juicy savoury patty — irreversible!',
      cookRange: [0.7, 2.1]
    },
    {
      id: 'pancake', name: 'Pancake Batter', role: 'main', diet: 'veg', emoji: '🥞', unlockClass: 5,
      baseMassG: 95, particleKind: 'dough',
      sprites: { raw: 'bistro-pancake-raw', prepped: 'bistro-pancake-prepped', cooked: 'bistro-pancake-cooked', burnt: 'bistro-pancake-burnt' },
      prepOptions: ['whole', 'mixed'],
      idealStations: ['pan', 'oven'],
      tagline: 'Try baking powder vs. plain baking soda to see which makes it fluffy!',
      cookRange: [0.5, 1.65]
    },
    {
      id: 'chicken', name: 'Chicken Fillet', role: 'main', diet: 'meat', emoji: '🍗', unlockClass: 6,
      baseMassG: 145, particleKind: 'protein',
      sprites: { raw: 'bistro-chicken-raw', prepped: 'bistro-chicken-prepped', cooked: 'bistro-chicken-cooked', burnt: 'bistro-chicken-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'oven', 'pot'],
      tagline: 'Chop into strips to cook evenly faster — never serve it raw!',
      cookRange: [0.85, 2.2]
    },
    {
      id: 'pizza', name: 'Pizza Dough', role: 'main', diet: 'vegan', emoji: '🍕', unlockClass: 6,
      baseMassG: 160, particleKind: 'dough',
      sprites: { raw: 'bistro-pizza-raw', prepped: 'bistro-pizza-prepped', cooked: 'bistro-pizza-cooked', burnt: 'bistro-pizza-burnt' },
      prepOptions: ['whole', 'mashed', 'mixed'],
      idealStations: ['oven', 'pan'],
      tagline: 'Add Yeast + warm heat to puff it up. Boiling water stops yeast!',
      cookRange: [0.75, 2.05]
    },

    /* --- SIDES --- */
    {
      id: 'butter', name: 'Butter', role: 'side', diet: 'veg', emoji: '🧈', unlockClass: 1,
      baseMassG: 25, particleKind: 'solid',
      sprites: { raw: 'bistro-butter-raw', prepped: 'bistro-butter-prepped', cooked: 'bistro-butter-cooked', burnt: 'bistro-butter-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'oven', 'air'],
      tagline: 'Melts smoothly back and forth — until too much heat turns it brown!',
      cookRange: [0.25, 1.35]
    },
    {
      id: 'apple', name: 'Apple Slices', role: 'side', diet: 'vegan', emoji: '🍎', unlockClass: 1,
      baseMassG: 80, particleKind: 'solid',
      sprites: { raw: 'bistro-apple-raw', prepped: 'bistro-apple-prepped', cooked: 'bistro-apple-cooked', burnt: 'bistro-apple-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['air', 'oven', 'pan'],
      tagline: 'Turns brown in open air! Lemon juice shields it from reacting with air.',
      cookRange: [0.55, 1.9]
    },
    {
      id: 'berryice', name: 'Berry Ice Cup', role: 'side', diet: 'vegan', emoji: '🍧', unlockClass: 1,
      baseMassG: 120, particleKind: 'liquid',
      sprites: { raw: 'bistro-berryice-raw', prepped: 'bistro-berryice-prepped', cooked: 'bistro-berryice-cooked', burnt: 'bistro-berryice-burnt' },
      prepOptions: ['whole', 'mashed'],
      idealStations: ['air', 'bowl', 'pot'],
      tagline: 'Classic state change! Boiling bubbles are just steam — NOT a new gas.',
      cookRange: [0.2, 1.1]
    },
    {
      id: 'chocolate', name: 'Dark Chocolate', role: 'side', diet: 'vegan', emoji: '🍫', unlockClass: 2,
      baseMassG: 45, particleKind: 'solid',
      sprites: { raw: 'bistro-chocolate-raw', prepped: 'bistro-chocolate-prepped', cooked: 'bistro-chocolate-cooked', burnt: 'bistro-chocolate-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'pot', 'bowl'],
      tagline: 'Melts into glossy sauce you can chill back — high heat scorches it lumpy!',
      cookRange: [0.3, 1.15]
    },
    {
      id: 'sugar', name: 'Sugar', role: 'side', diet: 'vegan', emoji: '🍬', unlockClass: 3,
      baseMassG: 30, particleKind: 'sugar',
      sprites: { raw: 'bistro-sugar-raw', prepped: 'bistro-sugar-prepped', cooked: 'bistro-sugar-cooked', burnt: 'bistro-sugar-burnt' },
      prepOptions: ['whole', 'mixed'],
      idealStations: ['bowl', 'pan', 'pot'],
      tagline: 'In water it just dissolves (physical). Dry on high heat it becomes caramel!',
      cookRange: [0.45, 1.35]
    },
    {
      id: 'veggies', name: 'Veggie Medley', role: 'side', diet: 'vegan', emoji: '🥦', unlockClass: 4,
      baseMassG: 95, particleKind: 'solid',
      sprites: { raw: 'bistro-veggies-raw', prepped: 'bistro-veggies-prepped', cooked: 'bistro-veggies-cooked', burnt: 'bistro-veggies-burnt' },
      prepOptions: ['whole', 'chopped'],
      idealStations: ['pan', 'oven', 'pot'],
      tagline: 'Carrots and broccoli soften and brown faster once chopped small.',
      cookRange: [0.6, 1.95]
    },
    {
      id: 'fizzcup', name: 'Fizzy Lemonade', role: 'side', diet: 'vegan', emoji: '🥤', unlockClass: 5,
      baseMassG: 150, particleKind: 'liquid',
      sprites: { raw: 'bistro-fizzcup-raw', prepped: 'bistro-fizzcup-prepped', cooked: 'bistro-fizzcup-cooked', burnt: 'bistro-fizzcup-burnt' },
      prepOptions: ['whole', 'mixed'],
      idealStations: ['bowl', 'air'],
      tagline: 'Zero stove needed! Add baking soda or baking powder for cold gas fizz.',
      cookRange: [0.4, 1.5]
    }
  ];

  /* ---- Observed Clue Chips (for Chef Pat Round 2) ---- */
  const CLUE_CHIPS = [
    { id: 'shape_only',      label: 'Only shape or size changed',     kind: 'physical' },
    { id: 'state_change',    label: 'Melted, froze, or turned to steam', kind: 'physical' },
    { id: 'dissolved',       label: 'Spread out into water (dissolved)', kind: 'physical' },
    { id: 'undo_yes',        label: 'Could cool/undo it back',        kind: 'physical' },
    { id: 'boiling_bubbles', label: 'Bubbles from boiling hot water', kind: 'physical_trap' },
    { id: 'new_gas',         label: 'Cold fizz / brand-new gas bubbles', kind: 'chemical' },
    { id: 'perm_colour',     label: 'Permanent new colour (brown/black)', kind: 'chemical' },
    { id: 'new_smell',       label: 'New cooked or burnt smell',      kind: 'chemical' },
    { id: 'puffed',          label: 'Puffed up with trapped gas',     kind: 'chemical' },
    { id: 'undo_no',         label: 'Could NOT undo it back',         kind: 'chemical' }
  ];

  /* ---- Bistro Aims (Chosen before cooking!) ---- */
  const AIMS = [
    {
      id: 'contrast', title: '1 Physical + 1 Chemical', emoji: '⚖️',
      desc: 'Put one physical change and one chemical change on the same plate!',
      check: (m, s) => {
        const types = [m.changeType, s.changeType];
        const hasP = types.includes('physical');
        const hasC = types.includes('chemical') || types.includes('both');
        const ok = (hasP && hasC && !m.dubious && !s.dubious);
        return { ok, note: ok ? 'Spot-on science contrast — both change types on one plate!' : 'Aim for one piece that can undo (physical) and one brand-new substance (chemical), without burning!' };
      }
    },
    {
      id: 'golden', title: 'Golden & Delicious', emoji: '✨',
      desc: 'Cook both pieces just right — zero raw food, zero charcoal!',
      check: (m, s) => {
        const ok = !m.dubious && !s.dubious && (m.stage === 'cooked' || m.outcome === 'puffed') && (s.stage === 'cooked' || s.outcome === 'melted' || s.outcome === 'fizzed' || s.outcome === 'dissolved' || s.outcome === 'fresh_guarded');
        return { ok, note: ok ? 'Restaurant quality! Great timing and heat control.' : 'Watch your time dial and heat — aim for golden, not raw or burnt.' };
      }
    },
    {
      id: 'melted', title: 'Soft & Undo-able', emoji: '🧈',
      desc: 'Make a plate where cooling or un-mixing turns everything back!',
      check: (m, s) => {
        const ok = (m.reversible && s.reversible) && (m.changeType === 'physical' || s.changeType === 'physical') && !m.dubious && !s.dubious;
        return { ok, note: ok ? 'Physical mastery! Nothing turned into a brand-new substance.' : 'Pick foods that only chop, melt, or dissolve — keep heat gentle so nothing browns!' };
      }
    },
    {
      id: 'fizzy', title: 'Cold & Fizzy', emoji: '🫧',
      desc: 'Make real gas bubbles with the stove completely OFF!',
      check: (m, s) => {
        const coldFizz = (p) => !p.usedHeat && (p.triggers.includes('sour_soda') || p.triggers.includes('powder_water'));
        const ok = coldFizz(m) || coldFizz(s);
        return { ok, note: ok ? 'WHOOSH! Real chemical gas bubbles with zero heat!' : 'Turn heat OFF and pair sour liquid + baking soda (or baking powder + water)!' };
      }
    },
    {
      id: 'fluffy', title: 'Puffy & Fluffy', emoji: '🥞',
      desc: 'Trap tiny gas bubbles inside dough or batter so it puffs tall!',
      check: (m, s) => {
        const ok = m.outcome === 'puffed' || s.outcome === 'puffed';
        return { ok, note: ok ? 'Fluffy perfection! Trapped gas lifted it right up.' : 'Try Pancake Batter with baking powder, or Pizza Dough with warm yeast!' };
      }
    },
    {
      id: 'heattrap', title: 'Heat Trap Trick', emoji: '🕵️',
      desc: 'Use heat on BOTH pieces — but make only ONE of them chemical!',
      check: (m, s) => {
        const bothHot = m.usedHeat && s.usedHeat;
        const oneChem = (m.changeType === 'chemical' || m.changeType === 'both') !== (s.changeType === 'chemical' || s.changeType === 'both');
        const onePhys = (m.changeType === 'physical') !== (s.changeType === 'physical');
        const ok = bothHot && oneChem && onePhys && !m.dubious && !s.dubious;
        return { ok, note: ok ? 'Genius! You proved heat alone does not decide physical vs. chemical!' : 'Turn the heat on for BOTH pieces: let one only melt/boil (physical) and one cook brown (chemical).' };
      }
    },
    {
      id: 'fresh', title: 'Beat the Air', emoji: '🛡️',
      desc: 'Stop cut fruit from turning brown using a smart kitchen shield!',
      check: (m, s) => {
        const ok = m.outcome === 'fresh_guarded' || s.outcome === 'fresh_guarded';
        return { ok, note: ok ? 'Brilliant food science! Lemon juice shielded the apple from air.' : 'Leave Apple Slices on the Countertop coated in Lemon Juice!' };
      }
    },
    {
      id: 'freeplay', title: 'Wild Experiment', emoji: '🧪',
      desc: 'No rules — invent something wild and explain what happened!',
      check: () => ({ ok: true, note: 'Anything goes in a wild experiment — now explain the science!' })
    }
  ];

  /* ---- Collectible Discoveries (Encourages replay!) ---- */
  const DISCOVERIES = [
    { id: 'dubious',        title: 'Kitchen Disaster',   emoji: '💨', desc: 'Overcook or waterlog something into a hilarious Dubious Dish.' },
    { id: 'heat_trap',      title: 'Heat Trap Detective', emoji: '🕵️', desc: 'Heat both pieces: 1 physical + 1 chemical.' },
    { id: 'butter_flip',    title: 'Butter Flip',        emoji: '🧈', desc: 'Turn Butter brown & nutty (chemical, not just melted!).' },
    { id: 'sugar_dissolve', title: 'Vanishing Trick?',   emoji: '💧', desc: 'Dissolve Sugar in water (still there — same mass!).' },
    { id: 'caramel_magic',  title: 'Caramel Maker',      emoji: '🍮', desc: 'Melt dry Sugar on heat into golden amber caramel.' },
    { id: 'cold_fizz',      title: 'No-Heat Fizz',       emoji: '🫧', desc: 'Make cold carbon dioxide fizz with the stove OFF.' },
    { id: 'volcano_cup',    title: 'Volcano Glass',      emoji: '🌋', desc: 'Over-fizz Lemonade into a foamy eruption!' },
    { id: 'lemon_shield',   title: 'Lemon Shield',       emoji: '🛡️', desc: 'Protect cut Apple Slices from browning in open air.' },
    { id: 'brown_apple',    title: 'Air Detective',      emoji: '🍎', desc: 'Let Apple Slices turn brown sitting in open air.' },
    { id: 'fluffy_pancake', title: 'Fluff Master',       emoji: '🥞', desc: 'Bake/fry a fluffy Pancake using baking powder or sour+soda.' },
    { id: 'yeast_pizza',    title: 'Living Dough',       emoji: '🍕', desc: 'Puff Pizza Dough with warm Yeast + Sugar.' },
    { id: 'yeast_stopped',  title: 'Too Hot for Yeast',  emoji: '🥵', desc: 'Learn what boiling water or high heat does to yeast.' },
    { id: 'chop_speed',     title: 'Knife Speed Boost',  emoji: '🔪', desc: 'Chop food smaller to cook it faster.' },
    { id: 'boiling_trap',   title: 'Bubble Buster',      emoji: '♨️', desc: 'Boil Berry Ice without confusing steam for a fizz.' },
    { id: 'double_phys',    title: 'Undo-able Feast',    emoji: '↩️', desc: 'Plate two completely reversible physical changes.' },
    { id: 'double_chem',    title: 'Point of No Return', emoji: '🔒', desc: 'Plate two brand-new irreversible chemical foods.' }
  ];

  /* ---- Lookup Helpers ---- */
  function byId(list, id) { return list.find(x => x.id === id) || list[0]; }
  const getFood = id => byId(FOODS, id);
  const getStation = id => byId(STATIONS, id);
  const getPrep = id => byId(PREPS, id);
  const getHelper = id => byId(HELPERS, id);
  const getHeat = id => byId(HEATS, id);
  const getTime = id => byId(TIMES, id);
  const getAim = id => byId(AIMS, id);

  /* ---- Class Unlock Progression ---- */
  const BADGE_KEYS = {
    1: 'badges.class1_pantry',
    2: 'badges.class2_stove',
    3: 'badges.class3_mixing',
    4: 'badges.class4_grill',
    5: 'badges.class5_fizz',
    6: 'badges.class6_test'
  };

  function getUnlocked(store) {
    const unlockAll = !!(store && store.get('bistro.unlockAll', false));
    let maxClass = 1;
    const doneClasses = {};
    for (let c = 1; c <= 6; c++) {
      const done = !!(store && store.get(BADGE_KEYS[c], false));
      doneClasses[c] = done;
      if (done && c > maxClass) maxClass = c;
    }
    if (unlockAll) maxClass = 6;
    const bistroOpen = unlockAll || doneClasses[1];
    const unlockedFoods = FOODS.filter(f => f.unlockClass <= maxClass);
    const unlockedStations = STATIONS.filter(s => s.unlockClass <= maxClass);
    const unlockedHelpers = HELPERS.filter(h => h.unlockClass <= maxClass);
    const nextClass = maxClass < 6 ? maxClass + 1 : null;
    const nextRewards = nextClass ? {
      classNum: nextClass,
      foods: FOODS.filter(f => f.unlockClass === nextClass),
      stations: STATIONS.filter(s => s.unlockClass === nextClass),
      helpers: HELPERS.filter(h => h.unlockClass === nextClass)
    } : null;
    return { bistroOpen, unlockAll, maxClass, doneClasses, unlockedFoods, unlockedStations, unlockedHelpers, nextRewards };
  }

  /* ---- Core Piece Simulation Engine ---- */
  function simulatePiece(cfg) {
    const food = getFood(cfg.foodId);
    const station = getStation(cfg.stationId || 'pan');
    const prep = getPrep(cfg.prepId || 'whole');
    const helper = getHelper(cfg.helperId || 'none');
    const heat = station.usesHeat ? getHeat(cfg.heatId || 'medium') : getHeat('off');
    const time = getTime(cfg.timeId || '300');

    const usedHeat = station.usesHeat && heat.id !== 'off';
    const heatScore = usedHeat ? (heat.mult * time.minMult * prep.speedMult) : 0;
    const isChoppedOrSmall = prep.id === 'chopped' || prep.id === 'mashed' || prep.id === 'mixed';
    const [okMin, okMax] = food.cookRange;

    let stage = 'raw';
    let outcome = 'raw';
    let changeType = 'none';
    const triggers = [];
    const clues = [];
    const traps = [];
    const fxKeys = [];
    let reversible = true;
    let undoMsg = 'It stayed the same food — nothing to undo!';
    let dubious = false;
    let massDelta = 0;
    let adj = 'Raw';
    let method = station.id === 'board' ? 'Board-Cut' : station.id === 'air' ? 'Room-Temp' : station.id === 'bowl' ? 'Chilled' : 'Uncooked';
    let pBefore = 'Tiny tightly-packed starting particles';
    let pAfter = 'Same particles — barely moved';
    let pRule = 'Nothing changed yet. Add a prep step, heat, air, or a reaction partner!';
    let pMode = 'same';

    if (isChoppedOrSmall) {
      stage = 'prepped';
      outcome = 'prepped';
      changeType = 'physical';
      clues.push('shape_only', 'undo_yes');
      traps.push('chop_is_physical');
      adj = prep.id === 'chopped' ? 'Crisp-Cut' : prep.id === 'mashed' ? 'Mashed' : 'Swirled';
      method = prep.id === 'chopped' ? 'Chopped' : prep.id === 'mashed' ? 'Mashed' : 'Mixed';
      undoMsg = 'Chopping or mashing only changes shape and size — the particles stay the exact same kind!';
      pAfter = 'Same particles, split into smaller bunches (more surface exposed!)';
      pRule = 'Physical change: cutting never breaks particles into new substances.';
      pMode = 'physical';
    }

    const helperIsSoda = helper.id === 'soda';
    const helperIsPowder = helper.id === 'powder';
    const helperIsSour = helper.isSour;
    const helperIsWater = helper.isWater;
    const helperIsYeast = helper.id === 'yeast';

    /* ---- Special Food-by-Food Chemistry Branches ---- */
    if (food.id === 'apple') {
      if (station.id === 'pot' && usedHeat && heatScore >= okMax * 1.15) {
        stage = 'prepped'; outcome = 'mushy'; changeType = 'chemical'; reversible = false; dubious = false;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-steam');
        adj = 'Soft Mushy'; method = 'Stewed';
        undoMsg = 'Stewed apple turns soft and musky — cooling will not make it crisp raw slices again!';
        pAfter = 'Hot water softened apple pieces into mushy applesauce (no black char because water caps at 100 °C!)';
        pRule = 'Wet heat softens without charring: boiling water never gets hot enough to burn black.';
        pMode = 'chemical'; massDelta = -4;
      } else if (usedHeat && heatScore >= okMax * 1.15) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-dubious');
        adj = 'Scorched'; method = station.id === 'oven' ? 'Over-Baked' : 'Pan-Charred';
        undoMsg = 'Cooling will NOT turn blackened burnt apple back to crisp white!';
        pAfter = 'Particles broke apart and snapped into dark burnt-char particles';
        pRule = 'Chemical change: too much dry heat created new dark substances.';
        pMode = 'chemical'; massDelta = -22;
      } else if (usedHeat && heatScore >= okMin) {
        stage = 'cooked'; outcome = 'perfect'; changeType = 'chemical'; reversible = false;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-steam', 'bistro-fx-sparkle');
        adj = 'Golden Cinnamon'; method = station.id === 'oven' ? 'Baked' : station.id === 'pot' ? 'Stewed' : 'Pan-Warm';
        undoMsg = 'Warm baked apple stays soft and brown even when cooled down!';
        pAfter = 'Heat made apple particles rearrange into sweet golden-brown particles';
        pRule = 'Chemical change: permanent colour and new sweet smell prove a new substance.';
        pMode = 'chemical'; massDelta = -10;
      } else if (station.id === 'air' && time.sec >= 300) {
        if (helperIsSour) {
          stage = isChoppedOrSmall ? 'prepped' : 'raw'; outcome = 'fresh_guarded';
          changeType = isChoppedOrSmall ? 'physical' : 'none'; reversible = true;
          traps.push('apple_air_guard'); fxKeys.push('bistro-fx-sparkle');
          adj = 'Zesty Lemon-Guarded'; method = 'Fresh-Kept';
          undoMsg = 'Lemon juice shielded the apple from reacting with air — still crisp and fresh!';
          pAfter = 'Lemon particles sit on the surface, keeping air away from apple particles';
          pRule = 'Prevented reaction! Sour lemon juice slows down the browning change.';
          pMode = 'physical';
        } else {
          stage = 'burnt'; outcome = 'browned_air'; changeType = 'chemical'; reversible = false; dubious = time.sec >= 1800;
          triggers.push('air'); clues.push('perm_colour', 'undo_no'); fxKeys.push('bistro-fx-dubious');
          adj = 'Air-Browned'; method = 'Left-Out';
          undoMsg = 'Wiping it or chilling it will NOT turn the brown surface bright white again!';
          pAfter = 'Open-air particles reacted with cut apple particles to make brown substances';
          pRule = 'Chemical change triggered by AIR — no stove or heat needed!';
          pMode = 'chemical'; massDelta = -3;
        }
      }
    } else if (food.id === 'berryice') {
      if (station.id === 'pot' && usedHeat && heatScore >= okMax * 1.1) {
        stage = 'burnt'; outcome = 'boiled'; changeType = 'physical'; reversible = true; dubious = true;
        triggers.push('heat'); clues.push('state_change', 'boiling_bubbles', 'undo_yes'); traps.push('boiling_not_chem', 'heat_not_always_chem');
        fxKeys.push('bistro-fx-steam');
        adj = 'Boiling-Over'; method = 'Volcanic-Steam';
        undoMsg = 'Surprise! Cool the steam and liquid back in the freezer — it turns right back to berry ice!';
        pAfter = 'Same berry-water particles zooming apart into gas (steam) — NO new substance!';
        pRule = 'Physical change trap! Boiling bubbles are just liquid turning to gas, not a fizz.';
        pMode = 'physical'; massDelta = -35;
      } else if ((station.id === 'air' && time.sec >= 60) || (usedHeat && heatScore >= 0.25) || station.id === 'bowl') {
        const slushy = time.sec <= 60 && !usedHeat;
        stage = slushy ? 'prepped' : 'cooked';
        outcome = slushy ? 'partial' : 'melted';
        changeType = 'physical'; reversible = true;
        if (usedHeat) { triggers.push('heat'); traps.push('heat_not_always_chem'); }
        clues.push('state_change', 'undo_yes'); fxKeys.push('bistro-fx-sparkle');
        adj = slushy ? 'Slushy Melting' : 'Chilled Silky'; method = slushy ? 'Half-Thawed' : 'Melted';
        undoMsg = 'Pop it back in the freezer — it freezes right back into berry ice cubes!';
        pAfter = 'Same berry-water particles sliding past each other instead of wiggling in rows';
        pRule = 'Physical change: particles never melt themselves — only their speed and pull change!';
        pMode = 'physical';
      }
    } else if (food.id === 'butter') {
      if (station.id !== 'pot' && usedHeat && heatScore >= okMax * 1.05) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = heatScore >= okMax * 1.55;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); traps.push('butter_time_flip');
        fxKeys.push(dubious ? 'bistro-fx-dubious' : 'bistro-fx-steam');
        adj = dubious ? 'Smoking Burnt' : 'Nutty Browned'; method = station.id === 'oven' ? 'Oven-Scorched' : 'Pan-Browned';
        undoMsg = 'Unlike plain melted butter, cooling brown butter leaves it nutty and dark — a NEW substance formed!';
        pAfter = 'High heat broke butter-milk particles into new dark nutty-smelling particles';
        pRule = 'Time & heat flip! Gentle heat melts butter (physical). High dry heat browns it (chemical)!';
        pMode = 'chemical'; massDelta = -5;
      } else if (usedHeat && heatScore >= okMin) {
        stage = 'cooked'; outcome = 'melted'; changeType = 'physical'; reversible = true;
        triggers.push('heat'); clues.push('state_change', 'undo_yes'); traps.push('heat_not_always_chem', 'butter_time_flip');
        fxKeys.push('bistro-fx-steam');
        adj = 'Silky'; method = station.id === 'pot' ? 'Hot-Water Melted' : 'Melted';
        undoMsg = 'Put it in the fridge — it hardens right back into solid yellow butter!';
        pAfter = 'Same butter particles sliding loosely around as a liquid puddle (in boiling water it floats on top and never chars!)';
        pRule = 'Physical change: heat sped the particles up so they broke free from rigid rows.';
        pMode = 'physical';
      } else if (station.id === 'air' && time.sec >= 900) {
        stage = 'prepped'; outcome = 'partial'; changeType = 'physical'; reversible = true;
        clues.push('shape_only', 'undo_yes');
        adj = 'Softened'; method = 'Room-Warm';
        undoMsg = 'Still just soft butter — chills right back hard.';
      }
    } else if (food.id === 'chocolate') {
      if (station.id !== 'pot' && usedHeat && heatScore >= okMax * 1.05) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-dubious');
        adj = 'Scorched Lumpy'; method = 'Burnt';
        undoMsg = 'Burnt chocolate stays chalky and bitter — cooling cannot make it glossy bars again!';
        pAfter = 'High dry heat snapped chocolate particles into dry charred clumps';
        pRule = 'Chemical change: burnt chocolate cannot turn back.';
        pMode = 'chemical'; massDelta = -6;
      } else if (usedHeat && heatScore >= okMin) {
        stage = 'cooked'; outcome = 'melted'; changeType = 'physical'; reversible = true;
        triggers.push('heat'); clues.push('state_change', 'undo_yes'); traps.push('heat_not_always_chem', 'colour_melt_trap');
        fxKeys.push('bistro-fx-sparkle');
        adj = 'Glossy'; method = station.id === 'pot' ? 'Warm-Water Melted' : 'Melted';
        undoMsg = 'Chill it in a mould — it sets right back into crisp dark chocolate!';
        pAfter = 'Same chocolate particles now sliding smoothly instead of locked solid';
        pRule = 'Physical change: melting changes speed and pull, NOT the chocolate particles!';
        pMode = 'physical';
      }
    } else if (food.id === 'cheese') {
      if (station.id !== 'pot' && usedHeat && heatScore >= okMax * 1.05) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = heatScore >= okMax * 1.5;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push(dubious ? 'bistro-fx-dubious' : 'bistro-fx-steam');
        adj = dubious ? 'Charred Black' : 'Blistered Crispy'; method = station.id === 'oven' ? 'Over-Baked' : 'Pan-Scorched';
        undoMsg = 'Once cheese burns dark and crunchy, cooling will NOT make it stretchy again!';
        pAfter = 'Particles formed new crispy brown crust substances';
        pRule = 'Chemical change: high dry heat created permanent brown colour and crispy texture.';
        pMode = 'chemical'; massDelta = -10;
      } else if (usedHeat && heatScore >= okMin * (station.id === 'pot' ? 0.55 : 1)) {
        stage = 'cooked'; outcome = 'melted'; changeType = 'physical'; reversible = true;
        triggers.push('heat'); clues.push('state_change', 'undo_yes'); traps.push('heat_not_always_chem');
        fxKeys.push('bistro-fx-steam');
        adj = 'Gooey Stretchy'; method = station.id === 'pot' ? 'Pot-Melted' : 'Melted';
        undoMsg = 'Let it cool down and it firms right back into solid cheese!';
        pAfter = 'Same cheese particles sliding close together into a soft stretchy pool — boiling water melts it without charring!';
        pRule = 'Physical change: gentle melting keeps the same cheese particles.';
        pMode = 'physical';
      }
    } else if (food.id === 'sugar') {
      if ((station.id === 'bowl' || station.id === 'pot') && (helperIsWater || station.id === 'pot')) {
        stage = 'prepped'; outcome = 'dissolved'; changeType = 'physical'; reversible = true;
        triggers.push('water_dissolve'); clues.push('dissolved', 'undo_yes'); traps.push('sugar_dissolve_vs_caramel');
        fxKeys.push('bistro-fx-sparkle');
        adj = 'Clear Sweet'; method = 'Dissolved';
        undoMsg = 'Boil away the water and the EXACT same sugar crystals reappear — nothing disappeared!';
        pAfter = 'Sugar particles spread evenly into the empty spaces between water particles';
        pRule = 'Physical change: total mass stays the same — sugar never vanishes!';
        pMode = 'physical';
      } else if (usedHeat && heatScore >= okMax * 1.1) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-dubious');
        adj = 'Smoking Black'; method = 'Charred-Sugar';
        undoMsg = 'Cooling leaves hard black carbon char — definitely NOT white sugar anymore!';
        pAfter = 'Sugar particles broke apart into dark smoky char particles';
        pRule = 'Chemical change: burnt sugar is a brand-new substance.';
        pMode = 'chemical'; massDelta = -8;
      } else if (usedHeat && heatScore >= okMin) {
        stage = 'cooked'; outcome = 'perfect'; changeType = 'chemical'; reversible = false;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); traps.push('sugar_dissolve_vs_caramel');
        fxKeys.push('bistro-fx-sparkle', 'bistro-fx-steam');
        adj = 'Amber Golden'; method = 'Caramelised';
        undoMsg = 'Hard amber caramel will NOT turn back into dry white sugar crystals!';
        pAfter = 'Heat broke sugar particles and snapped them into rich golden caramel particles';
        pRule = 'Chemical change: new amber colour, buttery smell, and cannot undo!';
        pMode = 'chemical'; massDelta = -2;
      }
    } else if (food.id === 'fizzcup') {
      if (helperIsSoda || helperIsPowder) {
        const erupt = (helperIsSoda && helperIsSour && (prep.id === 'mixed' || time.sec >= 300)) || (helperIsPowder && helperIsSoda);
        stage = erupt ? 'burnt' : (time.sec >= 60 ? 'cooked' : 'prepped');
        outcome = erupt ? 'erupted' : 'fizzed';
        changeType = 'chemical'; reversible = false; dubious = erupt;
        triggers.push(helperIsPowder ? 'powder_water' : 'sour_soda');
        clues.push('new_gas', 'undo_no'); traps.push('boiling_not_chem');
        fxKeys.push(erupt ? 'bistro-fx-dubious' : 'bistro-fx-fizz');
        adj = erupt ? 'Volcano-Foam' : 'Sparkling Fizzy';
        method = helperIsPowder ? 'Powder-Fizzed' : 'Soda-Fizzed';
        undoMsg = 'Those cold gas bubbles escaped into the air — you cannot snap them back into powder and lemon juice!';
        pAfter = 'Sour + baking soda particles bumped in liquid and made brand-new carbon dioxide gas bubbles!';
        pRule = helperIsPowder
          ? 'Baking powder has a dry sour partner packed inside — adding water wakes the fizz!'
          : 'Cold chemical change! Zero stove needed when sour liquid meets baking soda.';
        pMode = 'chemical'; massDelta = -4;
      } else if (station.id === 'pot' && usedHeat && heatScore >= 0.8) {
        stage = 'burnt'; outcome = 'boiled'; changeType = 'physical'; reversible = true; dubious = true;
        triggers.push('heat'); clues.push('boiling_bubbles', 'undo_yes'); traps.push('boiling_not_chem');
        fxKeys.push('bistro-fx-steam');
        adj = 'Steaming Flat'; method = 'Boiled';
        undoMsg = 'Just boiling lemon water turning to steam — no baking soda fizz here!';
        pAfter = 'Same liquid particles zooming into steam';
        pRule = 'Boiling bubbles are physical — NOT a new gas!';
        pMode = 'physical'; massDelta = -30;
      } else {
        stage = 'raw'; outcome = 'raw'; adj = 'Still Flat'; method = 'Unfizzy';
        pRule = 'Add baking soda or baking powder to wake up cold chemical fizz!';
      }
    } else if (food.id === 'pancake') {
      const hasFizzHelper = helperIsPowder || (helperIsSoda && helperIsSour);
      if (station.id === 'pot' && usedHeat) {
        stage = 'prepped'; outcome = 'soggy'; changeType = 'physical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('shape_only'); fxKeys.push('bistro-fx-steam');
        adj = 'Watery Soggy'; method = 'Poached-Batter';
        undoMsg = 'Dropping pancake batter straight into boiling water washes it apart into wet lumps — never chars black!';
        pAfter = 'Water pushed between the batter particles before a dry crust could brown';
        pRule = 'Wet-heat physical mess: you need a hot dry pan or oven for golden pancakes!';
        pMode = 'physical'; massDelta = 20;
      } else if (usedHeat && heatScore >= okMax * 1.1) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-dubious');
        adj = 'Charcoal Flat'; method = 'Burnt';
        undoMsg = 'Blackened pancake cannot be un-burnt back into runny batter!';
        pAfter = 'Particles snapped into hard black burnt char'; pRule = 'Chemical change: too much dry heat burnt the batter.'; pMode = 'chemical'; massDelta = -18;
      } else if (usedHeat && heatScore >= okMin) {
        if (hasFizzHelper) {
          stage = 'cooked'; outcome = 'puffed'; changeType = 'chemical'; reversible = false;
          triggers.push('heat', helperIsPowder ? 'powder_water' : 'sour_soda');
          clues.push('new_gas', 'puffed', 'perm_colour', 'undo_no'); fxKeys.push('bistro-fx-sparkle', 'bistro-fx-steam');
          adj = 'Tall Fluffy'; method = station.id === 'oven' ? 'Oven-Baked' : 'Griddle-Flipped';
          undoMsg = 'Baked batter trapped tiny gas bubbles inside solid cake — never turns runny again!';
          pAfter = 'Tiny new gas bubbles lifted the batter while heat locked new golden particles solid';
          pRule = 'Double chemical magic: gas bubbles + heat setting make it tall and fluffy!';
          pMode = 'chemical'; massDelta = -6;
        } else {
          stage = 'cooked'; outcome = 'perfect'; changeType = 'chemical'; reversible = false;
          triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-steam');
          adj = 'Flat Golden'; method = station.id === 'oven' ? 'Oven-Baked' : 'Pan-Cooked';
          undoMsg = 'It cooked firm and golden, so cooling will not make it runny again — try adding baking powder for fluff!';
          pAfter = 'Heat changed batter into firm golden cake (no extra puff gas!)';
          pRule = 'Chemical change: cooked golden, but missing a fizz helper to lift it tall.';
          pMode = 'chemical'; massDelta = -5;
        }
      } else if (hasFizzHelper) {
        stage = 'prepped'; outcome = 'fizzed'; changeType = 'chemical'; reversible = false;
        triggers.push(helperIsPowder ? 'powder_water' : 'sour_soda');
        clues.push('new_gas', 'undo_no'); traps.push('soda_needs_sour'); fxKeys.push('bistro-fx-fizz');
        adj = 'Bubbly Raw'; method = 'Cold-Mixed';
        undoMsg = 'Cold bubbles already started forming inside the raw batter — now add heat to cook it solid!';
        pAfter = 'Dry helper dissolved and made tiny carbon dioxide bubbles inside raw batter';
        pRule = 'Cold chemical fizz started! Add gentle heat to turn batter into a fluffy pancake.';
        pMode = 'chemical';
      }
    } else if (food.id === 'pizza') {
      if (station.id === 'pot' && usedHeat) {
        stage = 'prepped'; outcome = helperIsYeast ? 'yeast_killed' : 'soggy'; changeType = 'physical'; reversible = false; dubious = true;
        if (helperIsYeast) traps.push('yeast_alive');
        clues.push('boiling_bubbles', 'shape_only'); fxKeys.push('bistro-fx-steam');
        adj = 'Soggy Flat'; method = helperIsYeast ? 'Too-Hot-Yeast' : 'Waterlogged';
        undoMsg = helperIsYeast
          ? 'Boiling water stopped the tiny living yeast helpers — they never woke up to puff the dough!'
          : 'Boiling water makes dough soggy and gummy — it never turns crispy or charred black!';
        pAfter = helperIsYeast ? 'Yeast got too hot and stopped making bubbles' : 'Water soaked into the dough instead of baking a crispy crust';
        pRule = helperIsYeast ? 'Yeast is alive! It loves warm water + sugar, NOT boiling heat.' : 'Boiling water caps at 100 °C — dry oven heat is needed for crispy crust!';
        pMode = 'physical'; massDelta = 25;
      } else if (usedHeat && heatScore >= okMax * 1.1) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-dubious');
        adj = 'Black-Crust'; method = 'Incinerated';
        undoMsg = 'Charred crust stays hard and black forever.'; pAfter = 'Particles turned into dark black char.'; pRule = 'Chemical change: over-baked.'; pMode = 'chemical'; massDelta = -22;
      } else if (usedHeat && heatScore >= okMin) {
        const puffed = helperIsYeast && heat.id !== 'high';
        stage = 'cooked'; outcome = puffed ? 'puffed' : 'perfect'; changeType = 'chemical'; reversible = false;
        triggers.push('heat'); if (puffed) { triggers.push('yeast_warm'); traps.push('yeast_alive'); clues.push('puffed', 'new_gas'); }
        clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-sparkle', 'bistro-fx-steam');
        adj = puffed ? 'Blistered Puffy' : 'Crispy Flat'; method = station.id === 'oven' ? 'Stone-Baked' : 'Skillet-Baked';
        undoMsg = 'Baked crusty bread dough can never turn back into stretchy raw dough!';
        pAfter = puffed ? 'Yeast gas puffed tiny holes while heat snapped dough into golden crust' : 'Heat rearranged raw dough into crisp golden crust';
        pRule = puffed ? 'Living yeast + warm heat trapped gas bubbles inside golden crust!' : 'Chemical change: new smell, firm crispy crust, permanent golden colour.';
        pMode = 'chemical'; massDelta = -12;
      } else if (helperIsYeast && station.id === 'air' && time.sec >= 300) {
        stage = 'prepped'; outcome = 'fizzed'; changeType = 'chemical'; reversible = false;
        triggers.push('yeast_warm'); traps.push('yeast_alive'); clues.push('puffed', 'new_gas');
        adj = 'Slow-Risen'; method = 'Rested';
        undoMsg = 'Yeast slowly puffed the raw dough with gas bubbles — now bake it!';
        pAfter = 'Living yeast ate sugar and slowly blew tiny gas bubbles in the dough';
        pRule = 'Slow chemical change! Yeast makes carbon dioxide gas without a stove.'; pMode = 'chemical';
      }
    } else if (food.id === 'bread' && station.id === 'pot' && (usedHeat || time.sec >= 60)) {
      /* Wet-heat realism: Bread SOAKS and breaks apart into soggy crumbs in water — NEVER charcoal! */
      const verySoggy = usedHeat && heatScore >= okMin * 0.7;
      stage = 'prepped'; outcome = 'soggy'; changeType = 'physical'; reversible = true; dubious = verySoggy;
      if (usedHeat) { triggers.push('heat'); traps.push('heat_not_always_chem'); }
      clues.push('shape_only'); if (usedHeat) clues.push('boiling_bubbles');
      fxKeys.push('bistro-fx-steam');
      adj = verySoggy ? 'Waterlogged Soggy' : 'Damp Soaked';
      method = verySoggy ? 'Boiled-Apart' : 'Soaked';
      undoMsg = 'No new substance formed! Water just soaked into the empty spaces and broke the bread apart into wet crumbs (messy to put back together, though!).';
      pAfter = 'Water particles pushed between the soft bread particles, breaking the slice into drifting soggy crumbs!';
      pRule = 'Physical change! Boiling water caps at 100 °C, so bread gets soggy and falls apart.';
      pMode = 'physical'; massDelta = 28;
    } else {
      /* Standard cooked-protein / starch mains & veg: egg, bread (dry), potato, tofu, burger, chicken, veggies */
      if (station.id === 'pot' && usedHeat && heatScore >= okMax * 1.1) {
        const isVeg = food.id === 'potato' || food.id === 'veggies';
        stage = isVeg ? 'prepped' : 'cooked';
        outcome = isVeg ? 'mushy' : 'rubbery';
        changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('new_smell', 'undo_no', 'boiling_bubbles'); fxKeys.push('bistro-fx-steam');
        adj = isVeg ? 'Waterlogged Mushy' : 'Over-Boiled Rubbery';
        method = 'Over-Boiled';
        undoMsg = isVeg
          ? `Over-boiled ${food.name.toLowerCase()} broke soft into mush because boiling water caps at 100 °C!`
          : `Boiling water caps at 100 °C, so ${food.name.toLowerCase()} turns tough and rubbery!`;
        pAfter = isVeg
          ? 'Hot water softened the pieces right into mushy mash!'
          : 'Long boiling tightened protein particles into rubbery strands!';
        pRule = 'Boiling water caps at 100 °C, so food turns mushy or rubbery.';
        pMode = 'chemical'; massDelta = isVeg ? 12 : -5;
      } else if (usedHeat && heatScore >= okMax * 1.1) {
        stage = 'burnt'; outcome = 'burnt'; changeType = 'chemical'; reversible = false; dubious = true;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-dubious');
        adj = 'Charcoal Hockey-Puck'; method = station.id === 'oven' ? 'Over-Baked' : station.id === 'pan' ? 'Pan-Charred' : 'Ruined';
        undoMsg = `Cooling will NEVER turn burnt black ${food.name.toLowerCase()} back to fresh raw food!`;
        pAfter = 'Overheating in dry heat broke starting particles into dark burnt char particles';
        pRule = 'Chemical change: permanent black colour, smoky smell, and cannot undo!';
        pMode = 'chemical'; massDelta = -Math.round(food.baseMassG * 0.2);
      } else if (usedHeat && heatScore >= okMin) {
        stage = 'cooked'; outcome = 'perfect'; changeType = 'chemical'; reversible = false;
        triggers.push('heat'); clues.push('perm_colour', 'new_smell', 'undo_no'); fxKeys.push('bistro-fx-steam', 'bistro-fx-sparkle');
        if (station.id === 'pan') { adj = helper.id === 'oil' ? 'Extra-Crispy Golden' : 'Golden'; method = 'Skillet-Fried'; }
        else if (station.id === 'oven') { adj = 'Crisp Roasted'; method = 'Oven-Baked'; }
        else if (station.id === 'pot') { adj = food.id === 'egg' ? 'Soft-Poached' : 'Tender'; method = food.id === 'egg' ? 'Poached' : 'Boiled'; }
        else { adj = 'Warm'; method = 'Cooked'; }
        undoMsg = `Cool it all day long — cooked ${food.name.toLowerCase()} will NEVER turn raw again!`;
        pAfter = `Heat caused ${food.name.toLowerCase()} particles to break apart and snap into new firm, golden particles`;
        pRule = 'Chemical change: new colour, new smell, new firmness — irreversible!';
        pMode = 'chemical'; massDelta = -Math.round(food.baseMassG * 0.08);
      } else if (usedHeat && heatScore > 0) {
        stage = isChoppedOrSmall ? 'prepped' : 'raw'; outcome = 'partial';
        changeType = isChoppedOrSmall ? 'physical' : 'none'; reversible = true;
        adj = 'Barely Warm'; method = 'Undercooked';
        undoMsg = 'Not cooked long or hot enough yet — try raising heat, adding time, or chopping smaller!';
        pAfter = 'Particles wiggled a little faster, but not enough to rearrange yet';
        pRule = 'Needs more heat or more time (or smaller chopped pieces!) to cook through.';
        pMode = 'physical';
      }
    }

    // Track speed boost discovery flag
    const choppedBoost = isChoppedOrSmall && usedHeat && outcome === 'perfect';

    // Handle baking soda mistake note
    if (helperIsSoda && !helperIsSour && food.id !== 'pancake' && food.id !== 'fizzcup') {
      traps.push('soda_needs_sour');
    }

    // Pick realistic visual sprite for special wet-heat & melted states!
    let spriteKey = food.sprites[stage];
    if (food.id === 'bread' && outcome === 'soggy') spriteKey = 'bistro-bread-soggy';
    else if (food.id === 'cheese' && outcome === 'melted') spriteKey = 'bistro-cheese-melted';

    return {
      food, station, prep, helper, heat, time, usedHeat, heatScore: +heatScore.toFixed(2),
      stage, spriteKey, fxKeys,
      outcome, changeType, triggers, reversible, undoMsg,
      clues: [...new Set(clues)], traps: [...new Set(traps)],
      particles: { before: pBefore, after: pAfter, rule: pRule, mode: pMode },
      dubious, choppedBoost,
      massBeforeG: food.baseMassG, massAfterG: Math.max(5, food.baseMassG + massDelta),
      nameParts: { adj, method, noun: food.name }
    };
  }

  /* ---- Real Diner Menu Structure: Main (Base + Mix-Ins) + Side + Drink/Treat ---- */
  const MAIN_BASE_IDS = ['egg', 'bread', 'tofu', 'burger', 'pancake', 'chicken', 'pizza'];
  const MIXIN_IDS = ['butter', 'potato', 'egg', 'apple', 'cheese', 'chocolate', 'sugar', 'veggies'];
  const SIDE_IDS = ['potato', 'veggies', 'apple', 'bread'];
  const DRINK_IDS = ['berryice', 'chocolate', 'fizzcup'];

  const DISH_LABELS = {
    potato: 'Crispy Chips / Roast Potatoes',
    veggies: 'Veggie Medley',
    apple: 'Apple Slices',
    bread: 'Side Toast',
    berryice: 'Berry Ice Slush',
    chocolate: 'Hot Chocolate Mug',
    fizzcup: 'Fizzy Lemonade'
  };

  function getMenuLists(store) {
    const unlocked = getUnlocked(store);
    const openFoodIds = new Set(unlocked.unlockedFoods.map(f => f.id));
    return {
      unlocked,
      openFoodIds,
      bases: MAIN_BASE_IDS.map(id => getFood(id)),
      mixIns: MIXIN_IDS.map(id => getFood(id)),
      sides: SIDE_IDS.map(id => getFood(id)),
      drinks: DRINK_IDS.map(id => getFood(id))
    };
  }

  function computeDoneness(cfg) {
    const food = getFood(cfg.foodId);
    const st = getStation(cfg.stationId);
    const prep = getPrep(cfg.prepId);
    const heat = st.usesHeat ? getHeat(cfg.heatId) : HEATS[0];
    const time = getTime(cfg.timeId);
    const [lo, hi] = food.cookRange || [0.55, 1.9];
    const rawScore = st.usesHeat
      ? (heat.mult * time.minMult * prep.speedMult * (st.id === 'pot' ? 0.9 : st.id === 'oven' ? 0.95 : 1.05))
      : 0;
    const maxScale = hi * 1.45;
    const progress = st.usesHeat ? Math.max(0, Math.min(1, rawScore / maxScale)) : 0;
    const idealStart = Math.max(0.15, Math.min(0.65, lo / maxScale));
    const idealEnd = Math.max(idealStart + 0.18, Math.min(0.86, hi / maxScale));
    let zone = 'raw';
    if (!st.usesHeat) zone = 'cold';
    else if (rawScore >= lo * 0.45 && rawScore < lo) zone = 'warming';
    else if (rawScore >= lo && rawScore <= hi) zone = 'golden';
    else if (rawScore > hi && rawScore <= hi * 1.25) zone = 'over';
    else if (rawScore > hi * 1.25) zone = 'burnt';
    return { rawScore, lo, hi, progress, idealStart, idealEnd, zone };
  }

  function sideHeroFor(sideSim) {
    if (!sideSim) return null;
    if (sideSim.dubious) return 'bistro-dish-dubious';
    if (sideSim.food.id === 'potato' && sideSim.stage === 'cooked') return 'bistro-side-chips';
    if (sideSim.food.id === 'bread' && sideSim.stage === 'cooked') return 'bistro-dish-toast-butter';
    return sideSim.spriteKey;
  }

  function drinkHeroFor(drinkSim) {
    if (!drinkSim) return null;
    if (drinkSim.food.id === 'fizzcup') return 'bistro-drink-lemonade';
    if (drinkSim.food.id === 'berryice') return 'bistro-drink-berryslush';
    if (drinkSim.food.id === 'chocolate') return 'bistro-drink-hotchoc';
    return drinkSim.spriteKey;
  }

  function resolveMainRecipe(mainSim, mixSims) {
    const ids = new Set([mainSim.food.id, ...mixSims.map(x => x.food.id)]);
    const has = (id) => ids.has(id);
    const anyDubious = mainSim.dubious || mixSims.some(x => x.dubious);

    if (anyDubious) {
      return {
        id: 'dubious_dish',
        title: `Dubious ${mainSim.nameParts.adj} ${mainSim.food.name}${mixSims.length ? ' Surprise' : ''}`,
        heroSprite: 'bistro-dish-dubious',
        isCombo: mixSims.length > 0,
        isWeird: false
      };
    }

    // Hilarious weird combos (savoury protein + dark chocolate!)
    if ((has('burger') || has('chicken') || has('tofu') || has('egg')) && has('chocolate') && !has('pancake')) {
      return {
        id: 'weird_choc',
        title: `Mystery Chocolate ${mainSim.food.name} Creation`,
        heroSprite: 'bistro-dish-dubious',
        isCombo: true,
        isWeird: true
      };
    }

    const cookedish = mainSim.stage !== 'raw' || mainSim.outcome === 'puffed' || mixSims.some(x => x.stage !== 'raw');

    if (has('burger') && (has('bread') || has('cheese'))) {
      return {
        id: has('cheese') ? 'cheeseburger' : 'burger_classic',
        title: has('cheese') ? 'Classic Diner Cheeseburger' : 'Classic Toasted Burger',
        heroSprite: 'bistro-dish-burger',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('burger') && has('potato')) {
      return {
        id: 'meat_potato_pie',
        title: mainSim.station.id === 'oven' ? 'Golden Meat & Potato Pie' : 'Skillet Beef & Potato Hash',
        heroSprite: 'bistro-dish-pie',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('pizza') && (has('cheese') || has('veggies'))) {
      return {
        id: 'veggie_pizza',
        title: has('veggies') ? 'Homemade Veggie Pizza' : 'Cheesy Homemade Pizza',
        heroSprite: 'bistro-dish-pizza',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('egg') && has('potato') && cookedish) {
      return {
        id: 'spanish_omelette',
        title: 'Spanish Omelette',
        heroSprite: 'bistro-dish-omelette',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('egg') && has('bread') && cookedish) {
      return {
        id: 'egg_toast',
        title: 'Sunny Egg on Toast',
        heroSprite: 'bistro-dish-egg-toast',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('bread') && has('cheese') && cookedish) {
      return {
        id: 'cheesy_toastie',
        title: 'Cheesy Toastie',
        heroSprite: 'bistro-dish-toastie',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('bread') && has('butter') && cookedish) {
      return {
        id: 'buttered_toast',
        title: 'Buttered Toast',
        heroSprite: 'bistro-dish-toast-butter',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('tofu') && has('veggies') && cookedish) {
      return {
        id: 'tofu_stirfry',
        title: 'Crispy Tofu Stir-Fry',
        heroSprite: 'bistro-dish-stirfry',
        isCombo: true,
        isWeird: false
      };
    }
    const isMixed = mainSim.prep.id === 'mixed' || mainSim.station.id === 'bowl';
    const isFritter = isFritterCombo(ids);
    if (isMixed && isFritter) {
      const fName = fritterDishName(mainSim.food.id, mixSims.map(x => x.food.id));
      if (mainSim.station.id === 'oven' && cookedish) {
        return { id: `fritter_oven_${mainSim.food.id}`, title: `Oven-Baked ${fName}`, heroSprite: 'bistro-dish-fritter-oven', isCombo: true, isWeird: false };
      }
      if (mainSim.station.id === 'pan' && cookedish) {
        return { id: `fritter_pan_${mainSim.food.id}`, title: `Crispy ${fName}`, heroSprite: 'bistro-dish-fritter-pan', isCombo: true, isWeird: false };
      }
      if (mainSim.station.id === 'bowl' || !cookedish) {
        return { id: `fritter_raw_${mainSim.food.id}`, title: `${fName.replace(/s$/, '')} Mix`, heroSprite: 'bistro-dish-fritter-raw', isCombo: true, isWeird: false };
      }
    }
    if (isMixed && mixSims.length > 0 && (mainSim.station.id === 'bowl' || !cookedish)) {
      const baseTitle = /batter/i.test(mainSim.food.name) ? mainSim.food.name : `${mainSim.food.name} Batter`;
      return {
        id: `mixed_batter_${mainSim.food.id}`,
        title: `Mixed ${baseTitle}`,
        heroSprite: 'bistro-mix-batter',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('chicken') && (has('veggies') || has('potato')) && cookedish) {
      return {
        id: 'roast_chicken_bake',
        title: 'Roast Chicken Traybake',
        heroSprite: 'bistro-dish-roast-chicken',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('pancake') && has('chocolate') && cookedish) {
      return {
        id: 'choc_pancake',
        title: 'Choc-Chip Pancake Stack',
        heroSprite: 'bistro-dish-choc-pancake',
        isCombo: true,
        isWeird: false
      };
    }
    if (has('pancake') && has('apple') && cookedish) {
      return {
        id: 'apple_pancake',
        title: 'Caramel Apple Pancake Stack',
        heroSprite: 'bistro-dish-apple-pancake',
        isCombo: true,
        isWeird: false
      };
    }

    const mixLabel = mixSims.length ? ` with ${mixSims.map(x => x.food.name).join(' & ')}` : '';
    return {
      id: `custom_${mainSim.food.id}`,
      title: `${mainSim.nameParts.adj} ${mainSim.nameParts.method} ${mainSim.food.name}${mixLabel}`,
      heroSprite: mainSim.spriteKey,
      isCombo: mixSims.length > 0,
      isWeird: false
    };
  }

  function isFritterCombo(idSet) {
    const ids = idSet instanceof Set ? idSet : new Set(idSet || []);
    if (ids.size < 2) return false;
    if (ids.has('pancake') || ids.has('chocolate') || ids.has('sugar') || ids.has('apple')) return false;
    const savoryBases = ['chicken', 'tofu', 'burger', 'egg', 'bread', 'pizza'];
    const fritterBinders = ['potato', 'veggies', 'cheese'];
    return savoryBases.some(b => ids.has(b)) && fritterBinders.some(m => ids.has(m));
  }

  function fritterDishName(mainId, mixIds) {
    const SHORT = { chicken: 'Chicken', tofu: 'Tofu', burger: 'Beef', egg: 'Egg', bread: 'Bread', pizza: 'Dough', potato: 'Potato', veggies: 'Veggie', cheese: 'Cheese', butter: 'Buttery' };
    const hasCheese = mixIds.includes('cheese') || mainId === 'cheese';
    const others = [mainId, ...mixIds].filter((id, i, arr) => id !== 'cheese' && arr.indexOf(id) === i).slice(0, 2);
    const core = others.map(id => SHORT[id] || getFood(id).name.split(' ')[0]).join('-');
    return `${hasCheese ? 'Cheesy ' : ''}${core || 'Savory'} Fritters`;
  }

  /* ---- Full Plate Simulation + BoTW Reveal + Chef Pat Interview ---- */
  function buildDishName(m, s, mixSims, drinkSim, recipe) {
    if (mixSims && mixSims.length && recipe) {
      const sideShort = s ? (s.food.id === 'potato' && s.stage === 'cooked' ? 'Crispy Chips' : s.food.name) : '';
      const drinkShort = drinkSim ? ` + ${DISH_LABELS[drinkSim.food.id] || drinkSim.food.name}` : '';
      return `${recipe.title}${sideShort ? ` & ${sideShort}` : ''}${drinkShort}`;
    }
    if (m.dubious && s && s.dubious) return `Dubious ${m.nameParts.adj} ${m.food.name} & ${s.nameParts.adj} ${s.food.name}`;
    if (!s) return `${m.nameParts.adj} ${m.nameParts.method} ${m.food.name}`;
    const sMethod = (s.outcome !== 'raw' && s.nameParts.method && !s.nameParts.adj.includes(s.nameParts.method) && !['Uncooked','Room-Temp','Chilled','Board-Cut'].includes(s.nameParts.method)) ? `${s.nameParts.method} ` : '';
    const dShort = drinkSim ? ` + ${DISH_LABELS[drinkSim.food.id] || drinkSim.food.name}` : '';
    return `${m.nameParts.adj} ${m.nameParts.method} ${m.food.name} with ${s.nameParts.adj} ${sMethod}${s.food.name}${dShort}`;
  }

  function detectDiscoveries(m, s, aimId, extraParts) {
    const all = [m, s, ...(extraParts || [])].filter(Boolean);
    const found = [];
    if (all.some(p => p.dubious)) found.push('dubious');
    if (s && aimId === 'heattrap' && AIMS.find(a => a.id === 'heattrap').check(m, s).ok) found.push('heat_trap');
    if (all.some(p => p.food.id === 'butter' && p.outcome === 'burnt')) found.push('butter_flip');
    if (all.some(p => p.food.id === 'sugar' && p.outcome === 'dissolved')) found.push('sugar_dissolve');
    if (all.some(p => p.food.id === 'sugar' && p.outcome === 'perfect')) found.push('caramel_magic');
    if (all.some(p => !p.usedHeat && (p.triggers.includes('sour_soda') || p.triggers.includes('powder_water')))) found.push('cold_fizz');
    if (all.some(p => p.food.id === 'fizzcup' && p.outcome === 'erupted')) found.push('volcano_cup');
    if (all.some(p => p.food.id === 'apple' && p.outcome === 'fresh_guarded')) found.push('lemon_shield');
    if (all.some(p => p.food.id === 'apple' && p.outcome === 'browned_air')) found.push('brown_apple');
    if (all.some(p => p.food.id === 'pancake' && p.outcome === 'puffed')) found.push('fluffy_pancake');
    if (all.some(p => p.food.id === 'pizza' && p.outcome === 'puffed')) found.push('yeast_pizza');
    if (all.some(p => p.food.id === 'pizza' && p.outcome === 'yeast_killed')) found.push('yeast_stopped');
    if (all.some(p => p.choppedBoost)) found.push('chop_speed');
    if (all.some(p => p.food.id === 'berryice' && p.outcome === 'boiled')) found.push('boiling_trap');
    if (m.changeType === 'physical' && s && s.changeType === 'physical') found.push('double_phys');
    if ((m.changeType === 'chemical' || m.changeType === 'both') && s && (s.changeType === 'chemical' || s.changeType === 'both') && !m.dubious && !s.dubious) found.push('double_chem');
    return [...new Set(found)];
  }

  function pickWhatIfPrompt(m, s, mixSims, drinkSim) {
    const all = [m, ...(mixSims || []), s, drinkSim].filter(Boolean);
    if (m.food.id === 'pizza' && m.helper.id === 'yeast') {
      return 'What if you swapped the warm oven for boiling water on the Yeast Dough — and why?';
    }
    const butter = all.find(p => p.food.id === 'butter' && p.outcome === 'melted');
    if (butter) {
      return 'What if you turned the Butter up to High heat for 15 min — would it still be physical? Why?';
    }
    if (all.some(p => p.food.id === 'apple' && p.outcome === 'fresh_guarded')) {
      return 'What would happen if you left those cut Apple Slices in the open air WITHOUT lemon juice?';
    }
    if (all.some(p => p.food.id === 'sugar' && p.outcome === 'dissolved')) {
      return 'If you heated dry Sugar in a pan instead of stirring it in water, how would the change be different?';
    }
    if (drinkSim && drinkSim.food.id === 'fizzcup') {
      return 'What if you mixed Baking Soda into plain water WITHOUT lemon juice for your Fizzy Lemonade — and why?';
    }
    if (m.prep.id === 'whole' && m.usedHeat) {
      return `If you chopped your ${m.food.name} into small pieces first, how would the cooking time change — and why?`;
    }
    if (m.outcome === 'raw' && !m.usedHeat) {
      return `What would happen to your ${m.food.name} if you moved it to the Frying Pan on Medium for 5 min?`;
    }
    if (all.some(p => p.dubious)) {
      const burnt = all.find(p => p.dubious);
      return `How would you fix your ${burnt.food.name} next time — change time, heat, or station — and why?`;
    }
    return `If you cooked your ${m.food.name} for TWICE as long on High heat, what would change — and why?`;
  }

  function buildWordsToUse(m, s, mixSims, drinkSim) {
    const all = [m, ...(mixSims || []), s, drinkSim].filter(Boolean);
    const words = ['particles', 'heat', 'physical change', 'chemical change'];
    const allTr = all.flatMap(p => p.triggers);
    const allCl = all.flatMap(p => p.clues);
    if (allCl.includes('state_change')) words.push('move faster', 'pull on each other');
    if (allCl.includes('dissolved')) words.push('empty space', 'same mass');
    if (allCl.includes('perm_colour') || allCl.includes('undo_no')) words.push('new substance', 'cannot undo');
    if (allTr.includes('sour_soda') || allTr.includes('powder_water')) words.push('sour liquid', 'gas bubbles');
    if (allTr.includes('air') || all.some(p => p.outcome === 'fresh_guarded')) words.push('open air');
    if (allTr.includes('yeast_warm')) words.push('living yeast');
    if (all.some(p => p.prep.id === 'chopped')) words.push('smaller pieces');
    return [...new Set(words)].slice(0, 7);
  }

  function simulatePlate(mainCfg, sideCfg, aimId, drinkCfg) {
    const aim = getAim(aimId || 'contrast');
    const main = simulatePiece(mainCfg);
    const mixIds = Array.isArray(mainCfg.mixIns)
      ? [...new Set(mainCfg.mixIns)].filter(id => id && id !== mainCfg.foodId).slice(0, 2)
      : [];
    const mixIns = mixIds.map(id => simulatePiece(Object.assign({}, mainCfg, { foodId: id })));
    const side = simulatePiece(sideCfg);
    const drink = (drinkCfg && drinkCfg.foodId && drinkCfg.foodId !== 'none') ? simulatePiece(drinkCfg) : null;

    const recipe = resolveMainRecipe(main, mixIns);
    const dishName = buildDishName(main, side, mixIns, drink, recipe);
    const allParts = [main, ...mixIns, side, drink].filter(Boolean);
    const dubious = allParts.some(p => p.dubious) || recipe.isWeird;

    // Check aim across Main/MixIns + Side (or Drink if drink fits fizzy/melted aim!)
    let aimRes = aim.check(main, side);
    if (!aimRes.ok && mixIns.length) {
      for (const mx of mixIns) {
        const tryRes = aim.check(main, mx);
        if (tryRes.ok) { aimRes = tryRes; break; }
      }
    }
    if (!aimRes.ok && drink) {
      const tryDrink = aim.check(main, drink);
      if (tryDrink.ok) aimRes = tryDrink;
    }

    const discoveries = detectDiscoveries(main, side, aim.id, [...mixIns, drink]);
    const typesSet = new Set(allParts.map(p => p.changeType));
    const hasVariety = typesSet.size >= 2 || (typesSet.has('both'));
    const stars = {
      aim: aimRes.ok ? 3 : (!dubious ? 2 : 1),
      science: (hasVariety && !dubious) ? 3 : (allParts.some(p => p.changeType !== 'none') ? 2 : 1),
      creativity: Math.min(3, 1 + (recipe.isCombo ? 1 : 0) + ((discoveries.length > 0 || drink) ? 1 : 0))
    };

    const chefMood = dubious ? 'bistro-pat-laugh' : (stars.aim === 3 && stars.science === 3 ? 'bistro-pat-kiss' : 'bistro-pat-skeptic');
    const pipLine = recipe.isWeird
      ? 'WHOA — Chef Pat is crying laughing! That combo belongs on the Secret Weird Menu!'
      : dubious
      ? 'WHOA! Put on your safety goggles — that one made a cloud!'
      : !recipe.id.startsWith('custom_') && recipe.isCombo && hasVariety
      ? `OH! A real ${recipe.title} with TWO different science changes on ONE plate!`
      : (hasVariety ? 'Ooh! Two different science stories on ONE plate! Chef Pat will love comparing them!' : 'Plate ready! Time to explain your cooking science to Chef Pat.');

    const wordsToUse = buildWordsToUse(main, side, mixIns, drink);
    const whatIfPrompt = pickWhatIfPrompt(main, side, mixIns, drink);

    return {
      aim, main, mixIns, side, drink, allParts, recipe,
      heroSprite: recipe.heroSprite,
      sideHeroSprite: sideHeroFor(side),
      drinkHeroSprite: drinkHeroFor(drink),
      dishName, dubious, aimRes, discoveries, stars, chefMood, pipLine,
      wordsToUse,
      interview: {
        round1Prompt: `You aimed for "${aim.title}". Did you hit it — and what happened to the food you could actually see?`,
        round2MainExpected: main.changeType === 'both' ? 'chemical' : main.changeType,
        round2SideExpected: side.changeType === 'both' ? 'chemical' : side.changeType,
        round3Prompt: `Pick ONE ingredient on your plate (or drink) and explain WHY it changed using particle ideas!`,
        round4Prompt: whatIfPrompt
      }
    };
  }

  /* ---- Deterministic Chef Pat Interview Evaluator ---- */
  function evaluateInterview(plate, ans) {
    const feedback = [];
    let score = 0;
    const maxScore = 6;

    // Round 1: Aim match honesty (1 pt)
    const r1Claim = ans.r1Hit === 'yes';
    const r1TextOk = String(ans.r1Note || '').trim().split(/\s+/).filter(Boolean).length >= 4;
    if (r1TextOk && (r1Claim === plate.aimRes.ok || ans.r1Hit === 'partly')) {
      score += 1;
      feedback.push({ round: 1, ok: true, msg: 'Honest chef’s eye! You described what really landed on the plate.' });
    } else if (r1TextOk) {
      feedback.push({ round: 1, ok: false, msg: `Good observation, check your aim again: ${plate.aimRes.note}` });
    } else {
      feedback.push({ round: 1, ok: false, msg: 'Write a quick sentence (4+ words) about what you saw on the plate!' });
    }

    // Round 2: Classify Main + Side + Clues (2 pts)
    const mRight = ans.r2MainType === plate.interview.round2MainExpected;
    const sRight = ans.r2SideType === plate.interview.round2SideExpected;
    if (mRight) score += 1;
    if (sRight) score += 1;

    // Smart misconception trap callouts across plate + drink!
    const trapsCaught = [];
    const chosenClues = Array.isArray(ans.r2Clues) ? ans.r2Clues : [];
    const allTraps = (plate.allParts || [plate.main, plate.side]).flatMap(p => p.traps || []);
    if ((plate.side.traps.includes('boiling_not_chem') || (plate.drink && plate.drink.traps.includes('boiling_not_chem'))) && ans.r2SideType === 'chemical' && chosenClues.includes('boiling_bubbles')) {
      trapsCaught.push('Chef Pat raises an eyebrow: boiling water bubbles are just STEAM (water turning to gas) — a physical change!');
    } else if ((plate.main.traps.includes('heat_not_always_chem') && ans.r2MainType === 'chemical') || (plate.side.traps.includes('heat_not_always_chem') && ans.r2SideType === 'chemical')) {
      trapsCaught.push('Heat trap! Just because the stove was ON does not prove it was chemical — try the Cool Back Down button!');
    }
    if (allTraps.includes('butter_time_flip') && plate.side.outcome === 'burnt' && ans.r2SideType === 'physical') {
      trapsCaught.push('Butter flipped! Gentle heat melts it (physical), but high heat turned it brown and nutty (chemical).');
    }
    if (allTraps.includes('sugar_dissolve_vs_caramel') && plate.side.outcome === 'dissolved' && ans.r2SideType === 'chemical') {
      trapsCaught.push('Pip whispers: dissolving sugar just spreads it into empty spaces between water particles — still sugar!');
    }
    if (mRight && sRight) {
      feedback.push({ round: 2, ok: true, msg: `Nailed both! ${plate.main.food.name} (${plate.main.changeType}) and ${plate.side.food.name} (${plate.side.changeType}).` });
    } else {
      feedback.push({
        round: 2, ok: false,
        msg: `${!mRight ? `${plate.main.food.name} was ${plate.main.changeType}. ` : ''}${!sRight ? `${plate.side.food.name} was ${plate.side.changeType}. ` : ''}${trapsCaught[0] || 'Check the Cool Back Down test & X-Ray Peek!'}`
      });
    }

    // Round 3: Particle "Why?" using Words to use (2 pts)
    const r3 = String(ans.r3Why || '').toLowerCase();
    const r3Words = r3.trim().split(/\s+/).filter(Boolean).length;
    const matchedKeywords = plate.wordsToUse.filter(w => r3.includes(w.toLowerCase().split(' ')[0]));
    if (r3Words >= 8 && matchedKeywords.length >= 2) {
      score += 2;
      feedback.push({ round: 3, ok: true, msg: `Strong particle science! You used: ${matchedKeywords.slice(0, 4).join(', ')}.` });
    } else if (r3Words >= 6 && matchedKeywords.length >= 1) {
      score += 1;
      feedback.push({ round: 3, ok: false, msg: `Good start! Add 1 more science word from the chips (like "${plate.wordsToUse.find(w => !matchedKeywords.includes(w)) || 'particles'}").` });
    } else {
      feedback.push({ round: 3, ok: false, msg: `Write a bit more (8+ words) and try using 2 words from: ${plate.wordsToUse.slice(0, 4).join(', ')}.` });
    }

    // Round 4: What-If deeper thinking (1 pt)
    const r4Words = String(ans.r4WhatIf || '').trim().split(/\s+/).filter(Boolean).length;
    if (r4Words >= 6) {
      score += 1;
      feedback.push({ round: 4, ok: true, msg: 'Deep chef thinking! You predicted what would change next time and why.' });
    } else {
      feedback.push({ round: 4, ok: false, msg: 'Tell Chef Pat what would happen AND why (6+ words).' });
    }

    let stamp = 'Brave Experimenter';
    let stampEmoji = '🥄';
    let patMood = 'bistro-pat-skeptic';
    if (score >= 5) { stamp = 'Master Bistro Chef'; stampEmoji = '⭐'; patMood = 'bistro-pat-kiss'; }
    else if (score >= 3) { stamp = 'Rising Science Chef'; stampEmoji = '🔥'; patMood = 'bistro-pat-kiss'; }
    else if (plate.dubious) { stamp = 'Dubious Daredevil'; stampEmoji = '💨'; patMood = 'bistro-pat-laugh'; }

    return { score, maxScore, stamp, stampEmoji, patMood, matchedKeywords, trapsCaught, feedback };
  }

  function helperFlavorBadge(helperId, stationId) {
    if (!helperId || helperId === 'none') return '';
    if (helperId === 'lemon') {
      if (stationId === 'air') return 'Lemon-Shielded';
      if (stationId === 'board') return 'Lemon-Zested';
      if (stationId === 'bowl') return 'Lemon-Infused';
      if (stationId === 'pan') return 'Lemon-Drizzled';
      if (stationId === 'oven') return 'Lemon-Glazed';
      if (stationId === 'pot') return 'Lemon-Simmered';
      return 'Lemon-Glazed';
    }
    if (helperId === 'oil') return stationId === 'oven' ? 'Oil-Roasted' : stationId === 'pan' ? 'Oil-Sizzled' : 'Oil-Coated';
    if (helperId === 'salt') return 'Lightly Salted';
    if (helperId === 'water') return stationId === 'bowl' ? 'Water-Mixed' : 'Water Added';
    if (helperId === 'vinegar') return (stationId === 'pan' || stationId === 'oven') ? 'Vinegar-Glazed' : 'Vinegar-Tangy';
    if (helperId === 'soda') return 'Baking Soda Mix';
    if (helperId === 'powder') return 'Baking Powder Mix';
    if (helperId === 'yeast') return 'Yeast + Sugar Mix';
    const h = getHelper(helperId);
    return h && h.label ? h.label : '';
  }

  /* ---- Open the Bistro! Timed Service Shift Customers & Tickets ---- */
  const SHIFT_MODES = [
    { id: 'quick',  label: 'Quick Shift',     minutes: 2, durationSec: 120, closeAtSec: 60, spawnEverySec: 26, desc: '2:00 total · Last orders at 1:00 left' },
    { id: 'lunch',  label: 'Lunch Service',   minutes: 3, durationSec: 180, closeAtSec: 60, spawnEverySec: 32, desc: '3:00 total · Last orders at 1:00 left' },
    { id: 'allday', label: 'All-Day Service', minutes: 5, durationSec: 300, closeAtSec: 60, spawnEverySec: 38, desc: '5:00 total · Last orders at 1:00 left' }
  ];

  const CUSTOMERS = [
    { id: 'maya',   name: 'Maya',          role: 'Teacher',      img: 'bistro-cust-maya' },
    { id: 'arthur', name: 'Mr. Arthur',    role: 'Regular',      img: 'bistro-cust-arthur' },
    { id: 'leo',    name: 'Leo',           role: 'Skater',       img: 'bistro-cust-leo' },
    { id: 'priya',  name: 'Critic Priya',  role: 'Food Critic',  img: 'bistro-cust-priya' },
    { id: 'zoe',    name: 'Zoe',           role: 'Junior Guest', img: 'bistro-cust-zoe' },
    { id: 'sam',    name: 'Sam',           role: 'Baker',        img: 'bistro-cust-sam' }
  ];

  const TICKET_TEMPLATES = [
    // Class 1+ Specific & Warm-up Orders
    {
      id: 't_egg_toast', kind: 'specific', aimId: 'golden', reqFoods: ['egg', 'bread'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Egg on Toast',
      text: 'Morning! Could I get a golden Sunny Egg on Toast, please?',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('egg') && ids.has('bread');
        return { ok, note: ok ? 'Egg and bread on the plate!' : 'Include both Egg and Bread Slice.' };
      },
      checkSci: (p) => ({ ok: p.main.stage === 'cooked' && !p.dubious, note: !p.dubious && p.main.stage === 'cooked' ? 'Golden chemical cook — spot on!' : 'Cook it until golden, not raw or burnt.' })
    },
    {
      id: 't_buttered_toast', kind: 'specific', aimId: 'contrast', reqFoods: ['bread', 'butter'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Buttered Toast',
      text: 'Keep it cosy: warm golden Buttered Toast, with a side of your choice!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('bread') && ids.has('butter');
        return { ok, note: ok ? 'Warm bread + butter delivered!' : 'Combine Bread Slice and Butter.' };
      },
      checkSci: (p) => ({ ok: hasContrast(p), note: hasContrast(p) ? 'Great contrast — browning bread (chemical) + melting butter (physical)!' : 'Try toasting bread (chemical) while melting butter (physical).' })
    },
    {
      id: 't_spanish_omelette', kind: 'specific', aimId: 'golden', reqFoods: ['egg', 'potato'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Spanish Omelette',
      text: 'I am starving! Make me a classic golden Egg & Potato omelette!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('egg') && ids.has('potato');
        return { ok, note: ok ? 'Egg + Potato nailed!' : 'Mix Egg with Potato as a Mix-In.' };
      },
      checkSci: (p) => ({ ok: p.main.stage === 'cooked' && !p.dubious, note: p.main.stage === 'cooked' && !p.dubious ? 'Cooked golden without burning!' : 'Cook your omelette until golden (not raw or burnt).' })
    },
    {
      id: 't_cheesy_toastie', kind: 'specific', aimId: 'contrast', reqFoods: ['bread', 'cheese'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Cheesy Toastie',
      text: 'One gooey Cheesy Toastie, toasted golden brown on the Pan!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('bread') && ids.has('cheese');
        return { ok, note: ok ? 'Bread + Cheese toastie!' : 'Pair Bread Slice with Cheese Block.' };
      },
      checkSci: (p) => ({ ok: !p.dubious && p.main.stage !== 'raw', note: !p.dubious && p.main.stage !== 'raw' ? 'Melted cheese (physical) + toasted bread (chemical)!' : 'Toast it golden without burning or soaking.' })
    },
    {
      id: 't_soft_undo', kind: 'science', aimId: 'melted', reqFoods: ['butter', 'apple'], reqStations: ['board'], reqHelpers: [],
      shortTitle: 'Undo-able Plate',
      text: 'Nothing browned today! Give me a plate where every change is physical and could undo.',
      checkReq: (p) => {
        const ok = !p.dubious && p.allParts.every(x => x.reversible);
        return { ok, note: ok ? 'Every part on your plate is undo-able!' : 'Avoid browning/cooking chemical changes — chop, melt, or chill instead!' };
      },
      checkSci: (p) => {
        const ok = p.allParts.some(x => x.changeType === 'physical') && p.allParts.every(x => x.changeType !== 'chemical' && x.changeType !== 'both');
        return { ok, note: ok ? '100% physical science mastery!' : 'Keep every dish strictly physical (chopped, melted, or chilled).' };
      }
    },
    {
      id: 't_contrast_clue', kind: 'science', aimId: 'contrast', reqFoods: ['egg', 'apple'], reqStations: ['pan', 'board'], reqHelpers: [],
      shortTitle: '1 Phys + 1 Chem',
      text: 'Surprise me! I want ONE physical change AND ONE chemical change on the same plate.',
      checkReq: (p) => {
        const ok = !p.dubious && p.allParts.length >= 2;
        return { ok, note: ok ? 'Full meal plated cleanly!' : 'Serve at least a Main + Side without burning.' };
      },
      checkSci: (p) => ({ ok: hasContrast(p), note: hasContrast(p) ? 'Both physical & chemical changes on one plate!' : 'Include one undo-able physical dish and one irreversible chemical dish.' })
    },
    {
      id: 't_heattrap', kind: 'science', aimId: 'heattrap', reqFoods: ['butter', 'egg'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Heat Trap Challenge',
      text: 'Use HEAT on both my Main and Side — but make only ONE of them a chemical change!',
      checkReq: (p) => {
        const ok = p.main.usedHeat && p.side && p.side.usedHeat;
        return { ok, note: ok ? 'Both Main and Side used heat!' : 'Cook both your Main AND your Side with heat turned ON.' };
      },
      checkSci: (p) => {
        const m = p.main, s = p.side;
        const ok = !!(m && s && m.usedHeat && s.usedHeat && !p.dubious && ((m.changeType === 'physical') !== (s.changeType === 'physical')));
        return { ok, note: ok ? 'Heat Trap solved — heat caused physical on one and chemical on the other!' : 'Heat one food gently so it only melts/softens (physical), and cook the other golden (chemical).' };
      }
    },
    {
      id: 't_veg_crispy', kind: 'diet', aimId: 'golden', reqFoods: ['potato', 'bread'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'No-Meat Crispy',
      text: 'No meat for me, please! Make me something vegetarian and crispy from the Pan.',
      checkReq: (p) => {
        const noMeat = p.allParts.every(x => x.food.diet !== 'meat');
        const usedPan = p.main.station.id === 'pan' || (p.side && p.side.station.id === 'pan');
        return { ok: noMeat && usedPan, note: noMeat && usedPan ? 'Meat-free and pan-cooked!' : 'Keep every ingredient meat-free and cook on the Frying Pan.' };
      },
      checkSci: (p) => ({ ok: !p.dubious && p.main.stage === 'cooked', note: !p.dubious && p.main.stage === 'cooked' ? 'Golden crisp cook!' : 'Cook the main golden without burning.' })
    },
    {
      id: 't_tofu_stirfry', kind: 'specific', aimId: 'golden', reqFoods: ['tofu', 'veggies'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Tofu Veggie Fry',
      text: 'Can I have a plant-based Crispy Tofu Stir-Fry with veggies? Fresh and golden!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('tofu') && ids.has('veggies') && p.allParts.every(x => x.food.diet === 'vegan');
        return { ok, note: ok ? 'Vegan Tofu + Veggies!' : 'Use Tofu Block + Veggie Medley and keep it vegan.' };
      },
      checkSci: (p) => ({ ok: !p.dubious && p.main.stage === 'cooked', note: !p.dubious && p.main.stage === 'cooked' ? 'Nice golden protein + veg browning!' : 'Cook golden without burning.' })
    },
    {
      id: 't_cheeseburger', kind: 'specific', aimId: 'contrast', reqFoods: ['burger', 'cheese'], reqStations: ['pan'], reqHelpers: [],
      shortTitle: 'Diner Cheeseburger',
      text: 'One Classic Cheeseburger with melted cheese — quick and juicy!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('burger') && ids.has('cheese');
        return { ok, note: ok ? 'Beef Patty + Cheese!' : 'Combine Beef Patty with Cheese Block.' };
      },
      checkSci: (p) => ({ ok: hasContrast(p), note: hasContrast(p) ? 'Browned patty (chemical) + melted cheese (physical)!' : 'Cook patty golden while melting cheese.' })
    },
    {
      id: 't_cold_fizz', kind: 'science', aimId: 'fizzy', reqFoods: ['fizzcup'], reqStations: ['bowl'], reqHelpers: ['soda', 'lemon'],
      shortTitle: 'Cold Fizzy Drink',
      text: 'I want real gas bubbles made with the stove COMPLETELY OFF — surprise me with the rest!',
      checkReq: (p) => {
        const hasFizz = plateFoodIds(p).has('fizzcup') || p.allParts.some(x => x.triggers.includes('sour_soda') || x.triggers.includes('powder_water'));
        return { ok: hasFizz, note: hasFizz ? 'Fizzy drink or cold-fizz mix served!' : 'Add Fizzy Lemonade or mix Baking Soda + Lemon Juice / Baking Powder + Water.' };
      },
      checkSci: (p) => {
        const coldFizz = p.allParts.some(x => !x.usedHeat && (x.triggers.includes('sour_soda') || x.triggers.includes('powder_water') || x.food.id === 'fizzcup'));
        return { ok: coldFizz, note: coldFizz ? 'Cold chemical fizz — gas made with zero heat!' : 'Keep heat OFF when making your fizz!' };
      }
    },
    {
      id: 't_apple_pancake', kind: 'specific', aimId: 'fluffy', reqFoods: ['pancake', 'apple'], reqStations: ['pan'], reqHelpers: ['powder'],
      shortTitle: 'Fluffy Apple Pancakes',
      text: 'Make me a tall Caramel Apple Pancake Stack — super fluffy!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('pancake') && ids.has('apple');
        return { ok, note: ok ? 'Pancake + Apple!' : 'Pair Pancake Batter with Apple Slices.' };
      },
      checkSci: (p) => ({ ok: !p.dubious && (p.main.outcome === 'puffed' || p.main.stage === 'cooked'), note: p.main.outcome === 'puffed' ? 'Trapped CO₂ gas puffed it tall!' : 'Add Baking Powder or cook golden!' })
    },
    {
      id: 't_fritters', kind: 'specific', aimId: 'golden', reqFoods: ['chicken', 'potato'], reqStations: ['bowl', 'pan'], reqHelpers: [],
      shortTitle: 'Crispy Fritters',
      text: 'Mix Chicken & Potato together in the Mixer, then fry or bake them golden!',
      checkReq: (p) => {
        const ids = plateFoodIds(p);
        const ok = ids.has('chicken') && ids.has('potato');
        return { ok, note: ok ? 'Chicken + Potato combo!' : 'Combine Chicken Fillet and Potato in the Mixer.' };
      },
      checkSci: (p) => ({ ok: p.main.prep.id === 'mixed' && !p.dubious && p.main.stage === 'cooked', note: p.main.prep.id === 'mixed' && !p.dubious ? 'Mixed first, then cooked golden!' : 'Chain from the Mixer into the Pan or Oven and cook golden.' })
    },
    {
      id: 't_critic_contrast', kind: 'critic', aimId: 'contrast', reqFoods: ['bread', 'cheese', 'apple'], reqStations: ['pan', 'oven'], reqHelpers: [],
      shortTitle: 'Critic Special',
      text: 'I am reviewing the Bistro! Bring me a 3-course meal with a Drink and BOTH physical & chemical changes.',
      checkReq: (p) => {
        const ok = !!p.drink && !p.dubious;
        return { ok, note: ok ? 'Full 3-course meal with a Drink!' : 'Include a Main, Side, AND Drink with nothing burnt.' };
      },
      checkSci: (p) => ({ ok: hasContrast(p), note: hasContrast(p) ? 'Critic impressed — true contrast across your meal!' : 'Show both a physical change and a chemical change cleanly.' })
    }
  ];

  function plateFoodIds(p) {
    const s = new Set();
    if (!p) return s;
    (p.allParts || []).forEach(x => x && x.food && s.add(x.food.id));
    return s;
  }

  function hasContrast(p) {
    if (!p || p.dubious) return false;
    const types = (p.allParts || []).map(x => x.changeType);
    return types.includes('physical') && (types.includes('chemical') || types.includes('both'));
  }

  function generateOrderTicket(unlocked, avoidIds, ticketNum) {
    const fSet = new Set((unlocked.unlockedFoods || []).map(f => f.id));
    const sSet = new Set((unlocked.unlockedStations || []).map(s => s.id));
    const hSet = new Set((unlocked.unlockedHelpers || []).map(h => h.id));
    const eligible = TICKET_TEMPLATES.filter(t =>
      t.reqFoods.every(id => fSet.has(id)) &&
      t.reqStations.every(id => sSet.has(id)) &&
      t.reqHelpers.every(id => hSet.has(id))
    );
    const pool = eligible.length ? eligible : [TICKET_TEMPLATES[0]];
    const fresh = pool.filter(t => !(avoidIds || []).includes(t.id));
    const pickPool = fresh.length ? fresh : pool;
    const tpl = pickPool[Math.floor(Math.random() * pickPool.length)];
    const cust = tpl.kind === 'critic'
      ? CUSTOMERS.find(c => c.id === 'priya')
      : CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    return {
      uid: `ord_${Date.now()}_${ticketNum || Math.floor(Math.random() * 9999)}`,
      ticketNum: ticketNum || 1,
      templateId: tpl.id,
      kind: tpl.kind,
      shortTitle: tpl.shortTitle,
      requestText: tpl.text,
      aimId: tpl.aimId,
      customer: cust,
      createdAt: Date.now()
    };
  }

  function scoreOrderTicket(ticket, plate) {
    const tpl = TICKET_TEMPLATES.find(t => t.id === ticket.templateId) || TICKET_TEMPLATES[0];
    const req = tpl.checkReq(plate);
    const sci = tpl.checkSci(plate);
    const qualOk = !plate.dubious && plate.main && plate.main.stage !== 'raw';
    const stars = (req.ok ? 1 : 0) + (sci.ok ? 1 : 0) + (qualOk ? 1 : 0);
    const quote = stars === 3
      ? 'Spot on — that hit every mark! Best meal today!'
      : stars === 2
        ? 'Tasty work! Almost nailed everything on my ticket.'
        : stars === 1
          ? 'Thanks for trying — check the ticket note for next time!'
          : 'Ooh, not quite what I ordered… let’s check the kitchen science!';
    return {
      stars,
      maxStars: 3,
      req,
      sci,
      qual: { ok: qualOk, note: qualOk ? 'Cooked well (not raw or burnt)!' : (plate.dubious ? 'Over-cooked / dubious result.' : 'Still raw — cook it a little longer!') },
      quote
    };
  }

  function rankForShift(served, unservedCount) {
    const totalStars = (served || []).reduce((sum, r) => sum + (r.score ? r.score.stars : 0), 0);
    const totalPossible = Math.max(3, ((served || []).length + (unservedCount || 0)) * 3);
    const pct = totalStars / totalPossible;
    if (pct >= 0.85 && (served || []).length >= 1) return { title: 'Head Chef of the Secret Bistro', emoji: '🌟', totalStars, totalPossible, pct };
    if (pct >= 0.65) return { title: 'Sous Chef', emoji: '👨‍🍳', totalStars, totalPossible, pct };
    if (pct >= 0.40) return { title: 'Line Cook', emoji: '🔥', totalStars, totalPossible, pct };
    return { title: 'Apprentice Prep Cook', emoji: '⭐', totalStars, totalPossible, pct };
  }

  const FRIDGE_FOOD_IDS = ['egg', 'butter', 'cheese', 'tofu', 'burger', 'chicken', 'veggies', 'apple', 'berryice'];
  const PANTRY_FOOD_IDS = ['bread', 'potato', 'pancake', 'pizza', 'chocolate', 'sugar', 'fizzcup'];
  const FRIDGE_HELPER_IDS = ['lemon'];
  const PANTRY_HELPER_IDS = ['oil', 'salt', 'water', 'vinegar', 'soda', 'powder', 'yeast'];

  SC.bistroData = {
    STATIONS, PREPS, HELPERS, HEATS, TIMES, FOODS, CLUE_CHIPS, AIMS, DISCOVERIES,
    MAIN_BASE_IDS, MIXIN_IDS, SIDE_IDS, DRINK_IDS, DISH_LABELS,
    FRIDGE_FOOD_IDS, PANTRY_FOOD_IDS, FRIDGE_HELPER_IDS, PANTRY_HELPER_IDS,
    SHIFT_MODES, CUSTOMERS, TICKET_TEMPLATES,
    getFood, getStation, getPrep, getHelper, getHeat, getTime, getAim,
    getUnlocked, getMenuLists, computeDoneness, resolveMainRecipe,
    isFritterCombo, fritterDishName, helperFlavorBadge,
    simulatePiece, simulatePlate, evaluateInterview,
    generateOrderTicket, scoreOrderTicket, rankForShift
  };
})(typeof window !== 'undefined' ? window : globalThis);
