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
        page.evaluate("window.__stranded.setUser('Maya Student', '6A', false)")
        page.wait_for_timeout(200)
        if page.locator("#shTourClose").is_visible():
            page.click("#shTourClose")

        check_no_overflow(page, "home_desktop_light")
        page.screenshot(path=f"{SHOT_DIR}/app_home_desktop_light.png")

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
                    page.evaluate("window.__stranded.setUser('Maya Student', '6A', false)")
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

        # Mobile 390x844 Light & Dark checks
        page.evaluate("window.__stranded.setUser('Maya Student', '6A', false)")
        page.set_viewport_size({"width": 390, "height": 844})
        page.evaluate("window.__stranded.go('home')")
        page.wait_for_timeout(200)
        check_no_overflow(page, "home_mobile_light")
        page.screenshot(path=f"{SHOT_DIR}/app_home_mobile_light.png")

        page.click("#topThemeBtn")
        page.wait_for_timeout(150)
        check_no_overflow(page, "home_mobile_dark")
        page.screenshot(path=f"{SHOT_DIR}/app_home_mobile_dark.png")

        if ch_nums:
            page.evaluate(f"window.__stranded.go('chapter', {ch_nums[-1]}, 'learn')")
            page.wait_for_timeout(180)
            check_no_overflow(page, f"ch{ch_nums[-1]}_learn_mobile_dark")
            page.screenshot(path=f"{SHOT_DIR}/app_ch{ch_nums[-1]}_learn_mobile_dark.png")

        ctx.close()
        browser.close()
        if errors:
            raise AssertionError("Console/Page errors detected:\n" + "\n".join(errors))
    print("PLAYWRIGHT_QA_PASS")


if __name__ == "__main__":
    run()
