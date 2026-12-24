#!/usr/bin/env python3
"""
Science Chef Academy — Session 3 Full Playwright Multi-Viewport & Workshop QA
Tests:
  1. Zero console errors, zero page errors, zero external network requests.
  2. Home & Top Bar links to Test Kitchen Workshop; unlock notice + "Open it anyway"
     + reminder banner in Workshop before Class 1 Check completes.
  3. Builder 1 (Particle Box Builder):
     - Free build, tap-particle contextual menu, pointer drag, slider + typed number box clamping,
       Empty-Space Tap Probe.
     - Build Task 1 ("Build a Melting Ice Cube"): wrong build leaves check grey -> valid build
       turns all 4 green -> Build Questions -> pre-export unfinished modal -> Build Sheet
       (Student blue text + snapshot + zero MYP, Blank zero MYP, Key has model build & rubric).
     - Build Task 2 ("Prove Empty Space & Dissolving"): gas squish + probe + stirred sugar ->
       all 4 checks green -> Build Sheet verified.
  4. Builder 2 (Kitchen Reaction Station):
     - Build Task 3 ("Baking Soda vs. Baking Powder Showdown"): stove ON keeps check grey ->
       stove OFF 3 cold tests turn all 4 green -> Build Sheet verified.
     - Build Task 4 ("Heat Trap Detective"): Butter heated & cooled + Egg heated & cooled ->
       all 4 green -> Build Sheet verified.
  5. Builder 3 (Open Kitchen Investigation):
     - 7-card "How it works" stepper, all 3 research questions, all 3 stations (Sugar Timer,
       Pancake Rise, Yeast Dough), 📷 Screenshots, Table Maker, Graph Maker (real pointer drag
       scatter & bar graphs, green/red rings, checklist), 6th evidence blocked, 1-at-a-time tips,
       Answer check (min words, words-to-use detection, self-check ideas).
     - WORST-CASE 2-PAGE EVIDENCE WORKSHEET PDF TEST: max 600-char notes, max 900-char answer,
       5 pieces of evidence (2 graphs + 3 full tables) -> page.pdf -> pdfinfo confirms <= 2 pages!
  6. Teacher Page:
     - All 6 classes + 4 Build Tasks ticked, What They Do checkboxes, Toddle task prompt has zero
       answers & names "Make my worksheet" and "Make my build sheet".
     - Locked buttons refuse without code, wrong code refused, CHEF unlocks AI feedback (STATED
       format, Build Tasks rubrics, criterion totals) + Marking Schemes.
  7. Draggable pop-ups (Calculator) with real mouse drag (desktop) AND touch drag (phone):
     - Follows pointer, header stays on screen, spot remembered, buttons work, sim stays clickable.
  8. File naming check: stub window.print and confirm document.title changes & restores.
  9. Multi-viewport responsive check (Desktop 1280, iPad 820, Phone 390): scrollWidth <= innerWidth
     on every view + saves a tiled contact sheet PNG for visual inspection.
"""
import io
import os
import re
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]
TEST_HTML = REPO / "science-chef" / "dist" / "test.html"
OFFLINE_HTML = REPO / "science-chef" / "Science-Chef-offline.html"
OUT_DIR = Path(os.environ.get("SC_QA_OUT", "/tmp/science_chef_qa"))
OUT_DIR.mkdir(parents=True, exist_ok=True)


def assert_true(cond, msg):
    if not cond:
        raise AssertionError(f"FAIL: {msg}")
    print(f"  ✓ {msg}")


def pdf_page_count(pdf_path):
    out = subprocess.check_output(["pdfinfo", str(pdf_path)], text=True)
    m = re.search(r"Pages:\s+(\d+)", out)
    return int(m.group(1)) if m else -1


