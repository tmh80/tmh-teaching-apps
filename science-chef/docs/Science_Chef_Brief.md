# Science Chef Academy — Build Brief & Session Handoff

## What It Is
*Science Chef Academy* is a self-contained offline Grade 6 Chemistry simulation (**Chemistry in the Kitchen**) built for Tom's WAB MYP Year 1 classes. Students train with **Chef Pat** (tanned South Asian/Middle Eastern head chef) and **Sous-Chef Pip** (paler ethnically ambiguous boy sidekick with X-Ray Goggles) across 6 kitchen classes to earn 6 cartoon Apron Badges and graduate as Head Science Chef.

- **Teacher Code:** `CHEF` (case-insensitive)
- **Deliverable:** `science-chef/Science-Chef-offline.html` (~1,058 KB, zero external requests, packed with 27 WebP cartoon assets)
- **Rebuild Command:** `node science-chef/build.js` (syntax-checks every shared + src JS file and packs `assets/*.webp` into `window.SC_ART` at build time)
- **Automated Test Command:** `python3 science-chef/tests/test_session2_all_classes.py`

## File Structure
- `assets/` — 27 compressed cartoon WebP images (~372 KB total):
  - Backdrops: `hero-kitchen`, `kitchen-map`
  - Portraits: `pat-happy`, `pat-think`, `pip-goggles`, `pip-cheer`
  - Badges & icons: `badge-pantry`, `badge-stove`, `badge-mixing`, `badge-grill`, `badge-fizz`, `badge-test`, `icon-goggles`, `badge-grad`
  - Kitchen props: `prop-butter-solid`, `prop-butter-melted`, `prop-ice-glass`, `prop-boiling-pot`, `prop-sugar-bowl`, `prop-egg-raw`, `prop-egg-cooked`, `prop-toast`, `prop-lemon-vinegar`, `prop-baking-powders`, `prop-apple-halves`, `prop-yeast-dough`, `prop-air-bag`
- `src/science-chef.css` — *Bob's Burgers*-inspired warm cartoon diner theme + responsive desktop/iPad/phone layout + print CSS.
- `src/body.html` — Top bar + view containers (`#view-home`, `#view-class`, `#view-explore`, `#view-teacher`).
- `src/01-content-data.js` — Grade 6 Glossary (~44 terms), 8 Misconceptions (`M1–M8`), 5 Particle Rules, `CLASSES_META` (all 6 classes `ready: true` with Kitchen Map hotspot coords), and Key Idea widgets (`SC.ui.speechHTML`, `renderTapSentence`, `renderKeyIdeaPopout`, `renderKeyWordGap`).
- `src/11-class1-pantry.js` — **Class 1 · The Pantry** (Stage 1 full scaffolding, 4 Learn cards + 4-item Challenge + 6-question WAB Check).
- `src/12-class2-stove.js` — **Class 2 · At the Stove** (Stage 1→2 scaffolding: butter melt/re-freeze, boil/evaporate, cool-lid condense, live flat-step heating curve + interactive Sketch-the-Curve Challenge + 6-question Check).
- `src/13-class3-mixing.js` — **Class 3 · The Mixing Bowl** (Stage 2 guided fading: predict before peeking at sugar dissolving, student-typed Digital Kitchen Scale reading table, food-dye/mould/chopping traps, salt recovery evaporation + Scale Detective Challenge + 6-question Check).
- `src/14-class4-grill.js` — **Class 4 · The Grill & Oven** (Stage 2: side-by-side Butter vs. Egg heat+cool showdown, toast clues vs. traps, cut-apple air trigger + In-App Food-Waste Mini-Article via `WAB.literacy` + Scaffolded CER Builder Challenge + 6-question Check).
- `src/15-class5-fizz.js` — **Class 5 · The Fizz Lab** (Stage 3 student-built particle cards: Baking Soda vs. Baking Powder with stove OFF at 22 °C, student-built before/after model compared to X-Ray Lens, optional Yeast Dough stretch at 6/35/75 °C, Variable-Tagging Challenge + 6-question Check).
- `src/16-class6-test-kitchen.js` — **Class 6 · The Test Kitchen** (Stage 4 independent: fair-test planner, 3-trial Pancake Rise Cook-Off + student-typed Mean table, interactive Drag-to-Plot Bar Graph with worksheet PNG export, Graduation CER Challenge, Head Science Chef Trophy + 7-question Check).
- `src/20-explore-sandbox.js` — Free X-Ray Kitchen Sandbox covering all 11 kitchen substances + Attraction Pull-Lines + Speed Trails + Empty-Space Tap Probe + Squish Plunger.
- `src/30-app.js` — Main app controller wiring `../shared/` modules, per-class stamp navigation, CER/Article/Bar Graph worksheet exports, Teacher Page (all 6 classes), and `window.__chef` debug hook.
- `tests/test_session2_all_classes.py` — End-to-end Playwright + `shared/check-plan.js` verification suite.
- `docs/Science_Chef_Plan.md`, `docs/Science_Chef_Brief.md`, `docs/Science_Chef_Backlog.md`.

## Upgraded Shared Particle Engine (`../shared/particle-engine.js`)
Supports all Science Chef kitchen substances (`water`, `butter`, `air_gas`, `sugar_water`, `cooking_egg`, `bread_toast`, `apple_air`, `baking_soda_water`, `baking_soda_sour`, `baking_powder_water`, `yeast_dough`, `seawater`) plus Grade 6 scaffolding APIs:
- `setShowAttractions(bool)` — golden/blue magnet pull-lines
- `setShowSpeedTrails(bool)` — wiggle brackets on solids + speed trails on liquids/gases
- `setEmptySpaceProbe(bool)` & `triggerProbeAt(x, y)` — interactive tap-the-gap probe
- `setPlunger(0..1)` — Squish Plunger test (compresses gas, bounces off solid/liquid)
- `setDry(bool)` — wrap/lemon protection on `apple_air`
- `setCondenser(bool)` / `condenser: true` — cool-lid condensing on `water`
- `triggerReaction()` — triggers stirring/mixing/fizz/yeast

## Debug Hook (`window.__chef` on `dist/test.html`)
`store`, `identity`, `scaffold`, `journal`, `openView(view, classId)`, `openWorksheet(mode, classId)`, `getSections()`, `validatePlan()`, `getActiveEngine()`.

## What Must Not Break
- Grade 6 Language Charter (short 8–15 word sentences, everyday words first, zero adult jargon — no pH/acid/base/thermal energy/kinetic energy/plateau/oxidation/combustion; use "sour liquid + baking soda" & "baking powder already has its dry sour partner packed inside").
- Progressive particle scaffolding removal across Classes 1 → 6 (Stage 1 full → Stage 2 guided fading → Stage 3 student-built → Stage 4 independent).
- Zero external network requests; `assets/*.webp` kept out of JS source files and inlined only by `build.js`.
- `node shared/check-plan.js` passing with 0 errors and 0 warnings across all 6 class Checks; MYP Year 1 strands teacher-only (never visible on student screens or student/blank worksheets); STATED bullet-point AI feedback format.
