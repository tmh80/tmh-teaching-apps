# Chef Pat's Secret Bistro — Finalized Build Plan

Open-ended two-piece meal kitchen for **Science Chef Academy** (Grade 6 Chemistry in the Kitchen). Students pick an aim, prepare a **Main + Side**, choose station/prep/helper/heat/time, trigger a *Breath of the Wild*–style dish reveal with an automated name, and explain the **whys** to **Chef Pat** in a 4-round comic pitch.

## Confirmed Decisions (Tom)
1. **Menu:** Meat + Vegetarian + Vegan options (**9 Mains + 7 Sides** = 16 foods, 64 stage sprites).
2. **Unlock & Progression:** Unlocks right after **Class 1** (`badges.class1_pantry`, with *"Open it anyway"* button so kids are never hard-blocked), and **each class 1–6 unlocks new ingredients, stations, and helpers** as a reward crate!
3. **Toddle Hand-In:** Clean, professional **Bistro Tasting Card PDF** (1–2 A4 pages, plated hero image, cooking log, Chef Pat interview answers in blue, verdict stamp, no teacher comment box, wired into Teacher Page).
4. **Audio:** Fun, optional Web Audio API synth SFX (**muted by default**): chop, sizzle, fizz, boil bubble, oven ding, *BoTW*-style reveal chime, and playful Dubious Dish clunk.

## Chapter Unlock Matrix
| Class Completed | New Mains Unlocked | New Sides Unlocked | Stations / Helpers Unlocked |
|---|---|---|---|
| **Class 1 · Pantry** *(Base)* | Egg (veg), Bread Slice (vegan), Potato (vegan) | Butter (veg), Apple Slices (vegan), Berry Ice (vegan) | Chopping Board, Frying Pan, Countertop (Air) · Helpers: None, Oil, Salt |
| **Class 2 · Stove** | + Cheese Block (veg) | + Dark Chocolate (vegan) | + Boiling Pot |
| **Class 3 · Mixing Bowl** | + Tofu Block (vegan) | + Sugar (vegan) | + Cold Bowl (Mix/Dissolve) |
| **Class 4 · Grill & Oven** | + Beef Burger Patty (meat) | + Veggie Medley (vegan) | + Oven (Bake) |
| **Class 5 · Fizz Lab** | + Pancake Batter (veg) | + Fizzy Lemonade (vegan) | + Helpers: Baking Soda, Baking Powder, Lemon Juice, Vinegar |
| **Class 6 · Test Kitchen** | + Chicken Fillet (meat), Pizza Dough (vegan) | — | + Helper: Yeast + Warm Water |

