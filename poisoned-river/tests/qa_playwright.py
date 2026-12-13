#!/usr/bin/env python3
"""Case File: The Poisoned River — Comprehensive Playwright E2E, Visual & Accessibility QA."""
import os
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEST_HTML = f"file://{ROOT}/dist/test.html"
ART_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/addf4620-c839-482f-9b18-c0e7c5d7926e"
os.makedirs(ART_DIR, exist_ok=True)


def check_no_overflow(page, label):
    sw = page.evaluate("document.documentElement.scrollWidth")
    cw = page.evaluate("document.documentElement.clientWidth")
    assert sw <= cw, f"[{label}] Horizontal overflow: scrollWidth={sw} > clientWidth={cw}"


def check_student_text_clean(txt, label):
    assert "MYP" not in txt, f"[{label}] Forbidden 'MYP' leaked onto student view!"
    assert "Criterion D" not in txt, f"[{label}] Forbidden 'Criterion D' leaked onto student view!"
    assert "out of 8" not in txt.lower(), f"[{label}] Forbidden '/8' score language on student view!"


def snap(page, fname):
    page.evaluate("const t = document.querySelector('#shToast'); if (t) t.className = 'sh-toast';")
    page.wait_for_timeout(60)
    page.screenshot(path=f"{ART_DIR}/{fname}")


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 840})
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())

        page.goto(TEST_HTML, wait_until="load")
        page.wait_for_timeout(200)

        # 1. Name Gate security + Teacher Code CASE
        assert page.locator("#shGateBg").is_visible(), "Name gate must appear"
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)
        assert page.locator("#shGateBg").is_visible(), "Name gate must stay open on Escape"

        page.click("#shGateTeachToggle")
        page.fill("#shGateCode", "WRONG")
        page.click("#shGateCodeGo")
        assert page.locator("#shGateErr").is_visible(), "Wrong teacher code must show error"
        page.fill("#shGateCode", "case")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(180)
        assert page.evaluate("window.__river.getState().user.teacher") is True, "CASE unlocks Teacher mode"

        # Switch cleanly to student entry
        page.evaluate("window.__river.setUser('Alex Rivera', '7B', false)")
        page.wait_for_timeout(160)
        if page.locator("#shTourClose").is_visible():
            page.click("#shTourClose")

        # 2. Opening 4-panel Noir Comic Cutscene
        page.click("#homeIntroBtn")
        page.wait_for_timeout(140)
        assert page.locator("#rivIntroBg").is_visible(), "Opening comic cutscene should open"
        snap(page, "pr_01_intro_comic.png")
        for _ in range(4):
            page.click("#rivIntroNext")
            page.wait_for_timeout(90)
        assert page.locator("#rivIntroBg").count() == 0, "Opening comic should close after Panel 4"

        check_no_overflow(page, "home_light")
        snap(page, "pr_02_home_light.png")

        # 3. Draggable Calculator + Particle Viewer + Journal
        page.click("#shCalcFab")
        page.wait_for_timeout(100)
        cb = page.locator("#shCalcBox .sh-drag-head").bounding_box()
        assert cb is not None
        page.mouse.move(cb["x"] + 35, cb["y"] + 12)
        page.mouse.down()
        page.mouse.move(cb["x"] - 80, cb["y"] - 50, steps=4)
        page.mouse.up()
        page.click("#shCalcClose")

        page.click("#topLensBtn")
        page.wait_for_timeout(140)
        assert page.locator("#rivPvModal").is_visible(), "Floating Particle Viewer opens"
        page.click("#pvCloseBtn")

        page.click("#topJournalBtn")
        page.wait_for_timeout(100)
        assert page.locator("#shJournal").is_visible()
        page.click("#shJClose")

        # 4. Walk all 8 story modules × 4 stages cleanly
        mods = page.evaluate("window.__river.registry.getChapters().map(c => c.num)")
        assert mods == [1, 2, 3, 4, 5, 6, 6.5, 7], f"Unexpected modules: {mods}"

        for num in mods:
            for stg in ["science", "case", "solve", "check"]:
                page.evaluate(f"window.__river.go('chapter', {num}, '{stg}')")
                page.wait_for_timeout(120)
                check_no_overflow(page, f"ch{num}_{stg}")
                txt = page.locator("#appContent").inner_text()
                check_student_text_clean(txt, f"ch{num}_{stg}")
                svg_gloss = page.evaluate("document.querySelectorAll('svg .sh-gloss').length")
                assert svg_gloss == 0, f"[ch{num}_{stg}] SVG polluted by sh-gloss!"

        # 5. Deep Interactive Tests + Showcase Screenshots
        # Ch 1 interactive lab, auto-journal, and all 6 check types
        page.evaluate("window.__river.go('chapter', 1, 'science')")
        page.wait_for_timeout(150)
        page.locator("[data-sub='river_mixture']").click()
        page.wait_for_timeout(100)
        assert len(page.evaluate("window.__river.store.get('journal.runs', [])")) >= 1, "Ch 1 auto-logged run"
        page.locator("[data-c1obs='o2']").select_option("Pure Element")
        page.locator("[data-c1obs='fert']").select_option("Pure Compound")
        page.locator("[data-c1obs='riv']").select_option("Mixture")
        page.click("#c1ObsCheck")
        page.fill("#c1KeyInp", "mixture")
        page.click("#c1KeyBtn")
        page.wait_for_timeout(120)
        assert "Chapter 1 Science Complete" in page.locator("#appContent").inner_text()
        snap(page, "pr_03_ch1_science_vance.png")

        # Ch 1 Check question engine
        page.evaluate("window.__river.go('chapter', 1, 'check')")
        page.wait_for_timeout(120)
        for i in range(4):
            grp = 0 if i < 2 else (1 if i == 2 else 2)
            page.locator(f"#qcard-c1_q1 [data-sort-item='{i}'][data-sort-grp='{grp}']").click()
        page.click("#qCheck-c1_q1")
        assert "Answer locked" in page.locator("#qcard-c1_q1").inner_text()

        page.locator("#qcard-c1_q2 [data-opt='1']").click()
        page.locator("#qcard-c1_q2 [data-sure='Certain']").click()
        page.click("#qCheck-c1_q2")
        assert "1 of 1 pt" in page.locator("#qcard-c1_q2").inner_text()

        page.locator("#qcard-c1_q3 [data-gap='0']").fill("mixture")
        page.locator("#qcard-c1_q3 [data-gap='1']").fill("compound")
        page.click("#qCheck-c1_q3")
        assert "2 of 2 pts" in page.locator("#qcard-c1_q3").inner_text()

        page.locator("#qcard-c1_q4 [data-ra='1']").click()
        page.locator("#qcard-c1_q4 [data-rr='1']").click()
        page.click("#qCheck-c1_q4")
        assert "2 of 2 pts" in page.locator("#qcard-c1_q4").inner_text()

        page.locator("#qcard-c1_q5 [data-pick='0']").select_option("0")
        page.locator("#qcard-c1_q5 [data-pick='1']").select_option("1")
        page.locator("#qcard-c1_q5 [data-pick='2']").select_option("0")
        page.click("#qCheck-c1_q5")
        assert "3 of 3 pts" in page.locator("#qcard-c1_q5").inner_text()

        page.fill("#qExp-c1_q6", "Under the particle viewer copper flakes are one element atom type while river sample is an unbonded mixture and farm fertiliser compound has zero copper.")
        page.click("#qCheck-c1_q6")
        assert "Model answer" in page.locator("#qcard-c1_q6").inner_text()

        # Ch 2 Tyndall screenshot
        page.evaluate("window.__river.go('chapter', 2, 'science')")
        page.wait_for_timeout(150)
        page.locator("[data-c2sub='colloid_tyndall']").click()
        page.wait_for_timeout(150)
        snap(page, "pr_04_ch2_tyndall.png")

        # Ch 3 Curve Reader screenshot
        page.evaluate("window.__river.go('chapter', 3, 'case')")
        page.wait_for_timeout(150)
        snap(page, "pr_05_ch3_solubility_curve.png")

        # Ch 4 manual Chromatography ruler test & screenshot
        page.evaluate("window.__river.go('chapter', 4, 'science')")
        page.wait_for_timeout(150)
        page.fill("#c4InpSpot", "5.2")
        page.fill("#c4InpSol", "8.0")
        page.fill("#c4InpRf", "0.65")
        page.click("#c4ObsBtn")
        page.wait_for_timeout(120)
        assert "Verified: Rf = 0.65" in page.locator("#appContent").inner_text()
        snap(page, "pr_06_ch4_chromatography.png")

        # Ch 5 Hypothesis + Graph Maker + Drift Audit test & screenshots
        page.evaluate("window.__river.go('chapter', 5, 'science')")
        page.wait_for_timeout(120)
        page.click("#c5LoadStdBtn")
        page.click("#c5ObsCheck")
        page.evaluate("window.__river.go('chapter', 5, 'case')")
        page.wait_for_timeout(160)
        page.fill("#hypText", "If water temperature rises from 8 C to 40 C then time to 80 percent dye spread decreases because particles have more kinetic energy and collide more frequently.")
        page.click("#hypSubmit")
        page.wait_for_timeout(100)
        page.locator("[data-c5gt='scatter']").click()
        page.fill("#c5GtWhy", "Both temperature and diffusion time are continuous numerical measurements best shown by a scatter plot.")
        page.click("#c5GtCheck")
        page.wait_for_timeout(120)
        snap(page, "pr_07_ch5_investigation.png")
        page.locator("[data-dt='T2']").check()
        page.locator("[data-dt='T3']").check()
        page.locator("input[name='driftRate'][value='1']").check()
        page.fill("#driftImpTA", "Use a digital thermostatic water bath and fixed 0.20 mL micropipette to remove +/- 3.8 s timing scatter down to +/- 0.2 s.")
        page.click("#driftCheckBtn")
        page.wait_for_timeout(100)
        assert "Evaluation Checked & Saved" in page.locator("#appContent").inner_text()

        # Ch 6 Multi-Stage Filtration Rig test & screenshot
        page.evaluate("window.__river.go('chapter', 6, 'science')")
        page.wait_for_timeout(140)
        page.click("#c6TogCarb")
        page.wait_for_timeout(100)
        page.fill("#c6NtuInp", "1.2")
        page.fill("#c6PpmInp", "0.4")
        page.click("#c6ObsCheck")
        page.wait_for_timeout(100)
        assert "1.2 NTU & 0.4 ppm" in page.locator("#appContent").inner_text()
        snap(page, "pr_08_ch6_filtration_rig.png")

        # Side File Article Reader & SDG Evidence Board screenshot
        page.evaluate("window.__river.go('chapter', 6.5, 'case')")
        page.wait_for_timeout(150)
        page.locator("[data-af='environment']").click()
        page.locator("[data-asi='1']").click()
        page.locator("[data-af='sdg']").click()
        page.locator("[data-asi='7']").click()
        page.wait_for_timeout(120)
        snap(page, "pr_09_side_article_sdgs.png")

        # Ch 7 Tribunal Conviction + Restored Map
        page.evaluate("window.__river.setStageDone(1, 'solve', true)")
        page.evaluate("window.__river.setStageDone(2, 'solve', true)")
        page.evaluate("window.__river.setStageDone(3, 'solve', true)")
        page.evaluate("window.__river.setStageDone(4, 'solve', true)")
        page.evaluate("window.__river.setStageDone(6, 'solve', true)")
        page.evaluate("window.__river.go('chapter', 7, 'solve')")
        page.wait_for_timeout(120)
        page.locator("[data-c7cul='dyeworks']").click()
        page.locator("[data-c7rem='retrofit']").click()
        page.click("#c7SolveBtn")
        page.wait_for_timeout(120)
        assert "CASE CLOSED!" in page.locator("#appContent").inner_text()
        snap(page, "pr_10_ch7_tribunal_closed.png")

        # Open Lab 3 tasks turning all checks green
        page.evaluate("window.__river.go('openlab')")
        page.wait_for_timeout(140)
        page.locator("[data-oladd='distill']").click()
        page.wait_for_timeout(120)
        assert page.locator(".build-chip.pass").count() == 4, "Task 1 must pass all 4 live checks!"
        snap(page, "pr_11_openlab_builder.png")

        page.locator("[data-oltask='bt_filter']").click()
        page.wait_for_timeout(100)
        page.locator("[data-oladd='carbon']").click()
        page.wait_for_timeout(100)
        assert page.locator(".build-chip.pass").count() == 4, "Task 2 must pass all 4 live checks!"

        page.locator("[data-oltask='bt_forensic']").click()
        page.wait_for_timeout(100)
        page.locator("[data-oladd='ro']").click()
        page.locator("[data-oladd='sensor']").click()
        page.wait_for_timeout(100)
        assert page.locator(".build-chip.pass").count() == 4, "Task 3 must pass all 4 live checks!"

        # Worksheets Check (Student, Blank, Key)
        page.evaluate("window.__river.openWorksheet(1, 'student')")
        page.wait_for_timeout(120)
        if page.locator("#shWarnGo").is_visible():
            page.click("#shWarnGo")
            page.wait_for_timeout(120)
        stu_ws = page.locator("#wsSheetInner").inner_text()
        check_student_text_clean(stu_ws, "ws_ch1_student")
        snap(page, "pr_12_worksheet_blue_ink.png")
        page.click("#wsCloseBtn")

        page.evaluate("window.__river.openWorksheet(1, 'blank')")
        page.wait_for_timeout(120)
        blk_ws = page.locator("#wsSheetInner").inner_text()
        check_student_text_clean(blk_ws, "ws_ch1_blank")
        page.click("#wsCloseBtn")

        # Teacher Mode Check + Screenshot
        page.evaluate("window.__river.setUser('Teacher', 'Staff', true)")
        page.evaluate("window.__river.go('teacher')")
        page.wait_for_timeout(150)
        check_no_overflow(page, "teacher_desktop")
        assert "MYP LEVELS (Year 3 Sciences)" in page.locator("#tpAI").input_value()
        assert "MYP OBJECTIVES TO ATTACH" in page.locator("#tpPrompt").input_value()
        snap(page, "pr_13_teacher_page.png")

        # Mobile 390x844 + Midnight Noir Theme
        page.set_viewport_size({"width": 390, "height": 844})
        page.click("#topThemeBtn")
        page.evaluate("window.__river.setUser('Alex Rivera', '7B', false)")
        page.evaluate("window.__river.go('home')")
        page.wait_for_timeout(200)
        check_no_overflow(page, "mobile_home_noir")
        snap(page, "pr_14_mobile_noir.png")

        for stg in ["science", "case", "solve", "check"]:
            page.evaluate(f"window.__river.go('chapter', 1, '{stg}')")
            page.wait_for_timeout(100)
            check_no_overflow(page, f"mobile_ch1_{stg}")

        # Returning-user reload regression check against Case-File-Poisoned-River-offline.html
        offline_url = f"file://{ROOT}/Case-File-Poisoned-River-offline.html"
        for label, seed_json, want_who in [
            ("returning_student", '{"user":{"name":"Alex Rivera","cls":"7B","teacher":false}}', "Alex Rivera · 7B"),
            ("returning_teacher", '{"user":{"name":"Teacher","cls":"Staff","teacher":true}}', "Teacher mode"),
        ]:
            r_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
            r_ctx.add_init_script(f"localStorage.setItem('wab_poisoned_river_g78_v1', {repr(seed_json)});")
            r_page = r_ctx.new_page()
            r_page.on("console", lambda m, lbl=label: errors.append(f"[{lbl}] console.{m.type}: {m.text}") if m.type == "error" else None)
            r_page.on("pageerror", lambda e, lbl=label: errors.append(f"[{lbl}] pageerror: {e}"))
            r_page.goto(offline_url, wait_until="load")
            r_page.wait_for_timeout(200)
            assert r_page.locator("#shGateBg").count() == 0, f"[{lbl}] Name gate should not block returning user"
            assert want_who in r_page.locator("#whoSlot").inner_text(), f"[{label}] Expected who chip '{want_who}'"
            assert "Silver River" in r_page.locator("#appContent").inner_text(), f"[{label}] Expected home content rendered"
            r_ctx.close()

        browser.close()
        assert not errors, f"Console/Page errors: {errors}"
        print("POISONED_RIVER_QA_PASS")


if __name__ == "__main__":
    run()
