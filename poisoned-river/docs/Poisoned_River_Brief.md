# Case File: The Poisoned River — Teacher & Build Brief (Grade 7/8 Chemistry)

## What *Case File: The Poisoned River* Is
An offline, single-file noir-comic forensic chemistry simulation for **Grade 7/8 MYP Year 3 Sciences (Matter & Mixtures)**. Students act as Junior Forensic Chemists mentored by Lead Chemist **Dr. Elena Vance** to investigate a midnight toxic spill in Silver River, run lab tests before solving suspects, and balance clean river remediation with community livelihoods.

- **Upload to Toddle:** `poisoned-river/Case-File-Poisoned-River-offline.html`
- **Teacher unlock code:** `CASE` (case-insensitive) — enter via **"I'm a teacher"** on the opening Name Gate or **"For teachers: set classwork or homework"** at the top of Case HQ.

---

## Learning Sequence (*Science → Case File → Solve → Check*)

1. **Chapter 1 — The River Sample:** Pure elements (Cu, O₂) vs compounds (H₂O, NH₄NO₃ fertiliser) vs unbonded mixtures, *Silver River Gazette* reading check → **Eliminates The Farm**.
2. **Chapter 2 — Muddy Waters:** Solutions, suspensions, colloids, and alloys tested via the **Tyndall laser beam** & 30-min settling clock + scaffolded CER → **Eliminates Construction Site**.
3. **Chapter 3 — Warm Outflow:** Solubility curves, saturation vs unsaturation, cooling crystallization calculations (`48 − 18 = 30 g`) → **Eliminates Commercial Laundry**.
4. **Chapter 4 — The Forensic Bench:** Multi-step separation ordering, missing-step audit, and manual cm-ruler chromatogram $R_f$ calculation (`5.2 ÷ 8.0 = 0.65` vs `0.85`) + light-support CER → **Eliminates Metal Recycler**.
5. **Chapter 5 — Midnight Dumping:** Temperature vs dye diffusion kinetic rate lab, free-text 5-check Hypothesis Builder, Scatter Graph Maker + **Line of Best Fit**, Mastery **Control Variable Drift Audit**, and plume timing calculation (`180 m ÷ 36 m/hr = 5 hr → 01:00 AM`).
6. **Chapter 6 — Clean the River:** Multi-stage filtration engineering (`Gravel → Fine Sand → Activated Carbon` meeting `<= 2 NTU`, `<= 1 ppm`, `>= 45 mL/min`), CV maintenance procedures, and stage bar chart.
7. **Side File — Jobs vs. The River (Real-World Impacts):** Water treatment options matrix, *Silver River Gazette* Opinion Reader with factor tagging (Science, Environment, Society, Economy, UN SDGs 6, 8, 12, 14) + Live Evidence Board.
8. **Chapter 7 — The Tribunal:** Converging Evidence Matrix, Open CER (2+ quantified measurements with units), Final Verdict convicting **Emerald Textile Dye Works** & mandating Closed-Loop Filtration, restoring Silver River on the map + 7-question Unit Check.

### Forensic Open Lab (3 Template Build Tasks)
Accessible directly from Case HQ:
- **Isolate Industrial Sludge** (max $180): Electromagnet + Filtration + Distillation Condenser sequence.
- **Village Drinking Remediation Tower** (max $240): Top-down Gravel → Sand → Activated Carbon pore order (`<= 2 NTU`, `<= 1 ppm`).
- **Closed-Loop Zero-Discharge Dye Plant** (max 14 kWh/batch): Carbon + RO Reuse Loop (92%) + Auto Sensor Valve.

---

## Assessment & Toddle Workflow (Grade 7/8 MYP Year 3)
- **Student screens:** Never show `"MYP"` or `"Criterion D"` labels; present clean sans-serif reading/question zones, opt-in Challenge Levels (`Developing`, `Proficient`, `Mastering`, `Einstein`), one-go question locks, and blue-ink A4 PDF exports (`Print or Save as PDF`) even when Midnight Noir dark mode is active.
- **Teacher deliverables (`poisoned-river/worksheets/`):**
  - 16 Blank & Teacher Answer Key PDFs (`Ch1–Ch7` + `SideFile`), 6 Open Build Task Blank & Key PDFs (`Build1–Build3`), `Sample-Student-Ch1-The-River-Sample.pdf`, and `Toddle-AI-Feedback-Grade78.txt` containing **MYP Year 3 Sciences** strands (`Ai–Diii`), `LEVEL_CUTS`, Challenge Level caps, and the complete written Answer Key.

---

## Rebuild & Verification Commands
```bash
node shared/build-app.js poisoned-river
cp poisoned-river/dist/Case-File-Poisoned-River-offline.html poisoned-river/Case-File-Poisoned-River-offline.html
node poisoned-river/tests/check_river.js
python3 poisoned-river/tests/qa_playwright.py
python3 poisoned-river/tests/make_worksheets.py
```