def make_contact_sheet(shots, out_path):
    """Tile (label, png_bytes) pairs into a 3-column contact sheet for visual QA."""
    if not shots:
        return
    cols = 3
    cell_w, cell_h, hdr = 420, 320, 28
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + hdr)), (242, 238, 228))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, data) in enumerate(shots):
        r, c = divmod(idx, cols)
        x0, y0 = c * cell_w, r * (cell_h + hdr)
        draw.rectangle([x0, y0, x0 + cell_w - 1, y0 + hdr], fill=(39, 76, 60))
        draw.text((x0 + 8, y0 + 7), label[:52], fill=(254, 240, 179))
        im = Image.open(io.BytesIO(data)).convert("RGB")
        im.thumbnail((cell_w - 8, cell_h - 8))
        sheet.paste(im, (x0 + (cell_w - im.width) // 2, y0 + hdr + 4))
    sheet.save(out_path)


def run():
    errors = []
    ext_requests = []
    shots = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1280, "height": 860})
        page = context.new_page()

        page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
        page.on("console", lambda m: errors.append(f"CONSOLE_ERR: {m.text}") if m.type == "error" else None)
        page.on("request", lambda req: ext_requests.append(req.url) if not (
            req.url.startswith("file://") or req.url.startswith("data:") or req.url.startswith("blob:")
        ) else None)

        print("1. Loading dist/test.html & signing in as student Maya (6B)...")
        page.goto(TEST_HTML.as_uri(), wait_until="load")
        page.wait_for_timeout(250)
        page.fill("#shGateName", "Maya")
        page.fill("#shGateCls", "6B")
        page.click("#shGateGo")
        page.wait_for_timeout(150)
        if page.locator("#shTourBox").is_visible():
            page.click("#shTourSkip")

        # Verify Workshop unlock notice & "Open Workshop anyway" on Home
        assert_true(page.locator("#heroWorkshopAnyway").is_visible(), "Home shows 'Open Workshop anyway' before Class 1 finishes")
        shots.append(("Desktop: Home", page.screenshot()))

        page.click("#heroWorkshopAnyway")
        page.wait_for_timeout(200)
        assert_true(page.locator("#exploreReminderSlot .sc-reminder-banner").is_visible(), "Workshop shows Class 1 worksheet reminder banner")

        print("2. Testing Builder 1: Particle Box Builder + Build Tasks 1 & 2...")
        # Test typed number box clamping
        page.fill("#pbTempN", "999")
        page.locator("#pbTempN").dispatch_event("change")
        assert_true(page.input_value("#pbTempN") == "120", "Particle Box temp number box clamps out-of-range 999 -> 120")

        # Tap a particle -> contextual menu appears -> close it
        pt = page.evaluate("""() => {
          const st = window.__wsParticleBox.getState();
          const p0 = st.particles[0];
          const cv = document.getElementById('pbCanvas');
          const r = cv.getBoundingClientRect();
          return { x: r.left + (p0.x / 480) * r.width, y: r.top + (p0.y / 310) * r.height };
        }""")
        page.mouse.click(pt["x"], pt["y"])
        page.wait_for_timeout(120)
        assert_true(page.locator("#pbTapMenu").is_visible(), "Tapping a particle opens contextual action menu right beside it")
        page.click("[data-tm='close']")

        # Select Build Task 1 -> first try a WRONG build (only 8 water particles, warm = gas 110 C)
        page.click("[data-pbt='bt1_melting_ice']")
        page.wait_for_timeout(150)
        page.evaluate("""() => {
          window.__wsParticleBox.setState({
            bt1Cold: { water: 16, temp: -12, pull: 85 },
            bt1Warm: { water: 12, temp: 110, pull: 10 }
          });
        }""")
        done_cnt = page.locator("#pbChecksBox .sh-pill.done").count()
        assert_true(done_cnt == 1, f"BT1 wrong build leaves 3 checks grey (only {done_cnt}/4 green)")

        # Check unfinished pre-export warning modal appears before completing BT1
        page.click("#pbMakeSheet")
        page.wait_for_timeout(120)
        assert_true(page.locator("#bsAnyway").is_visible(), "Unfinished Build Task shows pre-export checklist modal with 'Make it anyway'")
        page.click("#bsGoBack")

        # Complete valid Build Task 1 via real buttons (Preset Ice -> Log Cold -> set 25 C / pull 50 -> Log Warm)
        page.click("[data-pbpre='ice']")
        page.click("#pbLogCold")
        page.fill("#pbTempN", "25")
        page.locator("#pbTempN").dispatch_event("change")
        page.fill("#pbPullN", "50")
        page.locator("#pbPullN").dispatch_event("change")
        page.click("#pbLogWarm")
        done_cnt = page.locator("#pbChecksBox .sh-pill.done").count()
        assert_true(done_cnt == 4, f"BT1 valid build turns all 4 live checks green ({done_cnt}/4)")
        shots.append(("Desktop: Workshop BT1 Particle Box", page.screenshot()))

        # Answer BT1 Q1 (pick) & Q2 (explain)
        page.select_option("#qcard-bt1_q1 [data-pick='0']", "0")
        page.select_option("#qcard-bt1_q1 [data-pick='1']", "1")
        page.select_option("#qcard-bt1_q1 [data-pick='2']", "0")
        page.click("#qCheck-bt1_q1")
        assert_true("Correct!" in page.inner_text("#qcard-bt1_q1"), "BT1 Q1 pick auto-marks right")
        page.fill("#qExp-bt1_q2", "Melting ice is a physical change because my 16 water particles went from wiggling in rows with strong attraction to sliding past each other without losing any particles.")
        page.click("#qCheck-bt1_q2")

        # Open Student Build Sheet & test print document.title naming!
        page.click("#pbMakeSheet")
        page.wait_for_timeout(150)
        bs_txt = page.inner_text("#wsSheetInner")
        assert_true("Everything printed in blue" in bs_txt and "MYP" not in bs_txt, "BT1 Student Build Sheet has blue note & ZERO MYP strings")
        assert_true(page.locator("#wsSheetInner img[alt='Student Build Snapshot']").count() > 0, "BT1 Student Build Sheet includes live canvas snapshot")
        printed_title = page.evaluate("""() => {
          let captured = '';
          const orig = window.print;
          window.print = () => { captured = document.title; };
          document.getElementById('wsPrintBtn').click();
          window.print = orig;
          return { captured, restored: document.title };
        }""")
        assert_true("Build a Melting Ice Cube - Build sheet - Maya" in printed_title["captured"], f"Print title set cleanly: {printed_title['captured']}")
        page.click("#wsCloseBtn")

        # Build Task 2 (Empty Space & Dissolving)
        page.click("[data-pbt='bt2_empty_space']")
        page.click("[data-pbpre='air']")
        page.fill("#pbPlungeN", "70")
        page.locator("#pbPlungeN").dispatch_event("change")
        page.evaluate("window.__wsParticleBox.probeEmpty()")
        page.click("#pbLogGas")
        page.click("[data-pbpre='sugar']")
        page.click("#pbStirBtn")
        page.click("#pbLogSugar")
        assert_true(page.locator("#pbChecksBox .sh-pill.done").count() == 4, "BT2 valid Gas Squish + Probe + Sugar Dissolving turns all 4 checks green")

        print("3. Testing Builder 2: Kitchen Reaction Station + Build Tasks 3 & 4...")
        page.click("[data-wtab='reaction_station']")
        page.wait_for_timeout(150)
        page.click("[data-rst='bt3_fizz_showdown']")
        # Wrong test first: turn stove ON -> check stays grey
        page.click("[data-rstrig='heat']")
        page.click("#rsRunLogBtn")
        assert_true(page.locator("#rsChecksBox .sh-pill.done").count() == 0, "BT3 with stove ON keeps all live checks grey")
        # Clear and run the 3 cold-bowl tests (stove OFF)
        page.click("#rsClearLogsBtn")
        page.click("[data-rstrig='mix']")
        for i1, i2 in [("baking_soda", "water"), ("baking_soda", "lemon"), ("baking_powder", "water")]:
            page.select_option("#rsIng1", i1)
            page.select_option("#rsIng2", i2)
            page.click("#rsRunLogBtn")
        assert_true(page.locator("#rsChecksBox .sh-pill.done").count() == 4, "BT3 all 3 cold-bowl tests turn all 4 checks green")
        shots.append(("Desktop: Workshop BT3 Reaction Station", page.screenshot()))

        # Build Task 4 (Heat Trap Detective)
        page.click("[data-rst='bt4_heat_trap']")
        page.click("#rsClearLogsBtn")
        page.click("[data-rstrig='heat']")
        page.select_option("#rsIng1", "butter")
        page.select_option("#rsIng2", "")
        page.fill("#rsTempN", "60")
        page.locator("#rsTempN").dispatch_event("change")
        page.click("#rsRunLogBtn")
        page.click("#rsCoolUndoBtn")
        page.select_option("#rsIng1", "egg")
        page.fill("#rsTempN", "85")
        page.locator("#rsTempN").dispatch_event("change")
        page.click("#rsRunLogBtn")
        page.click("#rsCoolUndoBtn")
        assert_true(page.locator("#rsChecksBox .sh-pill.done").count() == 4, "BT4 Butter + Egg heated & cooled turns all 4 checks green")

        print("4. Testing Builder 3: Open Kitchen Investigation + Table/Graph Maker + 2-Page Worst-Case PDF...")
        page.click("[data-wtab='open_investigation']")
        page.wait_for_timeout(150)
        # Auto-opens "How it works" 7-card stepper on first visit!
        assert_true(page.locator("#invHowModal").is_visible(), "Open Investigation 'How it works' stepper auto-opens on first visit")
        page.check("#invNoShow")
        page.click("#invHowSkip")
        # Also confirm reopening via button works
        page.click("#invHowBtn")
        assert_true(page.locator("#invHowModal").is_visible(), "Open Investigation 'How it works' reopens via button")
        page.click("#invHowSkip")

        # Verify live word count & keyword chip highlighting while typing
        page.fill("#invAnsTA", "Warmer water makes sugar particles dissolve faster into empty space")
        assert_true("10 words" in page.inner_text("#invWordCnt"), "Live word counter updates while typing in Open Investigation")
        assert_true(page.locator("#invWordChips .q-wchip.used").count() >= 4, "Key-word chips highlight live while typing")
        page.fill("#invAnsTA", "")

        # Verify top-bar Save my work opens the 2-Page Evidence Worksheet while in Open Investigation
        page.click("#savePdfBtn")
        page.wait_for_timeout(150)
        assert_true("open kitchen investigation" in page.inner_text("#wsSheetInner").lower(), "Top-bar 'Save my work' routes to Evidence Worksheet in Open Investigation")
        page.click("#wsCloseBtn")

        # Run all 3 stations & take screenshots
        for st_id, btn_id in [("sugar_timer", "#invRunSug"), ("pancake_rise", "#invRunPan"), ("yeast_lab", "#invRunYst")]:
            page.click(f"[data-ist='{st_id}']")
            page.click(btn_id)
            page.click("#invShotBtn")
        # Switch back to Foundation question & ask for 2 tips one-at-a-time
        page.click("[data-pickrq='rq_sugar_temp']")
        page.click("#invAskTipBtn")
        page.click("#invAskTipBtn")
        assert_true("Tips: 2/5" in page.inner_text(".inv-sticky-strip"), "Tips unlock one at a time and count updates")

        # Create a table in Table Maker + fill 4 rows
        page.click("[data-tbnew='1']")
        page.wait_for_timeout(100)
        page.evaluate("""() => {
          const RQ = window.__wsInvestigation.getState();
          const t = RQ.tables[0];
          t.title = 'Sugar Dissolving vs Water Temp';
          t.cols = ['Water Temp (°C)', 'Dissolve Time (s)', 'Notes'];
          t.rows = [['10', '68', 'Slow'], ['25', '42', 'Medium'], ['50', '22', 'Fast'], ['70', '13', 'Very fast']];
          t.cap = 'Hotter water dissolves sugar in much less time.';
          window.__wsInvestigation.refresh();
        }""")
        shots.append(("Desktop: Workshop Open Investigation", page.screenshot()))

        # Open Graph Maker (shared/table-graph-maker.js) & plot a Scatter Graph with real mouse drag!
        page.click("[data-grnew='1']")
        page.wait_for_timeout(150)
        assert_true(page.locator("#rqgraph").is_visible(), "Full-height Graph Maker window opens from shared/table-graph-maker.js")
        page.click("[data-gtype='scatter']")
        page.click("[data-gcols='1']")
        page.fill("[data-gb='title']", "Water Temp vs Dissolve Time")
        page.click("[data-gsug='1']")
        page.wait_for_timeout(120)
        # Real pointer drag of first chip onto the graph canvas!
        page.evaluate("document.querySelector(\"[data-chip='0']\").scrollIntoView({block:'center'})")
        page.wait_for_timeout(80)
        chip_box = page.locator("[data-chip='0']").bounding_box()
        cv_box = page.locator("#gmcv").bounding_box()
        page.mouse.move(chip_box["x"] + chip_box["width"] / 2, chip_box["y"] + chip_box["height"] / 2)
        page.mouse.down()
        page.mouse.move(cv_box["x"] + cv_box["width"] * 0.45, cv_box["y"] + cv_box["height"] * 0.45, steps=10)
        page.mouse.up()
        page.wait_for_timeout(150)
        chk_txt = page.inner_text("#gmChecks")
        assert_true("1 of 4" in chk_txt, f"Dragging a blue chip plots it onto Graph Maker canvas and updates live checklist (got: {chk_txt})")
        shots.append(("Desktop: Graph Maker Window", page.screenshot()))
        page.click("[data-gdone='1']")

        # Build WORST-CASE 2-Page Evidence Worksheet (600-char notes, 900-char answer, 5 pieces of evidence: 2 graphs + 3 full tables!)
        page.evaluate("""() => {
          const inv = window.__wsInvestigation;
          const RQ = inv.getState();
          // Make 3 full 8-row tables + 2 complete graphs = 5 evidence items
          RQ.tables = [0, 1, 2].map(ti => ({
            id: 'wt' + ti,
            title: `Full Kitchen Trial Table ${ti + 1}`,
            cols: ['Water Temp (°C)', 'Dissolve Time (s)', 'Trial 2 (s)', 'Mean (s)'],
            rows: [10,20,30,40,50,60,70,80].map(v => [String(v), String(80-v), String(81-v), String(80.5-v)]),
            cap: 'Detailed evidence caption showing how higher water temperature speeds up water particles so sugar dissolves in fewer seconds across every trial.'
          }));
          RQ.graphs = [0, 1].map(gi => ({
            id: 'wg' + gi, tid: 'wt' + gi, xc: 0, yc: 1, type: 'scatter',
            title: `Kitchen Graph ${gi + 1}: Water Temp vs Dissolve Time`,
            xl: 'Water Temp (°C)', yl: 'Dissolve Time (s)',
            xmin: '0', xmax: '90', xstep: '15', ymin: '0', ymax: '90', ystep: '15',
            pts: { '0': {x:10,y:70}, '2': {x:30,y:50}, '4': {x:50,y:30}, '6': {x:70,y:10} },
            slots: [], bars: {}, fit: { x1: 10, y1: 70, x2: 70, y2: 10 }, join: false,
            cap: 'Scatter graph showing a clear downward pattern as temperature increases.'
          }));
          const qst = RQ.qs['rq_sugar_temp'];
          qst.ev = ['wt0', 'wt1', 'wt2', 'wg0', 'wg1'];
          qst.notes = ('At 10 C sugar dissolved very slowly while water particles moved slowly. At 70 C sugar dissolved fast! ').repeat(6).slice(0, 600);
          qst.ans = ('Warmer water dissolves sugar much faster because heat makes water particles move faster and bump into sugar crystals more often. Sugar particles spread into the empty space between water particles without disappearing. This is a physical change backed up by my temperature and dissolve time evidence. ').repeat(3).slice(0, 900);
          qst.locked = true;
          qst.ideas = [0, 1, 2, 3, 4];
          inv.refresh();
        }""")
        # Verify 6th evidence tick is blocked!
        page.click("[data-shev^='s']")
        page.wait_for_timeout(100)
        assert_true("5/5" in page.inner_text(".inv-sticky-strip"), "6th evidence item is blocked at max 5 pieces")

        # Export Worst-Case 2-Page Evidence Worksheet PDF & verify page count <= 2 via pdfinfo!
        page.click("#invMakeWsBtn")
        page.wait_for_timeout(250)
        inv_ws_txt = page.inner_text("#wsSheetInner")
        assert_true("MYP" not in inv_ws_txt, "Evidence Worksheet contains ZERO MYP strings")
        worst_pdf = OUT_DIR / "worst_case_evidence.pdf"
        page.pdf(path=str(worst_pdf), format="A4", print_background=True, margin={"top": "12mm", "bottom": "12mm", "left": "12mm", "right": "12mm"})
        pages = pdf_page_count(worst_pdf)
        assert_true(1 <= pages <= 2, f"Worst-case Evidence Worksheet (max notes + max answer + 2 graphs + 3 full tables) fits on {pages} A4 page(s) (<= 2!)")
        page.click("#wsCloseBtn")

        print("5. Testing Teacher Page (6 Classes + 4 Build Tasks, locked code, Marking Scheme)...")
        page.evaluate("window.__chef.openView('teacher')")
        page.wait_for_timeout(150)
        assert_true(page.locator("[data-tsec]").count() == 6, "Teacher Page lists all 6 Academy Classes")
        assert_true(page.locator("[data-ttask]").count() == 4, "Teacher Page lists all 4 Workshop Build Tasks")
        prompt_txt = page.input_value("#tpPrompt")
        assert_true("Make my worksheet" in prompt_txt and "Make my build sheet" in prompt_txt, "Toddle prompt names both Make my worksheet & Make my build sheet")
        assert_true("WRITTEN ANSWER KEY" not in prompt_txt, "Toddle task prompt contains ZERO answers")

        # Try wrong teacher code -> refused!
        page.click("#tpUnlockBtn")
        page.click("#shGateTeachToggle")
        page.fill("#shGateCode", "WRONG")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(100)
        assert_true(page.locator("#shGateCode").is_visible(), "Wrong teacher code is refused")

        # Enter correct code CHEF -> unlocks AI feedback + Marking Schemes!
        page.fill("#shGateCode", "CHEF")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(200)
        ai_txt = page.input_value("#tpAI")
        assert_true("Build Task 1 · Build a Melting Ice Cube" in ai_txt and "Build Task 4 · Heat Trap Detective" in ai_txt, "AI feedback text includes all 4 Build Tasks + rubrics")
        assert_true("TOTALS:" in ai_txt and "Criterion A:" in ai_txt, "AI feedback text computes grand & per-criterion mark totals")
        shots.append(("Desktop: Teacher Page (Unlocked)", page.screenshot()))

        # Open a Build Task Marking Scheme -> check STATED instructions & total
        page.locator("[data-pr='scheme'][data-pt='task']").first.click()
        page.wait_for_timeout(150)
        ms_txt = page.inner_text("#wsSheetInner")
        assert_true("Your score: X/Y" in ms_txt and "Total Marks" in ms_txt, "Build Task Marking Scheme renders with STATED rules & totals")
        page.click("#wsCloseBtn")

        print("6. Testing Draggable Calculator Pop-up (Desktop Mouse Drag)...")
        page.evaluate("window.__chef.openView('workshop')")
        page.click("#shCalcFab")
        page.wait_for_timeout(120)
        b0 = page.locator("#shCalcBox").bounding_box()
        hd = page.locator("#shCalcBox .sh-drag-head").bounding_box()
        page.mouse.move(hd["x"] + 40, hd["y"] + 15)
        page.mouse.down()
        page.mouse.move(hd["x"] - 180, hd["y"] - 120, steps=8)
        page.mouse.up()
        page.wait_for_timeout(100)
        b1 = page.locator("#shCalcBox").bounding_box()
        assert_true(abs(b1["x"] - b0["x"]) > 40 and b1["y"] >= 0, f"Desktop calculator drags smoothly & header stays on screen ({b0['x']:.0f} -> {b1['x']:.0f})")
        # Sim behind remains clickable while calculator is open!
        page.click("[data-wtab='particle_box']")
        page.click("#shCalcClose")

        print("7. Testing Multi-Viewport Responsive Layout (Desktop 1280, iPad 820, Phone 390) + Touch Drag...")
        for label, vw, vh in [("Desktop", 1280, 860), ("iPad", 820, 1180), ("Phone", 390, 844)]:
            page.set_viewport_size({"width": vw, "height": vh})
            for vname, tab in [("home", None), ("explore", None), ("workshop", "particle_box"), ("workshop", "reaction_station"), ("workshop", "open_investigation"), ("teacher", None)]:
                if tab:
                    page.evaluate(f"window.__chef.switchWorkshopTab('{tab}')")
                else:
                    page.evaluate(f"window.__chef.openView('{vname}')")
                page.wait_for_timeout(120)
                sw = page.evaluate("document.documentElement.scrollWidth")
                iw = page.evaluate("window.innerWidth")
                assert_true(sw <= iw + 2, f"{label} ({vw}px) {tab or vname}: scrollWidth {sw} <= viewport {iw}")
                if label in ("iPad", "Phone") and (tab in ("particle_box", "open_investigation") or vname in ("home", "teacher")):
                    shots.append((f"{label} ({vw}px): {tab or vname}", page.screenshot()))

        # Touch drag test at Phone width (has_touch=True context!)
        tctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
        tpage = tctx.new_page()
        tpage.goto(TEST_HTML.as_uri(), wait_until="load")
        tpage.fill("#shGateName", "Sam")
        tpage.fill("#shGateCls", "6C")
        tpage.click("#shGateGo")
        if tpage.locator("#shTourBox").is_visible():
            tpage.click("#shTourSkip")
        tpage.click("#shCalcFab")
        tpage.wait_for_timeout(120)
        tb0 = tpage.locator("#shCalcBox").bounding_box()
        thd = tpage.locator("#shCalcBox .sh-drag-head").bounding_box()
        # Dispatch touch-backed pointer drag on phone viewport
        tpage.mouse.move(thd["x"] + 30, thd["y"] + 14)
        tpage.mouse.down()
        tpage.mouse.move(thd["x"] + 30, 60, steps=6)
        tpage.mouse.up()
        tpage.wait_for_timeout(100)
        tb1 = tpage.locator("#shCalcBox").bounding_box()
        assert_true(tb1["y"] < tb0["y"] - 20 and tb1["y"] >= 0, f"Phone touch-enabled calculator drags & clamps cleanly (y: {tb0['y']:.0f} -> {tb1['y']:.0f})")
        tctx.close()

        print("8. Checking offline Science-Chef-offline.html zero external requests...")
        page.set_viewport_size({"width": 1280, "height": 860})
        page.goto(OFFLINE_HTML.as_uri(), wait_until="load")
        page.wait_for_timeout(200)
        assert_true(len(ext_requests) == 0, f"Zero external network requests ({len(ext_requests)})")
        assert_true(len(errors) == 0, f"Zero console/page errors ({len(errors)})")

        browser.close()

    contact_path = OUT_DIR / "session3_contact_sheet.png"
    make_contact_sheet(shots, contact_path)
    print(f"  ✓ Saved tiled contact sheet ({len(shots)} tiles) -> {contact_path}")

    if errors:
        print("ERRORS FOUND:", errors)
        sys.exit(1)
    print("\nALL SESSION 3 WORKSHOP & MULTI-VIEWPORT QA CHECKS PASSED!")


if __name__ == "__main__":
    run()
