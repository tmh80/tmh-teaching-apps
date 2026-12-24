#!/usr/bin/env node
/* ==========================================================================
   Science Chef Academy — Static Toddle PDFs & Zip Packager
   Usage: node science-chef/make-worksheets.js
   Generates in science-chef/worksheets/ (and packs Science-Chef-Toddle-files.zip):
     - One folder per Academy Class (Classes 1–6) and per Build Task (1–4), each with:
         1-Blank-Template.pdf
         2-Answer-Key.pdf
         3-Marking-Scheme.pdf
         AI-feedback-instructions.txt
     - All-Answer-Keys.pdf (merged via pdfunite)
     - All-AI-Feedback-Instructions.txt
     - READ ME.txt
     - Science-Chef-Toddle-files.zip (also copied to dist/)
   ========================================================================== */
'use strict';
const { execFileSync } = require('child_process');
const path = require('path');

const APP_DIR = __dirname;
const PY_SCRIPT = `
import os, shutil, subprocess, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

APP_DIR = Path(${JSON.stringify(APP_DIR)})
DIST_DIR = APP_DIR / "dist"
TEST_HTML = DIST_DIR / "test.html"
OUT_DIR = APP_DIR / "worksheets"

# Clean stale files from any previous run
if OUT_DIR.exists():
    shutil.rmtree(OUT_DIR)
OUT_DIR.mkdir(parents=True, exist_ok=True)

SHEETS = [
    ("sec",  "class1_pantry",      "Class-1-The-Pantry"),
    ("sec",  "class2_stove",       "Class-2-At-the-Stove"),
    ("sec",  "class3_mixing",      "Class-3-The-Mixing-Bowl"),
    ("sec",  "class4_grill",       "Class-4-The-Grill-and-Oven"),
    ("sec",  "class5_fizz",        "Class-5-The-Fizz-Lab"),
    ("sec",  "class6_test",        "Class-6-The-Test-Kitchen"),
    ("task", "bt1_melting_ice",    "Build-Task-1-Melting-Ice-Cube"),
    ("task", "bt2_empty_space",    "Build-Task-2-Empty-Space-and-Dissolving"),
    ("task", "bt3_fizz_showdown",  "Build-Task-3-Soda-vs-Powder-Showdown"),
    ("task", "bt4_heat_trap",      "Build-Task-4-Heat-Trap-Detective"),
]

all_key_pdfs = []
all_ai_blocks = []

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    page.goto(TEST_HTML.as_uri(), wait_until="load")
    page.wait_for_timeout(300)

    # Enter Teacher Mode (code CHEF) so answer keys & schemes unlock cleanly
    page.evaluate("""() => {
      window.__chef.store.set('user', { name: 'Teacher', cls: '6', teacher: true });
      const bg = document.getElementById('shGateBg');
      if (bg) bg.remove();
      const tour = document.getElementById('shTourBg');
      if (tour) tour.remove();
    }""")
    page.wait_for_timeout(150)

    def render_pdf(out_path):
        page.wait_for_timeout(180)
        page.pdf(
            path=str(out_path),
            format="A4",
            print_background=True,
            margin={"top": "12mm", "bottom": "12mm", "left": "12mm", "right": "12mm"}
        )
        # Close the overlay
        page.evaluate("""() => {
          const btn = document.getElementById('wsCloseBtn');
          if (btn) btn.click();
          else {
            document.querySelectorAll('.ws-overlay').forEach(e => e.remove());
            delete document.body.dataset.ws;
          }
        }""")

    for ptype, item_id, folder_name in SHEETS:
        folder = OUT_DIR / folder_name
        folder.mkdir(parents=True, exist_ok=True)

        # 1. Blank Template (MUST contain zero MYP strings)
        if ptype == "sec":
            page.evaluate(f"window.__chef.openWorksheet('blank', '{item_id}')")
        else:
            page.evaluate(f"window.__chef.openBuildSheet('{item_id}', 'blank')")
        blank_txt = page.inner_text("#wsSheetInner")
        assert "MYP" not in blank_txt, f"MYP leaked onto Blank Template of {folder_name}!"
        render_pdf(folder / "1-Blank-Template.pdf")

        # 2. Answer Key
        if ptype == "sec":
            page.evaluate(f"window.__chef.openWorksheet('key', '{item_id}')")
        else:
            page.evaluate(f"window.__chef.openBuildSheet('{item_id}', 'key')")
        key_pdf = folder / "2-Answer-Key.pdf"
        render_pdf(key_pdf)
        all_key_pdfs.append(str(key_pdf))

        # 3. Marking Scheme
        page.evaluate(f"window.__chef.openMarkingScheme('{ptype}', '{item_id}')")
        render_pdf(folder / "3-Marking-Scheme.pdf")

        # 4. Written AI Feedback Text for Toddle
        if ptype == "sec":
            ai_txt = page.evaluate(f"""() => {{
              const sec = window.__chef.getSections().find(s => s.id === '{item_id}');
              return window.__chef.buildAIFeedbackText([sec], []);
            }}""")
        else:
            ai_txt = page.evaluate(f"""() => {{
              const t = window.__chef.getBuildTasks().find(x => x.id === '{item_id}');
              return window.__chef.buildAIFeedbackText([], [t]);
            }}""")
        (folder / "AI-feedback-instructions.txt").write_text(ai_txt, encoding="utf-8")
        all_ai_blocks.append(f"#################### {folder_name} ####################\\n" + ai_txt)
        print(f"  ✓ Generated {folder_name} (3 PDFs + AI-feedback-instructions.txt)")

    browser.close()

# Write merged AI feedback instructions
(OUT_DIR / "All-AI-Feedback-Instructions.txt").write_text("\\n\\n".join(all_ai_blocks), encoding="utf-8")

# Merge all Answer Keys into All-Answer-Keys.pdf via pdfunite
merged_keys = OUT_DIR / "All-Answer-Keys.pdf"
subprocess.run(["pdfunite", *all_key_pdfs, str(merged_keys)], check=True)
print(f"  ✓ Merged {len(all_key_pdfs)} Answer Keys -> {merged_keys.name}")

# Write READ ME.txt
readme = """Science Chef Academy (Grade 6) — Files for Toddle

Toddle's AI feedback settings cannot take PDF attachments. Instead:
1. Open Science-Chef-offline.html and click "For teachers" (top right).
2. Tick the Classes and/or Workshop Build Tasks you want to set.
3. Paste step 4 into Toddle's AI task maker, and paste step 5 (unlocked with code CHEF)
   into Toddle's AI feedback box. Each folder below also has a single-sheet
   AI-feedback-instructions.txt copy.

The PDFs inside each folder are for your own records and paper copies:
  1-Blank-Template.pdf   — clean printable student copy (no MYP strands)
  2-Answer-Key.pdf       — model answers & Year 1 Criteria strands (teachers only)
  3-Marking-Scheme.pdf   — full marking rules, accepted answers & totals (teachers only)

All-Answer-Keys.pdf merges every Class and Build Task answer key into one PDF.
Teacher code inside Science Chef Academy: CHEF
"""
(OUT_DIR / "READ ME.txt").write_text(readme, encoding="utf-8")

# Pack Toddle zip (excluding the zip itself)
zip_path = OUT_DIR / "Science-Chef-Toddle-files.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(OUT_DIR):
        for fname in sorted(files):
            fp = Path(root) / fname
            if fp == zip_path:
                continue
            zf.write(fp, fp.relative_to(OUT_DIR))

shutil.copy2(zip_path, DIST_DIR / "Science-Chef-Toddle-files.zip")
print(f"  ✓ Packed {zip_path} ({zip_path.stat().st_size / 1024:.1f} KB)")
`;

console.log('Generating Science Chef Academy Toddle PDFs & zip...');
execFileSync('python3', ['-c', PY_SCRIPT], { stdio: 'inherit' });
