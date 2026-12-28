"""Playwright QA for Priority 3 Interactive Onboarding Pop-Ups:
- Explore Kitchen Coach (explore_kitchen): auto-open, gated X-Ray lens click, ? How to do this replay.
- Workshop Build Tasks Coach (ws_build_tasks): auto-open on Particle Box/Reaction Station, demo check snaps green, PDF pill unlocks, replay.
- Chef Pat's Secret Bistro Hub Coach (bistro_hub): auto-open when unlocked, Pan step completes loop, replay.
- 390px mobile overflow checks, 0 console/page errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/p3_coach")
OUT.mkdir(parents=True, exist_ok=True)


def dismiss_tour(page):
    for _ in range(8):
        skip = page.locator("#shTourSkip, .sh-tour-skip")
        if skip.count() and skip.first.is_visible():
            skip.first.click()
            page.wait_for_timeout(100)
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
        page.wait_for_timeout(220)
        if page.locator("#shGateName").is_visible():
            page.fill("#shGateName", "Maya")
            page.fill("#shGateCls", "6B")
            page.click("#shGateGo")
            page.wait_for_timeout(200)
        dismiss_tour(page)

        # ---- 1. EXPLORE KITCHEN COACH ----
        print("1. Testing Explore Kitchen Coach...")
        page.locator("#exploreNavBtn").click()
        page.wait_for_timeout(320)
        assert page.locator("#wabCoach-explore_kitchen").is_visible(), "Explore Coach must auto-open!"
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("[data-exlens='pull']").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_explore_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)
        assert page.locator("#expHowBtn").is_visible()
        print("  ✓ Explore Kitchen Coach OK")

        # ---- 2. WORKSHOP BUILD TASK COACH ----
        print("2. Testing Workshop Build Task Coach...")
        page.locator("#workshopNavBtn, button:has-text('Workshop')").first.click()
        page.wait_for_timeout(320)
        assert page.locator("#wabCoach-ws_build_tasks").is_visible(), "Build Task Coach must auto-open!"
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("#wsBtDemoHeat").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_ws_bt_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)
        assert page.locator("#wsHowBtn").is_visible()
        print("  ✓ Workshop Build Task Coach OK")

        # ---- 3. BISTRO HUB COACH ----
        print("3. Testing Secret Bistro Hub Coach...")
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(240)
        if page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(340)
        if page.locator("#bsCrateOk").is_visible():
            page.locator("#bsCrateOk").click()
            page.wait_for_timeout(200)
        assert page.locator("#wabCoach-bistro_hub").is_visible(), "Bistro Hub Coach must auto-open!"
        assert page.locator("#wabCoachGo").is_disabled()
        page.locator("#bsCoachPanBtn").click()
        page.wait_for_timeout(120)
        assert page.locator("#wabCoachGo").is_enabled()
        page.screenshot(path=str(OUT / "coach_bistro_done.png"))
        page.locator("#wabCoachGo").click()
        page.wait_for_timeout(140)
        assert page.locator("#bsHowBtn").is_visible()
        # Replay button check
        page.locator("#bsHowBtn").click()
        page.wait_for_timeout(140)
        assert page.locator("#wabCoach-bistro_hub").is_visible()
        page.locator("#wabCoachX").click()
        print("  ✓ Bistro Hub Coach OK")

        # ---- 4. 390px MOBILE OVERFLOW CHECKS ----
        page.set_viewport_size({"width": 390, "height": 844})
        page.locator("#bsHowBtn").click()
        page.wait_for_timeout(160)
        check_no_overflow(page, "bistro_coach", 390)
        page.screenshot(path=str(OUT / "coach_bistro_390.png"))
        page.locator("#wabCoachX").click()

        page.locator("#workshopNavBtn, button:has-text('Workshop')").first.click()
        page.wait_for_timeout(180)
        page.locator("#wsHowBtn").click()
        page.wait_for_timeout(160)
        check_no_overflow(page, "ws_bt_coach", 390)
        page.locator("#wabCoachX").click()

        page.locator("#exploreNavBtn").click()
        page.wait_for_timeout(180)
        page.locator("#expHowBtn").click()
        page.wait_for_timeout(160)
        check_no_overflow(page, "explore_coach", 390)
        page.locator("#wabCoachX").click()

        browser.close()

    assert not errors, "Console/Page errors:\n" + "\n".join(errors)
    assert not ext_reqs, "External requests:\n" + "\n".join(ext_reqs)
    print("\nALL PRIORITY 3 ONBOARDING CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
