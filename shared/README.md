# Shared Lab Shell (`shared/`)

Plug-and-play modules for WAB MS Science apps (Grade 6–8). New sims and labs only need their science simulation/model and content data — the shell handles identity, UI, questions, literacy, worksheets, and Toddle outputs.

## Modules

| File | Provides (`window.WAB.*`) | What it handles |
|---|---|---|
| `shell-tokens.css` | Styles & print CSS | Light theme tokens, responsive layout, draggable pop-ups, progress pills, literacy highlights, SDG badges, and A4 print CSS. |
| `shell-core.js` | `WAB.core` | DOM/number helpers, safe `localStorage` + JSON backup/restore, `makeDraggable()`, toast, and the Name/Class Gate + Teacher Mode. |
| `shell-flow.js` | `WAB.flow` | "On this page" progress bar, non-blocking "Continue anyway" warnings, replayable draggable onboarding tour, and side-panel Journal (Runs / Notes / Vocab). |
| `shell-tools.js` | `WAB.tools` | Floating draggable Calculator (safe parser + optional formula triangles) and auto-underlining touch-safe Glossary. |
| `shell-scaffolding.js` | `WAB.scaffolding` | Opt-in 4-level Challenge Scaffolding (Developing / Proficient / Mastering / Einstein) with Grade 6 bands or Grade 7/8 MYP 1–8 caps for Reviews, Open Investigations, and Literacy tasks. |
| `shell-questions.js` | `WAB.questions` | One-go question engine (`mcq`, **`graph-pick`** Words → Graph, `gap` with synonyms, `reason` / concept cartoons, `fix`, `num`, `explain`, `"How sure are you?"`) + Two-Way Skill Rule validator. |
| `shell-literacy.js` | `WAB.literacy` | **CER Skill Builder** (Read it → Mark it → Weak vs Strong → Write it) and **In-App Science Article Reader** (Science/Application + Environment, Society, Economy, and UN SDG 1–17 tagging + Evidence Board + Criterion D writing). |
| `shell-worksheet.js` | `WAB.worksheet` | Student Worksheet (blue student entries + Feedback Summary), Blank Template, Answer Key, optional 2-page auto-zoom fitter, and automatic PDF file naming. |
| `shell-teacher.js` | `WAB.teacher` | "For teachers: set classwork or homework" page with live Toddle AI Task Prompt and teacher-code locked Toddle AI Feedback Instructions. |
| `table-graph-maker.js` | Journal tables & graphs | Tilt Lab / Paper Plane Lab table maker and drag-to-plot graph maker. |

## Build & Check Tools

- **Bundle a single-file offline app:**
  ```bash
  node shared/build-app.js path/to/app-folder
  ```
  Reads `app.config.json`, syntax-checks every JS file with `node --check`, and builds `dist/<Name>-offline.html` and `dist/test.html`.
- **Check a Question Plan (MYP strands + Two-Way Skill Rule):**
  ```bash
  node shared/check-plan.js path/to/plan.json
  ```

## Interactive Demo

Open `shared/demo/dist/Shell-Demo-offline.html` in any browser (Teacher code: `SHELL`) to try every module live. Rebuild it with `node shared/build-app.js shared/demo`.
