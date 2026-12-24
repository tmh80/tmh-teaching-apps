# Science Chef Academy — Build Brief & Release Reference

## What It Is
*Science Chef Academy* is a self-contained offline Grade 6 Chemistry simulation (**Chemistry in the Kitchen**) built for Tom's WAB MYP Year 1 classes. Students train with **Chef Pat** (tanned South Asian/Middle Eastern head chef) and **Sous-Chef Pip** (paler ethnically ambiguous boy sidekick with X-Ray Goggles) across **6 kitchen classes**, **Explore Kitchen**, and **The Test Kitchen Workshop** (3 open builders, 4 live-checked Build Tasks, and Open Kitchen Investigations with a Table & Graph Maker) to earn 6 cartoon Apron Badges and graduate as Head Science Chef.

- **Teacher Code:** `CHEF` (case-insensitive)
- **Deliverable (Toddle HTML):** `science-chef/Science-Chef-offline.html` (~1,289 KB, zero external requests, packed with 27 WebP cartoon assets)
- **Deliverable (Toddle PDFs & Zip):** `science-chef/worksheets/Science-Chef-Toddle-files.zip` (10 folders for Classes 1–6 & Build Tasks 1–4, each with `1-Blank-Template.pdf`, `2-Answer-Key.pdf`, `3-Marking-Scheme.pdf`, `AI-feedback-instructions.txt`, plus merged `All-Answer-Keys.pdf` and `All-AI-Feedback-Instructions.txt`)
- **Rebuild Command:** `node science-chef/build.js` (syntax-checks every shared + src JS file, wraps `shared/table-graph-maker.js`, and packs `assets/*.webp` into `window.SC_ART` at build time)
- **Generate Toddle PDFs & Zip:** `node science-chef/make-worksheets.js`
- **Automated Test Commands:**
  - `node science-chef/tests/check_build_tasks.js` (Build Task feasibility, calibrated investigation science models, Grade 6 language charter audit)
  - `python3 science-chef/tests/test_session2_all_classes.py` (Classes 1–6 + `shared/check-plan.js` 0 errors / 0 warnings)
  - `python3 science-chef/tests/test_session3_workshop_qa.py` (Workshop builders, 4 Build Tasks, worst-case 2-page Evidence PDF, Teacher Page, draggable pop-ups, multi-viewport Desktop/iPad/Phone + tiled contact sheet)

## File Structure
- `assets/` — 27 compressed cartoon WebP images (~372 KB total):
  - Backdrops: `hero-kitchen`, `kitchen-map`
  - Portraits: `pat-happy`, `pat-think`, `pip-goggles`, `pip-cheer`
  - Badges & icons: `badge-pantry`, `badge-stove`, `badge-mixing`, `badge-grill`, `badge-fizz`, `badge-test`, `icon-goggles`, `badge-grad`
  - Kitchen props: `prop-butter-solid`, `prop-butter-melted`, `prop-ice-glass`, `prop-boiling-pot`, `prop-sugar-bowl`, `prop-egg-raw`, `prop-egg-cooked`, `prop-toast`, `prop-lemon-vinegar`, `prop-baking-powders`, `prop-apple-halves`, `prop-yeast-dough`, `prop-air-bag`
