# ClassPanels

Cosy, illustrated classroom companion for macOS (Electron) — combining a **Classroom Designer**, **Manage Seating**, **Manage Groups**, **Timer**, **Fair Cold Call**, and **Checklist** in one offline desktop app.

## Installing on your Mac (no Terminal needed)

1. Open the **Actions** tab on GitHub and click **Build ClassPanels Mac App** (or check the **Releases** page for tagged builds).
2. Download the **ClassPanels-macOS-arm64** zip file and unzip it to get `ClassPanels-*.dmg`.
3. Double-click the `.dmg` and drag **ClassPanels** into your **Applications** folder.
4. **First launch on macOS:** because the app is not notarised with a paid Apple Developer account, macOS may show a security prompt the first time. Right-click **ClassPanels** in Applications and choose **Open** (or go to **System Settings → Privacy & Security → Open Anyway**). After that, it opens normally like any Mac app.

## What's inside

- **Warm Paper** (light) and **Chalkboard** (dark) hand-inked themes with bundled offline fonts (`Patrick Hand`, `Kalam`, `Atkinson Hyperlegible`, `JetBrains Mono`) and bespoke SVG icons.
- **Classroom Designer** (`Studio ▾ → Classroom Designer`): Build reusable room blueprints with resizable walls, flooring, rotatable science lab sinks & fixtures, cosy decor (animated aquarium, terrarium, plants, reading rug), your real rectangular table shapes, lab workbenches, and rotatable **trapezoid tables (1–3 seats)** that magnetically snap into **6-seat hexagons**. Click and drag in **Group Tables** mode to bundle tables together.
- **Manage Seating** (`Studio ▾ → Manage Seating`): Import a room from the Classroom Designer; walls, sinks, and decor stay locked in the background while you drag students to seat/swap instantly, or switch to **Move & Rotate Tables** to shift tables, trapezoids, workbenches, and the teacher's desk on the fly.
- **Bidirectional Seating ↔ Groups Sync**: Import table groups into **Manage Groups** with one click, or send activity groups straight back to your classroom tables.
- **Back-of-Room Readability**: Spacious upright name plates, one-click **First names / Full names** toggle, **Fit** auto-zoom, and **Projector Mode** (with student privacy flags hidden).
- **Global Fair Cold Call**: No-repeat popsicle-stick bag per class in the top bar that highlights the chosen student's desk on Live Seating.
- **Timer & Checklist**: Routine timer presets, Display Mode, and the full assignment Checklist with overdue tracking and student flags.

## Local development

### Prerequisites
- Node.js 20+ and npm

### Run locally
```bash
npm install
npm start
```
`npm start` bundles `src/` into a single offline `index.html` and launches Electron.

### Build the Mac `.dmg` locally
```bash
npm run dist:dmg
```
Outputs `dist/ClassPanels-*.dmg` (Apple Silicon `arm64`).

## Project structure
```
class-panels/
  main.js                  ← Electron main process
  preload.js               ← Secure IPC bridge
  build.js                 ← esbuild bundler (src/ → self-contained index.html)
  assets/                  ← App icon (.icns / .png) and DMG background
  src/
    App.jsx                ← Top bar, workspace shell, Studio router
    theme/                 ← Offline fonts (fonts.css) & Warm Paper / Chalkboard tokens
    ui/                    ← Hand-inked SVG Icons, Primitives, Help overlay
    store/                 ← Storage wrapper, data models, starter science room, migrations
    engine/                ← Trapezoid/hexagon geometry, seating/groups sync, randomisers, checklist logic, timer audio
    features/              ← Modular UI panels (room-canvas, room-designer, seating, groups, cold-call, checklist, timer, classes)
```
