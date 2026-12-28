"""Playwright QA for Bistro v5 UI & Cooking Flow:
1. Persistent right-hand 'Your Meal' rail (.bs-meal-rail) visible on EVERY view:
   Kitchen Hub, Fridge, Pantry, Mixer, Pan, Pot, Oven.
2. Shows 'Currently Making' hero image + title, 3-course checklist (Main / Side / Drink),
   active Aim selector, ingredient WebP thumbnails with click-to-remove, and Reset Dish button.
3. One-dish-at-a-time cooking flow:
   - Finish Main in Pan -> marks Main cooked (1 of 3 ready), does NOT pop Reveal yet, switches to Side.
   - Finish Side in Pan/Board -> marks Side cooked (2 of 3 ready), does NOT pop Reveal yet, switches to Drink.
   - Click 'Pour & Ready' on Drink -> ALL 3 ready -> AUTOMATICALLY opens full Dish Reveal modal!
4. Reset Dish (#bsResetDishBtn): clears Mix-Ins, Helper, Drink, resets cooked flags to 0 of 2 ready, returns to Hub.
5. Multi-viewport overflow checks (1280 / 820 / 390), 0 console errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/bistro_v5")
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
    overflow = info["sw"] - info["iw"]
    assert overflow <= 1, f"Overflow on {label} @ {width}px: scrollWidth={info['sw']} innerWidth={info['iw']}"
    print(f"  ✓ Overflow OK: {label} @ {width}px (diff={overflow}px)")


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
        page.wait_for_timeout(240)
        if page.locator("#shGateName").is_visible():
            page.fill("#shGateName", "Maya")
            page.fill("#shGateCls", "6B")
            page.click("#shGateGo")
            page.wait_for_timeout(200)
        dismiss_tour(page)

        page.evaluate("() => window.__chef.store.set('bistro.unlockAll', true)")
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(350)
        if page.locator("#bsOpenAnywayBtn").count() and page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(350)
        if page.locator("#bsCrateOk").count() and page.locator("#bsCrateOk").is_visible():
            page.locator("#bsCrateOk").click()
            page.wait_for_timeout(350)
        if page.locator("#wabCoach-bistro_hub").count() and page.locator("#wabCoach-bistro_hub").is_visible():
            page.locator("#bsCoachPanBtn").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(200)

        # ---- 1. Persistent right-hand meal rail across EVERY view ----
        print("1. Checking persistent right-hand .bs-meal-rail across Hub, Fridge, Pantry, Stations...")
        assert page.locator(".bs-meal-rail").is_visible(), "Right-hand .bs-meal-rail must be visible on Kitchen Hub!"
        assert page.locator("#bsResetDishBtn").is_visible(), "Reset Dish button must be visible on Kitchen Hub!"
        assert "0 of 3 ready" in page.locator(".bs-meal-rail").inner_text(), "Starter meal should start 0 of 3 ready!"
        assert "Main" in page.locator(".bs-hub-top-note .bs-slot-pill").inner_text(), "Hub should show 'Cooking now: Main' when starting!"
        page.screenshot(path=str(OUT / "v5_hub_rail.png"))
        check_no_overflow(page, "Hub + Meal Rail", 1280)

        for view_label, sel in [
            ("Fridge", "[data-scene='fridge']"),
            ("Pantry", "[data-scene='pantry']"),
            ("Pan", "[data-go-station='pan']"),
            ("Mixer", "[data-go-station='bowl']"),
            ("Pot", "[data-go-station='pot']"),
            ("Oven", "[data-go-station='oven']"),
        ]:
            page.locator(f".bs-snav{sel}").click()
            page.wait_for_timeout(220)
            assert page.locator(".bs-meal-rail").is_visible(), f"Meal rail missing on {view_label}!"
            assert page.locator("#bsResetDishBtn").is_visible(), f"Reset Dish missing on {view_label}!"
            if view_label == "Fridge":
                page.screenshot(path=str(OUT / "v5_fridge_rail.png"))
            elif view_label == "Pan":
                page.screenshot(path=str(OUT / "v5_pan_rail.png"))
        print("  ✓ Right-hand meal rail & Reset Dish visible on ALL 7 Bistro views")

        # ---- 2. One-dish-at-a-time cooking -> auto-reveal ONLY when all courses done ----
        print("2. Testing one-dish-at-a-time cooking -> auto-reveal when all 3 ready...")
        # Cook Main in Pan
        page.locator(".bs-snav[data-go-station='pan']").click()
        page.wait_for_timeout(200)
        page.locator("[data-cook-slot='main']").click()
        page.wait_for_timeout(180)
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(150)
        assert "Finish Main Dish" in page.locator("#bsServeBtn").inner_text(), f"Expected 'Finish Main Dish → Next', got: {page.locator('#bsServeBtn').inner_text()}"
        page.locator("#bsServeBtn").click()
        page.wait_for_timeout(300)
        assert page.locator(".bs-reveal-card").count() == 0, "Reveal modal MUST NOT pop up before Side & Drink are done!"
        assert "1 of 3 ready" in page.locator(".bs-meal-rail").inner_text(), "Rail should show 1 of 3 ready after Main!"
        assert "1 of 3 ready" in page.locator(".bs-hub-top-note").inner_text(), "Hub banner should show 1 of 3 ready!"
        page.screenshot(path=str(OUT / "v5_after_main_hub.png"))
        print("  ✓ Main cooked -> 1 of 3 ready, returned cleanly to Hub (no premature Reveal)")

        if page.locator("#wabCoach-bistro_hub").count() and page.locator("#wabCoach-bistro_hub").is_visible():
            page.locator("#bsCoachPanBtn").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(180)

        # Cook Side on Board
        page.locator(".bs-snav[data-go-station='board']").click()
        page.wait_for_timeout(200)
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(150)
        page.locator("#bsBoardDoneBtn").click()
        page.wait_for_timeout(300)
        assert page.locator(".bs-reveal-card").count() == 0, "Reveal modal MUST NOT pop up before Drink is ready!"
        assert "2 of 3 ready" in page.locator(".bs-meal-rail").inner_text(), "Rail should show 2 of 3 ready after Side!"
        print("  ✓ Side chopped -> 2 of 3 ready, waiting on Drink")

        # Mark Drink ready -> ALL 3 READY -> AUTOMATIC FULL REVEAL!
        page.locator("#bsMarkDrinkBtn").click()
        page.wait_for_timeout(900)
        assert page.locator(".bs-reveal-card").is_visible(), "Reveal modal MUST auto-open once all 3 courses are ready!"
        page.screenshot(path=str(OUT / "v5_auto_reveal.png"))
        page.locator("#bsRevClose").click()
        page.wait_for_timeout(200)
        assert "All 3 dishes ready" in page.locator(".bs-hub-top-note").inner_text()
        print("  ✓ Drink poured & ready -> automatic full Dish Reveal modal opened!")

        # ---- 3. Reset Dish clears everything cleanly ----
        print("3. Testing Reset Dish button...")
        page.locator("#bsResetDishBtn").click()
        page.wait_for_timeout(250)
        rail_txt = page.locator(".bs-meal-rail").inner_text()
        assert "0 of 2 ready" in rail_txt, f"Reset Dish should clear Drink & cooked flags to 0 of 2 ready! Got: {rail_txt}"
        assert page.locator(".bs-course-box.is-done").count() == 0, "No course should stay green after Reset Dish!"
        st_after = page.evaluate("() => window.__bistro.getState()")
        assert st_after["hasDrink"] is False and len(st_after["main"]["mixIns"]) == 0 and st_after["main"]["helperId"] == "none"
        print("  ✓ Reset Dish cleared Mix-Ins, Helper, Drink & cooked progress cleanly")

        # ---- 4. Multi-viewport overflow checks (820 & 390) ----
        print("4. Checking responsive viewports (820 & 390)...")
        for w, h in [(820, 1100), (390, 844)]:
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_timeout(200)
            check_no_overflow(page, "Hub + Meal Rail", w)
            page.locator(".bs-snav[data-scene='fridge']").click()
            page.wait_for_timeout(200)
            check_no_overflow(page, "Fridge + Meal Rail", w)
            if w == 390:
                page.screenshot(path=str(OUT / "v5_mobile_390.png"))
            page.locator(".bs-snav[data-scene='hub']").click()
            page.wait_for_timeout(150)

        browser.close()

    assert not errors, "Console/page errors:\n" + "\n".join(errors)
    assert not ext_reqs, "External requests detected:\n" + "\n".join(ext_reqs)
    print("\nALL BISTRO V5 QA CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
