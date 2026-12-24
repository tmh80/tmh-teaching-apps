# Stranded — Grade 7–8 Chemistry Shell Brief

## What It Is
*Stranded* is an island-survival chemistry simulation originally prototyped for Grade 6 and re-homed as a **Grade 7–8 Chemistry** shell focused on **States of Matter & Separating Mixtures**.

- **Why Grade 7–8:** The island survival setting (purifying seawater with a solar still, recovering salt crystals, separating sand/water/iron filings, and testing evaporation rates) fits Grade 7–8 Separating Mixtures much better than Grade 6 *Chemistry in the Kitchen* (which is now its own app, *Science Chef*).
- **Reusable Primer Kept:** Chapter 0 & Chapter 1 questions on **fixed vs. unfixed shape and volume** for solids, liquids, and gases remain an ideal opening primer for separating solids, liquids, and gases.
- **Target MYP Strands:** **MYP Year 3** (Grades 7–8, 1–8 level scale) when the G7–8 rebuild begins.
- **Teacher Code:** `STRANDED`

## File Structure
- `Stranded-offline.html` — Archived working offline baseline bundle.
- `src/` — Extracted modular source files (`00-sprites.js` through `30-app.js` and `stranded.css`), built on `../shared/`.
- `docs/Stranded_Brief.md` — This brief.
- `docs/Stranded_Backlog.md` — Roadmap for converting the shell into a full Grade 7–8 Separating Mixtures sim.

## What Must Not Break
- Shared shell compatibility (`../shared/shell-*.js`, `../shared/particle-engine.js`).
- The archived `Stranded-offline.html` baseline stays runnable offline until the Grade 7–8 Separating Mixtures rebuild replaces it.
