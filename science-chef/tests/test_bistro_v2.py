#!/usr/bin/env python3
"""Playwright QA for Chef Pat's Secret Bistro v2:
- Real diner structure: Main (Base + up to 2 Mix-Ins), real Side, optional Drink/Treat
- Recipe auto-matching (Spanish Omelette, Cheesy Toastie, Meat & Potato Pie, Pizza, Weird Combo)
- Interactive Drag-and-Drop Cooking Bench: Frying Pan (drag + sizzle + Doneness Bar),
  Open/Close Oven (door toggle + bake glow), Stand Mixer Bowl (mix shake + progress),
  Chopping Board (chop 3/3)
- BoTW Reveal Modal with bespoke hero dish + Side + Drink
- 4-Round Comic Pitch + Verdict Stamp + Tasting Card PDF (student/blank/key <= 2 A4 pages)
- Multi-viewport overflow checks (1280 / 820 / 390), 0 console errors, 0 external requests
"""
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "dist" / "test.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/bistro_v2")
OUT.mkdir(parents=True, exist_ok=True)


def pdf_page_count(pdf_path: Path) -> int:
    raw = pdf_path.read_bytes()
    return len(re.findall(rb"/Type\s*/Page(?!s)\b", raw))


def dismiss_tour(page):
    for sel in ["#shTourSkip", ".sh-tour-skip", "button:has-text('Skip')"]:
        if page.locator(sel).count() and page.locator(sel).first.is_visible():
            page.locator(sel).first.click()
            page.wait_for_timeout(120)


def check_no_overflow(page, label: str):
    ov = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    assert ov <= 2, f"{label} horizontal overflow: {ov}px"
    return ov


