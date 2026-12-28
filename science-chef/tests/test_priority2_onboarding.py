"""Playwright QA for Priority 2 Interactive Onboarding Pop-Ups & Class 4 SDG Prompt Fix:
- Class 4: Verify updated SDG 12 + environmental benefit prompt & self-check checklist.
- Class 2: Heating Curve Coach (c2_heating_curve) — flat step at (4 min, 0 °C).
- Class 3: Digital Kitchen Scale Table Coach (c3_scale_table) — 100 g + 10 g = 110 g.
- Class 5: Particle Model Builder Coach (c5_particle_model) & Variable-Tagging Coach (c5_var_tagging).
- Class 6: 3-Trial Mean Table Coach (c6_mean_table) & Drag-to-Plot Bar Graph Coach (c6_bar_graph).
- Replay via ? How to do this, 390px overflow checks, 0 console/page errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/p2_coach")
OUT.mkdir(parents=True, exist_ok=True)


def dismiss_tour(page):
    for _ in range(8):
        skip = page.locator("#shTourSkip, .sh-tour-skip")
        if skip.count() and skip.first.is_visible():
            skip.first.click()
            page.wait_for_timeout(100)
        else:
            break


def open_class(page, cls_id: str):
    page.locator("#homeNavBtn, button:has-text('Kitchen Map')").first.click()
    page.wait_for_timeout(180)
    page.locator(f"[data-open-class='{cls_id}']").first.click()
    page.wait_for_timeout(240)
    dismiss_tour(page)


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
        page.wait_for_timeout(220)
        if page.locator("#shGateName").is_visible():
            page.fill("#shGateName", "Maya")
            page.fill("#shGateCls", "6B")
            page.click("#shGateGo")
            page.wait_for_timeout(200)
        dismiss_tour(page)

        # Unlock teacher mode so all Classes 2-6 are open
        page.locator("#teacherNavBtn").click()
        page.wait_for_timeout(140)
        page.locator("#tpUnlockBtn").click()
        page.wait_for_timeout(120)
        if page.locator("#shGateTeachToggle").is_visible():
            page.locator("#shGateTeachToggle").click()
            page.fill("#shGateCode", "CHEF")
            page.locator("#shGateCodeGo").click()
            page.wait_for_timeout(200)

        # ---- 1. CLASS 4 UPDATED SDG 12 & ENVIRONMENT CHECKLIST ----
        print("1. Checking Class 4 updated SDG 12 prompt & environmental benefit checklist...")
        open_class(page, "class4_grill")
        page.locator("button:has-text('Air Trigger')").first.click()
        page.wait_for_timeout(320)
        # Close Article Coach first
        page.locator("[data-af-demo='environment']").click()
        page.locator("[data-pol-demo='benefit']").click()
        page.locator("#artDemoSent").click()
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(160)
        art_txt = page.locator("#c4ArticleHost").inner_text()
        assert "SDG 12" in art_txt and "environment" in art_txt.lower(), "Updated prompt must mention SDG 12 and environment!"
        page.fill("[id^='artTA-']", "Using reusable boxes blocks oxygen so apples do not undergo a chemical change. This helps SDG 12 by cutting food waste and reduces plastic trash pollution for the environment, though reusable boxes cost more at first.")
        page.locator("#artWriteCheck").click()
        page.wait_for_timeout(150)
        chk_txt = page.locator("#c4ArticleHost").inner_text()
        assert "environment" in chk_txt.lower() and "plastic pollution" in chk_txt.lower(), "Checklist must credit environmental benefit!"
        page.locator("#artWriteCheck, #artWriteEdit").first.scroll_into_view_if_needed()
        page.screenshot(path=str(OUT / "c4_sdg_prompt_checklist.png"))
        print("  ✓ Class 4 SDG 12 + environmental benefit prompt & checklist OK")

        # ---- 2. CLASS 2 HEATING CURVE COACH ----
        print("2. Testing Class 2 Heating Curve Coach...")
        open_class(page, "class2_stove")
        page.locator("button:has-text('Challenge'), .sh-stage-tab:has-text('Challenge')").first.click()
        page.wait_for_timeout(360)
        assert page.locator("#wabCoach-c2_heating_curve").is_visible(), "Class 2 Curve Coach must auto-open!"
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("#c2WrongDot").click()
        assert page.locator("#wabCoachGo").is_disabled(), "Wrong dot must keep button disabled!"
        page.locator("#c2RightDot").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_c2_curve_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)
        assert page.locator("#c2CurveHowBtn").is_visible()
        print("  ✓ Class 2 Heating Curve Coach OK")

        # ---- 3. CLASS 3 SCALE TABLE COACH ----
        print("3. Testing Class 3 Digital Kitchen Scale Table Coach...")
        open_class(page, "class3_mixing")
        page.locator("button:has-text('Digital Kitchen Scale')").first.click()
        page.wait_for_timeout(360)
        assert page.locator("#wabCoach-c3_scale_table").is_visible(), "Class 3 Scale Coach must auto-open!"
        page.locator("[data-scpick='100']").click()
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("[data-scpick='110']").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_c3_scale_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)
        assert page.locator("#c3ScaleHowBtn").is_visible()
        print("  ✓ Class 3 Scale Table Coach OK")

        # ---- 4. CLASS 5 PARTICLE MODEL & VARIABLE-TAGGING COACHES ----
        print("4. Testing Class 5 Particle Model & Variable-Tagging Coaches...")
        open_class(page, "class5_fizz")
        page.locator("button:has-text('Particle Model')").first.click()
        page.wait_for_timeout(360)
        assert page.locator("#wabCoach-c5_particle_model").is_visible(), "Class 5 Model Coach must auto-open!"
        page.locator("[data-pmpick='steam']").click()
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("[data-pmpick='co2']").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_c5_model_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)

        page.locator("button:has-text('Challenge'), .sh-stage-tab:has-text('Challenge')").first.click()
        page.wait_for_timeout(360)
        assert page.locator("#wabCoach-c5_var_tagging").is_visible(), "Class 5 Var Coach must auto-open!"
        page.locator("[data-vt-demo='iv']").click()
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("[data-vt-demo='dv']").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)
        assert page.locator("#c5VarHowBtn").is_visible()
        print("  ✓ Class 5 Particle Model & Variable-Tagging Coaches OK")

        # ---- 5. CLASS 6 MEAN TABLE & BAR GRAPH COACHES ----
        print("5. Testing Class 6 Mean Table & Drag-to-Plot Bar Graph Coaches...")
        open_class(page, "class6_test")
        page.locator("button:has-text('Run 3 Trials')").first.click()
        page.wait_for_timeout(360)
        assert page.locator("#wabCoach-c6_mean_table").is_visible(), "Class 6 Mean Coach must auto-open!"
        page.locator("[data-mpick='3.6']").click()
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("[data-mpick='1.2']").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_c6_mean_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)

        page.locator("button:has-text('Bar Graph')").first.click()
        page.wait_for_timeout(360)
        assert page.locator("#wabCoach-c6_bar_graph").is_visible(), "Class 6 Bar Graph Coach must auto-open!"
        # Drag yellow dot up to 3.0 cm line!
        dot = page.locator("#c6DemoDot").bounding_box()
        svg = page.locator("#c6DemoSvg").bounding_box()
        target_y = svg["y"] + (148 - (3.0 / 4.0) * 116) * (svg["height"] / 180)
        page.mouse.move(dot["x"] + dot["width"] / 2, dot["y"] + dot["height"] / 2)
        page.mouse.down()
        page.mouse.move(dot["x"] + dot["width"] / 2, target_y, steps=10)
        page.mouse.up()
        page.wait_for_timeout(150)
        assert page.locator("#wabCoachGo").is_enabled(), "Dragging bar to 3.0 cm must unlock Got it — start!"
        page.screenshot(path=str(OUT / "coach_c6_bar_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)

        # ---- 6. 390px MOBILE OVERFLOW CHECKS ----
        page.set_viewport_size({"width": 390, "height": 844})
        page.locator("#c6BarHowBtn").click()
        page.wait_for_timeout(160)
        check_no_overflow(page, "c6_bar_coach", 390)
        page.screenshot(path=str(OUT / "coach_c6_bar_390.png"))
        page.locator("#wabCoachX").click()

        open_class(page, "class2_stove")
        page.locator("#c2CurveHowBtn").click()
        page.wait_for_timeout(160)
        check_no_overflow(page, "c2_curve_coach", 390)
        page.locator("#wabCoachX").click()

        browser.close()

    assert not errors, "Console/Page errors:\n" + "\n".join(errors)
    assert not ext_reqs, "External requests:\n" + "\n".join(ext_reqs)
    print("\nALL PRIORITY 2 ONBOARDING & CLASS 4 SDG PROMPT CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
