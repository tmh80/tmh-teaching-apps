/* ==========================================================================
   Case File: The Poisoned River — Grade 7/8 Glossary & MYP Year 3 CER Rubric
   Glossary auto-underlines first occurrence per card in light & noir modes.
   CER Rubric stays strictly behind Teacher Mode / Toddle AI Feedback only.
   Exposes window.RIV.glossaryData
   ========================================================================== */
(function (global) {
  'use strict';
  const RIV = global.RIV = global.RIV || {};

  const GLOSSARY = {
    'atom': 'The smallest unit of an element that keeps that element’s chemical properties.',
    'element': 'A pure substance made of only one kind of atom (for example, copper Cu or oxygen gas O₂).',
    'molecule': 'Two or more atoms chemically bonded together as a distinct particle.',
    'compound': 'A pure substance formed when two or more different elements chemically bond in a fixed ratio (like H₂O).',
    'pure substance': 'Matter made of only one kind of particle throughout (either one element or one compound).',
    'mixture': 'Two or more substances mixed together without chemical bonding, so they can be separated physically.',
    'homogeneous': 'A mixture with the same uniform look and composition everywhere, like a dissolved dye solution.',
    'heterogeneous': 'A mixture that is uneven, where separate parts or settled grains can be spotted.',
    'solution': 'A clear, homogeneous mixture where tiny solute particles dissolve completely and never settle out.',
    'solute': 'The substance that gets dissolved into a solvent (for example, green dye or salt).',
    'solvent': 'The substance (usually a liquid like water) that dissolves the solute.',
    'suspension': 'A cloudy heterogeneous mixture containing large insoluble particles that slowly settle at the bottom.',
    'colloid': 'A mixture with medium-sized particles that stay floating forever and scatter a light beam (Tyndall effect).',
    'Tyndall effect': 'The visible glowing light path seen when a laser beam scatters off medium colloid or unsettled suspension particles.',
    'alloy': 'A solid mixture of two or more metals (or carbon), such as brass (copper + zinc).',
    'solubility': 'The maximum mass (in grams) of a solute that can dissolve in 100 g of solvent at a given temperature.',
    'saturated': 'A solution holding the exact maximum mass of dissolved solute possible at that temperature.',
    'unsaturated': 'A solution holding less solute than the maximum limit, so more could still dissolve.',
    'solubility curve': 'A line graph showing how a solute’s maximum solubility changes with temperature.',
    'crystallization': 'Solid crystals forming out of a cooling solution when solubility drops below the mass dissolved.',
    'precipitate': 'Solid crystals or particles forming inside a liquid when cooled or mixed.',
    'filtration': 'Separating an insoluble solid (residue) from a liquid or solution (filtrate) using filter paper.',
    'filtrate': 'The clear liquid or dissolved solution that passes safely through filter paper.',
    'residue': 'The trapped insoluble solid grains left behind on top of filter paper.',
    'evaporation': 'Separating a dissolved solid from liquid water by heating until liquid turns to gas and escapes.',
    'condensation': 'Gas cooling back into a liquid when it meets a cool surface.',
    'distillation': 'Separating two substances by boiling the liquid into gas and condensing the pure distillate back into liquid.',
    'distillate': 'The pure condensed liquid collected after boiling and condensation during distillation.',
    'magnetism': 'Using a magnet to pull magnetic metals (iron, steel, nickel) out of a mixture.',
    'chromatography': 'Separating dissolved dyes in a mixture because different pigments travel up paper at different speeds.',
    'chromatogram': 'The finished chromatography strip displaying separated dye spots at their different heights.',
    'solvent front': 'The furthest line reached by the moving solvent (water) on a chromatography strip.',
    'retention factor': 'Rf value: distance travelled by a dye spot divided by distance travelled by the solvent front (always 0 to 1).',
    'Rf': 'Retention factor = spot distance ÷ solvent front distance; unique to each pigment in the same solvent.',
    'diffusion': 'The net spreading out of particles from high concentration to low concentration through random collisions.',
    'turbidity': 'How cloudy or muddy water is, measured in NTU (Nephelometric Turbidity Units).',
    'NTU': 'Nephelometric Turbidity Units — lower NTU means clearer water with fewer suspended particles.',
    'ppm': 'Parts per million — concentration of a dissolved substance; pure safe drinking water needs very low dye ppm.',
    'activated carbon': 'Porous charcoal grains whose massive surface area traps dissolved organic dye molecules.',
    'adsorption': 'Molecules sticking tightly onto the surface of another solid material, like dye onto activated carbon.',
    'desalination': 'Removing dissolved salts and pollutants from water using distillation or reverse osmosis.',
    'independent variable': 'The one factor the investigator deliberately changes between test conditions.',
    'dependent variable': 'The factor measured as the outcome during an investigation.',
    'control variable': 'Any factor kept constant so only the independent variable affects the result.',
    'drift': 'Unwanted change in a control variable during an experiment (such as temperature slipping up or down).',
    'line of best fit': 'A straight line or smooth curve drawn through scatter points to show the overall trend.',
    'anomaly': 'An outlier data point that falls well outside the main pattern.',
    'SDG 6': 'UN Sustainable Development Goal 6: Clean Water and Sanitation for everyone.',
    'claim': 'A clear scientific conclusion that answers the investigation question.',
    'evidence': 'Specific measurements or observations (with units) that support a claim.',
    'reasoning': 'The chemistry rule explaining why the evidence proves the claim.'
  };

  /* Strictly for Teacher Page & Toddle AI Feedback Text (MYP Year 3 Sciences 1–8) */
  const CER_RUBRIC_G78 = {
    '1–2': 'States a partial claim with minimal or incorrect data; lacks scientific reasoning.',
    '3–4': 'States a clear claim supported by at least one piece of data with units; outlines a basic scientific principle.',
    '5–6': 'States a precise claim supported by 2+ pieces of specific data with units (citing sources). Explains the underlying particle/chemical mechanism clearly.',
    '7–8': 'Comprehensive claim synthesized from multiple data sets with units. Thoroughly explains the chemical mechanism and addresses a limitation, anomaly, or alternative explanation.'
  };

  RIV.glossaryData = { GLOSSARY, CER_RUBRIC_G78 };
})(window);
