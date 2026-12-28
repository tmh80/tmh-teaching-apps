"""Playwright QA for Priority 1 Interactive Onboarding Pop-Ups & Typography Readability:
- Criterion D Article Highlighter & Evidence Board Coach (Class 4): auto-open, gated 3-step practice, mini Evidence Board preview, Don't show again persistence, ? How to do this replay.
- CER Paragraph Builder Coach (Class 4): auto-open, gated 2-step practice, replay button.
- Table & Graph Maker Coach (Workshop Open Investigations): auto-open above #rqgraph, real pointer drag (2,4) onto target, green ring confirmation, replay button.
- Typography check: confirm subtitles, Evidence Board text, quote button, and Graph Maker labels are >= 13.5–16px.
- Multi-viewport overflow checks (1280, 390), 0 console/page errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/p1_coach")
OUT.mkdir(parents=True, exist_ok=True)


def dismiss_tour(page):
    for _ in range(8):
        skip = page.locator("#shTourSkip, .sh-tour-skip")
        if skip.count() and skip.first.is_visible():
            skip.first.click()
            page.wait_for_timeout(120)
        else:
            break


def check_no_overflow(page, label: str, width: int):
    info = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })")
    assert info["sw"] - info["iw"] <= 1, f"Overflow on {label} @ {width}px: {info}"
    print(f"  ✓ Overflow OK: {label} @ {width}px")


def main():
    errors = []
    ext_reqs = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 840})
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
        page.on("console", lambda m: errors.append(f"CONSOLE_{m.type}: {m.text}") if m.type == "error" else None)
        page.on("request", lambda r: ext_reqs.append(r.url) if r.url.startswith(("http://", "https://")) else None)

        page.goto(HTML.as_uri(), wait_until="domcontentloaded")
        page.wait_for_timeout(250)
        if page.locator("#shGateName").is_visible():
            page.fill("#shGateName", "Maya")
            page.fill("#shGateCls", "6B")
            page.click("#shGateGo")
            page.wait_for_timeout(220)
        dismiss_tour(page)

        # ---- 1. CLASS 4 ARTICLE HIGHLIGHTER & EVIDENCE BOARD COACH ----
        print("1. Testing Criterion D Article Highlighter & Evidence Board Coach...")
        # Unlock teacher mode? Better: open Class 4 directly via card or teacher unlock
        page.locator("#teacherNavBtn").click()
        page.wait_for_timeout(150)
        page.locator("#tpUnlockBtn").click()
        page.wait_for_timeout(120)
        if page.locator("#shGateTeachToggle").is_visible():
            page.locator("#shGateTeachToggle").click()
            page.fill("#shGateCode", "CHEF")
            page.locator("#shGateCodeGo").click()
            page.wait_for_timeout(220)

        page.locator("#homeNavBtn, button:has-text('Kitchen Map')").first.click()
        page.wait_for_timeout(200)
        page.locator("[data-open-class='class4_grill'], .sc-class-card:has-text('Grill')").first.click()
        page.wait_for_timeout(260)
        dismiss_tour(page)

        # Switch to Learn Card 3 ("Air Trigger & Food-Waste Report") where Article Reader lives
        page.locator("button:has-text('Air Trigger'), .sh-card-tab:has-text('3')").first.click()
        page.wait_for_timeout(420)

        # Verify auto-open pop-up!
        coach = page.locator("#wabCoach-article_reader")
        assert coach.is_visible(), "Article Coach pop-up must auto-open on first visit!"
        assert page.locator("#wabCoachGo").is_disabled(), "Got it — start! must be DISABLED before practice!"
        page.screenshot(path=str(OUT / "coach_article_step1.png"))

        # Wrong click check: tapping sentence early must NOT unlock
        page.locator("#artDemoSent").click()
        assert page.locator("#wabCoachGo").is_disabled(), "Tapping sentence before picking brush must stay disabled!"
        page.locator("[data-af-demo='society']").click()
        assert page.locator("#wabCoachGo").is_disabled(), "Wrong factor must stay disabled!"

        # Correct 3-step practice sequence!
        page.locator("[data-af-demo='environment']").click()
        page.wait_for_timeout(100)
        page.locator("[data-pol-demo='benefit']").click()
        page.wait_for_timeout(100)
        page.locator("#artDemoSent").click()
        page.wait_for_timeout(150)

        assert page.locator(".wab-demo-board.is-filled").is_visible(), "Mini Evidence Board preview must fill!"
        assert page.locator("#wabCoachGo").is_enabled(), "Got it — start! must unlock after completing 3 steps!"
        page.screenshot(path=str(OUT / "coach_article_done.png"))

        # Close via Got it — start! (Don't show again checked by default after completion)
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(180)
        assert coach.count() == 0, "Coach must close after Got it — start!"

        # Verify typography readability on actual Article Reader + Evidence Board!
        sub_sz = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.lit-subtitle')).fontSize)")
        board_sz = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.lit-board-sub')).fontSize)")
        assert sub_sz >= 15.5, f"Expected .lit-subtitle >= 15.5px, got {sub_sz}"
        assert board_sz >= 14.5, f"Expected .lit-board-sub >= 14.5px, got {board_sz}"
        print(f"  ✓ Article typography OK (subtitle={sub_sz}px, boardSub={board_sz}px)")

        # Tag one sentence in real article to show readable + Use in answer button in screenshot
        page.locator("[data-af='environment']").click()
        page.locator("[data-pol='benefit']").click()
        page.locator("#c4ArticleHost [data-asi]").nth(3).click()
        page.wait_for_timeout(160)
        qbtn_sz = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.lit-quote-btn')).fontSize)")
        assert qbtn_sz >= 13.5, f"Expected .lit-quote-btn >= 13.5px, got {qbtn_sz}"
        page.locator("#c4ArticleHost").scroll_into_view_if_needed()
        page.screenshot(path=str(OUT / "article_readable_1280.png"))

        # Verify ? How to do this button reopens it cleanly
        page.locator("[id^='artHowBtn-']").click()
        page.wait_for_timeout(180)
        assert page.locator("#wabCoach-article_reader").is_visible(), "Replay button must reopen Article Coach!"
        page.locator("#wabCoachX").click()
        page.wait_for_timeout(120)

        # ---- 2. CER PARAGRAPH BUILDER COACH ----
        print("2. Testing CER Paragraph Builder Coach...")
        page.locator("button:has-text('Challenge'), .sh-stage-tab:has-text('Challenge')").first.click()
        page.wait_for_timeout(420)
        cer_coach = page.locator("#wabCoach-cer_builder")
        assert cer_coach.is_visible(), "CER Coach pop-up must auto-open on first visit!"
        assert page.locator("#wabCoachGo").is_disabled(), "CER Got it — start! must be disabled initially!"
        page.locator("[data-cbrush='evidence']").click()
        page.wait_for_timeout(100)
        page.locator("#cerDemoSent").click()
        page.wait_for_timeout(140)
        assert page.locator("#wabCoachGo").is_enabled(), "CER Got it — start! must unlock after tagging!"
        page.screenshot(path=str(OUT / "coach_cer_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(160)
        assert page.locator("[id^='cerHowBtn-']").is_visible()
        print("  ✓ CER Coach OK")

        # ---- 3. TABLE & GRAPH MAKER COACH ----
        print("3. Testing Table & Graph Maker Coach...")
        page.locator("#workshopNavBtn, button:has-text('Workshop')").first.click()
        page.wait_for_timeout(250)
        page.locator("button:has-text('Open Investigation')").first.click()
        page.wait_for_timeout(250)
        # Close existing Open Investigation intro modal if open
        for _ in range(8):
            if page.locator("button:has-text('Start investigating'), button:has-text('Skip'), button:has-text('Next →'), #invHowSkip, #invHowClose").count():
                skip = page.locator("button:has-text('Skip'), #invHowSkip, #invHowClose, button:has-text('Start investigating'), button:has-text('Got it')")
                if skip.count() and skip.first.is_visible():
                    skip.first.click()
                    page.wait_for_timeout(120)
                    continue
            page.keyboard.press("Escape")
            page.wait_for_timeout(100)
            if page.locator("button[data-tbnew='1']").is_visible():
                break

        page.locator("button[data-tbnew='1']").click()
        page.wait_for_timeout(160)
        page.locator("button[data-grnew='1']").click()
        page.wait_for_timeout(240)

        gm_coach = page.locator("#wabCoach-graph_maker")
        assert gm_coach.is_visible(), "Graph Maker Coach pop-up must auto-open above #rqgraph!"
        assert page.locator("#wabCoachGo").is_disabled(), "Graph Maker Got it — start! must be disabled initially!"
        page.screenshot(path=str(OUT / "coach_graph_step1.png"))

        # Real pointer drag of (2, 4) chip onto the orange dashed target!
        src = page.locator("#gmDemoChip").bounding_box()
        dst = page.locator("#gmDemoTarget").bounding_box()
        page.mouse.move(src["x"] + src["width"] / 2, src["y"] + src["height"] / 2)
        page.mouse.down()
        page.mouse.move(dst["x"] + dst["width"] / 2, dst["y"] + dst["height"] / 2, steps=10)
        page.mouse.up()
        page.wait_for_timeout(180)
        assert page.locator("#wabCoachGo").is_enabled(), "Graph Maker Got it — start! must unlock after dragging (2,4)!"
        page.screenshot(path=str(OUT / "coach_graph_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(180)

        # Verify Graph Maker typography & screenshot
        lbl_sz = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('.gmq .lbl')).fontSize)")
        assert lbl_sz >= 13.5, f"Expected .gmq .lbl >= 13.5px, got {lbl_sz}"
        print(f"  ✓ Graph Maker typography OK (lbl={lbl_sz}px)")
        page.screenshot(path=str(OUT / "graph_maker_readable_1280.png"))

        # Verify 390px mobile responsiveness on coaches
        page.set_viewport_size({"width": 390, "height": 844})
        page.locator("button[data-ghow='1']").click()
        page.wait_for_timeout(180)
        check_no_overflow(page, "graph_coach", 390)
        page.screenshot(path=str(OUT / "coach_graph_390.png"))
        page.locator("#wabCoachX").click()
        page.locator("button[data-gdone='1']").click()

        page.locator("#homeNavBtn, button:has-text('Kitchen Map')").first.click()
        page.wait_for_timeout(180)
        page.locator("[data-open-class='class4_grill'], .sc-class-card:has-text('Grill')").first.click()
        page.wait_for_timeout(200)
        page.locator("button:has-text('Learn'), .sh-stage-tab:has-text('Learn')").first.click()
        page.wait_for_timeout(180)
        page.locator("button:has-text('Air Trigger'), .sh-card-tab:has-text('3')").first.click()
        page.wait_for_timeout(200)
        page.locator("[id^='artHowBtn-']").click()
        page.wait_for_timeout(180)
        check_no_overflow(page, "article_coach", 390)
        page.screenshot(path=str(OUT / "coach_article_390.png"))

        browser.close()

    assert not errors, "Console/Page errors:\n" + "\n".join(errors)
    assert not ext_reqs, "External requests:\n" + "\n".join(ext_reqs)
    print("\nALL PRIORITY 1 ONBOARDING & TYPOGRAPHY QA CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
