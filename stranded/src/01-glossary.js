/* ==========================================================================
   Stranded — Grade 6 Chemistry Glossary, Misconceptions & Band Rubric
   Grade 6 rule: Beginning / Developing / Proficient / Mastering everywhere
   (both student and teacher facing — zero numeric out-of-8 grades).
   ========================================================================== */
(function (global) {
  'use strict';
  const STR = global.STR = global.STR || {};

  const GLOSSARY = {
    'matter': 'Anything that has mass and takes up space, including solids, liquids, and gases.',
    'solid': 'A state of matter with a fixed shape and volume where particles are packed tightly and vibrate in place.',
    'liquid': 'A state of matter that flows to fit the bottom of its container, with particles close together sliding past one another.',
    'gas': 'A state of matter that spreads out to fill all available space, with particles far apart moving very fast.',
    'volume': 'The amount of 3D space that a solid, liquid, or gas takes up (measured in mL or cm³).',
    'particle': 'An invisibly tiny piece of matter; everything around you is made of moving particles.',
    'particle theory': 'The scientific model explaining that all matter is made of tiny moving particles with spaces between them.',
    'vibrate': 'To shake back and forth in place, like particles locked inside a solid.',
    'melt': 'When a solid warms up enough for its particles to break out of fixed rows and slide as a liquid.',
    'melting point': 'The exact temperature at which a solid melts into a liquid (0 °C for pure water ice).',
    'freeze': 'When a liquid cools down so its particles slow down and lock back into a solid.',
    'evaporate': 'When particles at the surface of a liquid escape into the air as a gas.',
    'condense': 'When a gas cools down and turns back into liquid droplets on a cooler surface.',
    'boil': 'When a liquid is hot enough that gas bubbles form right through the whole liquid (100 °C for pure water).',
    'boiling point': 'The exact temperature at which bubbles boil throughout a liquid (100 °C for pure water).',
    'mean': 'Another word for average: add up all your repeat trial measurements and divide by how many trials you ran.',
    'heating curve': 'A temperature-versus-time graph showing how a substance warms up and stays flat during melting or boiling.',
    'plateau': 'A flat horizontal section on a heating curve where heat energy breaks bonds between particles instead of raising temperature.',
    'heat energy': 'Thermal energy added to or removed from matter that changes how fast its particles move.',
    'temperature': 'A measurement in degrees Celsius (°C) of how hot something is, linked to the average speed of its particles.',
    'reversible': 'A change that can be undone back to the original substance, such as melting and re-freezing chocolate or wax.',
    'irreversible': 'A change that cannot easily be turned back into the starting materials because new substances were made.',
    'physical change': 'A change in state, shape, or mixing that does not create a new substance (often reversible).',
    'chemical change': 'A change where particles rearrange into brand-new substances, often showing colour change, gas, heat, or burning.',
    'dissolve': 'When a solid mixes completely into a liquid so its particles spread out evenly between the liquid particles.',
    'solute': 'The substance that dissolves into a liquid (for example, salt in seawater).',
    'solvent': 'The liquid that dissolves another substance (for example, water in seawater).',
    'solution': 'A clear mixture formed when a solute dissolves evenly inside a solvent.',
    'mixture': 'Two or more substances mixed together without chemically joining; they can be separated physically.',
    'solar still': 'A sunlit device that evaporates salty or dirty water and condenses pure fresh water droplets on a cool cover.',
    'salt pan': 'A shallow tray where seawater evaporates in the sun, leaving solid salt crystals behind.',
    'mould': 'A hollow container used to shape melted liquid wax or metal as it cools and solidifies. (In the US, spelled mold.)',
    'recycling': 'Melting or reshaping used materials into new objects through physical change instead of throwing them away.',
    'reactant': 'A starting substance before a chemical reaction takes place.',
    'product': 'A new substance made during a chemical reaction.',
    'chemical reaction': 'A process where reactants rearrange their particles to form new products.',
    'char': 'To burn a substance partially into black carbon (an irreversible chemical change).',
    'combustion': 'Burning a fuel with oxygen to release heat and light, producing ash, smoke, and gases.',
    'rust': 'Flaky orange iron oxide formed slowly when iron reacts chemically with oxygen and water.',
    'carbon dioxide': 'A colourless gas (CO₂) produced when baking soda reacts with acid or when wood burns.',
    'independent variable': 'The one factor you deliberately change in a fair test.',
    'dependent variable': 'The factor you measure to see the effect of your change.',
    'control variable': 'A factor kept exactly the same in every trial so the test stays fair.',
    'fair test': 'An experiment where only one independent variable changes while all control variables stay the same.',
    'prediction': 'A scientific forecast saying what you think will happen and why before testing.',
    'evidence': 'Observations or measurements with units used to support a scientific claim.',
    'claim': 'A clear statement answering an investigation question.',
    'reasoning': 'The science rule or particle explanation linking your evidence to your claim.',
    'surface area': 'The total exposed area on the top or outside of an object or dish.',
    'evaporation rate': 'How much liquid turns into vapour in a set amount of time (for example, mL per minute).',
    'limitation': 'Something in a method or setup that makes measurements less accurate or harder to control.',
    'improvement': 'A specific change to a method that reduces errors or keeps control variables steadier.'
  };

  const MISCONCEPTIONS = [
    { id: 'm_melt_chem', name: 'Melting is a chemical change because the shape changed', chapters: [0, 1, 2, 7] },
    { id: 'm_part_melt', name: 'Particles themselves melt, swell, or change colour when heated', chapters: [0, 2, 7] },
    { id: 'm_salt_vanish', name: 'Dissolving makes salt or sugar vanish forever', chapters: [3, 7] },
    { id: 'm_evap_gone', name: 'Evaporated water is destroyed instead of turning into gas particles', chapters: [3, 6] },
    { id: 'm_all_heat_chem', name: 'All changes caused by heating are irreversible chemical changes', chapters: [0, 1, 4, 7] },
    { id: 'm_rust_dirt', name: 'Rust is just wet dirt sitting on metal rather than a new substance', chapters: [4, 7] },
    { id: 'm_bubbles_boil', name: 'All bubbles in a mixture mean the liquid is boiling', chapters: [5, 7] },
    { id: 'm_two_vars', name: 'Changing two variables at once saves time and still gives a valid conclusion', chapters: [5, 6] }
  ];

  // Grade 6 Achievement Bands (used consistently across student AND teacher views)
  const BAND_RUBRIC = {
    Beginning: 'States simple ideas with partial or missing observations. Needs prompts to link particle rules or physical/chemical signs.',
    Developing: 'States a clear claim or answer supported by one observation or number. Attempts a basic science link between particle motion and change.',
    Proficient: 'Makes accurate claims supported by specific measurements with units. Explains particle spacing, speed, or new substances clearly.',
    Mastering: 'Synthesises multiple observations and data points with units. Thoroughly applies particle theory and distinguishes physical vs. chemical changes, including fair-test limits.'
  };

  STR.data = { GLOSSARY, MISCONCEPTIONS, BAND_RUBRIC };
})(window);
