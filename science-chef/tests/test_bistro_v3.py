"""Playwright QA for Science Chef Phase 1 + Phase 2 (v3):
- Explore Kitchen: separated pour-in reactants (drag & tap), no stray syringe/squish message on reactions, syringe still present on Air in a Bag.
- Bistro v3: Walk-Around Kitchen Hub, Open Fridge, Pantry Shelves, persistent Prep Tray, inline stations.
- Cross-Cut Boiling Pot: Bread soggy/crumbs (physical, NO charcoal), Cheese melted (physical, gooey sprite).
- Cutaway Glass Mixer, Oven door & Pan spot checks.
- Reveal, 4-round Pitch + Verdict Stamp, Tasting Card PDF (<= 2 A4 pages), Teacher Page (CHEF).
- Multi-viewport overflow checks (1280, 820, 390), 0 console/page errors, 0 external requests.
"""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/bistro_v3")
OUT.mkdir(parents=True, exist_ok=True)


def dismiss_tour(page):
    for _ in range(8):
        skip = page.locator("#shTourSkip, .sh-tour-skip")
        if skip.count() and skip.first.is_visible():
            skip.first.click()
            page.wait_for_timeout(120)
        else:
            break


def count_pdf_pages(pdf_bytes: bytes) -> int:
    return len(re.findall(rb"/Type\s*/Page(?!s)\b", pdf_bytes))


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

        # ---- 1. EXPLORE KITCHEN: Pour-In & NO stray syringe message ----
        print("1. Testing Explore Kitchen pour-in & syringe gating...")
        page.locator("#exploreNavBtn").click()
        page.wait_for_timeout(350)
        if page.locator("#wabCoach-explore_kitchen").is_visible():
            page.locator("[data-exlens='pull']").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(160)
        if page.locator("#exploreReminderSlot button").count():
            pass

        # Switch to Baking Soda + Sour Lemon Juice
        page.locator("[data-esub='baking_soda_sour']").click()
        page.wait_for_timeout(250)

        assert page.locator("#scExpPlungeR").count() == 0, "Syringe slider must be HIDDEN on Baking Soda + Lemon!"
        note_before = page.locator("#scExploreNote").inner_text()
        assert "squish" not in note_before.lower(), f"Stray squish note found: {note_before}"
        assert page.locator("#scPourSourceBtn").is_visible(), "Pour source button must be visible before pouring!"
        assert "Waiting to pour" in note_before, f"Expected waiting-to-pour note, got: {note_before}"
        page.screenshot(path=str(OUT / "v3_explore_before_pour.png"))

        # Pointer drag-and-drop pour onto canvas!
        src = page.locator("#scPourSourceBtn").bounding_box()
        dst = page.locator("#scExpDropWrap").bounding_box()
        page.mouse.move(src["x"] + src["width"] / 2, src["y"] + src["height"] / 2)
        page.mouse.down()
        page.mouse.move(dst["x"] + dst["width"] / 2, dst["y"] + dst["height"] / 2, steps=10)
        page.mouse.up()
        page.wait_for_timeout(850)

        note_after = page.locator("#scExploreNote").inner_text()
        assert "Poured In!" in page.locator("#scPourSourceBtn").inner_text(), "Pour button should read Poured In!"
        assert "squish" not in note_after.lower(), f"Stray squish note after pour: {note_after}"
        st_after = page.evaluate("() => window.__chef.getActiveEngine().getState()")
        assert st_after["reacted"] is True, "Engine should be reacted=true after pour!"
        page.screenshot(path=str(OUT / "v3_explore_after_pour.png"))
        print(f"  ✓ Soda + Lemon pour OK (reacted={st_after['reacted']}, note='{note_after[:70]}...')")

        # Test Baking Powder + Water pour via tap
        page.locator("[data-esub='baking_powder_water']").click()
        page.wait_for_timeout(200)
        assert page.locator("#scExpPlungeR").count() == 0, "Syringe must be hidden on Baking Powder + Water"
        page.locator("#scPourSourceBtn").click()
        page.wait_for_timeout(600)
        assert page.evaluate("() => window.__chef.getActiveEngine().getState().reacted") is True
        print("  ✓ Baking Powder + Water tap-pour OK")

        # Test Sugar + Water pour
        page.locator("[data-esub='sugar_water']").click()
        page.wait_for_timeout(200)
        assert page.locator("#scExpPlungeR").count() == 0, "Syringe must be hidden on Sugar + Water"
        page.locator("#scPourSourceBtn").click()
        page.wait_for_timeout(600)
        assert page.evaluate("() => window.__chef.getActiveEngine().getState().reacted") is True
        print("  ✓ Sugar + Water pour OK")

        # Verify Air in a Bag still has the Sealed Syringe slider!
        page.locator("[data-esub='air_gas']").click()
        page.wait_for_timeout(200)
        assert page.locator("#scExpPlungeR").is_visible(), "Syringe slider must stay visible on Air in a Bag!"
        print("  ✓ Air in a Bag syringe slider still visible")

        # ---- 2. BISTRO v3: Kitchen Hub -> Fridge -> Pantry ----
        print("2. Testing Bistro v3 Kitchen Hub, Fridge & Pantry...")
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(250)
        if page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(340)
        if page.locator("#wabCoach-bistro_hub").is_visible():
            page.locator("#bsCoachPanBtn").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(160)

        assert page.locator(".bs-hub-scene").is_visible(), "Kitchen Hub must be visible"
        assert page.locator(".bs-hub-spot").count() == 7, "Expected 7 hotspots on Kitchen Hub"
        page.screenshot(path=str(OUT / "v3_hub_1280.png"), full_page=True)

        # Unlock all ingredients & stations
        page.evaluate("""() => {
            window.__chef.store.set('bistro.unlockAll', true);
            window.__bistro.refresh();
        }""")
        page.wait_for_timeout(320)
        if page.locator("#bsCrateOk").is_visible():
            page.locator("#bsCrateOk").click()
            page.wait_for_timeout(160)

        # Check all 7 hotspots are unlocked now
        assert page.locator(".bs-hub-spot.locked").count() == 0, "All 7 hotspots should be unlocked"
        page.screenshot(path=str(OUT / "v3_hub_unlocked_1280.png"), full_page=True)

        # Open Fridge via hub hotspot -> grab Cheese as Mix-In
        page.locator(".bs-hub-spot[data-scene='fridge']").click()
        page.wait_for_timeout(200)
        assert page.locator(".bs-shelf-scene.is-fridge").is_visible(), "Fridge scene must open"
        page.locator("[data-ptarget='mixin']").click()
        page.locator("[data-pick-food='cheese']").click()
        page.wait_for_timeout(180)
        page.screenshot(path=str(OUT / "v3_fridge_1280.png"), full_page=True)

        # Open Pantry via top nav -> grab Bread as Main Base
        page.locator(".bs-snav[data-scene='pantry']").click()
        page.wait_for_timeout(200)
        assert page.locator(".bs-shelf-scene.is-pantry").is_visible(), "Pantry scene must open"
        page.locator("[data-ptarget='main']").click()
        page.locator("[data-pick-food='bread']").click()
        page.wait_for_timeout(180)
        tray_title = page.locator(".bs-pt-title").inner_text()
        assert "Toastie" in tray_title or "Cheese" in tray_title, f"Expected Cheesy Toastie/Bread+Cheese on tray, got: {tray_title}"
        page.screenshot(path=str(OUT / "v3_pantry_1280.png"), full_page=True)
        print(f"  ✓ Fridge + Pantry grab OK -> Prep Tray: '{tray_title}'")

        # ---- 3. CROSS-CUT BOILING POT: Bread soggy/crumbs + Cheese melted, NO charcoal ----
        print("3. Testing Cross-Cut Boiling Pot (bread soggy + cheese melted, NO char)...")
        page.locator(".bs-snav[data-go-station='pot']").click()
        page.wait_for_timeout(220)
        assert page.locator(".bs-drop-zone.is-pot-cut").is_visible(), "Cross-cut pot stage must be visible"

        # Drop all items into pot
        page.locator("#bsLoadAllBtn").click()
        page.wait_for_timeout(150)
        # Switch to High heat + 2x speed and boil
        page.locator("[data-bheat='high']").click()
        page.locator("#bsSpeedBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.locator("#bsCrumbLayer.show").wait_for(state="attached", timeout=12000)
        page.wait_for_timeout(300)

        done_lbl = page.locator("#bsDoneLabel").inner_text()
        assert "burnt" not in done_lbl.lower() and "charcoal" not in done_lbl.lower(), f"Pot must NOT burn/char! Badge: {done_lbl}"
        bread_spr = page.locator("[data-live-food='bread']").get_attribute("data-cur-spr")
        cheese_spr = page.locator("[data-live-food='cheese']").get_attribute("data-cur-spr")
        crumb_shown = page.locator("#bsCrumbLayer.show").count() > 0
        print(f"  ✓ Pot live sprites: bread={bread_spr}, cheese={cheese_spr}, crumbs={crumb_shown}, badge='{done_lbl}'")
        assert bread_spr == "bistro-bread-soggy", f"Expected soggy bread sprite, got {bread_spr}"
        assert cheese_spr == "bistro-cheese-melted", f"Expected melted cheese sprite, got {cheese_spr}"
        assert crumb_shown, "Expected soggy bread crumbs floating inside pot!"
        page.screenshot(path=str(OUT / "v3_pot_cutaway_soggy_melted.png"), full_page=True)

        # Finish Main in Pot -> marks Main done & advances to Side; press Serve Now to open full Reveal
        page.locator("#bsServeBtn").click()
        page.wait_for_timeout(250)
        assert page.locator(".bs-course-box.is-done").count() >= 1, "Main course should be marked cooked after Pot!"
        page.locator("#bsCookBtn").click()
        page.wait_for_timeout(850)
        dish_name = page.locator(".bs-dish-name").inner_text()
        assert "charcoal" not in dish_name.lower() and "burnt" not in dish_name.lower(), f"Dish name must NOT say charcoal/burnt for boiled bread! Name: {dish_name}"
        assert "soggy" in dish_name.lower(), f"Expected soggy in boiled bread dish name, got: {dish_name}"
        page.locator("#bsUndoBtn").click()
        page.wait_for_timeout(120)
        page.locator("#bsXrayBtn").click()
        page.wait_for_timeout(120)
        page.screenshot(path=str(OUT / "v3_reveal_pot_boiled.png"))

        # Check Undo/X-Ray cards state physical / no new substance for bread & cheese
        sci_txt = " ".join(page.locator(".bs-science-cards").all_inner_texts())
        assert "bread" in sci_txt.lower(), "Science cards should show bread"
        assert "physical" in sci_txt.lower(), "Science cards should show physical change for boiled bread/cheese"
        print(f"  ✓ Reveal after boiling Bread + Cheese OK ('{dish_name}', no charcoal)")

        # ---- 4. 4-ROUND PITCH + VERDICT STAMP ----
        print("4. Testing 4-round Pitch + Verdict Stamp...")
        page.locator("#bsPitchBtn").click()
        page.wait_for_timeout(200)
        page.locator("[data-r1hit='yes']").click()
        page.fill("#bsR1Note", "The bread soaked up water and turned soggy while the cheese melted gooey.")
        page.locator("#bsPitchNext").click()
        page.wait_for_timeout(150)
        page.locator("[data-r2main='physical']").click()
        page.locator("[data-r2side='chemical']").click()
        page.locator("[data-clue='soggy']").click() if page.locator("[data-clue='soggy']").count() else None
        page.locator("#bsPitchNext").click()
        page.wait_for_timeout(150)
        chips = page.locator("[data-wchip]")
        if chips.count() >= 2:
            chips.nth(0).click()
            chips.nth(1).click()
        page.fill("#bsR3Why", page.locator("#bsR3Why").input_value() + "The bread stayed bread so water just pushed the particles apart with no new substance.")
        page.locator("#bsPitchNext").click()
        page.wait_for_timeout(150)
        page.fill("#bsR4WhatIf", "If I used the dry pan instead of boiling water, the bread would toast brown and crisp.")
        page.locator("#bsPitchSubmit").click()
        page.wait_for_timeout(300)
        assert page.locator("#bsVerdictStamp").is_visible(), "Verdict stamp must appear"
        stamp_txt = page.locator("#bsVerdictStamp").inner_text().replace("\n", " ")
        print(f"  ✓ Verdict stamp: {stamp_txt}")
        page.locator("#bsVerdictPdfBtn").click()
        page.wait_for_timeout(250)

        # ---- 5. TASTING CARD PDF (<= 2 A4 PAGES) ----
        print("5. Checking Tasting Card PDF page count (student / blank / key)...")
        assert page.locator("#wsSheetInner.bt-sheet").is_visible(), "Tasting Card sheet must open"
        pdf_bytes = page.pdf(format="A4", print_background=True)
        pages = count_pdf_pages(pdf_bytes)
        assert pages <= 2, f"Student Tasting Card PDF exceeded 2 pages: {pages}"
        print(f"  ✓ Student Tasting Card PDF = {pages} page(s)")
        page.locator("#wsCloseBtn").click()
        page.wait_for_timeout(120)

        # Teacher unlock via real flow + blank/key PDF check
        page.locator("#teacherNavBtn").click()
        page.wait_for_timeout(200)
        page.locator("#tpUnlockBtn").click()
        page.wait_for_timeout(150)
        if page.locator("#shGateTeachToggle").is_visible():
            page.locator("#shGateTeachToggle").click()
            page.wait_for_timeout(100)
            page.fill("#shGateCode", "CHEF")
            page.locator("#shGateCodeGo").click()
            page.wait_for_timeout(220)
        for mode in ("blank", "key"):
            page.evaluate(f"() => window.__bistro.openTastingCard('{mode}')")
            page.wait_for_timeout(200)
            p_cnt = count_pdf_pages(page.pdf(format="A4", print_background=True))
            assert p_cnt <= 2, f"{mode} Tasting Card PDF exceeded 2 pages: {p_cnt}"
            print(f"  ✓ {mode.title()} Tasting Card PDF = {p_cnt} page(s)")
            page.locator("#wsCloseBtn").click()
            page.wait_for_timeout(120)

        # Return to Bistro for Mixer, Oven, Pan, Board spot checks
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(220)

        # ---- 6. CUTAWAY GLASS MIXER ----
        print("6. Testing Cutaway Glass Mixer, Oven & Pan spot checks...")
        page.locator(".bs-snav[data-go-station='bowl']").click()
        page.wait_for_timeout(200)
        assert page.locator(".bs-drop-zone.is-mixer-cut").is_visible(), "Cutaway mixer stage must be visible"
        page.locator("[data-st-slot='drink']").click()
        page.wait_for_timeout(150)
        page.locator("#bsLoadAllBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(600)
        page.screenshot(path=str(OUT / "v3_mixer_cutaway.png"), full_page=True)
        page.locator("#bsStartStopBtn").click()
        print("  ✓ Cutaway Glass Mixer OK")

        # Spot check Oven & Pan
        page.locator(".bs-snav[data-go-station='oven']").click()
        page.wait_for_timeout(150)
        assert page.locator("#bsOvenDoorBtn").is_visible()
        page.locator(".bs-snav[data-go-station='pan']").click()
        page.wait_for_timeout(150)
        assert page.locator("#bsDropZone").is_visible()
        page.locator(".bs-snav[data-go-station='board']").click()
        page.wait_for_timeout(150)
        page.locator("#bsLoadAllBtn").click()
        assert page.locator("#bsChopBtn").is_visible()
        print("  ✓ Oven, Pan & Board inline stations OK")

        # ---- 7. MULTI-VIEWPORT OVERFLOW CHECKS (1280 / 820 / 390) ----
        print("7. Checking responsive viewports (1280, 820, 390)...")
        for w, h in ((1280, 840), (820, 900), (390, 844)):
            page.set_viewport_size({"width": w, "height": h})
            for sc, st, lbl in (
                ("hub", None, "hub"),
                ("fridge", None, "fridge"),
                ("pantry", None, "pantry"),
                ("station", "pot", "pot"),
            ):
                if st:
                    page.evaluate(f"() => window.__bistro.setScene('{sc}', '{st}')")
                else:
                    page.evaluate(f"() => window.__bistro.setScene('{sc}')")
                page.wait_for_timeout(160)
                check_no_overflow(page, lbl, w)
                if w == 390 and lbl == "hub":
                    page.screenshot(path=str(OUT / "v3_hub_390.png"), full_page=True)
                if w == 390 and lbl == "pot":
                    page.screenshot(path=str(OUT / "v3_pot_390.png"), full_page=True)

        browser.close()

    assert not errors, f"Console/Page errors detected:\n" + "\n".join(errors)
    assert not ext_reqs, f"External requests detected:\n" + "\n".join(ext_reqs)
    print("\nALL PHASE 1 + PHASE 2 (v3) PLAYWRIGHT QA CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
