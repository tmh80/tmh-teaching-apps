"""Playwright QA for v4.2 fixes:
1. Class 5 Card 1: interactive separated pour-in strip (.sc-pour-strip / #c5PourSourceBtn)
   + real mass-conserving particle rearrangement (soda + sour -> co2_gas + salt_prod, zero infinite spawning).
2. Class 5 Card 2: NO '(Trap!)' labels, shuffled/interleaved BEFORE & AFTER card order.
3. Class 3 c3_r2: NO '(colour trap!)' giveaway label inside options.
4. Bistro generalized reusable fritter & batter sprites (burger+veggies, egg+veggies, tofu+cheese, etc.).
5. 0 console errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/v4_2")
OUT.mkdir(parents=True, exist_ok=True)


def dismiss_tour(page):
    for _ in range(8):
        skip = page.locator("#shTourSkip, .sh-tour-skip")
        if skip.count() and skip.first.is_visible():
            skip.first.click()
            page.wait_for_timeout(120)
        else:
            break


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

        # ---- 1. CLASS 5 CARD 1: Interactive Pour-In + Mass-Conserving Rearrangement ----
        print("1. Testing Class 5 Card 1 pour-in & mass-conserving rearrangement...")
        page.locator("[data-open-class='class5_fizz']").first.click()
        page.wait_for_timeout(280)
        dismiss_tour(page)

        page.locator("[data-fpred]").nth(1).click()
        page.wait_for_timeout(120)
        page.locator("[data-fcup='bs_sour']").click()
        page.wait_for_timeout(220)
        assert page.locator("#c5PourSourceBtn").is_visible(), "Interactive pour source button must appear on Class 5 Card 1!"
        assert "Waiting to pour" in page.locator("#c5FizzNote").inner_text(), "Card 1 should wait for pour before reacting!"
        page.screenshot(path=str(OUT / "v42_c5_before_pour.png"))

        # Tap the pour bottle!
        page.locator("#c5PourSourceBtn").click()
        page.wait_for_timeout(120)
        page.locator("#c5FizzCv").scroll_into_view_if_needed()
        page.wait_for_timeout(2000)
        page.screenshot(path=str(OUT / "v42_c5_canvas_mid.png"))
        page.wait_for_timeout(3200)
        page.screenshot(path=str(OUT / "v42_c5_after_pour.png"))
        note_after = page.locator("#c5FizzNote").inner_text()
        assert "Rearranged" in note_after or "rearrange" in note_after.lower(), f"Expected rearrangement note, got: {note_after}"
        assert page.locator("#c5ReplayPourBtn").is_visible(), "Replay Pour button should appear after pouring!"
        print(f"  ✓ Class 5 Card 1 pour + live rearrangement screenshot saved ('{note_after[:80]}...')")

        # Test Cup 3 (Baking Powder + Plain Water) pour too!
        page.locator("[data-fcup='bp_water']").click()
        page.wait_for_timeout(200)
        assert "Plain Water" in page.locator("#c5PourSourceBtn").inner_text(), "Cup 3 should prompt pouring Plain Water!"
        page.locator("#c5PourSourceBtn").click()
        page.wait_for_timeout(1800)
        assert page.locator("#c5ReplayPourBtn").is_visible(), "Cup 3 poured cleanly!"
        print("  ✓ Class 5 Cup 3 (Baking Powder + Water) pour OK")

        # ---- 2. CLASS 5 CARD 2: NO '(Trap!)' & Shuffled Order ----
        print("2. Testing Class 5 Card 2 shuffled order & no '(Trap!)' labels...")
        page.locator("[data-ci='1']").click()
        page.wait_for_timeout(380)
        # Complete the coach pop-up if visible
        if page.locator("#wabCoach-c5_particle_model").count() and page.locator("#wabCoach-c5_particle_model").is_visible():
            page.locator("[data-pmpick='co2']").click()
            page.locator("#wabCoachGo").click()
            page.wait_for_timeout(160)

        c2_txt = page.locator("#c5CardHost").inner_text()
        assert "(Trap!)" not in c2_txt and "trap!" not in c2_txt.lower(), f"Found giveaway '(Trap!)' in Card 2:\n{c2_txt}"
        bef_order = [el.get_attribute("data-mbef") for el in page.locator("[data-mbef]").all()]
        aft_order = [el.get_attribute("data-maft") for el in page.locator("[data-maft]").all()]
        assert bef_order[:3] != ["bs", "dry_sour", "water"], f"BEFORE answers must NOT be grouped first! Got {bef_order}"
        assert aft_order[:2] != ["co2", "new_mix"], f"AFTER answers must NOT be grouped first! Got {aft_order}"
        assert aft_order[3:5] != ["co2", "new_mix"], f"AFTER answers must NOT sit in original slots! Got {aft_order}"
        page.screenshot(path=str(OUT / "v42_c5_card2_shuffled.png"))
        print(f"  ✓ Card 2 clean & shuffled! BEFORE={bef_order}, AFTER={aft_order}")

        # ---- 3. CLASS 3: NO '(colour trap!)' giveaway in c3_r2 ----
        print("3. Checking Class 3 c3_r2 for '(colour trap!)' removal...")
        page.locator("#homeNavBtn, button:has-text('Kitchen Map')").first.click()
        page.wait_for_timeout(180)
        page.locator("[data-open-class='class3_mixing']").first.click()
        page.wait_for_timeout(240)
        dismiss_tour(page)
        c3_full = page.evaluate("""() => {
            const txt = document.body.innerText;
            return txt;
        }""")
        assert "colour trap!" not in c3_full.lower(), "Found '(colour trap!)' in Class 3 UI!"
        # Also verify via script data test
        src_check = Path(ROOT / "src/13-class3-mixing.js").read_text(encoding="utf-8")
        assert "(colour trap!)" not in src_check.lower(), "Found '(colour trap!)' still in 13-class3-mixing.js!"
        print("  ✓ Class 3 clean (no '(colour trap!)' giveaway)")

        # ---- 4. BISTRO: Generalized Fritter & Batter Combos ----
        print("4. Testing generalized Bistro fritter & batter sprites...")
        combos = page.evaluate("""() => {
            const B = window.SC.bistroData;
            const check = (base, mix, st, prep) => {
                const m = B.simulatePiece({ foodId: base, role: 'main', stationId: st, prepId: prep, helperId: 'none', heatId: st === 'bowl' ? 'off' : 'medium', timeId: '300' });
                const mx = mix.map(id => B.simulatePiece({ foodId: id, role: 'main', stationId: st, prepId: prep, helperId: 'none', heatId: st === 'bowl' ? 'off' : 'medium', timeId: '300' }));
                return B.resolveMainRecipe(m, mx);
            };
            return {
                beef_veg_pan: check('burger', ['veggies'], 'pan', 'mixed'),
                beef_veg_oven: check('burger', ['veggies'], 'oven', 'mixed'),
                beef_veg_raw: check('burger', ['veggies'], 'bowl', 'mixed'),
                tofu_cheese_pan: check('tofu', ['cheese'], 'pan', 'mixed'),
                egg_veg_oven: check('egg', ['veggies'], 'oven', 'mixed'),
                chick_veg_pan: check('chicken', ['veggies'], 'pan', 'mixed'),
                bread_pot_pan: check('bread', ['potato'], 'pan', 'mixed'),
                pancake_apple_bowl: check('pancake', ['apple'], 'bowl', 'mixed')
            };
        }""")
        for k, v in combos.items():
            print(f"  {k}: {v['title']} -> {v['heroSprite']}")
        assert combos["beef_veg_pan"]["heroSprite"] == "bistro-dish-fritter-pan"
        assert combos["beef_veg_oven"]["heroSprite"] == "bistro-dish-fritter-oven"
        assert combos["beef_veg_raw"]["heroSprite"] == "bistro-dish-fritter-raw"
        assert combos["tofu_cheese_pan"]["heroSprite"] == "bistro-dish-fritter-pan"
        assert combos["egg_veg_oven"]["heroSprite"] == "bistro-dish-fritter-oven"
        assert combos["chick_veg_pan"]["heroSprite"] == "bistro-dish-fritter-pan"
        assert combos["bread_pot_pan"]["heroSprite"] == "bistro-dish-fritter-pan"
        assert combos["pancake_apple_bowl"]["heroSprite"] == "bistro-mix-batter"
        print("  ✓ All 8 generalized mixed fritter/batter combos verified!")

        browser.close()

    assert not errors, "Console/page errors:\n" + "\n".join(errors)
    assert not ext_reqs, "External requests detected:\n" + "\n".join(ext_reqs)
    print("\nALL V4.2 FIXES QA CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
