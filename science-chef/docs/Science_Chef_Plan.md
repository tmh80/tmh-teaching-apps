# Master Plan: *Science Chef* (Grade 6) & *Stranded* Shell (Grade 7–8)

This plan covers two linked moves:
1. **Archive & Re-home *Stranded*** as a Grade 7–8 Chemistry shell focused on **States of Matter & Separating Mixtures**.
2. **Design & Build *Science Chef*** for Grade 6 **Chemistry in the Kitchen** — a *Bob's Burgers*-style cartoon simulation that gives students a clear, Grade 6-friendly theoretical framework (particle theory + physical vs. chemical changes) to support your hands-on kitchen unit, built to every rule in the WAB-sim skills.

> [!NOTE]
> Updated with your confirmed choices: **Option B (*Science Chef Academy*)**, **AI-generated cartoon art**, teacher code **`CHEF`**, **Baking Soda vs. Baking Powder** + **Yeast stretch**, and **MYP Year 3** for *Stranded* (Grade 7–8).

---

## 1. Track A — Saving the *Stranded* Shell for Grade 7–8

Before building *Science Chef*, we preserve the existing work in [Stranded-offline.html](file:///home/antigravity/upload/Stranded-offline.html) so nothing is lost:

- **Where it lives:** Save in a new folder `tmh-teaching-apps/stranded-g78/` (extracting the clean modular `src/` files + `docs/Stranded_Brief.md` + `docs/Stranded_Backlog.md`, keeping the offline build working as a shell).
- **What we keep immediately:**
  - The island camp canvas, particle engine, shared shell integration, and sandbox framework.
  - **Chapter 0 / Chapter 1 states-of-matter primer** (fixed vs. unfixed shape and volume for solids, liquids, and gases) — ideal as the opening hook for separating solids, liquids, and gases.
  - **Desalination / solar still, salt pans, dissolving, and fair-test evaporation chapters** — these already sit naturally in Grade 7–8 Separating Mixtures.
- **What changes later (banked in `Stranded_Backlog.md`):**
  - Upgrade the middle chapters to Grade 7–8 **Separating Mixtures** methods: filtration, sieving, magnetism, evaporation/crystallisation, distillation (solar still → condenser), decanting, and chromatography.
  - Swap Grade 6 band rubrics for **Grade 7/8 MYP 1–8 levels** and **MYP Year 3** strand wording.

---

## 2. Track B — *Science Chef Academy* (Confirmed Concept & AI Art Pipeline)

- **Chosen Concept (Option B — *Science Chef Academy*):** You're a student at a wacky cartoon cooking school led by **Chef Pat** (a warm, tanned South Asian/Middle Eastern head chef in a green apron) and **Sous-Chef Pip** (a paler, ethnically ambiguous boy sidekick in a yellow apron with X-Ray goggles), where every dish hides a particle puzzle. Students earn 6 cartoon **Apron Badges** across 6 kitchen classes to graduate as Head Science Chef.
- **Teacher Code:** `CHEF` (case-insensitive).

### Visual & Art Strategy: AI-Generated Cartoon Art (Replacing Code-Drawn SVGs)

To give *Science Chef Academy* genuine *Bob's Burgers*-style cartoon charm without stiff code-drawn SVGs, we use a **Hybrid AI Cartoon + Canvas Pipeline**:

1. **AI-Generated Cartoon Backdrops & Sprite Sheets (100% offline WebP/PNG data URIs):**
   - **Style-locked generation:** Simple flat 2D hand-drawn cartoon art (uniform dark ink outlines, flat warm kitchen palette, expressive faces, zero 3D rendering). We pass the approved hero illustration below as a visual reference when generating sprite sheets so Chef Pat and Sous-Chef Pip stay consistent everywhere.
   - **Updated Style & Character Reference** (Chef Pat & Sous-Chef Pip in the Academy Kitchen):

![Science Chef Academy cartoon style reference](/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/1173652e-b298-4ba6-a394-238e41b184c7/science_chef_style_v2_1798123104420.jpg)

   - **Asset Set We'll Generate & Slice with Python PIL:**
     - **Hero & Kitchen Map Backdrop** (the Academy Kitchen with 6 clickable class stations).
     - **Character Portraits Sheet** (Chef Pat & Sous-Chef Pip in 4 reactions: welcoming, curious, surprised, celebrating) + **6 Cartoon Apron Badges** → sliced cleanly with transparent backgrounds.
     - **Kitchen Ingredients & Food States Sheet** (butter solid/melted, ice/water/steam, egg raw/fried, bread/toast, sugar, lemon, vinegar, baking soda, baking powder, yeast + rising dough, fresh/brown apple, mixing bowl, pan/stove, X-Ray goggles) → sliced, background-removed, trimmed, and compressed to WebP.
   - **Size Budget:** ~1.0–1.8 MB total embedded inside `Science-Chef-offline.html` (far under the 16 MB Toddle limit, zero external URLs, crisp on laptops and iPads).
2. **HTML5 Canvas ONLY for Live Moving Physics:**
   - The **X-Ray Particle Lens** (moving particles, stretchy attraction pull-lines, empty-space tap probe, fizz bubbles, and chemical particle rearrangement), live thermometers, and drag-to-plot graphs run on smooth HTML5 Canvas layered cleanly inside the cartoon kitchen frame.

---

## 3. Grade 6 Language & Readability Charter

To make sure *Science Chef* never drifts into adult or Grade 8–9 phrasing, every single student-facing screen, card, hint, and question will pass this checklist before shipping:

1. **Short sentences, one idea each:** Aim for **8–15 words per sentence**. Explanations are **2–3 sentences max**.
2. **Everyday words first, science word second:** Show the idea in the kitchen first, name it simply, then add a 1-sentence tap/hover glossary definition.
3. **Active, warm voice:** Talk *with* an 11-year-old chef (*"Watch the butter particles wiggle faster as the pan heats up!"*), never like a textbook (*"Thermal energy increases kinetic vibration"*).
4. **No heavy acid/base chemistry:** For pH-difference reactions, use Grade 6 kitchen language: **"sour ingredients"** (like lemon juice or vinegar) meeting **"baking soda"** (a special powdery helper that reacts with sour liquids). Mention *nothing* about pH numbers, hydrogen ions, or neutralisation equations.
5. **International English check (WAB rule):** Avoid UK/US traps; where a kitchen word differs, use the clearest global term and note the other in the glossary (e.g., *baking soda* → *"also called bicarbonate of soda in the UK"*; *pan / stove* rather than *hob*; *cookie* rather than *biscuit*).

### Concrete "Instead of → Say" Translation Table

| Avoid (Too Adult / Above Grade 6) | Use in *Science Chef* (Grade 6 Friendly) |
|---|---|
| *thermal energy / kinetic energy* | **heat** / **how fast particles move** |
| *molecular rearrangement / chemical bonds* | **particles break apart and snap into new particles** |
| *intermolecular attraction* | **particles pull on each other** (like tiny magnets) |
| *conserved mass* | **nothing disappears — the total mass stays the same** |
| *plateau on a heating curve* | **flat part of the graph** (while it melts or boils) |
| *combustion / oxidation* | **burning** / **reacting with air** |
| *pH difference / acid-base reaction* | **mixing a sour liquid (like lemon juice or vinegar) with baking soda** |
| *apparatus / procedure / limitation* | **kitchen tools** / **recipe steps** / **weak spot in the test** |
| *synthesise / evaluate* | **put your ideas together** / **judge how well the test worked** |

---

## 4. The Science Model (Designed Before Any Code)

### A. The 5 Rules of Particle Theory (Grade 6 Wording)

Students don't just read these rules — they **test and prove** each one interactively in the sim:

1. **Everything is made of tiny particles.** (Way too small to see, even with a magnifying glass.)
2. **There is empty space between particles.** (Not air, not water — truly *nothing* in the gaps!)
3. **Particles are always moving.** (Wiggling in solids, sliding in liquids, zooming in gases — even in frozen ice!)
4. **Heat makes particles move faster.** (Adding heat speeds them up; cooling slows them down.)
5. **Particles pull on (attract) each other.** (Strong pull keeps solids in a neat, fixed shape; medium pull lets liquids flow; gas particles move so fast they break free of the pull.)

### B. Upgraded Particle Engine (`shared/particle-engine.js`)

We will upgrade the existing particle engine with **four visual/interactive scaffolding toggles** built specifically to make abstract rules concrete:

- **Attraction Pull-Lines ("Magnet Lines"):** Stretchy dotted lines between nearby particles that glow strong in solids, stretch and swap in liquids, and snap/disappear as particles zoom apart in gases.
- **Empty-Space Tap Probe:** Students can tap *between* two particles inside the X-Ray Lens — a friendly pop-up replies: *"Nothing is here! Not air, not water — just empty space."* Paired with a **Squish Test** (a cartoon turkey-baster / plunger pushing on ice, water, and air so kids *feel* empty space in gases vs. tight packing in solids/liquids).
- **Motion Speed Trails:** Short cartoon motion lines showing wiggles (solid), slides (liquid), and zoom trails (gas) — visibly speeding up when the stove dial turns up.
- **Physical vs. Chemical Particle Mode:**
  - *Physical mode* (melting butter, freezing juice, boiling water, dissolving sugar): particle shapes/colours **never change** — only speed, spacing, and mixing change.
  - *Chemical mode* (toasting bread, frying an egg, baking soda + lemon juice, browning apple): starting particles (**ingredients / reactants**) bump together, **break apart**, and **snap into new shapes and colours** (brand-new substances / **products**) — and cooling them back down does *not* turn them back!

### C. Progressive Removal of Particle Scaffolding (Across the Unit)

```mermaid
flowchart LR
    L1["Stage 1 · Full Scaffolding<br/>Ch 1–2: Pull-lines ON,<br/>Empty-space tap ON,<br/>live plain-English captions"]
    L2["Stage 2 · Guided Fading<br/>Ch 3–4: Predict first;<br/>toggles start OFF with<br/>'Peek at forces/spaces' button"]
    L3["Stage 3 · Student-Built<br/>Ch 5: Students draw/build<br/>particle models themselves,<br/>then compare to X-Ray Lens"]
    L4["Stage 4 · Independent<br/>Ch 6: Explain real kitchen<br/>events using the 5 Rules<br/>without visual hints"]
    L1 --> L2 --> L3 --> L4
```

- In addition, **Check Reviews** and **CER Writing** offer opt-in **Challenge Level Scaffolding** (`shared/shell-scaffolding.js`: Developing / Proficient / Mastering / Einstein, mapped to **Grade 6 bands only**).

### D. What a Chemical Change IS & Kitchen Trigger Conditions

Students build a simple 2-part mental model:
1. **What actually happens:** Particles of the starting foods break apart and snap together into **brand-new particles** (a new substance). That's why you can't easily undo it.
2. **What makes kitchen chemical changes happen (The Kitchen Triggers):**
   - **Heat (Cooking / Baking / Burning):** Frying an egg, toasting bread, burning sugar into black caramel/char. *(Paired directly with the key trap: heat also melts butter and boils water — so heat alone doesn't prove a chemical change!)*
   - **Mixing Sour + Baking Soda — AND Baking Soda vs. Baking Powder (No Heat Needed!):**
     - **Baking soda + water** → NO fizz (just dissolves — physical!).
     - **Baking soda + sour liquid** (lemon juice or vinegar) → BIG instant fizz of carbon dioxide gas!
     - **Baking powder + water** → FIZZES right away! Why? Baking powder already has a **dry sour powder** packed inside with the baking soda; adding **water** lets the particles dissolve, move around, and bump into each other to react! *(Zero pH maths needed — pure Grade 6 particle logic!)*
   - **Air (Oxygen) & Moisture:** Cut apple slices turning brown in open air (vs. wrapped up or coated in lemon juice); a damp iron pan getting flaky orange rust.
   - **Stretch / Extension — Tiny Living Helpers (Yeast):** Yeast + warm water + sugar slowly making carbon dioxide bubbles that puff up pizza dough (compared with fast chemical fizz from baking powder).
3. **Observable Clues (with Trap Checks):** New gas bubbles (not boiling!), permanent colour change (not just food dye!), new smell/taste, temperature/light change on its own, or a new solid forming that can't be melted back.

---

## 5. Chapter-by-Chapter Blueprint (6 Self-Contained Classes at Science Chef Academy)

Every class is sized for **approx. 20–25 minutes** (`Learn → Challenge/Activity → Check`), awards its own **cartoon Apron Badge** and **worksheet PDF**, and follows **Do it first → Predict → Observe → Explain**.

| # | Academy Class (approx. time) | Kitchen Story & Hands-On Link | Core Learning Goal | Particle Scaffolding Level | Key Idea Check (Impossible to Miss) |
|---|---|---|---|---|---|
| **1** | **Class 1 · The Pantry: What Is Matter Made Of?** *(approx. 25 min)* | Unpacking kitchen ingredients: ice cubes, olive oil, butter, sugar, steam, and air in a ziplock bag. | Tell solids, liquids, and gases apart by shape & volume, and discover the **5 Rules of Particle Theory** (especially **empty space** & **attraction**). | **Stage 1 (Full):** Pull-lines ON, Empty-Space Tap Probe ON, Squish Plunger test. | Pop-out Key Idea box on empty space & attraction + "Tap the sentence" on fixed vs. unfixed shape/volume. |
| **2** | **Class 2 · At the Stove: Heat, Speed & Changing State** *(approx. 25 min)* | Melting butter, freezing popsicles, boiling pasta water, and tracking a simple temperature-time graph. | Explain melting, freezing, evaporating, and condensing using **particle speed and attraction**, and see why changing state is a **physical change**. | **Stage 1 → 2:** Live X-Ray Lens with stove dial + typed number box + simple heating curve with flat melting/boiling steps. | Key-word gap ("Particles never melt — only their ___ and ___ change") + "Tap the sentence" on why temperature stays flat while ice melts. |
| **3** | **Class 3 · The Mixing Bowl: Dissolving & Physical Changes** *(approx. 25 min)* | Stirring sugar into iced tea, making lemonade, chopping veggies, and melting/re-setting chocolate moulds. | Explain dissolving as **particles spreading into spaces** (nothing disappears; total mass stays the same) and recognise **reversible physical changes**. | **Stage 2 (Guided Fading):** Predict mass & particle view *before* turning on "Peek at spaces". | Pop-out Key Idea box on dissolving + digital kitchen scale reading table (students type every mass reading themselves!). |
| **4** | **Class 4 · The Grill & Oven: What Makes a Chemical Change?** *(approx. 25 min)* | Frying an egg vs. melting butter, toasting bread, burning sugar, and leaving an apple slice on the counter. | Explain what a **chemical change IS** (particles rearrange into **new substances**), spot real clues vs. traps, and test **Heat** and **Air** as triggers. | **Stage 2 (Guided Fading):** Side-by-side Physical vs. Chemical X-Ray Lens (butter vs. egg; red food dye vs. toasted bread). | "Tap the sentence" distinguishing new-substance clues from physical traps + scaffolded CER (Read → Mark → Weak vs. Strong → Write). |
| **5** | **Class 5 · The Fizz Lab: Baking Soda, Baking Powder & Cold Reactions** *(approx. 25 min)* | Testing **baking soda vs. baking powder** with plain water vs. lemon juice/vinegar (stove OFF!), plus an optional **Yeast Dough Stretch** comparing fast fizz vs. slow rising. | Show that chemical changes **don't always need heat** — particles react when the right partners meet in liquid (**sour + baking soda**, or **baking powder + water**), making **carbon dioxide** gas. | **Stage 3 (Student-Built):** Students arrange/sketch before-and-after particle cards (showing why baking powder fizzes with water alone), then check against the X-Ray Lens. | Key-word gap on starting ingredients → new substances + variable-tagging mini-lab comparing baking soda vs. baking powder. |
| **6** | **Class 6 · The Test Kitchen: Fair-Test Cook-Off & Graduation** *(approx. 25–30 min)* | Running a fair test in the Test Kitchen (*Baking soda vs. baking powder / pancake rise*, plus an optional Yeast temperature stretch) and solving a final mixed-kitchen mystery to earn the Head Science Chef hat. | Plan and run a **fair test** (change 1 thing, measure 1 thing, keep the rest the same), collect 3 trials, plot a graph, and explain physical vs. chemical changes **independently**. | **Stage 4 (Independent):** No automatic particle hints; students choose their Challenge Level (Developing–Einstein) for the final CER. | "Tap the sentence" on fair testing + Reading Table (3 trials) + Drag-to-Plot Graph Maker + final kitchen mystery. |

> [!TIP]
> **Explore Mode & Workshop Unlock:** Following WAB-sim §2, **Explore Mode** and **The Test Kitchen Workshop** unlock automatically after Class 1 is finished (with an *"Open it anyway"* button so students are never hard-blocked, and a reminder banner pointing them back to finish their worksheet).

---

## 6. Skills Tested & WAB-Sim Quality Matrix

Per `wab-sim-review-questions` (§4a-2 & §4a-3) and `shared/check-plan.js`, here is exactly **what skills are tested** and how we verify every single rule before shipping.

### A. The 8 Targeted Grade 6 Misconceptions (Tested ≥ 2× Each)

Every Check includes **one "How sure are you?" (`sure: true`)** add-on on the class's headline misconception so the worksheet feedback page flags "certain but wrong" ideas for you.

| # | Grade 6 Misconception | Where Caught in Learn (Predict → Observe) | Where Tested in Check |
|---|---|---|---|
| **M1** | *"There is air or water in the empty spaces between particles."* | Class 1 Empty-Space Tap Probe + Squish Plunger | Class 1 (`reason` + `sure`), Class 3 (`fix`) |
| **M2** | *"Particles themselves melt, soften, or swell up when heated."* | Class 1–2 Butter/Ice X-Ray Zoom | Class 2 (`reason` + `sure`), Class 6 (`fix`) |
| **M3** | *"Particles in a solid are completely frozen still."* | Class 1 Ice X-Ray Lens (motion trails ON) | Class 1 (`mcq`), Class 2 (`pick`) |
| **M4** | *"Dissolving makes sugar or salt disappear forever."* | Class 3 Scale Mass Test (sugar + water = same mass!) | Class 3 (`reason` + `sure`), Class 6 (`tick`) |
| **M5** | *"Any change caused by heat is a chemical change."* | Class 2 Melting Butter vs. Class 4 Frying Egg side-by-side | Class 2 (`sort`), Class 4 (`reason` + `sure`) |
| **M6** | *"Chemical changes always need heat or fire."* | Class 5 Cold Bowl Baking Soda / Baking Powder Test (stove OFF!) | Class 5 (`reason` + `sure`), Class 6 (`mcq`) |
| **M7** | *"All bubbles in a liquid mean it is boiling."* | Class 2 Boiling Water (100 °C) vs. Class 5 Fizzing Cup (20 °C) | Class 5 (`fix`), Class 6 (`reason` + `sure`) |
| **M8** | *"A colour change or mixing always means a chemical change."* | Class 3 Food Colouring in Water vs. Class 4 Toasting Bread / Browning Apple | Class 4 (`sort`), Class 6 (`tick`) |

### B. Question Diversity, MYP Year 1 Strands & Two-Way Skill Rule (`check-plan.js`)

Every Check has **6–7 questions**, **≥ 5 different question types**, **≤ 2 `mcq`**, **no consecutive repeats**, **per-part scoring**, **one go per question**, **accepted synonyms**, **"Words to use" chips** on every `explain` item, and **clean data tables** whenever >2 comparative measurements appear.

| Class | MYP Year 1 Strands *(Teacher-Only)* | Check Question Types (Min 5, No Repeats) | Two-Way Skill Pairs Checked (`dir`) |
|---|---|---|---|
| **1** | `Ai`, `Aii`, `Aiii` | `sort` → `reason` (cartoon, `sure`) → `pick` → `gap` → `spot` (tap particle picture) → `explain` | `scenario-to-model` ↔ `model-to-scenario` |
| **2** | `Ai`, `Aii`, `Aiii`, `Ci`, `Cii` | `pick` → `graph-pick` → `reason` (`sure`) → `fix` → `sketch` (heating curve) → `explain` | `data-to-text` ↔ `text-to-data`, `scenario-to-model` ↔ `model-to-scenario` |
| **3** | `Ai`, `Aii`, `Aiii` | `mcq` → `order` → `reason` (`sure`) → `table` (compare changes) → `gap` → `explain` | `scenario-to-model` ↔ `model-to-scenario`, `evidence-to-claim` ↔ `claim-to-evidence` |
| **4** | `Ai`, `Aii`, `Aiii`, `Di`, `Dii`, `Diii` | `sort` → `reason` (`sure`) → `fix` → `mcq` (evidence table) → `gap` → `explain` (CER) | `evidence-to-claim` ↔ `claim-to-evidence`, `article-to-factors` ↔ `claim-to-factors` *(via food-waste/browning kitchen mini-article)* |
| **5** | `Ai`, `Aii`, `Aiii`, `Bi`, `Bii` | `pick` → `reason` (`sure`) → `fix` → `table` (IV/DV/CV) → `num` (rise/mass calc) → `explain` | `evidence-to-claim` ↔ `claim-to-evidence`, `question-to-method` ↔ `method-to-variables` |
| **6** | `Ai`, `Aii`, `Aiii`, `Bi`, `Bii`, `Ci`, `Cii` | `graph-pick` → `reason` (`sure`) → `num` (3-trial mean) → `fix` → `tick` → `explain` | `data-to-text` ↔ `text-to-data`, `question-to-method` ↔ `method-to-variables`, `scenario-to-model` ↔ `model-to-scenario` |

---

## 7. Open Builders ("The Test Kitchen Workshop")

Following `wab-sim-open-builders` (§4e & §4f), *Science Chef Academy* includes **3 free-form builders** with live-checked template **Build Tasks** (assignable on the teacher page with downloadable Build Sheets):

1. **Particle Box Builder (Drag & Tune):**
   - Students drag particles into a jar, adjust **Heat (speed)** and **Attraction (magnet pull)**, toggle **Empty Space** check, and switch between solid, liquid, gas, and dissolving sugar.
   - *Build Task 1:* **"Build a Melting Ice Cube"** — Live checks verify tight rows + strong pull at −10 °C, sliding close particles at 20 °C, and same particle count throughout.
   - *Build Task 2:* **"Prove Empty Space & Dissolving"** — Live checks verify compressible gas spacing vs. incompressible liquid, and sugar particles fitting between water particles with unchanged total mass.
2. **Kitchen Reaction Station (Mix & Cook Sandbox):**
   - Pick any 2 kitchen ingredients (**butter, ice, sugar, water, salt, egg, bread, lemon juice, vinegar, baking soda, baking powder, yeast + warm sugar water, apple slice, milk**) + apply a trigger (**Heat**, **Cool**, **Mix**, **Leave in Air**) with a live split-screen showing the AI cartoon food and the X-Ray Particle Lens.
   - *Build Task 3:* **"Baking Soda vs. Baking Powder Showdown"** — Live checks confirm stove is OFF, student tests both powders in plain water vs. sour liquid, and identifies which one already carries its dry reaction partner.
   - *Build Task 4:* **"Heat Trap Detective"** — Run one heating test that is *physical* and one that is *chemical*, then explain the difference using particle evidence.
3. **Open Kitchen Investigation (Table & Graph Maker + Evidence Journal):**
   - Uses `shared/table-graph-maker.js` (drag-to-plot scatter/bar graphs, up to 5 pieces of evidence with captions, 1-at-a-time tips, 2-page auto-zoom Evidence Worksheet).
   - 3-tier open research questions:
     - 🌱 *Foundation:* Does warmer water dissolve sugar faster?
     - 🔭 *Extension:* How does baking soda vs. baking powder change how high pancake batter rises?
     - 🚀 *Mastery (Yeast Stretch):* How does water temperature affect how fast yeast makes pizza dough rise — and why does boiling water stop it?

---

## 8. Architecture, Toddle Outputs & Staged Build Plan

- **Shared Shell Reuse:** Built in `tmh-teaching-apps/science-chef/` using `shared/` (`shell-tokens.css`, `shell-core.js`, `shell-flow.js`, `shell-tools.js`, `shell-scaffolding.js`, `shell-questions.js`, `shell-literacy.js`, `shell-worksheet.js`, `shell-teacher.js`, `table-graph-maker.js`, `build-app.js`) + the upgraded `shared/particle-engine.js`.
- **Self-Contained Deliverable:** `Science-Chef-offline.html` (zero internet requests, < 16 MB), plus `dist/test.html` with debug hooks and `worksheets/` Toddle PDFs + zip.
- **Toddle Outputs (§4b–4d):**
  - Name & Class gate (no entry without name or teacher code **`CHEF`**; **"No name, no worksheet!"**).
  - Student Worksheets & Build Sheets with **all student input printed in blue**, "Steps completed in the sim" checklist, Feedback page, **no teacher comment box**, clean A4 pagination.
  - Teacher page ("For teachers: set classwork or homework") with live Toddle AI Task Prompt (no answers inside) and **`CHEF`**-locked **AI Feedback Instructions** enforcing the exact **STATED bullet-point format** (`Your score: X/Y` / `Highlights:` / `Next steps:`).

### 3-Session Token-Efficient Build Plan (Fresh Chat Per Milestone)

To keep token usage lean and quality high:
- **Keep art out of JS source files:** Sliced cartoon `.webp` sprites live in `science-chef/assets/` and are inlined automatically by `build.js` at build time (never read as raw base64 in chat).
- **Use 3 dense sprite sheets** instead of dozens of single images, sliced via a Python PIL script.
- **Scripted extraction for *Stranded*:** Split `Stranded-offline.html` via Python so the 14,000-line bundle is never loaded into chat context.
- **Handoff & Fresh Chat Rule:** At the end of **Session 1** and **Session 2**, I will commit all work to `tmh-teaching-apps`, write/update `science-chef/docs/Science_Chef_Brief.md` + `Science_Chef_Backlog.md`, copy this plan into `science-chef/docs/Science_Chef_Plan.md`, and **explicitly prompt you to start a new chat** with a ready-to-paste opening line so the next session starts cold and light.

| Session | Scope & Deliverables | End-of-Session Handoff |
|---|---|---|
| **Session 1** *(this chat)* | **1.** Archive *Stranded* shell into `tmh-teaching-apps/stranded-g78/` (with `Stranded_Brief.md`, `Stranded_Backlog.md` for MYP Year 3 Separating Mixtures, and `README.md` update).<br>**2.** Generate & PIL-slice the 3 cartoon art sheets (Academy Kitchen Map, Chef Pat + Sous-Chef Pip + 6 Apron Badges, Kitchen Ingredients) into `science-chef/assets/`.<br>**3.** Upgrade `shared/particle-engine.js` (pull-lines, empty-space tap probe, squish plunger, physical vs. chemical rearrangement) + scaffold `science-chef/` on `shared/` + build **Class 1 (The Pantry)** end-to-end and verify with `node --check` + Playwright. | Commit to repo, write `Science_Chef_Brief.md` & `Science_Chef_Plan.md`, **stop and prompt you to start a fresh chat for Session 2**. |
| **Session 2** *(fresh chat)* | Build **Classes 2–6** (Stove, Mixing Bowl, Grill & Oven, Fizz Lab with Baking Soda vs. Baking Powder + Yeast stretch, and Test Kitchen Cook-Off), run `node shared/check-plan.js` across all 6 classes, and run the Grade 6 readability & misconception audit. | Commit to repo, update `Science_Chef_Brief.md`, **stop and prompt you to start a fresh chat for Session 3**. |
| **Session 3** *(fresh chat)* | Build **The Test Kitchen Workshop** (3 open builders, 4 live-checked Build Tasks, Open Investigation with Table & Graph Maker), run build-task feasibility checks + full Playwright multi-viewport QA + PDF visual checks, and deliver final `Science-Chef-offline.html` + Toddle worksheets zip. | Final commit + delivery summary + Toddle upload path. |

---

## 9. Ready to Start Session 1?

Everything is locked in. Say the word (or click **Proceed**) and I will run **Session 1** end-to-end, commit it cleanly, and prompt you to open a fresh chat for Session 2!
