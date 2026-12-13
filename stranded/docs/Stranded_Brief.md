# Stranded — Teacher & Build Brief (Grade 6 Chemistry)

## What *Stranded* Is
*Stranded* is an offline, single-file pixel-art interactive simulation for **Grade 6 Science (Kitchen Chemistry: States, Particles, Mixtures & Chemical Changes)**. Students work alongside stranded classmates **Tara, Arthur, and Paola**, applying chemistry to survive and signal a rescue boat — working independently via Toddle with no internet connection required.

- **Upload to Toddle:** `stranded/Stranded-offline.html`
- **Teacher unlock code:** `STRANDED` (case-insensitive) — enter via **"I'm a teacher"** on the opening Name Gate or **"For teachers: set classwork or homework"** at the top of the Island Map.

---

## Learning Modes & Chapters

### 1. Story Mode (Chapters 0–7)
Each chapter follows four stages (**Learn → Skill Activity → Camp Build → Check**) and awards a camp badge + card/build:
0. **Chapter 0 — Island Chemistry Starter:** Core foundations with Arthur before exploring camp — tiny moving particles, states of matter (solid/liquid/gas shape & volume across containers), and physical vs. chemical changes (reversible vs. irreversible), unlocking the **Beach Chemistry Field Card**.
1. **Chapter 1 — Washed Up:** Physical vs. chemical changes, melting vs. charring, and keeping salvaged supplies cool and dry.
2. **Chapter 2 — The Particle Lens:** Particle spacing, motion, and heating plateaus across solids, liquids, and gases; unlocks the floating **Particle Lens** tool.
3. **Chapter 3 — Fresh Water:** Solutes, solvents, solutions, dissolving salt, evaporation, and condensation in a Solar Still.
4. **Chapter 4 — Fire and Food:** Reversible cooling vs. irreversible chemical changes (cooking protein, rusting iron, burning wood), temperature-time graphs, and scaffolded CER paragraphs.
5. **Chapter 5 — Island Bread:** Gas-producing chemical reaction (baking soda + island lime juice releasing CO₂ at room temperature) vs. boiling, fair-test Variable Tagger, and metric ruler readings.
6. **Chapter 6 — The Still Trial:** Full fair-test investigation (pan width vs. fresh water collected), no-word-bank hypothesis builder, 3×3 trials table, graduated cylinder readings, drag-to-plot Scatter Graph Maker, and method evaluation.
7. **Chapter 7 — Rescue:** Unit synthesis across four emergency chemistry stations, island survival logbook reading, open CER comparison, and signal-beacon finale.

### 2. Sandbox Mode (*Survive the Island*)
Unlocks once Chapter 1 starts. Students manage **Water**, **Food**, and **Energy** over a 3-minute island day/dusk/night cycle by making chemistry decisions on newly washed-up items, with step **Undo** and fail-forward recovery. Story builds unlocked in Chapters 1–7 enrich the shore loot.

### 3. Camp Chemistry Workbench (Open Builder)
Students freely adjust substance, temperature, Cool Condenser Lid, and Dry Shelter Shield in the live particle engine to solve three Build Challenges:
- **Design a High-Yield Solar Still**
- **Build a Rust-Free Tool Rack**
- **Make High-Rising Island Bread Mix**

Each challenge checks live simulation telemetry and exports a dedicated printable **Build sheet** (`Make my build sheet`).

---

## Grade 6 Assessment & Toddle Workflow

- **Bands only (no 1–8 numbers):** Both student-facing and teacher-facing views report **Beginning / Developing / Proficient / Mastering** bands only — there are zero `/8` or `1–8` scores anywhere in the sim, worksheets, or AI feedback rules.
- **Criteria hidden from students:** Criterion strand tags (`Ai`–`Dii`) appear only on Teacher Answer Keys and inside the Teacher Mode AI Feedback prompt.
- **Blue-ink PDFs:** Whenever a student saves a worksheet PDF (`Print or Save as PDF`), every answer, selection, table choice, graph check, and step tick added in the sim prints in **blue** on a light A4 layout (even if Dusk dark theme is active), followed by a separate auto-marked **Feedback Summary** page.
- **Toddle Pack (`stranded/worksheets/`):**
  - Blank templates & Teacher Answer Keys for **Chapters 1–7** (`Ch1-...-Blank.pdf` / `-Key.pdf` through `Ch7-...`) and **Build Tasks 1–3** (`Build1-...` through `Build3-...`).
  - `Sample-Student-Ch1-Washed-Up.pdf` (demonstrating completed student blue ink).
  - `Toddle-AI-Feedback-Grade6.txt` — pre-generated copy-paste instructions (with STATED bullet feedback rules, Grade 6 band descriptors, and full written Answer Key) for Toddle's AI feedback box.

---

## Source Layout & Rebuild / Test Commands
Source files live in `stranded/src/` (configured in `stranded/app.config.json`) built atop the shared WAB lab modules in `shared/`:
```bash
node shared/build-app.js stranded
cp stranded/dist/Stranded-offline.html stranded/Stranded-offline.html
node stranded/tests/check_stranded.js
python3 stranded/tests/qa_playwright.py
python3 stranded/tests/make_worksheets.py
```
- `check_stranded.js` validates every chapter's question mix, Two-Way Skill Rule pairs, misconception items, offline URL rules, and the strict zero `1–8`/`/8` rule.
- `qa_playwright.py` verifies desktop (`1280×800`) and mobile (`390×844`) responsive layout, dark/light contrast, Name Gate & `STRANDED` code, interactive Check types, Sandbox Undo, Workbench live checks, and blocked external HTTP requests.
- `make_worksheets.py` regenerates all blank, key, sample student PDFs and `Toddle-AI-Feedback-Grade6.txt`.