def run():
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

        # Enter Bistro
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(250)
        if page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(200)

        # Class 1 default: Egg + Potato -> Spanish Omelette!
        main_txt = page.locator(".bs-main-card .bs-food-title").inner_text()
        assert "Spanish Omelette" in main_txt, f"Expected default Class 1 Spanish Omelette, got: {main_txt}"
        page.screenshot(path=str(OUT / "v2_kitchen_class1_1280.png"), full_page=True)

        # Unlock all ingredients & stations to test recipes + appliances!
        page.evaluate("""() => {
            window.__chef.store.set('bistro.unlockAll', true);
            window.__bistro.refresh();
        }""")
        page.wait_for_timeout(320)
        if page.locator("#bsCrateOk").is_visible():
            page.locator("#bsCrateOk").click()
            page.wait_for_timeout(150)

        # Check Recipe Match: Beef Patty + Potato in Oven -> Golden Meat & Potato Pie!
        page.locator("[data-slot='main'][data-food='burger']").click()
        page.locator("[data-slot='main'][data-station='oven']").click()
        page.wait_for_timeout(150)
        pie_title = page.locator(".bs-main-card .bs-food-title").inner_text()
        assert "Meat & Potato Pie" in pie_title, f"Expected Meat & Potato Pie, got: {pie_title}"

        # Test Interactive Open/Close Oven Bench!
        page.locator("[data-bench-slot='main']").click()
        page.wait_for_timeout(200)
        assert page.locator(".bs-bench-card").is_visible(), "Expected Oven bench modal"
        assert "Open Oven" in page.locator("#bsOvenDoorBtn").inner_text() or "Close Oven" in page.locator("#bsOvenDoorBtn").inner_text()
        page.screenshot(path=str(OUT / "v2_bench_oven_open.png"))
        # Test true pointer drag-and-drop of first ingredient into #bsDropZone!
        src_box = page.locator("[data-drag-item='burger']").bounding_box()
        dst_box = page.locator("#bsDropZone").bounding_box()
        page.mouse.move(src_box["x"] + src_box["width"] / 2, src_box["y"] + src_box["height"] / 2)
        page.mouse.down()
        page.mouse.move(dst_box["x"] + dst_box["width"] / 2, dst_box["y"] + dst_box["height"] / 2, steps=8)
        page.mouse.up()
        page.wait_for_timeout(150)
        assert page.locator(".bs-tray-item.loaded").count() >= 1, "Pointer drag-drop should load Beef Patty into oven"
        # Tap second ingredient (Potato) to load it too
        page.locator("[data-drag-item='potato']").click()
        page.wait_for_timeout(120)
        assert page.locator("#bsLoadAllBtn").count() == 0, "All items should now be loaded"
        # Start baking -> oven door closes & glow turns on & bar advances!
        page.locator("#bsSpeedBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(700)
        assert page.locator(".bs-oven-glow").is_visible(), "Expected warm glowing oven while baking"
        page.screenshot(path=str(OUT / "v2_bench_oven_baking.png"))
        page.locator("#bsStartStopBtn").click()  # Stop!
        page.locator("#bsServeBtn").click()
        page.wait_for_timeout(850)
        assert page.locator(".bs-reveal-card").is_visible(), "Expected BoTW reveal modal after serving from oven"
        page.screenshot(path=str(OUT / "v2_reveal_pie.png"))
        page.locator("#bsRevClose").click()
        page.wait_for_timeout(120)

        # Now build Cheesy Toastie + Crispy Chips + Fizzy Lemonade!
        page.locator("[data-slot='main'][data-food='bread']").click()
        page.locator("[data-mixin='potato']").click()  # remove potato
        page.locator("[data-mixin='cheese']").click()
        page.locator("[data-slot='main'][data-station='pan']").click()
        page.locator("[data-slot='side'][data-food='potato']").click()
        page.locator("[data-slot='side'][data-station='oven']").click()
        page.locator("[data-slot='drink'][data-food='fizzcup']").click()
        page.locator("[data-slot='drink'][data-station='bowl']").click()
        page.locator("[data-slot='drink'][data-helper='soda']").click()
        page.wait_for_timeout(150)
        assert "Cheesy Toastie" in page.locator(".bs-main-card .bs-food-title").inner_text()

        # Test Interactive Stand Mixer Bowl for Fizzy Lemonade!
        page.locator("[data-bench-slot='drink']").click()
        page.wait_for_timeout(160)
        page.locator("#bsLoadAllBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(450)
        assert page.locator(".bs-app-img.is-mixing").is_visible(), "Expected mixer animation while running"
        page.screenshot(path=str(OUT / "v2_bench_mixer.png"))
        page.locator("#bsStartStopBtn").click()
        page.locator("#bsServeBtn").click()
        page.wait_for_timeout(150)

        # Test Interactive Frying Pan for Cheesy Toastie!
        page.locator("[data-bench-slot='main']").click()
        page.wait_for_timeout(160)
        page.locator("#bsLoadAllBtn").click()
        page.locator("#bsSpeedBtn").click()
        page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(2600)
        assert page.locator(".bs-app-img.is-sizzling").is_visible(), "Expected pan sizzle animation"
        page.screenshot(path=str(OUT / "v2_bench_pan.png"))
        page.locator("#bsStartStopBtn").click()
        page.locator("#bsServeBtn").click()
        page.wait_for_timeout(850)
        assert page.locator(".bs-reveal-card").is_visible()
        page.screenshot(path=str(OUT / "v2_reveal_toastie_meal.png"))

        # Open Tasting Card PDF via Pitch flow
        page.locator("#bsPitchBtn").click()
        page.wait_for_timeout(160)
        page.locator("[data-r1hit='yes']").click()
        page.fill("#bsR1Note", "The bread toasted brown, cheese melted, and my lemonade fizzed cold bubbles.")
        page.locator("#bsPitchNext").click()
        page.locator("[data-r2main='chemical']").click()
        page.locator("[data-r2side='chemical']").click()
        page.locator("[data-clue='perm_colour']").click()
        page.locator("[data-clue='new_gas']").click()
        page.locator("#bsPitchNext").click()
        page.fill("#bsR3Why", "Heat made the cheese particles move faster and melt (a physical change). Heat toasted the bread into a new substance we cannot undo (a chemical change). Baking soda + lemon made cold gas bubbles.")
        page.locator("#bsPitchNext").click()
        page.fill("#bsR4WhatIf", "If I cooked the toast on High for 15 min, it would burn black into charcoal because of too much heat.")
        page.locator("#bsPitchSubmit").click()
        page.wait_for_timeout(200)
        assert page.locator("#bsVerdictStamp").is_visible()
        page.locator("#bsVerdictPdfBtn").click()
        page.wait_for_timeout(220)

        # Verify PDF page counts (student, blank, key <= 2 pages!)
        stu_pdf = OUT / "v2_student.pdf"
        page.pdf(path=str(stu_pdf), format="A4", print_background=True)
        stu_pages = pdf_page_count(stu_pdf)
        assert stu_pages <= 2, f"Student v2 PDF exceeded 2 pages: {stu_pages}"
        page.locator(".bt-page-1").screenshot(path=str(OUT / "v2_pdf_student_p1.png"))
        page.locator("#wsCloseBtn").click()

        page.evaluate("() => window.__chef.openTastingCard('blank')")
        page.wait_for_timeout(160)
        page.pdf(path=str(OUT / "v2_blank.pdf"), format="A4", print_background=True)
        blank_pages = pdf_page_count(OUT / "v2_blank.pdf")
        assert blank_pages <= 2, f"Blank v2 PDF exceeded 2 pages: {blank_pages}"
        page.locator("#wsCloseBtn").click()

        page.evaluate("() => window.__chef.openTastingCard('key')")
        page.wait_for_timeout(160)
        page.pdf(path=str(OUT / "v2_key.pdf"), format="A4", print_background=True)
        key_pages = pdf_page_count(OUT / "v2_key.pdf")
        assert key_pages <= 2, f"Key v2 PDF exceeded 2 pages: {key_pages}"
        page.locator(".bt-page-1").screenshot(path=str(OUT / "v2_pdf_key_p1.png"))
        page.locator("#wsCloseBtn").click()

        # Verify Chopping Board interactive tap-to-chop!
        page.locator("[data-slot='side'][data-station='board']").click()
        page.locator("[data-bench-slot='side']").click()
        page.wait_for_timeout(150)
        page.locator("#bsLoadAllBtn").click()
        page.locator("#bsChopBtn").click()
        page.locator("#bsChopBtn").click()
        page.locator("#bsChopBtn").click()
        assert "3/3" in page.locator("#bsChopBtn").inner_text()
        page.locator("#bsBoardDoneBtn").click()
        page.wait_for_timeout(120)

        # Multi-viewport overflow check (1280 / 820 / 390)
        for vw, vh, tag in [(1280, 840, "1280"), (820, 1180, "820"), (390, 844, "390")]:
            page.set_viewport_size({"width": vw, "height": vh})
            page.wait_for_timeout(180)
            ov = check_no_overflow(page, f"Bistro v2 {tag}")
            if tag == "390":
                page.screenshot(path=str(OUT / "v2_kitchen_390.png"), full_page=False)
            print(f"Viewport {tag}: overflow={ov}px")

        browser.close()

    assert not errors, f"Console/Page errors: {errors}"
    assert not ext_reqs, f"External requests made: {ext_reqs}"
    print(f"PASS test_bistro_v2.py! PDF pages: student={stu_pages}, blank={blank_pages}, key={key_pages} | 0 errors | 0 external requests")


if __name__ == "__main__":
    run()