## Art Pipeline (Assets in `science-chef/assets/bistro-*.webp`)
- Style-locked to existing `hero-kitchen.webp` & `pat-happy.webp` (*Bob's Burgers*-style flat 2D cartoon, uniform dark ink outline, warm kitchen palette, zero 3D).
- **11 generated images → ~79 packed WebP sprites** (~1.0 MB added, total app ~2.4 MB vs 16 MB Toddle limit):
  - `bistro-backdrop.webp` (16:9 warm pass-counter kitchen)
  - `bistro-plate.webp`, `bistro-sunburst.webp`, `bistro-pat-kiss.webp`, `bistro-pat-skeptic.webp`, `bistro-pat-laugh.webp`, `bistro-pip-judge.webp`
  - 9 Mains × 4 stages (`raw`, `prepped`, `cooked`, `burnt`) = 36 sprites
  - 7 Sides × 4 stages (`raw`, `prepped`, `cooked`, `burnt`) = 28 sprites
  - 8 FX / Station icons (steam, fizz, sparkle, dubious smoke, board, pan, oven, pot)

## 3-Session Build Roadmap
- **Session 1 (Done):** Saved plan, generated & PIL-sliced **79 crisp WebP sprites** (`711.2 KB`, zero clipping/halos) into `science-chef/assets/bistro-*.webp`, added `src/23-bistro-sfx.js` (muted-by-default Web Audio synth) and `src/25-bistro-data.js` (9 Mains + 7 Sides, Class 1–6 unlock matrix, procedural BoTW naming, deterministic chemistry simulation, trap checks, Chef Pat interview evaluator), wired into `build.js` (**2.4 MB / 106 sprites total**), and passed `node science-chef/tests/check_bistro_data.js` (**4,200 combos, 0 Grade 6 jargon hits**).
- **Session 2 (Done):** Built `src/24-bistro-kitchen.js` + responsive *Bob's Burgers* diner CSS + top-bar `🍽️ Bistro` button & `#view-bistro` + Home showcase card + Class 1 badge shortcut: Aim Picker (8 Bistro tickets), 2-piece Plate Builder with Class 1–6 locked/reward crates + Surprise Me button, Prep/Station/Helper/Heat/Time controls, muted-by-default SFX toggle, animated *Breath of the Wild* reveal modal (suspense rattle → rotating sunburst + layered plate + FX + Dubious wobble), Cool-Down Undo Test, optional X-Ray Goggle Peek, and Recipe Discovery Book (16 Discoveries + Plate Log). Passed `node science-chef/tests/check_bistro_data.js` and `python3 science-chef/tests/test_bistro_s2.py` (0 errors, 0 external requests, 0px mobile overflow, visual QA screenshots inspected & polished). Built `Science-Chef-offline.html` (**2,407.9 KB / 106 sprites**).
- **Session 3 (Done):** Built the **4-round Chef Pat Comic Pitch + Verdict Stamp** (`#bsPitchBtn` + `#bsPitchLatestBtn` + Plate Log `Pitch`/`PDF` buttons, dynamic Round 3 `Words to use` chips, Chef Pat/Pip trap callouts on wrong guesses, animated rubber Verdict Stamp with `SC.bistroSfx.play('stamp')`, and pitch persistence on `bistro.lastPlate` & `bistro.history`) and the **Bistro Tasting Card PDF** (strictly 2 A4 pages across Student, Blank Template, and Answer Key modes; blue student answers, zero teacher comment box, plated hero visual, dish name, aim, cooking steps table, Undo/X-Ray tags, 4-round interview + Verdict Stamp; wired to `#savePdfBtn` & Teacher Page code `CHEF` with STATED AI-feedback format). Passed `node science-chef/tests/check_bistro_data.js`, `node science-chef/tests/check_build_tasks.js`, and `python3 science-chef/tests/test_bistro_s3.py` (0px overflow at 1280/820/390, PDF pages: student=2 / blank=2 / key=2, 0 console errors, 0 external requests, key screenshots visually inspected & polished). Built `Science-Chef-offline.html` (**2,469.7 KB / 106 sprites**).
- **Bistro v2 Diner & Interactivity Upgrade (Done):** Added **20 new cartoon WebP sprites** (Spanish Omelette, Meat & Potato Pie, Cheesy Toastie, Cheeseburger, Veggie Pizza, Tofu Stir-Fry, Choc-Chip & Apple Pancakes, Roast Chicken Traybake, Egg on Toast, Buttered Toast, Dubious Mystery Dish, Crispy Chips, Hot Chocolate Mug, Berry Ice Slush, Fizzy Lemonade, Open Oven, Stand Mixer, Cast-Iron Pan top, Enamel Pot top). Reorganized menu into **Main (Base + up to 2 Mix-Ins)** + **real Side** (`Chips / Potato`, `Veggie Medley`, `Apple Slices`, `Side Toast`) + **optional Drink / Frozen Treat** (`Berry Ice Slush`, `Hot Chocolate`, `Fizzy Lemonade`), keeping Class 1 starter super simple (`Egg`, `Bread`, `Potato`, `Butter`, `Apple`, `Berry Ice`). Added **Interactive Drag-and-Drop Cooking Bench** (pointer drag + tap fallback for Pan, Open/Close Oven, Boiling Pot, Stand Mixer Bowl, Chopping Board with live **Doneness Bar**, animations, speed toggle, heat dial). Passed `node science-chef/tests/check_bistro_data.js`, `node science-chef/tests/check_build_tasks.js`, and `python3 science-chef/tests/test_bistro_v2.py` (0px overflow at 1280/820/390, PDF pages: student=2 / blank=2 / key=2, 0 errors, 0 external requests). Built `Science-Chef-offline.html` (**2,999.6 KB / 126 sprites**).
