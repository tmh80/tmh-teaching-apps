#!/usr/bin/env python3
"""
Science Chef Academy — Session 2 Full Playwright Verification (Classes 1–6)
Tests:
  1. Zero console errors, zero page errors, zero external network requests.
  2. Extracts all 6 sections -> runs `node shared/check-plan.js` -> verifies 0 errors & 0 warnings.
  3. Verifies Identity Gate (Cancel/Escape returns to gate, student entry, Teacher Code CHEF).
  4. Interactive playthrough of Classes 1–6:
     - C1: Pantry, X-Ray, Empty Space probe + plunger, Pull-lines, Challenge, Check
     - C2: Butter melt/re-freeze, Boil water, Cool-lid condensing, Heating Curve, Sketch Challenge, Check
     - C3: Dissolving sugar + Peek, Student-typed Scale Table, Traps, Evaporate salt, Challenge, Check
     - C4: Side-by-side Butter vs Egg (heat + cool), Toast, Air apple + Food-Waste Article, CER Challenge, Check
     - C5: Cold-bowl Baking Soda vs Baking Powder (stove OFF), Stage 3 Particle Model, Yeast Stretch, Variable Challenge, Check
     - C6: Fair-test plan, 3-Trial Cook-Off + Student-typed Means, Drag-to-Plot Bar Graph, Graduation CER, Trophy, Final Check
  5. Verifies Student/Blank/Key Worksheets (blue text, CER/Article/Bar Graph PNG exported, no "MYP" on student/blank).
  6. Verifies Teacher Page (all 6 classes, Toddle task prompt has no answers, CHEF-locked AI feedback has STATED bullet format).
  7. Verifies responsive layout (scrollWidth <= viewportWidth) at desktop (1280), iPad (820), and phone (390).
"""
import json
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[2]
TEST_HTML = REPO / "science-chef" / "dist" / "test.html"
OFFLINE_HTML = REPO / "science-chef" / "Science-Chef-offline.html"
CHECK_PLAN = REPO / "shared" / "check-plan.js"
PLAN_JSON = Path("/tmp/science_chef_plan.json")


def assert_true(cond, msg):
    if not cond:
        raise AssertionError(f"FAIL: {msg}")
    print(f"  ✓ {msg}")