- `src/science-chef.css` — *Bob's Burgers*-inspired warm cartoon diner theme + responsive desktop/iPad/phone layout + Workshop/Graph Maker/2-page Evidence Sheet print CSS.
- `src/body.html` — Top bar (Home, Explore, Workshop, How it works, Journal, Save my work, For teachers) + view containers (`#view-home`, `#view-class`, `#view-explore`, `#view-workshop`, `#view-teacher`).
- `src/01-content-data.js` — Grade 6 Glossary (48 terms), 8 Misconceptions (`M1–M8`), 5 Particle Rules, `CLASSES_META` (all 6 classes `ready: true` with Kitchen Map hotspot coords), and Key Idea widgets (`SC.ui.speechHTML`, `renderTapSentence`, `renderKeyIdeaPopout`, `renderKeyWordGap`).
- `src/11-class1-pantry.js` through `src/16-class6-test-kitchen.js` — All 6 Academy Classes (progressive particle scaffolding Stage 1 → Stage 4, 37 total Check questions passing `shared/check-plan.js`).
- `src/20-explore-sandbox.js` — Free X-Ray Kitchen Sandbox covering all 11 kitchen substances + Attraction Pull-Lines + Speed Trails + Empty-Space Tap Probe + Squish Plunger.
- `src/22-workshop-builders.js` — **The Test Kitchen Workshop**:
  - **Builder 1: Particle Box Builder** (drag particles, tap contextual action menu, Heat/Pull/Plunger sliders + typed boxes, Empty-Space Tap Probe; **Build Task 1: Build a Melting Ice Cube** & **Build Task 2: Prove Empty Space & Dissolving**).
  - **Builder 2: Kitchen Reaction Station** (14 kitchen ingredients + 4 triggers + cartoon food + live X-Ray Lens + Cool Back Down undo test; **Build Task 3: Baking Soda vs. Baking Powder Showdown** & **Build Task 4: Heat Trap Detective**).
  - **Builder 3: Open Kitchen Investigation** (3-tier open research questions 🌱/🔭/🚀, 3 calibrated experiment stations + 📷 Screenshots, Journal with 1-at-a-time Tips + `shared/table-graph-maker.js` drag-to-plot Scatter/Bar Graph Maker, live word/key-word chips, 2-page auto-zoom Evidence Worksheet).
  - Build Sheet PDFs (`student`, `blank`, `key`) with unfinished-items pre-export checklist modal.
- `src/30-app.js` — Main app controller wiring `../shared/` modules, context-aware `Save my work`, Workshop/Explore unlock + reminder banner, Teacher Page (6 Classes + 4 Build Tasks + Marking Schemes), and `window.__chef` debug hook.
- `make-worksheets.js` — Static Toddle PDFs + merged `All-Answer-Keys.pdf` + `Science-Chef-Toddle-files.zip` generator.
- `worksheets/` — Pre-generated Toddle folders (Classes 1–6 + Build Tasks 1–4), `All-Answer-Keys.pdf`, `All-AI-Feedback-Instructions.txt`, `READ ME.txt`, and `Science-Chef-Toddle-files.zip`.
- `tests/` — `check_build_tasks.js`, `test_session2_all_classes.py`, `test_session3_workshop_qa.py`.

## Debug Hooks (on `dist/test.html`)
- `window.__chef`: `store`, `identity`, `scaffold`, `journal`, `openView(view, classId)`, `switchWorkshopTab(tab)`, `openWorksheet(mode, classId)`, `openBuildSheet(taskId, mode)`, `openMarkingScheme(ptype, id)`, `getSections()`, `getBuildTasks()`, `buildAIFeedbackText(secs, tasks)`, `buildMarkingSchemeText(item, isTask)`, `validatePlan()`, `getActiveEngine()`.
- Dedicated Workshop builder hooks: `window.__wsParticleBox`, `window.__wsReactionStation`, `window.__wsInvestigation`.

## What Must Not Break
- Grade 6 Language Charter (short 8–15 word sentences, everyday words first, zero adult jargon — no pH/acid/base/thermal energy/kinetic energy/plateau/oxidation/combustion; use "sour liquid + baking soda" & "baking powder already has its dry sour partner packed inside").
- Progressive particle scaffolding removal across Classes 1 → 6 (Stage 1 full → Stage 2 guided fading → Stage 3 student-built → Stage 4 independent).
- Zero external network requests; `assets/*.webp` kept out of JS source files and inlined only by `build.js`.
- `node shared/check-plan.js` passing with 0 errors and 0 warnings across all 6 class Checks; `node science-chef/tests/check_build_tasks.js` passing 100%; worst-case Open Investigation Evidence Worksheet strictly ≤ 2 A4 pages; MYP Year 1 strands teacher-only (never visible on student screens or student/blank worksheets); STATED bullet-point AI feedback format.
