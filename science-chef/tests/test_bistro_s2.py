#!/usr/bin/env python3
"""Playwright QA for Chef Pat's Secret Bistro (Session 2)."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "dist" / "test.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/e6f02368-41ba-41c3-b5f7-18cac49868c7/scratch/bistro")
OUT.mkdir(parents=True, exist_ok=True)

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
            page.wait_for_timeout(250)
        # Close onboarding tour if shown
        for sel in ["#shTourSkip", ".sh-tour-skip", "button:has-text('Skip')"]:
            if page.locator(sel).count() and page.locator(sel).first.is_visible():
                page.locator(sel).first.click()
                page.wait_for_timeout(150)

        # Open Bistro via top-bar button
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(250)
        assert page.locator("#bsOpenAnywayBtn").is_visible(), "Expected Bistro locked card before Class 1"
        page.locator("#bsOpenAnywayBtn").click()
        page.wait_for_timeout(250)

        # Confirm starter unlocks = 6/16 foods
        txt = page.locator("#view-bistro").inner_text()
        assert "6/16 Foods" in txt, f"Expected 6/16 foods after Class 0/1, got: {txt[:200]}"
        page.screenshot(path=str(OUT / "s2_desktop_kitchen.png"), full_page=True)

        # Simulate earning Class 1 + Class 2 badges to verify Reward Crate modal!
        page.evaluate("""() => {
            const s = window.__chef.store;
            s.set('bistro.seenMaxClass', 1);
            s.set('badges.class1_pantry', true);
            s.set('badges.class2_stove', true);
            window.__bistro.refresh();
        }""")
        page.wait_for_timeout(350)
        assert page.locator(".bs-crate-card").is_visible(), "Expected New Pantry Crate modal on Class 2 unlock"
        page.locator("#bsCrateOk").click()
        page.wait_for_timeout(200)
        assert "8/16 Foods" in page.locator("#view-bistro").inner_text(), "Expected 8/16 foods after Class 2"

        # Test SFX toggle (starts muted!)
        assert "Sound Off" in page.locator("#bsSfxToggle").inner_text()
        page.locator("#bsSfxToggle").click()
        assert "Sound On" in page.locator("#bsSfxToggle").inner_text()
        page.locator("#bsSfxToggle").click()

        # Select Egg + Butter, Cook & Reveal!
        page.locator("#bsCookBtn").click()
        page.wait_for_timeout(950)
        assert page.locator(".bs-reveal-card").is_visible(), "Expected BoTW reveal modal"
        dish_name = page.locator(".bs-dish-name").inner_text()
        assert "Egg" in dish_name and "Butter" in dish_name, f"Bad dish name: {dish_name}"

        # Click Undo Test + X-Ray Goggles
        page.locator("#bsUndoBtn").click()
        page.locator("#bsXrayBtn").click()
        page.wait_for_timeout(200)
        page.screenshot(path=str(OUT / "s2_reveal_tasty.png"))

        # Close reveal, open Discovery Book & switch to Plate Log
        page.locator("#bsRevClose").click()
        page.locator("#bsBookBtn").click()
        page.wait_for_timeout(200)
        assert page.locator(".bs-book-card").is_visible()
        page.locator("[data-btab='log']").click()
        page.wait_for_timeout(150)
        assert dish_name in page.locator(".bs-log-list").inner_text()
        page.locator("#bsBookClose").click()

        # Verify mobile 390x844 has no horizontal overflow and shows slot tabs
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(200)
        overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        assert overflow <= 2, f"Mobile horizontal overflow: {overflow}px"
        assert page.locator(".bs-mobile-slot-tabs").is_visible(), "Expected mobile Main/Side tabs"
        page.screenshot(path=str(OUT / "s2_mobile_kitchen.png"), full_page=False)

        browser.close()

    assert not errors, f"Console/Page errors: {errors}"
    assert not ext_reqs, f"External network requests made: {ext_reqs}"
    print(f"PASS test_bistro_s2.py! Dish: '{dish_name}', 0 errors, 0 external requests, mobile overflow={overflow}px")

if __name__ == "__main__":
    run()