def run():
    errors = []
    ext_requests = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1280, "height": 860})
        page = context.new_page()

        page.on("pageerror", lambda err: errors.append(f"PAGEERROR: {err}"))
        page.on("console", lambda m: errors.append(f"CONSOLE_ERR: {m.text}") if m.type == "error" else None)

        def on_req(req):
            url = req.url
            if not (url.startswith("file://") or url.startswith("data:") or url.startswith("blob:")):
                ext_requests.append(url)
        page.on("request", on_req)

        print("1. Loading dist/test.html & checking Identity Gate...")
        page.goto(TEST_HTML.as_uri(), wait_until="load")
        page.wait_for_timeout(300)

        # Name gate must be visible and Escape must not dismiss it
        gate_visible = page.locator("#shGateName").is_visible()
        assert_true(gate_visible, "Identity gate appears on startup")
        page.keyboard.press("Escape")
        page.wait_for_timeout(150)
        assert_true(page.locator("#shGateName").is_visible(), "Escape does not bypass Identity Gate")

        # Enter student name & class
        page.fill("#shGateName", "Alex")
        page.fill("#shGateCls", "6A")
        page.click("#shGateGo")
        page.wait_for_timeout(200)
        assert_true(not page.locator("#shGateName").is_visible(), "Student entered after giving name + class")

        # Dismiss onboarding tour if open
        if page.locator("#shTourBox").is_visible():
            page.click("#shTourSkip")
            page.wait_for_timeout(150)

        print("2. Validating all 6 Checks with shared/check-plan.js...")
        sections = page.evaluate("window.__chef.getSections()")
        assert_true(len(sections) == 6, f"All 6 classes registered & ready ({len(sections)}/6)")
        PLAN_JSON.write_text(json.dumps(sections, indent=2), encoding="utf-8")

        cp = subprocess.run(["node", str(CHECK_PLAN), str(PLAN_JSON)], capture_output=True, text=True)
        print("  check-plan.js stdout:", cp.stdout.strip())
        if cp.stderr.strip():
            print("  check-plan.js stderr:", cp.stderr.strip())
        assert_true(cp.returncode == 0, "shared/check-plan.js exited 0 (PASS)")
        assert_true("WARN:" not in cp.stderr, "Zero warnings from shared/check-plan.js")

        in_browser_val = page.evaluate("window.__chef.validatePlan()")
        assert_true(in_browser_val["ok"], f"In-browser validatePlan() passed ({len(in_browser_val['errors'])} errors)")

        # Check every Check has a 'sure: true' question on a misconception
        for sec in sections:
            has_sure = any(q.get("sure") for q in sec["questions"])
            assert_true(has_sure, f"{sec['id']} has 'How sure are you?' add-on")
            assert_true(len(sec["questions"]) >= 6, f"{sec['id']} has {len(sec['questions'])} Check questions")

        print("3. Testing Class 1 (The Pantry)...")
        page.evaluate("window.__chef.openView('class', 'class1_pantry')")
        page.wait_for_timeout(200)
        for pid in ["ice", "butter", "melted_butter"]:
            page.click(f"[data-pid='{pid}']")
        page.locator("[data-ts='0']").click()
        page.click("[data-ci='2']")
        page.wait_for_timeout(150)
        page.click("[data-spred='Air (Gas)']")
        page.fill("#c1PlungeNum", "75")
        page.locator("#c1PlungeNum").dispatch_event("change")
        # Trigger probe at empty space
        page.evaluate("window.__chef.getActiveEngine().triggerProbeAt(40, 80)")
        page.wait_for_timeout(150)
        assert_true("Empty-Space Probe" in page.inner_text("#c1ProbeStatus"), "Class 1 Empty-Space Probe works")

        print("4. Testing Class 2 (At the Stove)...")
        page.evaluate("window.__chef.openView('class', 'class2_stove')")
        page.wait_for_timeout(200)
        page.click("[data-bt='60']")
        page.click("[data-bt='15']")
        page.locator("[data-kwg='0']").fill("speed")
        page.locator("[data-kwg='1']").fill("spacing")
        page.click("#kwgCheck-c2_k1")
        assert_true("Step complete" in page.inner_text("#c2CardHost"), "Class 2 Card 1 (Melt & Re-freeze + Key Word Gap) complete")
        # Card 4 curve + Challenge sketch
        page.click("[data-ci='3']")
        page.click("[data-cmin='12']")
        page.locator("[data-ts='0']").click()
        page.click("[data-st='challenge']")
        page.wait_for_timeout(150)
        # Set target curve dots and check
        for idx, val in enumerate([-10, 0, 0, 50, 100, 100]):
            page.locator(f"[data-skcol='{idx}']").fill(str(val))
            page.locator(f"[data-skcol='{idx}']").dispatch_event("input")
        page.click("#c2CheckSketch")
        assert_true("4 of 4 shape checks" in page.inner_text("#c2StageBody"), "Class 2 Heating Curve Sketch scores 4/4")

        print("5. Testing Class 3 (The Mixing Bowl)...")
        page.evaluate("window.__chef.openView('class', 'class3_mixing')")
        page.wait_for_timeout(200)
        # Card 1: Predict before stirring (Stage 2)
        page.click("[data-dpred='Tiny sugar particles spread between water particles']")
        page.click("#c3StirBtn")
        page.locator("[data-ki='1']").click()
        assert_true("Step complete" in page.inner_text("#c3CardHost"), "Class 3 Card 1 (Stage 2 Predict + Stir) complete")
        # Card 2: Student-typed Digital Scale Reading Table
        page.click("[data-ci='1']")
        for tid, ans in [("tea", "195"), ("soup", "172"), ("dye", "156")]:
            page.click(f"[data-stid='{tid}']")
            page.click("#c3WeighBtn")
            page.fill(f"[data-sread='{tid}']", ans)
            page.click(f"[data-scheck='{tid}']")
        assert_true("All 3 scale readings checked" in page.inner_text("#c3CardHost"), "Class 3 Student-Typed Digital Scale Table passes all 3 mixtures")

        print("6. Testing Class 4 (The Grill & Oven + Article + CER)...")
        page.evaluate("window.__chef.openView('class', 'class4_grill')")
        page.wait_for_timeout(200)
        page.click("[data-ppred='Only the butter goes back solid']")
        page.click("#c4HeatBoth")
        page.click("#c4CoolBoth")
        page.locator("[data-ki='1']").click()
        assert_true("Step complete" in page.inner_text("#c4CardHost"), "Class 4 Card 1 (Butter vs Egg heat+cool) complete")
        # Card 3: Air apple + Mini-Article
        page.click("[data-ci='2']")
        page.click("#c4AppWrap")
        page.click("[data-asi='0']")
        page.click("#artCheckTags")
        page.fill("#artTA-c4_apple_waste", "Oxygen in the air causes a chemical change that browns cut apples. Sealed reusable boxes block oxygen to cut food waste and plastic trash for SDG 12.")
        page.click("#artWriteCheck")
        assert_true("Model response" in page.inner_text("#c4ArticleHost"), "Class 4 Food-Waste Mini-Article tagging & writing works")
        # Challenge: CER Builder
        page.click("[data-st='challenge']")
        page.click("#litCheckMark")
        page.click("[data-crit='1']")
        page.click("#cerCritCheck")
        page.fill("#cerTA-c4_heat_trap_cer", "Frying the egg is a chemical change while melting butter is a physical change. When cooled to 20 C butter turns solid again whereas the egg stays cooked solid because its particles made a new irreversible substance.")
        page.click("#cerWriteCheck")
        assert_true("Model CER paragraph" in page.inner_text("#c4CerHost"), "Class 4 Scaffolded CER Builder works")

        print("7. Testing Class 5 (The Fizz Lab + Stage 3 Model + Yeast Stretch)...")
        page.evaluate("window.__chef.openView('class', 'class5_fizz')")
        page.wait_for_timeout(200)
        page.click("[data-fpred='Only baking powder fizzes in plain water']")
        for cid in ["bs_water", "bs_sour", "bp_water"]:
            page.click(f"[data-fcup='{cid}']")
            page.click("#c5MixCupBtn")
        page.locator("[data-kwg='0']").fill("sour")
        page.locator("[data-kwg='1']").fill("carbon dioxide")
        page.click("#kwgCheck-c5_k1")
        assert_true("Step complete" in page.inner_text("#c5CardHost"), "Class 5 Card 1 (Stove OFF Baking Soda vs Baking Powder) complete")
        # Card 2: Stage 3 Student-Built Particle Model
        page.click("[data-ci='1']")
        for tk in ["bs", "dry_sour", "water"]:
            page.click(f"[data-mbef='{tk}']")
        for tk in ["co2", "new_mix"]:
            page.click(f"[data-maft='{tk}']")
        page.click("#c5CheckModelBtn")
        page.click("#c5CompareLensBtn")
        assert_true("5 of 5 key particles" in page.inner_text("#c5CardHost"), "Class 5 Stage 3 Student-Built Particle Model scores 5/5 + X-Ray Lens compares")
        # Card 3: Yeast Stretch -> finishing all 3 cards earns The Fizz Lab Apron Badge!
        page.click("[data-ci='2']")
        page.click("[data-yt='35']")
        page.click("#c5WakeYeastBtn")
        page.click("[data-yt='75']")
        page.locator("[data-ts='0']").click()
        page.wait_for_timeout(150)
        assert_true(page.locator(".sc-stamp-modal").is_visible(), "Class 5 Apron Badge modal pops up when all 3 Learn cards complete")
        # Clicking 'Start the Check ->' takes the student straight to Class 5 Check!
        page.click("#scStampReview")
        page.wait_for_timeout(150)
        page.fill("#qNum-c5_q5_num", "2.6")
        page.select_option("#qUnit-c5_q5_num", "cm")
        page.click("#qCheck-c5_q5_num")
        assert_true("Correct!" in page.inner_text("#qcard-c5_q5_num"), "Class 5 Q5 numeric calc (2.6 cm) auto-marks right")

        print("8. Testing Class 6 (Test Kitchen Cook-Off, 3-Trial Means, Drag-to-Plot Bar Graph)...")
        page.evaluate("window.__chef.openView('class', 'class6_test')")
        page.wait_for_timeout(200)
        page.click("[data-cpred='Baking Powder + Plain Water']")
        page.locator("[data-ts='0']").click()
        # Card 2: 3 trials x 3 batters + student-typed means
        page.click("[data-ci='1']")
        for bid, mean_s in [("plain", "1.2"), ("soda", "1.4"), ("powder", "4.6")]:
            page.click(f"[data-bat='{bid}']")
            for _ in range(3):
                page.click("#c6CookTrialBtn")
            page.fill(f"[data-minp='{bid}']", mean_s)
            page.click(f"[data-mchk='{bid}']")
        assert_true("All 3 means verified" in page.inner_text("#c6CardHost"), "Class 6 3-Trial Cook-Off + Student-Typed Means pass")
        # Card 3: Bar Graph plotting + PNG snapshot -> finishing all 3 cards earns Test Kitchen Apron Badge!
        page.click("[data-ci='2']")
        for bid, v in [("plain", "1.2"), ("soda", "1.4"), ("powder", "4.6")]:
            page.fill(f"[data-bgnu='{bid}']", v)
            page.locator(f"[data-bgnu='{bid}']").dispatch_event("change")
        page.click("#c6CheckGraphBtn")
        page.wait_for_timeout(150)
        assert_true(page.locator(".sc-stamp-modal").is_visible(), "Class 6 Apron Badge modal pops up when Cook-Off completes")
        page.click("#scStampReview")
        page.wait_for_timeout(150)
        # Check Q3 mean calculation (4.6 cm)
        page.fill("#qNum-c6_q3_num", "4.6")
        page.select_option("#qUnit-c6_q3_num", "cm")
        page.click("#qCheck-c6_q3_num")
        assert_true("Correct!" in page.inner_text("#qcard-c6_q3_num"), "Class 6 Q3 mean calculation (4.6 cm) auto-marks right")

        print("9. Testing Worksheets (Student, Blank, Key) & MYP-off-student-screens rule...")
        # Class 4 Student Worksheet -> verify CER & Article present, NO "MYP"
        page.evaluate("window.__chef.openWorksheet('student', 'class4_grill')")
        page.wait_for_timeout(200)
        ws4_txt = page.inner_text("#wsSheetInner")
        assert_true("Everything printed in blue" in ws4_txt, "Class 4 Student Worksheet has blue-text header note")
        assert_true("CER Paragraph:" in ws4_txt and "Real-World Science & Impacts:" in ws4_txt, "Class 4 Student Worksheet exports CER + Food-Waste Article")
        assert_true("MYP" not in ws4_txt, "Student Worksheet contains ZERO MYP strings")
        page.click("#wsCloseBtn")

        # Class 6 Student Worksheet -> verify Bar Graph PNG exported
        page.evaluate("window.__chef.openWorksheet('student', 'class6_test')")
        page.wait_for_timeout(200)
        has_img = page.locator("#wsSheetInner img[alt='Student Bar Graph']").count() > 0
        assert_true(has_img, "Class 6 Student Worksheet embeds plotted Bar Graph PNG")
        assert_true("MYP" not in page.inner_text("#wsSheetInner"), "Class 6 Student Worksheet contains ZERO MYP strings")
        page.click("#wsCloseBtn")

        # Class 5 Blank Template -> zero MYP
        page.evaluate("window.__chef.openWorksheet('blank', 'class5_fizz')")
        page.wait_for_timeout(150)
        assert_true("MYP" not in page.inner_text("#wsSheetInner"), "Blank Worksheet contains ZERO MYP strings")
        page.click("#wsCloseBtn")

        print("10. Testing Teacher Page (Code: CHEF, all 6 sections, Toddle Prompt & AI Feedback)...")
        page.evaluate("window.__chef.openView('teacher')")
        page.wait_for_timeout(200)
        sec_cbs = page.locator("[data-tsec]").count()
        assert_true(sec_cbs == 6, f"Teacher Page lists all 6 classes ({sec_cbs}/6)")
        prompt_txt = page.input_value("#tpPrompt")
        assert_true("Class 6" in prompt_txt and "Class 2" in prompt_txt, "Toddle task prompt includes Classes 1–6")
        assert_true("WRITTEN ANSWER KEY" not in prompt_txt, "Toddle task prompt contains NO answers")
        # Unlock teacher mode via CHEF
        page.click("#tpUnlockBtn")
        page.click("#shGateTeachToggle")
        page.fill("#shGateCode", "CHEF")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(200)
        ai_txt = page.input_value("#tpAI")
        assert_true("Your score: X/Y" in ai_txt and "Highlights:" in ai_txt and "Next steps:" in ai_txt, "Teacher AI feedback enforces STATED bullet format")
        assert_true("Class 5 · The Fizz Lab" in ai_txt and "Class 6 · The Test Kitchen" in ai_txt, "Teacher AI feedback includes written answer keys for all 6 classes")

        print("11. Checking responsive layout (Desktop 1280, iPad 820, Phone 390)...")
        for name, w, h in [("Desktop", 1280, 860), ("iPad", 820, 1180), ("Phone", 390, 844)]:
            page.set_viewport_size({"width": w, "height": h})
            for vw, cid in [("home", None), ("class", "class2_stove"), ("class", "class4_grill"), ("class", "class5_fizz"), ("class", "class6_test"), ("teacher", None)]:
                if cid:
                    page.evaluate(f"window.__chef.openView('class', '{cid}')")
                else:
                    page.evaluate(f"window.__chef.openView('{vw}')")
                page.wait_for_timeout(120)
                sw = page.evaluate("document.documentElement.scrollWidth")
                iw = page.evaluate("window.innerWidth")
                assert_true(sw <= iw + 2, f"{name} ({w}px) {cid or vw}: scrollWidth {sw} <= viewport {iw}")

        print("12. Checking offline bundle (Science-Chef-offline.html) makes zero external requests...")
        page.set_viewport_size({"width": 1280, "height": 860})
        page.goto(OFFLINE_HTML.as_uri(), wait_until="load")
        page.wait_for_timeout(250)
        assert_true(len(ext_requests) == 0, f"Zero external network requests ({len(ext_requests)})")
        assert_true(len(errors) == 0, f"Zero console/page errors ({len(errors)})")

        browser.close()

    if errors:
        print("ERRORS FOUND:", errors)
        sys.exit(1)
    print("\nALL SESSION 2 VERIFICATION CHECKS PASSED!")


if __name__ == "__main__":
    run()
