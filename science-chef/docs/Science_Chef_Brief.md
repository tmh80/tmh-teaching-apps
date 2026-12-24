# Science Chef Academy — Build Brief & Session Handoff

## What It Is
*Science Chef Academy* is a self-contained offline Grade 6 Chemistry simulation (**Chemistry in the Kitchen**) built for Tom's WAB MYP Year 1 classes. Students train with **Chef Pat** (tanned South Asian/Middle Eastern head chef) and **Sous-Chef Pip** (paler ethnically ambiguous boy sidekick with X-Ray Goggles) across 6 kitchen classes to earn 6 cartoon Apron Badges.

- **Teacher Code:** `CHEF` (case-insensitive)
- **Deliverable:** `science-chef/Science-Chef-offline.html` (zero external requests, packed with 26 WebP cartoon assets)
- **Rebuild Command:** `node science-chef/build.js` (syntax-checks every shared + src JS file and packs `assets/*.webp` into `window.SC_ART` at build time)

## File Structure
- `assets/` — 26 compressed cartoon WebP images (~359 KB total):
  - Backdrops: `hero-kitchen`, `kitchen-map`
  - Portraits: `pat-happy`, `pat-think`, `pip-goggles`, `pip-cheer`
  - Badges & icons: `badge-pantry`, `badge-stove`, `badge-mixing`, `badge-grill`, `badge-fizz`, `badge-test`, `icon-goggles`, `badge-grad`
  - Kitchen props: `prop-butter-solid`, `prop-butter-melted`, `prop-ice-glass`, `prop-boiling-pot`, `prop-sugar-bowl`, `prop-egg-raw`, `prop-egg-cooked`, `prop-toast`, `prop-lemon-vinegar`, `prop-baking-powders`, `prop-apple-halves`, `prop-yeast-dough`
- `src/science-chef.css` — *Bob's Burgers*-inspired warm cartoon diner theme + responsive desktop/iPad/phone layout + print CSS.
- `src/body.html` — Top bar + view containers (`#view-home`, `#view-class`, `#view-explore`, `#view-teacher`).
- `src/01-content-data.js` — Grade 6 Glossary (~44 terms), 8 Misconceptions (`M1–M8`), 5 Particle Rules, `CLASSES_META` (6 classes with Kitchen Map hotspot coords), and Key Idea widgets (`SC.ui.speechHTML`, `renderTapSentence`, `renderKeyIdeaPopout`, `renderKeyWordGap`).
- `src/11-class1-pantry.js` — Complete Class 1 (*The Pantry*, Stage 1 full scaffolding, 4 Learn cards + 4-item Challenge + 6-question WAB Check).
- `src/20-explore-sandbox.js` — Free X-Ray Kitchen Sandbox covering all 11 kitchen substances + Attraction Pull-Lines + Speed Trails + Empty-Space Tap Probe + Squish Plunger.
- `src/30-app.js` — Main app controller wiring `../shared/` modules + `window.__chef` debug hook.
- `docs/Science_Chef_Plan.md`, `docs/Science_Chef_Brief.md`, `docs/Science_Chef_Backlog.md`.

## Upgraded Shared Particle Engine (`../shared/particle-engine.js`)
Supports all Science Chef kitchen substances (`water`, `butter`, `air_gas`, `sugar_water`, `cooking_egg`, `bread_toast`, `apple_air`, `baking_soda_water`, `baking_soda_sour`, `baking_powder_water`, `yeast_dough`) plus Grade 6 scaffolding APIs:
- `setShowAttractions(bool)` — golden/blue magnet pull-lines
- `setShowSpeedTrails(bool)` — wiggle brackets on solids + speed trails on liquids/gases
- `setEmptySpaceProbe(bool)` & `triggerProbeAt(x, y)` — interactive tap-the-gap probe
- `setPlunger(0..1)` — Squish Plunger test (compresses gas, bounces off solid/liquid)
- `setDry(bool)` — wrap/lemon protection on `apple_air`
- `triggerReaction()` — triggers stirring/mixing/fizz/yeast

## Debug Hook (`window.__chef` on `dist/test.html`)
`store`, `identity`, `scaffold`, `journal`, `openView(view, classId)`, `openWorksheet(mode)`, `getSections()`, `validatePlan()`, `getActiveEngine()`.

## What Must Not Break
- Grade 6 Language Charter (short 8–15 word sentences, everyday words first, no heavy acid/base pH chemistry — use "sour liquid + baking soda" & "baking powder already has its dry sour partner packed inside").
- Progressive particle scaffolding removal across Classes 1 → 6 (Stage 1 full → Stage 2 guided fading → Stage 3 student-built → Stage 4 independent).
- Zero external network requests; `assets/*.webp` kept out of JS source files and inlined only by `build.js`.
- `node shared/check-plan.js` passing with 0 errors on every class Check; MYP Year 1 strands teacher-only (never visible on student screens or student worksheets); STATED bullet-point AI feedback format.
