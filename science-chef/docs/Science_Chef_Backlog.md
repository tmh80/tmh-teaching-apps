# Science Chef Academy — Session History & Future Backlog

## Completed in Session 1
- Archived *Stranded* shell into `stranded-g78/` (with `Stranded_Brief.md` & `Stranded_Backlog.md` for MYP Year 3 Separating Mixtures).
- Generated & PIL-sliced all 26 cartoon WebP assets (~359 KB) with diverse Chef Pat & Sous-Chef Pip, Kitchen Map, 6 Apron Badges, and 12 kitchen props (later +1 `prop-air-bag`, total 27).
- Upgraded `shared/particle-engine.js` with Attraction Pull-Lines, Speed Trails, Empty-Space Tap Probe, Squish Plunger, and 11 kitchen substances.
- Synced 11-type `shared/shell-questions.js`, `shared/shell-worksheet.js`, and `shared/shell-teacher.js`.
- Built `science-chef/build.js`, cartoon theme CSS, Home Map + Badge Shelf, **Class 1 (The Pantry)**, Explore Kitchen Sandbox, Worksheet PDFs, and Teacher Page (code `CHEF`).

## Completed in Session 2
- Built all remaining 5 Academy Classes (Classes 2–6: At the Stove, The Mixing Bowl, The Grill & Oven + Food-Waste Article + CER, The Fizz Lab + Stage 3 Particle Model + Yeast Stretch, The Test Kitchen Cook-Off + 3-Trial Means + Drag-to-Plot Bar Graph + Graduation Trophy).
- Validated all 6 Checks (37 questions total) with `node shared/check-plan.js` (**PASS, 0 errors, 0 warnings**), Grade 6 readability audit, and full Playwright verification (`test_session2_all_classes.py`).

## Completed in Session 3 (Release Complete)
1. Built **The Test Kitchen Workshop** (`src/22-workshop-builders.js`, linked from Home & Top Bar, unlocking alongside Explore after Class 1 with "Open it anyway" + Class 1 worksheet reminder banner):
   - **Builder 1: Particle Box Builder** (drag particles, tap contextual menu, Heat/Pull/Plunger sliders + typed boxes, Empty-Space Tap Probe; **Build Task 1: Build a Melting Ice Cube** & **Build Task 2: Prove Empty Space & Dissolving** with live checks, diagnostic feedback toasts, results table, Build Questions, and Build Sheet PDFs with pre-export unfinished-items modal).
   - **Builder 2: Kitchen Reaction Station** (14 kitchen ingredients + 4 triggers + cartoon food + live X-Ray Lens + Cool Back Down reversibility test; **Build Task 3: Baking Soda vs. Baking Powder Showdown** & **Build Task 4: Heat Trap Detective**, task-isolated logs).
   - **Builder 3: Open Kitchen Investigation** (`shared/table-graph-maker.js` factory-wrapped via `build.js`, 3-tier research questions 🌱/🔭/🚀, 3 calibrated stations + 📷 Screenshots, 7-card "How it works" stepper, 1-at-a-time Tips, max 5 pieces of evidence, live word/key-word counters, and strict **2-page auto-zoom Evidence Worksheet**).
2. Upgraded `shared/shell-teacher.js` & `src/30-app.js` to wire all 4 Build Tasks into the Teacher Page (What They Do checkboxes, saved prefs, Toddle AI Task Prompt naming both `Make my worksheet` and `Make my build sheet`, `CHEF`-locked AI Feedback Instructions with STATED bullet format, Grade 6 achievement bands, Build Task rubrics & criterion totals, and per-item Blank / Answer Key / Marking Scheme PDFs).
3. Built `science-chef/make-worksheets.js` and generated all 10 Toddle folders (`Class-1` through `Class-6` + `Build-Task-1` through `Build-Task-4`), `All-Answer-Keys.pdf`, `All-AI-Feedback-Instructions.txt`, `READ ME.txt`, and `Science-Chef-Toddle-files.zip`.
4. Ran full QA:
   - `node science-chef/tests/check_build_tasks.js` (100% pass: valid builds pass, wrong builds stay grey, zero banned jargon or UK/US traps).
   - `python3 science-chef/tests/test_session2_all_classes.py` + `python3 science-chef/tests/test_session3_workshop_qa.py` (100% pass across Desktop 1280 / iPad 820 / Phone 390, touch + mouse draggable calculator, worst-case 2-page Evidence PDF = 2 pages, 0 console errors, 0 external requests).
   - Fresh-eyes **"Confused Grade 6 Student"** independent-use QA subagent pass + visual inspection of 14-tile contact sheet and rendered PDFs — fixed all 10 findings (context-aware top-bar `Save my work`, BT3/BT4 log isolation & auto-defaults, live temp readout, BT2 air-only check & diagnostic log toasts, stale temp screenshot guard, live word/keyword counters, auto-opening How It Works, 4 Glossary additions, white print background & crisp `.ws-header` alignment).

## Banked Ideas for Future Iterations
- **Direct PDF download button** (`html2canvas` + `jsPDF` inlined) once Tom confirms the Sparks Through Time trial works smoothly on student laptops and iPads in Toddle.
- **Vocab Flashcards mini-game** powered by the Journal's `Vocab` tab (`SC.GLOSSARY` terms met by the student).
- **Optional sound-effect toggle** (gentle pop/fizz/sizzle Web Audio API synth, muted by default).
- **Classroom feedback pass** after Tom's Grade 6 students pilot *Science Chef Academy* in the Chemistry in the Kitchen unit.
