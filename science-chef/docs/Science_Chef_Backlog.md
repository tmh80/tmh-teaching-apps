# Science Chef Academy — Session 2 & Session 3 Backlog

## Completed in Session 1
- Archived *Stranded* shell into `stranded-g78/` (with `Stranded_Brief.md` & `Stranded_Backlog.md` for MYP Year 3 Separating Mixtures).
- Generated & PIL-sliced all 26 cartoon WebP assets (~359 KB) with diverse Chef Pat & Sous-Chef Pip, Kitchen Map, 6 Apron Badges, and 12 kitchen props.
- Upgraded `shared/particle-engine.js` with Attraction Pull-Lines, Speed Trails, Empty-Space Tap Probe, Squish Plunger, and 11 kitchen substances.
- Synced 11-type `shared/shell-questions.js`, `shared/shell-worksheet.js`, and `shared/shell-teacher.js`.
- Built `science-chef/build.js`, cartoon theme CSS, Home Map + Badge Shelf, **Class 1 (The Pantry)**, Explore Kitchen Sandbox, Worksheet PDFs, and Teacher Page (code `CHEF`).

## Next: Session 2 (Start in a Fresh Chat)
Build **Classes 2–6** (each ~25 min, `Learn → Challenge → Check`, setting `ready: true` in `01-content-data.js` and registering in `build.js`):
1. `src/12-class2-stove.js` — **Class 2 · At the Stove: Heat, Speed & Changing State** (Stage 1→2 scaffolding; melting butter, freezing, boiling water, simple flat-step heating curve; `data-to-text` ↔ `text-to-data` via `graph-pick` + `sketch`).
2. `src/13-class3-mixing.js` — **Class 3 · The Mixing Bowl: Dissolving & Physical Changes** (Stage 2 guided fading — predict before peeking; digital kitchen scale reading table proving mass stays the same; busting M4 & M8).
3. `src/14-class4-grill.js` — **Class 4 · The Grill & Oven: What Makes a Chemical Change?** (Stage 2; side-by-side butter vs. egg & dye vs. toast; Heat & Air triggers; kitchen food-waste mini-article + scaffolded CER via `WAB.literacy`).
4. `src/15-class5-fizz.js` — **Class 5 · The Fizz Lab: Baking Soda, Baking Powder & Cold Reactions** (Stage 3 student-built particle cards; baking soda vs. baking powder with water vs. sour liquid — stove OFF; optional Yeast dough stretch; variable tagging).
5. `src/16-class6-test-kitchen.js` — **Class 6 · The Test Kitchen: Fair-Test Cook-Off & Graduation** (Stage 4 independent; 3-trial pancake/fizz fair test, mean calculation, drag-to-plot graph, Challenge Level CER, Head Science Chef trophy badge).
6. Run `node science-chef/build.js`, validate all 6 Checks with `shared/check-plan.js`, run Grade 6 readability/jargon audit, and run Playwright smoke test across all 6 classes.

## After That: Session 3 (Start in a Fresh Chat)
1. Build **The Test Kitchen Workshop** (`src/22-workshop-builders.js`):
   - Builder 1: Particle Box Builder (Build Tasks 1 & 2 with live checks).
   - Builder 2: Kitchen Reaction Station (Build Tasks 3 & 4 — Baking Soda vs. Baking Powder Showdown & Heat Trap Detective).
   - Builder 3: Open Kitchen Investigation (`shared/table-graph-maker.js`, 3-tier research questions including Yeast temperature stretch, 2-page auto-zoom Evidence Worksheet).
2. Wire Build Tasks into Teacher Page + Build Sheet PDFs (`student`, `blank`, `key`).
3. Run build-task feasibility script, full Playwright multi-viewport playthrough (desktop/iPad/phone, draggable pop-ups, mouse + touch), generate static Toddle PDFs & zip (`make-worksheets.js`), and perform the "Confused Grade 6 Student" independent-use QA pass.
