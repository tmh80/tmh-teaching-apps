# Science Chef Academy — Session 3 Backlog & Handoff

## Completed in Session 1
- Archived *Stranded* shell into `stranded-g78/` (with `Stranded_Brief.md` & `Stranded_Backlog.md` for MYP Year 3 Separating Mixtures).
- Generated & PIL-sliced all 26 cartoon WebP assets (~359 KB) with diverse Chef Pat & Sous-Chef Pip, Kitchen Map, 6 Apron Badges, and 12 kitchen props.
- Upgraded `shared/particle-engine.js` with Attraction Pull-Lines, Speed Trails, Empty-Space Tap Probe, Squish Plunger, and 11 kitchen substances.
- Synced 11-type `shared/shell-questions.js`, `shared/shell-worksheet.js`, and `shared/shell-teacher.js`.
- Built `science-chef/build.js`, cartoon theme CSS, Home Map + Badge Shelf, **Class 1 (The Pantry)**, Explore Kitchen Sandbox, Worksheet PDFs, and Teacher Page (code `CHEF`).

## Completed in Session 2
- Built all remaining 5 Academy Classes (all `ready: true`, wired into `build.js`, Home Map, Badge Shelf, Worksheets, and Teacher Page):
  1. `src/12-class2-stove.js` — **Class 2 · At the Stove** (Stage 1→2; melt/re-freeze butter, boil/evaporate, cool-lid condense, live flat-step heating curve, interactive Sketch-the-Curve Challenge, 6-question Check).
  2. `src/13-class3-mixing.js` — **Class 3 · The Mixing Bowl** (Stage 2 guided fading; predict before peeking, student-typed Digital Kitchen Scale table, colour/shape traps, salt recovery evaporation, Scale Detective Challenge, 6-question Check).
  3. `src/14-class4-grill.js` — **Class 4 · The Grill & Oven** (Stage 2; side-by-side Butter vs. Egg heat+cool showdown, toast clues vs. traps, cut-apple air trigger, In-App Food-Waste Mini-Article via `WAB.literacy`, Scaffolded CER Challenge, 6-question Check).
  4. `src/15-class5-fizz.js` — **Class 5 · The Fizz Lab** (Stage 3 student-built particle cards; Baking Soda vs. Baking Powder with stove OFF at 22 °C, student-built before/after model compared to X-Ray Lens, optional Yeast Dough stretch at 6/35/75 °C, Variable-Tagging Challenge, 6-question Check).
  5. `src/16-class6-test-kitchen.js` — **Class 6 · The Test Kitchen** (Stage 4 independent; fair-test planner, 3-trial Pancake Rise Cook-Off + student-typed Mean table, interactive Drag-to-Plot Bar Graph with worksheet PNG export, Graduation CER Challenge, Head Science Chef Trophy, 7-question Check).
- Validated all 6 Checks (37 questions total) with `node shared/check-plan.js` (**PASS, 0 errors, 0 warnings**), ran Grade 6 readability/jargon audit (**0 hits**), and ran full Playwright suite (`tests/test_session2_all_classes.py`) across all 6 classes, worksheets, Teacher Page, and desktop/iPad/phone viewports (**100% pass, 0 console errors, 0 external requests**).

## Next: Session 3 (Start in a Fresh Chat)
1. Build **The Test Kitchen Workshop** (`src/22-workshop-builders.js`, linked from Home & Top Bar, unlocking alongside Explore after Class 1 with "Open it anyway"):
   - **Builder 1: Particle Box Builder** (drag/tune Heat & Attraction, Empty-Space check; Build Task 1 *"Build a Melting Ice Cube"* & Build Task 2 *"Prove Empty Space & Dissolving"* with live green/grey checks + model build + rubric).
   - **Builder 2: Kitchen Reaction Station** (pick any 2 ingredients + trigger Heat/Cool/Mix/Air with cartoon food + live X-Ray Lens; Build Task 3 *"Baking Soda vs. Baking Powder Showdown"* & Build Task 4 *"Heat Trap Detective"* with live checks).
   - **Builder 3: Open Kitchen Investigation** (`shared/table-graph-maker.js`, 3-tier open research questions — Foundation sugar/temp, Extension baking soda vs. powder rise, Mastery yeast temp stretch — 1-at-a-time tips, up to 5 pieces of evidence, 2-page auto-zoom Evidence Worksheet).
2. Wire all 4 Build Tasks into the Teacher Page (`shell-teacher.js`), Build Sheet PDFs (`student`, `blank`, `key`), and marking schemes.
3. Run build-task feasibility script (verify every live check passes for a valid build and stays grey for a wrong build).
4. Run full Playwright multi-viewport QA (desktop/iPad/phone, draggable pop-ups with mouse + touch, tiled contact sheet screenshot review) + generate static Toddle PDFs & zip (`make-worksheets.js`: Blank Template, Answer Key, Marking Scheme per class & build task + merged Answer Key PDF + AI feedback `.txt`), checking PDF page counts and visual layout.
5. Run the **"Confused Grade 6 Student"** independent-use QA pass (fresh perspective check for clarity, hints, wording, and zero dead ends), fix any polish items, commit, and deliver final `Science-Chef-offline.html` + `worksheets/` Toddle zip.
