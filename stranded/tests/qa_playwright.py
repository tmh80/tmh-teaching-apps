#!/usr/bin/env python3
"""Stranded — Playwright End-to-End & Visual QA Harness."""
import os
import sys
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEST_HTML = f"file://{ROOT}/dist/test.html"
SHOT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/addf4620-c839-482f-9b18-c0e7c5d7926e/scratch"
os.makedirs(SHOT_DIR, exist_ok=True)


def check_no_overflow(page, label):
    sw = page.evaluate("document.documentElement.scrollWidth")
    cw = page.evaluate("document.documentElement.clientWidth")
    assert sw <= cw, f"[{label}] Horizontal overflow: scrollWidth={sw} > clientWidth={cw}"


def check_text_clean(txt, mode_label):
    for bad in ["/8", "1–8", "1-8"]:
        assert bad not in txt, f"[{mode_label}] Found forbidden G6 text: {bad}"
    if mode_label in ("student", "blank"):
        assert "MYP" not in txt, f"[{mode_label}] Found forbidden 'MYP' string on student/blank view!"


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        errors = []

        # 1. Name Gate + Teacher Code + Offline Request Block
        ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        page.goto(TEST_HTML, wait_until="load")
        page.wait_for_timeout(200)

        # Verify Name Gate blocks Escape & clicking outside
        assert page.locator("#shGateBg").is_visible(), "Name gate should appear on launch"
        page.keyboard.press("Escape")
        page.wait_for_timeout(100)
        assert page.locator("#shGateBg").is_visible(), "Name gate must stay open on Escape"

        # Wrong teacher code rejected, STRANDED accepted
        page.click("#shGateTeachToggle")
        page.fill("#shGateCode", "WRONG")
        page.click("#shGateCodeGo")
        assert page.locator("#shGateErr").is_visible(), "Wrong teacher code should show error"
        page.fill("#shGateCode", "stranded")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(200)
        assert page.evaluate("window.__stranded.getState().user.teacher") is True, "Teacher mode should unlock with STRANDED"

        # Switch to student entry cleanly
        page.evaluate("window.__stranded.setUser('Jordan Student', '6A', false)")
        page.wait_for_timeout(200)
        if page.locator("#shTourClose").is_visible():
            page.click("#shTourClose")

        # Verify animated field-trip Intro Story button opens modal, advances all 4 scenes, and closes
        page.click("#homeIntroBtn")
        page.wait_for_timeout(160)
        assert page.locator("#strIntroBg").is_visible(), "Intro story modal should open"
        assert "SS Science Explorer" in page.locator("#strIntroCap").inner_text()
        for _ in range(4):
            page.click("#strIntroNext")
            page.wait_for_timeout(100)
        assert page.locator("#strIntroBg").count() == 0, "Intro story modal should close after Enter Camp"

        check_no_overflow(page, "home_desktop_light")
        assert "START HERE · CHAPTER 0" in page.locator("#appContent").inner_text(), "Home should highlight Chapter 0 card"
        home_txt = page.locator("#appContent").inner_text()
        assert "Survive the Island" not in home_txt, "Home screen must not link to Survive the Island"
        assert page.locator("#openSandboxBtn, #openSandboxAnyway").count() == 0, "Sandbox open buttons must not exist on Home screen"
        assert page.locator("#openWorkbenchBtn").is_visible(), "Camp Chemistry Workbench button must remain visible"
        page.screenshot(path=f"{SHOT_DIR}/app_home_desktop_light.png")
        page.screenshot(path=f"{SHOT_DIR}/home_with_ch0.png")

        # Verify Home chapter stamp pills are always clickable chapter jump buttons
        page.click(".stamp-chip[data-open-ch='0']")
        page.wait_for_timeout(140)
        assert "Chapter 0:" in page.locator("#appContent").inner_text(), "Stamp pill Ch 0 should open Chapter 0"
        page.click("#chBackHome")
        page.wait_for_timeout(140)
        page.click(".stamp-chip[data-open-ch='3']")
        page.wait_for_timeout(140)
        assert "Chapter 3:" in page.locator("#appContent").inner_text(), "Stamp pill Ch 3 should open Chapter 3"
        page.click("#chBackHome")
        page.wait_for_timeout(140)

        # Test draggable Calculator
        page.click("#shCalcFab")
        page.wait_for_timeout(120)
        calc_box = page.locator("#shCalcBox .sh-drag-head").bounding_box()
        assert calc_box is not None, "Calculator box should open"
        page.mouse.move(calc_box["x"] + 40, calc_box["y"] + 12)
        page.mouse.down()
        page.mouse.move(calc_box["x"] - 100, calc_box["y"] - 60, steps=5)
        page.mouse.up()
        page.click("#shCalcClose")

        # Test Journal tabs
        page.click("#topJournalBtn")
        page.wait_for_timeout(120)
        assert page.locator("#shJournal").is_visible()
        page.click("#shJClose")

        # Iterate over all loaded chapters
        ch_nums = page.evaluate("window.__stranded.registry.getChapters().map(c => c.num)")
        print(f"Found chapters in build: {ch_nums}")
        assert ch_nums == [0, 1, 2, 3, 4, 5, 6, 7], f"Expected chapters [0..7], got {ch_nums}"

        for num in ch_nums:
            for stg in ["learn", "activity", "build", "check"]:
                page.evaluate(f"window.__stranded.go('chapter', {num}, '{stg}')")
                page.wait_for_timeout(180)
                check_no_overflow(page, f"ch{num}_{stg}_desktop")
                body_txt = page.locator("#appContent").inner_text()
                check_text_clean(body_txt, "student")
                assert "MYP" not in body_txt, f"Ch {num} {stg} leaked 'MYP' on student screen!"
            page.screenshot(path=f"{SHOT_DIR}/app_ch{num}_check_desktop.png")

            # Test Worksheet Student & Blank & Key modes
            for mode in ["student", "blank", "key"]:
                if mode == "key":
                    page.evaluate("window.__stranded.setUser('Teacher', 'Staff', true)")
                else:
                    page.evaluate("window.__stranded.setUser('Jordan Student', '6A', false)")
                page.evaluate(f"window.__stranded.openWorksheet({num}, '{mode}')")
                page.wait_for_timeout(150)
                if page.locator("#shWarnGo").is_visible():
                    page.click("#shWarnGo")
                    page.wait_for_timeout(150)
                ws_txt = page.locator("#wsSheetInner").inner_text()
                check_text_clean(ws_txt, mode)
                page.click("#wsCloseBtn")

        # Test Teacher Page (locked & unlocked)
        page.evaluate("window.__stranded.setUser('Teacher', 'Staff', true)")
        page.evaluate("window.__stranded.go('teacher')")
        page.wait_for_timeout(180)
        check_no_overflow(page, "teacher_desktop")
        t_txt = page.locator("#appContent").inner_text()
        check_text_clean(t_txt, "teacher")
        assert "Beginning" in t_txt and "Mastering" in t_txt, "Teacher page must display G6 bands"
        page.screenshot(path=f"{SHOT_DIR}/app_teacher_desktop.png")

        def switch_deck_tab(tab_id):
            page.click(f"[data-dtab-id='{tab_id}']")
            page.wait_for_timeout(80)
            if page.locator("#shWarnGo").count() > 0 and page.locator("#shWarnGo").is_visible():
                page.click("#shWarnGo")
                page.wait_for_timeout(80)

        # Interactive Question Engine Check (one-question card deck covering all 11 types)
        page.evaluate("window.__stranded.setUser('Jordan Student', '6A', false)")
        page.evaluate("window.__stranded.go('chapter', 1, 'check')")
        page.wait_for_timeout(160)
        assert page.locator("#chkLvToggle").is_visible(), "Check Challenge toggle button should render"
        assert page.locator("#chkScaffSlot").is_hidden(), "Challenge picker should start collapsed to reduce clutter"
        page.screenshot(path=f"{SHOT_DIR}/deck_ch1_check_q1.png")
        # c1_q1 sort
        for i in range(4):
            page.locator(f"#qcard-c1_q1 [data-sort-item='{i}']").first.click()
        page.click("#qCheck-c1_q1")
        assert "Answer locked." in page.locator("#qcard-c1_q1").inner_text()
        # c1_q2 mcq + sure
        page.click("[data-dtab-id='c1_q2']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q2 [data-opt='0']").click()
        page.locator("#qcard-c1_q2 [data-sure='Certain']").click()
        page.click("#qCheck-c1_q2")
        assert "Answer locked." in page.locator("#qcard-c1_q2").inner_text()
        # c1_q3 gap with synonyms
        page.click("[data-dtab-id='c1_q3']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q3 [data-gap='0']").fill("reversible")
        page.locator("#qcard-c1_q3 [data-gap='1']").fill("chemical")
        page.click("#qCheck-c1_q3")
        assert "2 of 2 pts" in page.locator("#qcard-c1_q3").inner_text()
        # c1_q4 reason
        page.click("[data-dtab-id='c1_q4']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q4 [data-ra='1']").click()
        page.locator("#qcard-c1_q4 [data-rr='1']").click()
        page.click("#qCheck-c1_q4")
        assert "2 of 2 pts" in page.locator("#qcard-c1_q4").inner_text()
        # c1_q5 pick
        page.click("[data-dtab-id='c1_q5']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q5 [data-pick='0']").select_option("0")
        page.locator("#qcard-c1_q5 [data-pick='1']").select_option("1")
        page.locator("#qcard-c1_q5 [data-pick='2']").select_option("2")
        page.click("#qCheck-c1_q5")
        assert "3 of 3 pts" in page.locator("#qcard-c1_q5").inner_text()
        # c1_q6 explain + self-check worksheet display
        page.click("[data-dtab-id='c1_q6']")
        page.wait_for_timeout(80)
        page.fill("#qExp-c1_q6", "Melting chocolate is a reversible physical change with no new substance, whereas burning wood is an irreversible chemical change.")
        page.click("#qCheck-c1_q6")
        assert "Model answer:" in page.locator("#qcard-c1_q6").inner_text()
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q6 [data-chk='0']").check()
        page.locator("#qcard-c1_q6 [data-chk='1']").check()
        page.wait_for_timeout(80)
        page.click("#chkMakeWsBtn")
        page.wait_for_timeout(120)
        if page.locator("#shWarnGo").count() > 0 and page.locator("#shWarnGo").is_visible():
            page.click("#shWarnGo")
            page.wait_for_timeout(120)
        ws_sc_txt = page.locator("#wsSheetInner").inner_text()
        assert "Student self-check:" in ws_sc_txt and "2 of 3 ticked" in ws_sc_txt, f"Expected self-check tally in worksheet, got:\n{ws_sc_txt}"
        assert "☑" in ws_sc_txt and "☐" in ws_sc_txt and "(self-check)" in ws_sc_txt, "Worksheet must show ticked/unticked self-check boxes and Feedback Summary tag"
        page.screenshot(path=f"{SHOT_DIR}/ws_ch1_selfcheck.png", full_page=True)
        page.click("#wsCloseBtn")
        page.wait_for_timeout(80)

        # Test order (Ch 3), fix (Ch 4), num (Ch 5), graph-pick + tick (Ch 7)
        if 3 in ch_nums:
            page.evaluate("window.__stranded.go('chapter', 3, 'check')")
            page.wait_for_timeout(120)
            page.locator("#qcard-c3_q1 [data-ord-dn='0']").click()
            page.click("#qCheck-c3_q1")
            assert "Answer locked." in page.locator("#qcard-c3_q1").inner_text()
        if 4 in ch_nums:
            page.evaluate("window.__stranded.go('chapter', 4, 'check')")
            page.wait_for_timeout(120)
            switch_deck_tab("c4_q4")
            page.locator("#qcard-c4_q4 [data-fl='1']").click()
            page.fill("#qFixTxt-c4_q4", "It is an irreversible chemical change.")
            page.click("#qCheck-c4_q4")
            assert "2 of 2 pts" in page.locator("#qcard-c4_q4").inner_text()
        if 5 in ch_nums:
            page.evaluate("window.__stranded.go('chapter', 5, 'check')")
            page.wait_for_timeout(120)
            switch_deck_tab("c5_q5")
            page.fill("#qNum-c5_q5", "6.8")
            page.select_option("#qUnit-c5_q5", "cm")
            page.click("#qCheck-c5_q5")
            assert "2 of 2 pts" in page.locator("#qcard-c5_q5").inner_text()
        if 7 in ch_nums:
            page.evaluate("window.__stranded.go('chapter', 7, 'check')")
            page.wait_for_timeout(120)
            switch_deck_tab("c7_q2")
            page.locator("#qcard-c7_q2 [data-opt='0']").click()
            page.click("#qCheck-c7_q2")
            assert "1 of 1 pts" in page.locator("#qcard-c7_q2").inner_text()
            switch_deck_tab("c7_q5")
            page.locator("#qcard-c7_q5 [data-tickopt='0']").click()
            page.locator("#qcard-c7_q5 [data-tickopt='1']").click()
            page.click("#qCheck-c7_q5")
            assert "2 of 2 pts" in page.locator("#qcard-c7_q5").inner_text()

        # Verify Chapter 0: Island Chemistry Starter (5 focused Knowledge Cards)
        page.evaluate("window.__stranded.go('chapter', 0, 'learn')")
        page.wait_for_timeout(180)
        assert page.locator(".kw-card").is_visible(), "Ch 0 Key Words card should render first"
        assert page.locator("#c0ZoomBox").count() == 0, "Ch 0 Card 1 should show only Key Words (no Particle canvas)"
        kw0_txt = page.locator(".kw-card").inner_text().lower()
        assert "particle" in kw0_txt and "volume" in kw0_txt, "Ch 0 Key Words must teach particle and volume"
        page.screenshot(path=f"{SHOT_DIR}/deck_ch0_card1_keywords.png")

        # Card 2: Particles (advance via Next button cleanly)
        page.click("#shDeckNext")
        page.wait_for_timeout(120)
        assert page.locator("#c0ZoomBox").is_visible(), "Ch 0 Card 2 must show Particle zoom box"
        assert page.locator(".kw-card").count() == 0, "Card 2 must hide Card 1 Key Words"
        page.screenshot(path=f"{SHOT_DIR}/deck_ch0_card2_particles.png")

        # Test skipping ahead over unfinished Card 2 triggers 'Are you sure?' modal & stays when cancelled
        page.click("[data-dtab-id='c0_states']")
        page.wait_for_timeout(100)
        assert page.locator("#shWarnBack").is_visible(), "Skipping unfinished Card 2 must show Are you sure warning"
        page.screenshot(path=f"{SHOT_DIR}/deck_ch0_skip_warning.png")
        page.click("#shWarnBack")
        page.wait_for_timeout(80)
        assert page.locator("#c0ZoomBox").is_visible(), "Cancelling skip warning must keep user on Card 2"

        # Finish Card 2 interaction, move to Card 3 without warning, verify free backward tab nav
        page.locator("[data-c0zoom='eye']").click()
        page.wait_for_timeout(80)
        page.locator("[data-c0zoom='particles']").click()
        page.wait_for_timeout(80)
        page.click("[data-dtab-id='c0_states']")
        page.wait_for_timeout(100)
        assert page.locator("#shWarnBack").count() == 0, "Finished Card 2 should advance to Card 3 with no warning"
        assert page.locator("#c0StateBox").is_visible(), "Ch 0 Card 3 must show States sandbox"

        # Free backward click to Card 1 Key Words (no warning), then back forward to Card 3
        page.click("[data-dtab-id='c0_keywords']")
        page.wait_for_timeout(80)
        assert page.locator("#shWarnBack").count() == 0, "Clicking backward tab must never trigger warning"
        assert page.locator(".kw-card").is_visible(), "Backward tab click must show Card 1 Key Words"
        page.click("[data-dtab-id='c0_states']")
        page.wait_for_timeout(100)

        page.locator("[data-c0state='liquid']").click()
        page.locator("[data-c0cont='bowl']").click()
        page.wait_for_timeout(80)
        assert "still 100 ml" in page.locator("#c0StateBox").inner_text().lower() or page.locator("#c0StateBox svg").is_visible()
        page.locator("[data-c0state='gas']").click()
        page.wait_for_timeout(80)

        # Card 4: Physical vs Chemical Changes
        switch_deck_tab("c0_changes")
        page.locator("[data-c0chg='chocolate']").click()
        page.click("#c0TryReverseBtn")
        page.wait_for_timeout(80)
        assert "cooled back to solid chocolate" in page.locator("#appContent").inner_text().lower()
        page.locator("[data-c0chg='wood']").click()
        page.click("#c0TryReverseBtn")
        page.wait_for_timeout(80)
        assert "still crumbly grey ash" in page.locator("#appContent").inner_text().lower()

        # Card 5: Key Idea
        switch_deck_tab("c0_keyidea")
        page.fill("#c0KeyInp", "particles")
        page.click("#c0KeyBtn")
        page.wait_for_timeout(120)
        assert "chapter 0 starter complete!" in page.locator("#appContent").inner_text().lower()
        page.screenshot(path=f"{SHOT_DIR}/ch0_learn.png", full_page=True)

        # Ch 0 Practise deck (3 cards)
        page.evaluate("window.__stranded.go('chapter', 0, 'activity')")
        page.wait_for_timeout(150)
        assert page.locator("#c0SortStatesHost").is_visible()
        switch_deck_tab("c0_act_changes")
        assert page.locator("#c0SortChangesHost").is_visible()
        switch_deck_tab("c0_act_myths")
        page.locator("#c0MythsBody [data-myth='myth1'][data-mval='false']").click()
        page.wait_for_timeout(80)
        assert "spot on!" in page.locator("#c0MythsBody").inner_text().lower()

        page.evaluate("window.__stranded.go('chapter', 0, 'build')")
        page.wait_for_timeout(150)
        assert page.locator("#c0BuildBlueprint svg").is_visible(), "Ch 0 Field Card must render SVG blueprint"
        page.select_option("#c0bPart", "same_faster")
        page.select_option("#c0bState", "shape_only")
        page.select_option("#c0bChange", "new_substances")
        page.click("#c0BuildBtn")
        page.wait_for_timeout(120)
        assert "chemistry starter card sealed!" in page.locator("#appContent").inner_text().lower()
        page.screenshot(path=f"{SHOT_DIR}/ch0_build.png")

        # Verify Key Words cards, Leo Lessons, Auto-Journal, Step 3 Feedback, Blueprints & Discovery Beats
        page.evaluate("window.__stranded.go('chapter', 1, 'learn')")
        page.wait_for_timeout(160)
        assert page.locator(".kw-card").is_visible(), "Ch 1 Key Words to Know card should render on Card 1"
        assert "irreversible" in page.locator(".kw-card").inner_text().lower()
        switch_deck_tab("guide")
        assert page.locator("#leo-ch1_basics").is_visible(), "Ch 1 Leo basics lesson must render"
        leo1_txt = page.locator("#leo-ch1_basics").inner_text().lower()
        assert "fixed shape" in leo1_txt and "fixed volume" in leo1_txt, "Ch 1 Leo lesson must explain shape and volume"
        page.locator("#leo-ch1_basics [data-leokey='state'][data-leoval='liquid']").click()
        page.wait_for_timeout(100)
        assert "takes container bottom" in page.locator("#leo-ch1_basics").inner_text().lower()
        switch_deck_tab("predict")
        assert page.locator("[data-c1p]").count() == 4, "Ch 1 Predict must show 4 choices"
        switch_deck_tab("bench")
        assert page.locator("#c1RunTest").count() == 0, "Ch 1 must auto-save without manual Test & Save button"
        page.screenshot(path=f"{SHOT_DIR}/deck_ch1_bench.png")
        runs_before = page.evaluate("window.__stranded.store.get('journal.runs', []).length")
        page.locator("[data-c1cond='shade']").click()
        page.wait_for_timeout(120)
        runs_after = page.evaluate("window.__stranded.store.get('journal.runs', []).length")
        assert runs_after > runs_before, "Clicking condition on Ch 1 bench must auto-save run to Journal"

        page.evaluate("window.__stranded.go('chapter', 1, 'build')")
        page.wait_for_timeout(140)
        assert page.locator("#c1BuildBlueprint svg").is_visible(), "Ch 1 Shelter Build must display reference SVG blueprint"
        roof_txt = " ".join(page.locator("[data-br]").all_inner_texts()).lower()
        assert "chocolate" not in roof_txt, "Ch 1 Shelter Build must not have silly chocolate roof option"

        page.evaluate("window.__stranded.go('chapter', 2, 'learn')")
        page.wait_for_timeout(160)
        switch_deck_tab("guide")
        assert page.locator("#leo-ch2_particles").is_visible(), "Ch 2 Leo particles lesson must render"
        switch_deck_tab("bench")
        assert page.locator("#c2SnapBtn").count() == 0, "Ch 2 must auto-save without manual Snapshot button"
        switch_deck_tab("record")
        page.locator("[data-c2obs='ice']").fill("vibrating in fixed rows")
        page.locator("[data-c2obs='steam']").fill("far apart and moving fast")
        page.locator("[data-c2obs='sugarBurn']").fill("burned into black carbon")
        page.click("#c2ObsBtn")
        page.wait_for_timeout(120)
        assert "spot-on particle notes" in page.locator("#appContent").inner_text().lower(), "Ch 2 Check particle notes must render confirmation banner"

        page.evaluate("window.__stranded.go('chapter', 2, 'activity')")
        page.wait_for_timeout(140)
        assert page.locator("#leo-ch2_curve_guide").is_visible(), "Ch 2 Heating Curve Leo walkthrough must render on Card 1"

        page.evaluate("window.__stranded.go('chapter', 2, 'build')")
        page.wait_for_timeout(140)
        assert page.locator("#c2BuildBlueprint svg").is_visible(), "Ch 2 Particle Guide Build must show reference SVG"
        assert "gas filter" not in page.locator("#appContent").inner_text().lower(), "Ch 2 Build must not use confusing Gas Filter jargon"

        for bnum in [3, 4, 5, 6, 7]:
            if bnum in ch_nums:
                page.evaluate(f"window.__stranded.go('chapter', {bnum}, 'build')")
                page.wait_for_timeout(130)
                assert page.locator(".bp-box svg").is_visible(), f"Ch {bnum} Build must display reference SVG blueprint"

        page.evaluate("window.__stranded.go('chapter', 1, 'activity')")
        page.wait_for_timeout(180)
        assert page.locator("#c1BottleCanvas").is_visible(), "Ch 1 shoreline bottle canvas should render"
        page.click("#c1OpenBottleBtn")
        page.wait_for_selector("#c1ScrollHost [data-ks]", timeout=3500)
        assert "Message in a Bottle" in page.locator("#c1ScrollHost").inner_text()
        assert page.locator("#c1ScrollHost [data-ks]").count() == 4, "Ch 1 Bottle Scroll must have 4 sentences"
        assert page.locator("#scrollQHost [data-opt]").count() == 4, "Ch 1 Bottle Check must have 4 options"

        if 3 in ch_nums:
            page.evaluate("window.__stranded.go('chapter', 3, 'activity')")
            page.wait_for_timeout(150)
            assert page.locator("#c3OpenCrateBtn").is_visible(), "Ch 3 Supply Crate beat should render"
            page.click("#c3OpenCrateBtn")
            page.wait_for_selector("#c3ScrollHost [data-ks]", timeout=2500)
            assert page.locator("#c3ScrollHost [data-ks]").count() == 4, "Ch 3 Manual Scroll must have 4 sentences"
        if 7 in ch_nums:
            page.evaluate("window.__stranded.go('chapter', 7, 'activity')")
            page.wait_for_timeout(150)
            assert page.locator("#c7OpenLogBtn").is_visible(), "Ch 7 Logbook beat should render"
            page.click("#c7OpenLogBtn")
            page.wait_for_selector("#c7LogHost [data-ks]", timeout=2500)
            assert page.locator("#c7LogHost [data-ks]").count() == 4, "Ch 7 Logbook Scroll must have 4 sentences"

        # Test Sandbox Mode actions + Undo
        page.evaluate("window.__stranded.go('sandbox')")
        page.wait_for_timeout(200)
        check_no_overflow(page, "sandbox_desktop")
        sb_txt = page.locator("#appContent").inner_text()
        check_text_clean(sb_txt, "student")
        assert "Water:" in sb_txt and "Food:" in sb_txt and "Energy:" in sb_txt
        page.locator("[data-sbch]").first.click()
        page.wait_for_timeout(120)
        assert not page.locator("#sbUndoBtn").is_disabled(), "Undo should enable after action"
        page.screenshot(path=f"{SHOT_DIR}/app_sandbox_desktop.png")
        page.click("#sbUndoBtn")
        page.wait_for_timeout(100)

        # Test Workbench live Solar Still checks turn all green
        page.evaluate("window.__stranded.go('workbench')")
        page.wait_for_timeout(200)
        check_no_overflow(page, "workbench_desktop")
        wb_txt = page.locator("#appContent").inner_text()
        check_text_clean(wb_txt, "student")
        assert "Camp Chemistry Workbench" in wb_txt
        page.click("#wbRunStep")
        page.wait_for_timeout(180)
        checks_txt = page.locator("#wbChecksHost").inner_text()
        assert "○" not in checks_txt, f"Expected all Solar Still checks green, got: {checks_txt}"
        page.screenshot(path=f"{SHOT_DIR}/app_workbench_desktop.png")

        # Mobile 390x844 Light & Dark checks
        page.set_viewport_size({"width": 390, "height": 844})
        page.evaluate("window.__stranded.go('home')")
        page.wait_for_timeout(200)
        check_no_overflow(page, "home_mobile_light")
        page.screenshot(path=f"{SHOT_DIR}/app_home_mobile_light.png")

        page.click("#topThemeBtn")
        page.wait_for_timeout(150)
        check_no_overflow(page, "home_mobile_dark")
        page.screenshot(path=f"{SHOT_DIR}/app_home_mobile_dark.png")

        page.evaluate("window.__stranded.go('sandbox')")
        page.wait_for_timeout(180)
        check_no_overflow(page, "sandbox_mobile_dark")
        page.screenshot(path=f"{SHOT_DIR}/app_sandbox_mobile_dark.png")

        if ch_nums:
            page.evaluate(f"window.__stranded.go('chapter', {ch_nums[-1]}, 'learn')")
            page.wait_for_timeout(180)
            check_no_overflow(page, f"ch{ch_nums[-1]}_learn_mobile_dark")
            page.screenshot(path=f"{SHOT_DIR}/app_ch{ch_nums[-1]}_learn_mobile_dark.png")

        ctx.close()

        # Returning-user reload regression check against Stranded-offline.html
        offline_url = f"file://{ROOT}/Stranded-offline.html"
        for label, seed_json, want_who in [
            ("returning_student", '{"user":{"name":"Arthur","cls":"6A","teacher":false}}', "Arthur · 6A"),
            ("returning_teacher", '{"user":{"name":"Teacher","cls":"Staff","teacher":true}}', "Teacher mode"),
        ]:
            r_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
            r_ctx.add_init_script(f"localStorage.setItem('wab_stranded_g6_v1', {repr(seed_json)});")
            r_page = r_ctx.new_page()
            r_page.on("console", lambda m, lbl=label: errors.append(f"[{lbl}] console.{m.type}: {m.text}") if m.type == "error" else None)
            r_page.on("pageerror", lambda e, lbl=label: errors.append(f"[{lbl}] pageerror: {e}"))
            r_page.goto(offline_url, wait_until="load")
            r_page.wait_for_timeout(200)
            assert r_page.locator("#shGateBg").count() == 0, f"[{label}] Name gate should not block returning user"
            assert want_who in r_page.locator("#whoSlot").inner_text(), f"[{label}] Expected who chip '{want_who}'"
            assert "Stranded!" in r_page.locator("#appContent").inner_text(), f"[{label}] Expected home content rendered"
            offline_home_txt = r_page.locator("#appContent").inner_text()
            assert "Survive the Island" not in offline_home_txt, f"[{label}] Offline home screen must not show Survive the Island"
            assert r_page.locator("#openSandboxBtn, #openSandboxAnyway").count() == 0, f"[{label}] Offline home screen must not have sandbox buttons"
            assert r_page.evaluate("typeof window.STR?.sandbox?.renderSurvival === 'function'"), f"[{label}] Survive the Island code should still be built into Stranded-offline.html"
            r_ctx.close()

        # Verify Build option randomization across Ch 0-7 + redraw stability + cross-session variation
        rand_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
        rand_page = rand_ctx.new_page()
        rand_page.goto(TEST_HTML, wait_until="load")
        rand_page.evaluate("window.__stranded.store.set('introSeen', true); window.__stranded.store.set('tourDismissed', true); window.__stranded.setUser('Random Tester', '6B', false)")
        build_specs = [
            (0, "sel", "#c0bPart", "same_faster"), (0, "sel", "#c0bState", "shape_only"), (0, "sel", "#c0bChange", "new_substances"),
            (1, "btn", "[data-bf]", "driftwood"), (1, "btn", "[data-br]", "palm"), (1, "btn", "[data-bs]", "shade"),
            (2, "sel", "#c2bSolid", "tight_vibrate"), (2, "sel", "#c2bLiquid", "close_slide"), (2, "sel", "#c2bGas", "far_fast"),
            (3, "sel", "#c3bBase", "dark_lined"), (3, "sel", "#c3bCover", "clear_pebble"), (3, "sel", "#c3bWax", "melt_mould"),
            (4, "sel", "#c4bRing", "stone"), (4, "sel", "#c4bFuel", "dry_airflow"), (4, "sel", "#c4bRack", "dry_shelter"),
            (5, "sel", "#c5bWall", "clay_sand"), (5, "sel", "#c5bVent", "chimney"), (5, "sel", "#c5bFire", "fire_hard"),
            (6, "sel", "#c6bPan", "wide_black"), (6, "sel", "#c6bHeat", "sheltered_sun"), (6, "sel", "#c6bLid", "cool_double"),
            (7, "sel", "#c7bBase", "stone_cliff"), (7, "sel", "#c7bFuel", "dry_vented"), (7, "sel", "#c7bSmoke", "green_leaves"),
        ]
        non_first = 0
        for cnum, kind, sel, ans in build_specs:
            if cnum not in ch_nums:
                continue
            rand_page.evaluate(f"window.__stranded.go('chapter', {cnum}, 'build')")
            rand_page.wait_for_timeout(80)
            if kind == "sel":
                vals = rand_page.evaluate(f"[...document.querySelector('{sel}').options].map(o => o.value).filter(Boolean)")
            else:
                attr = sel.strip("[]")
                vals = rand_page.evaluate(f"[...document.querySelectorAll('{sel}')].map(b => b.getAttribute('{attr}'))")
            assert len(vals) == 4 and ans in vals, f"Expected 4 options with {ans} in Ch {cnum} {sel}, got {vals}"
            if vals[0] != ans:
                non_first += 1
        assert non_first >= 10, f"Expected randomized option order (at least 10/24 non-first), only got {non_first}/24"

        # Redraw stability check: changing selection in Ch 0 Build preserves displayed option order
        rand_page.evaluate("window.__stranded.go('chapter', 0, 'build')")
        rand_page.wait_for_timeout(80)
        order_before = rand_page.evaluate("[...document.querySelector('#c0bPart').options].map(o => o.value)")
        rand_page.select_option("#c0bPart", order_before[2])
        rand_page.wait_for_timeout(60)
        order_after = rand_page.evaluate("[...document.querySelector('#c0bPart').options].map(o => o.value)")
        assert order_before == order_after, f"Option order must stay stable on redraw: {order_before} != {order_after}"
        rand_ctx.close()

        # Cross-session variation check on Stranded-offline.html: fresh student stores get different option orders
        def get_session_build_orders(stu_name):
            s_ctx = browser.new_context(viewport={"width": 1280, "height": 800})
            s_ctx.add_init_script(
                f"localStorage.setItem('wab_stranded_g6_v1', {repr('{\"user\":{\"name\":\"' + stu_name + '\",\"cls\":\"6A\",\"teacher\":false},\"introSeen\":true,\"tourDismissed\":true}')});"
            )
            sp = s_ctx.new_page()
            sp.goto(offline_url, wait_until="load")
            sp.wait_for_timeout(180)
            sp.click("[data-open-ch='0']")
            sp.wait_for_timeout(120)
            sp.click("#stageTab-build")
            sp.wait_for_timeout(100)
            if sp.locator("#shWarnGo").count() > 0 and sp.locator("#shWarnGo").is_visible():
                sp.click("#shWarnGo")
                sp.wait_for_timeout(100)
            orders = sp.evaluate("['#c0bPart','#c0bState','#c0bChange'].map(s => [...document.querySelector(s).options].map(o => o.value))")
            s_ctx.close()
            return orders

        ord_a = get_session_build_orders("Student A")
        ord_b = get_session_build_orders("Student B")
        if ord_a == ord_b:
            ord_b = get_session_build_orders("Student C")
        assert ord_a != ord_b, f"Expected independent student sessions to get different Build option orders, got {ord_a}"

        browser.close()
        if errors:
            raise AssertionError("Console/Page errors detected:\n" + "\n".join(errors))
    print("PLAYWRIGHT_QA_PASS")


if __name__ == "__main__":
    run()
