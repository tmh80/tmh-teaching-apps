"""Playwright QA for Science Chef v4 updates:
1. Class 4: Reactant -> Product teaching on Cards 1, 2, & 3 + live checklists resolving the 67% stall.
2. Bistro Fridge & Pantry: always-visible right-hand chosen ingredients WebP rail across both scenes,
   click-to-toggle/remove on shelf items AND right-rail image cards, clean Lemon Juice pill (no emoji).
3. Bistro Multi-Step Cooking Chain: Chicken + Potato -> Mixer -> Fry in Pan (Crispy Chicken-Potato Fritters)
   AND Bake in Oven (Oven-Baked Chicken-Potato Fritters).
4. Culinary flavor text pill inside appliances (Lemon-Infused / Lemon-Drizzled / Lemon-Glazed) with NO floating lemon emoji.
5. Responsive overflow checks (1280 / 820 / 390), 0 console/page errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/bistro_v4")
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
    overflow = info["sw"] - info["iw"]
    assert overflow <= 1, f"Horizontal overflow on {label} @ {width}px: scrollWidth={info['sw']} innerWidth={info['iw']}"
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
        page.wait_for_timeout(250)
        if page.locator("#shGateName").is_visible():
            page.fill("#shGateName", "Maya")
            page.fill("#shGateCls", "6B")
            page.click("#shGateGo")
            page.wait_for_timeout(220)
        dismiss_tour(page)

        # ---- 1. CLASS 4: Reactant -> Product + Live Checklists ----
        print("1. Testing Class 4 Reactant -> Product & live checklists...")
        page.locator("[data-open-class='class4_grill']").first.click()
        page.wait_for_timeout(300)
        dismiss_tour(page)

        banner = page.locator(".sc-reactant-banner").inner_text()
        assert "Reactant" in banner and "Product" in banner, f"Missing Reactant->Product banner: {banner}"
        body_c1 = page.locator("#c4CardHost").inner_text()
        for item in ["1. Prediction picked", "2. Heated both to 80 °C", "3. Cooled both to 20 °C", "4. Key Idea check below"]:
            assert item in body_c1, f"Missing Card 1 checklist item '{item}' in:\n{body_c1[:400]}"
        page.screenshot(path=str(OUT / "v4_class4_card1_before.png"))

        # Complete Card 1 checklist
        page.locator("[data-ppred]").first.click()
        page.wait_for_timeout(120)
        page.locator("#c4HeatBoth").click()
        page.wait_for_timeout(180)
        page.locator("#c4CoolBoth").click()
        page.wait_for_timeout(180)
        # Answer Key Idea c4_k1 (select option 1: "Cooling turned butter back into solid butter...")
        k1_btns = page.locator("#c4K1Host button")
        for i in range(k1_btns.count()):
            txt = k1_btns.nth(i).inner_text().lower()
            if "solid butter" in txt and "firm substance" in txt:
                k1_btns.nth(i).click()
                page.wait_for_timeout(160)
                break
        page.wait_for_timeout(200)
        # Verify Reactant->Product & Card 1 turns complete!
        c1_pill = page.locator("[data-ci='0']").inner_text()
        prog_txt = page.locator("#c4ProgBar").inner_text()
        print(f"  Card 1 pill='{c1_pill}', prog='{prog_txt}'")
        assert "✓" in c1_pill, f"Expected Card 1 pill to be marked done after completing all 4 items, got '{c1_pill}'"
        assert "33%" in prog_txt or "1 of 3" in prog_txt, f"Expected Class 4 Learn progress to advance to 1 of 3 / 33%, got '{prog_txt}'"
        page.screenshot(path=str(OUT / "v4_class4_card1_after.png"), full_page=True)

        # Card 2: check Reactant -> Product & 2-item checklist
        page.locator("[data-ci='1']").click()
        page.wait_for_timeout(220)
        c2_txt = page.locator("#c4CardHost").inner_text()
        assert "Reactant" in c2_txt and "Product" in c2_txt, f"Card 2 missing Reactant->Product: {c2_txt[:300]}"
        assert "1. Toasted bread past 140 °C" in c2_txt and "2. Answered sentence check below" in c2_txt, "Card 2 missing 2-item checklist"
        print("  ✓ Class 4 Card 2 Reactant -> Product + checklist verified")

        # Card 3: check Reactants -> Product
        page.locator("[data-ci='2']").click()
        page.wait_for_timeout(450)
        # Close Article Reader coach modal via #wabCoachX if it popped up
        if page.locator("#wabCoachX").count() and page.locator("#wabCoachX").first.is_visible():
            page.locator("#wabCoachX").first.click()
            page.wait_for_timeout(160)
        elif page.locator(".wab-coach-bg").count():
            page.evaluate("() => document.querySelectorAll('.wab-coach-bg').forEach(el => el.remove())")
        c3_txt = page.locator("#c4CardHost").inner_text()
        assert "Reactants → Product" in c3_txt or ("Reactants" in c3_txt and "Product" in c3_txt), "Card 3 missing Reactants -> Product callout"
        print("  ✓ Class 4 Card 3 Reactants -> Product verified")

        # ---- 2. UNLOCK ALL IN BISTRO & TEST RIGHT RAIL + TOGGLE REMOVE ----
        print("2. Testing Bistro Fridge & Pantry right-hand rail & click-to-remove...")
        page.evaluate("() => window.__chef.store.set('bistro.unlockAll', true)")
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(400)
        if page.locator("#bsOpenAnywayBtn").count() and page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(400)
        # Dismiss any crate modal
        if page.locator("#bsCrateOk").count() and page.locator("#bsCrateOk").is_visible():
            page.locator("#bsCrateOk").click()
            page.wait_for_timeout(300)
        # Go to Fridge
        if page.locator("#wabCoach-bistro_hub").count() and page.locator("#wabCoach-bistro_hub").is_visible():
            page.locator("#bsCoachPanBtn").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(160)
        page.locator("[data-scene='fridge']").first.click()
        page.wait_for_timeout(350)
        if page.locator("#wabCoach-bistro_hub").count() and page.locator("#wabCoach-bistro_hub").is_visible():
            page.locator("#bsCoachPanBtn").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(160)
        assert page.locator(".bs-picked-rail").is_visible(), "Right-hand .bs-picked-rail must be visible in Fridge!"
        rail_imgs = page.locator(".bs-picked-rail .bs-rail-item img").count()
        assert rail_imgs >= 2, f"Expected >=2 WebP images on right rail, got {rail_imgs}"

        # Select Chicken as Main Base, Cheese as Mix-In
        page.locator("[data-ptarget='main']").click()
        page.locator("[data-pick-food='chicken']").click()
        page.wait_for_timeout(120)
        page.locator("[data-ptarget='mixin']").click()
        page.locator("[data-pick-food='cheese']").click()
        page.wait_for_timeout(140)
        assert page.locator(".bs-picked-rail [data-rail-rm='mixin'][data-rail-id='cheese']").is_visible(), "Cheese must appear in right rail!"
        assert "in-tray" in (page.locator("[data-pick-food='cheese']").get_attribute("class") or ""), "Cheese shelf button should have .in-tray"

        # Verify Lemon Juice button has NO lemon emoji!
        lemon_btn = page.locator("[data-pick-helper='lemon']")
        assert lemon_btn.is_visible(), "Lemon Juice button must be visible in Fridge door!"
        lemon_txt = lemon_btn.inner_text()
        assert "🍋" not in lemon_txt, f"Floating lemon emoji found on Fridge button: {lemon_txt}"

        # Click Cheese AGAIN in Fridge -> must REMOVE it!
        page.locator("[data-pick-food='cheese']").click()
        page.wait_for_timeout(140)
        assert page.locator(".bs-picked-rail [data-rail-id='cheese']").count() == 0, "Re-clicking Cheese in Fridge should REMOVE it!"
        print("  ✓ Re-clicking Fridge item removes it cleanly")

        # Re-add Cheese, add Lemon Juice, screenshot Fridge!
        page.locator("[data-pick-food='cheese']").click()
        page.wait_for_timeout(120)
        page.locator("[data-pick-helper='lemon']").click()
        page.wait_for_timeout(140)
        assert "🍋" not in page.locator(".bs-picked-rail").inner_text(), "Right rail must not show lemon emoji!"
        assert page.locator(".bs-picked-rail .bs-flavor-chip").count() >= 1, "Flavor chip should appear on right rail!"
        page.screenshot(path=str(OUT / "v4_fridge_rail.png"))

        # Check Pantry: right rail MUST still show Chicken & Cheese from Fridge!
        page.locator("[data-scene='pantry']").first.click()
        page.wait_for_timeout(250)
        assert page.locator(".bs-picked-rail").is_visible(), "Right-hand .bs-picked-rail must be visible in Pantry!"
        pantry_rail_txt = page.locator(".bs-picked-rail").inner_text()
        assert "Chicken" in pantry_rail_txt and "Cheese" in pantry_rail_txt, f"Pantry right rail missing Fridge items: {pantry_rail_txt}"
        page.screenshot(path=str(OUT / "v4_pantry_rail.png"))
        check_no_overflow(page, "Pantry + Right Rail", 1280)

        # Remove Cheese by clicking its card on the RIGHT RAIL
        page.locator(".bs-picked-rail [data-rail-rm='mixin'][data-rail-id='cheese']").click()
        page.wait_for_timeout(140)
        assert page.locator(".bs-picked-rail [data-rail-id='cheese']").count() == 0, "Clicking right-rail Cheese card should remove it!"
        print("  ✓ Right-rail persists Fridge->Pantry & click-to-remove works")

        # Ensure Potato is in Mix-Ins for Chicken-Potato Fritters (re-clicking would toggle it OFF!)
        if page.locator(".bs-picked-rail [data-rail-rm='mixin'][data-rail-id='potato']").count() == 0:
            page.locator("[data-ptarget='mixin']").click()
            page.locator("[data-pick-food='potato']").click()
            page.wait_for_timeout(140)
        assert page.locator(".bs-picked-rail [data-rail-rm='mixin'][data-rail-id='potato']").is_visible(), "Potato must be in Mix-Ins!"
        check_no_overflow(page, "Fridge/Pantry", 1280)

        # ---- 3. MULTI-STEP COOKING CHAIN: MIXER -> PAN & OVEN FRITTERS ----
        print("3. Testing Mixer -> Pan & Oven Chicken-Potato Fritter chaining + flavor badges...")
        page.locator("[data-go-station='bowl']").first.click()
        page.wait_for_timeout(260)
        # Drop all into Mixer
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(200)
        mixer_pill = page.locator("#bsFlavorPill").inner_text()
        assert mixer_pill == "Lemon-Infused", f"Expected 'Lemon-Infused' in Mixer, got '{mixer_pill}'"
        assert "🍋" not in page.locator("#bsDropZone").inner_text(), "No floating lemon emoji allowed inside #bsDropZone (Mixer)!"

        # Start mixer briefly & stop
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(550)
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(150)
        assert page.locator("[data-chain='pan']").is_enabled(), "Next: Fry in Pan button must be enabled!"
        assert page.locator("[data-chain='oven']").is_enabled(), "Next: Bake in Oven button must be enabled!"
        page.screenshot(path=str(OUT / "v4_mixer_fritter.png"))
        print(f"  ✓ Mixer OK (pill='{mixer_pill}', chain buttons enabled)")

        # Chain to PAN
        page.locator("[data-chain='pan']").click()
        page.wait_for_timeout(260)
        assert "Mixer → Pan" in page.locator(".bs-meal-rail").inner_text(), "Meal Rail should show Mixer → Pan chain badge!"
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(200)
        pan_pill = page.locator("#bsFlavorPill").inner_text()
        assert pan_pill == "Lemon-Drizzled", f"Expected 'Lemon-Drizzled' in Pan, got '{pan_pill}'"
        assert "🍋" not in page.locator("#bsDropZone").inner_text(), "No floating lemon emoji allowed inside #bsDropZone (Pan)!"
        # Cook to golden (2x speed)
        page.locator("#bsSpeedBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(2600)
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(150)
        pan_spr = page.locator("[data-live-food]").first.get_attribute("data-cur-spr")
        pan_title = page.locator(".bs-pt-title").inner_text()
        assert "fritter" in (pan_spr or ""), f"Expected fritter sprite in Pan, got '{pan_spr}'"
        assert "Crispy Chicken-Potato Fritters" in pan_title, f"Expected 'Crispy Chicken-Potato Fritters', got '{pan_title}'"
        page.screenshot(path=str(OUT / "v4_pan_fritters.png"))
        check_no_overflow(page, "Pan Fritters", 1280)
        print(f"  ✓ Pan Fritters OK (sprite='{pan_spr}', title='{pan_title}', pill='{pan_pill}')")

        # Chain from Mixer -> OVEN
        page.locator("[data-go-station='bowl']").first.click()
        page.wait_for_timeout(240)
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(150)
        page.locator("[data-chain='oven']").click()
        page.wait_for_timeout(240)
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(200)
        oven_pill = page.locator("#bsFlavorPill").inner_text()
        assert oven_pill == "Lemon-Glazed", f"Expected 'Lemon-Glazed' in Oven, got '{oven_pill}'"
        assert "🍋" not in page.locator("#bsDropZone").inner_text(), "No floating lemon emoji allowed inside #bsDropZone (Oven)!"
        page.locator("#bsSpeedBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(2600)
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(150)
        oven_spr = page.locator("[data-live-food]").first.get_attribute("data-cur-spr")
        oven_title = page.locator(".bs-pt-title").inner_text()
        assert "fritter" in (oven_spr or ""), f"Expected fritter sprite in Oven, got '{oven_spr}'"
        assert "Oven-Baked Chicken-Potato Fritters" in oven_title, f"Expected 'Oven-Baked Chicken-Potato Fritters', got '{oven_title}'"
        page.screenshot(path=str(OUT / "v4_oven_fritters.png"))
        print(f"  ✓ Oven Fritters OK (sprite='{oven_spr}', title='{oven_title}', pill='{oven_pill}')")

        # ---- 4. RESPONSIVE OVERFLOW CHECKS (820 & 390) ----
        print("4. Checking 820px & 390px viewports...")
        for w, h in [(820, 1100), (390, 844)]:
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_timeout(200)
            check_no_overflow(page, "Oven Fritters", w)
            page.locator("[data-scene='fridge']").first.click()
            page.wait_for_timeout(220)
            check_no_overflow(page, "Fridge + Right Rail", w)
            if w == 390:
                page.screenshot(path=str(OUT / "v4_fridge_mobile_390.png"))

        browser.close()

    assert not errors, "Console/page errors:\n" + "\n".join(errors)
    assert not ext_reqs, "External requests detected:\n" + "\n".join(ext_reqs)
    print("\nALL BISTRO V4 & CLASS 4 QA CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
