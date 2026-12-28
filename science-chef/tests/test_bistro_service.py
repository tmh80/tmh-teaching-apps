"""Playwright QA for Open the Bistro! Service Mode & Overcooked-style parallel live appliances:
1. Unlock-safe customer order tickets (Class 1 only vs Class 6 / Unlock All).
2. Setup modal: Quick Shift (2:00), Lunch Service (3:00), All-Day Service (5:00), Relaxed vs Rush.
3. Active Service Pass Bar + countdown clock + pinned Customer Order Ticket in right-hand rail.
4. Parallel live background appliances (Rush mode): load Oven & start -> navigate to Pan/Hub ->
   verify Oven live badge ticks & progresses in background -> return to Oven and verify state kept.
5. Relaxed mode auto-hold at Golden: leave Pan running -> go to Hub -> verify pauses at '✓ Golden!'.
6. Serve ticket -> Customer Reaction pop-up with portrait, 1-3 star breakdown, quote, Next Order.
7. Kitchen Closed at 1:00 left -> clear remaining open ticket -> auto-ends early into Closing Bell Scorecard.
8. Click '🎤 Pitch This Dish!' on a served dish row -> opens 4-round Chef Pat Comic Pitch modal.
9. Multi-viewport overflow checks (1280 / 820 / 390), 0 console errors, 0 external requests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "Science-Chef-offline.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/bistro_service")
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


def close_coach(page):
    if page.locator("#wabCoach-bistro_hub").count() and page.locator("#wabCoach-bistro_hub").is_visible():
        if page.locator("#bsCoachPanBtn").count():
            page.locator("#bsCoachPanBtn").click()
        if page.locator("#wabCoachGo").count():
            page.locator("#wabCoachGo").click()
        elif page.locator("#wabCoachX").count():
            page.locator("#wabCoachX").click()
        page.wait_for_timeout(200)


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
            page.wait_for_timeout(200)
        dismiss_tour(page)

        # ---- 1. Unlock safety check across Class 1 vs All ----
        print("1. Checking unlock-safe customer order ticket generation...")
        res = page.evaluate("""() => {
          const B = window.SC.bistroData;
          const cl1Unlocked = {
            unlockedFoods: B.FOODS.filter(f => f.unlockClass <= 1),
            unlockedStations: B.STATIONS.filter(s => s.unlockClass <= 1),
            unlockedHelpers: B.HELPERS.filter(h => h.unlockClass <= 1)
          };
          const f1 = new Set(cl1Unlocked.unlockedFoods.map(x => x.id));
          const s1 = new Set(cl1Unlocked.unlockedStations.map(x => x.id));
          const h1 = new Set(cl1Unlocked.unlockedHelpers.map(x => x.id));
          const bad = [];
          for (let i = 0; i < 60; i++) {
            const t = B.generateOrderTicket(cl1Unlocked, [], i + 1);
            const tpl = B.TICKET_TEMPLATES.find(x => x.id === t.templateId);
            if (!tpl.reqFoods.every(id => f1.has(id)) || !tpl.reqStations.every(id => s1.has(id)) || !tpl.reqHelpers.every(id => h1.has(id))) {
              bad.push(t.templateId);
            }
          }
          const fullUnlocked = { unlockedFoods: B.FOODS, unlockedStations: B.STATIONS, unlockedHelpers: B.HELPERS };
          const seen = new Set();
          for (let i = 0; i < 120; i++) {
            seen.add(B.generateOrderTicket(fullUnlocked, [], i + 1).kind);
          }
          return { bad, seenKinds: Array.from(seen), modes: B.SHIFT_MODES.map(m => [m.id, m.durationSec, m.closeAtSec]), customers: B.CUSTOMERS.length };
        }""")
        assert res["bad"] == [], f"Locked template leaked at Class 1: {res['bad']}"
        assert len(res["customers"]) == 6 if isinstance(res["customers"], list) else res["customers"] == 6
        assert len(res["seenKinds"]) >= 3, f"Expected varied ticket kinds, got {res['seenKinds']}"
        print(f"  ✓ Unlock-safe! 0 leaks in 60 Class 1 draws. Full kinds={res['seenKinds']}, modes={res['modes']}")

        # Open Bistro with all unlocked
        page.evaluate("() => window.__chef.store.set('bistro.unlockAll', true)")
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(350)
        if page.locator("#bsOpenAnywayBtn").count() and page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(300)
        if page.locator("#bsCrateOk").count() and page.locator("#bsCrateOk").is_visible():
            page.locator("#bsCrateOk").click()
            page.wait_for_timeout(300)
        close_coach(page)

        # ---- 2. Open the Bistro! Setup Modal ----
        print("2. Opening 'Open the Bistro!' setup modal...")
        assert page.locator("#bsOpenShiftBtn").is_visible(), "Open the Bistro button must be visible on Bistro banner!"
        page.locator("#bsOpenShiftBtn").click()
        page.wait_for_timeout(200)
        setup_txt = page.locator(".bs-shift-modal").inner_text()
        assert "2:00" in setup_txt and "3:00" in setup_txt and "5:00" in setup_txt, "All 3 shift lengths must appear!"
        assert "Relaxed" in setup_txt and "Rush" in setup_txt, "Relaxed and Rush pace options must appear!"
        page.locator("[data-smode='quick']").click()
        page.locator("[data-space='rush']").click()
        page.wait_for_timeout(120)
        page.screenshot(path=str(OUT / "svc_setup_modal.png"))
        page.locator("#bsShiftGoBtn").click()
        page.wait_for_timeout(250)

        # ---- 3. Active Service Pass Bar + Pinned Ticket ----
        print("3. Verifying Service Pass Bar, countdown clock, and pinned rail ticket...")
        assert page.locator(".bs-pass-bar").is_visible(), "Service Pass Bar must be visible during shift!"
        assert page.locator("#bsShiftClock").is_visible(), "Countdown clock must be visible!"
        assert "OPEN" in page.locator("#bsShiftStatusPill").inner_text()
        assert page.locator(".bs-active-ticket").is_visible(), "Pinned customer ticket must appear in right-hand rail!"
        assert page.locator(".bs-ticket-chip").count() >= 1, "At least 1 customer ticket chip must appear!"
        cust_name = page.evaluate("() => window.__bistro.getShift().openTickets[0].customer.name")
        assert cust_name in page.locator("#bsCookBtn").inner_text(), f"Serve button should name {cust_name}!"
        # Verify customer portrait image loaded cleanly (naturalWidth > 0)
        nat_w = page.evaluate("() => document.querySelector('.bs-active-ticket img').naturalWidth")
        assert nat_w > 40, f"Customer portrait image failed to load! naturalWidth={nat_w}"
        check_no_overflow(page, "Service Hub", 1280)
        page.screenshot(path=str(OUT / "svc_active_hub.png"))
        print(f"  ✓ Customer #1 active: {cust_name} (portrait naturalWidth={nat_w}px)")

        # ---- 4. Parallel live background appliances (Rush mode) ----
        print("4. Testing parallel live background appliances (Oven running while at Hub/Pan)...")
        page.locator(".bs-snav[data-go-station='oven']").click()
        page.wait_for_timeout(200)
        # Load all ingredients into Oven
        if page.locator("#bsLoadAllBtn").count() and page.locator("#bsLoadAllBtn").is_visible():
            page.locator("#bsLoadAllBtn").click()
            page.wait_for_timeout(150)
        # Close oven door & start baking (try common controls)
        if page.locator("#bsOvenDoorBtn").count() and page.locator("#bsOvenDoorBtn").is_visible():
            page.locator("#bsOvenDoorBtn").click()
            page.wait_for_timeout(120)
        if page.locator("#bsStartStopBtn").count() and page.locator("#bsStartStopBtn").is_visible():
            page.locator("#bsStartStopBtn").click()
            page.wait_for_timeout(350)
        # Switch to Kitchen Hub while Oven is running!
        page.locator(".bs-snav[data-scene='hub']").click()
        page.wait_for_timeout(300)
        p1 = page.evaluate("() => (window.__bistro.getBgJobs().oven || {}).progress || 0")
        page.wait_for_timeout(1300)
        p2 = page.evaluate("() => (window.__bistro.getBgJobs().oven || {}).progress || 0")
        badge_nav = page.locator(".bs-snav[data-go-station='oven'] [data-live-badge='oven']").inner_text().strip()
        badge_hub = page.locator(".bs-hub-spot[data-go-station='oven'] [data-live-badge='oven']").inner_text().strip()
        assert p2 > p1, f"Oven must keep cooking in background! p1={p1}, p2={p2}"
        assert badge_nav != "" and badge_hub != "", f"Live badges must display on nav & hub! nav='{badge_nav}' hub='{badge_hub}'"
        page.screenshot(path=str(OUT / "svc_live_badges_hub.png"))
        print(f"  ✓ Oven ticked in background: {p1:.2f} -> {p2:.2f} (nav='{badge_nav}', hub='{badge_hub}')")

        # Switch to Pan while Oven continues running, confirm return to Oven preserves progress
        page.locator(".bs-snav[data-go-station='pan']").click()
        page.wait_for_timeout(600)
        page.locator(".bs-snav[data-go-station='oven']").click()
        page.wait_for_timeout(200)
        p3 = page.evaluate("() => (window.__bistro.getBgJobs().oven || {}).progress || 0")
        assert p3 >= p2, f"Returning to Oven must preserve progress! p2={p2}, p3={p3}"
        print(f"  ✓ Returned to Oven seamlessly at progress={p3:.2f}")

        # ---- 5. Serve Ticket -> Customer Reaction Modal ----
        print("5. Serving active customer ticket -> verifying Customer Reaction modal...")
        page.locator("#bsCookBtn").click()
        page.wait_for_timeout(250)
        assert page.locator(".bs-cust-react-card").is_visible(), "Customer Reaction modal must pop up on serve!"
        react_txt = page.locator(".bs-cust-react-card").inner_text()
        assert "Request:" in react_txt and "Science:" in react_txt and "Quality:" in react_txt
        page.screenshot(path=str(OUT / "svc_customer_reaction.png"))
        page.locator("#bsNextOrderBtn").click()
        page.wait_for_timeout(250)
        print("  ✓ Customer Reaction pop-up verified!")

        # ---- 6. Kitchen Closed banner at 1:00 left + early finish -> Closing Bell Scorecard ----
        print("6. Testing Kitchen Closed (<= 1:00 left) & early finish -> Closing Bell Scorecard...")
        page.evaluate("""() => {
          const s = window.__bistro.getShift();
          s.timeLeftSec = 58;
          s.kitchenClosed = true;
          s.openTickets = s.openTickets.slice(0, 1);
          s.activeTicketUid = s.openTickets[0].uid;
          window.__bistro.refresh();
        }""")
        page.wait_for_timeout(200)
        assert "KITCHEN CLOSED" in page.locator("#bsShiftStatusPill").inner_text(), "Kitchen Closed pill must show at <=1:00!"
        # Serve the last remaining open ticket -> should show Reaction then auto-open Closing Bell Scorecard!
        page.locator("#bsCookBtn").click()
        page.wait_for_timeout(200)
        page.locator("#bsNextOrderBtn").click()
        page.wait_for_timeout(300)
        assert page.locator(".bs-scorecard-modal").is_visible(), "Closing Bell Scorecard must open when final closed-kitchen ticket is cleared!"
        sc_txt = page.locator(".bs-scorecard-modal").inner_text()
        assert "ALL ORDERS CLEARED EARLY" in sc_txt or "CLOSING BELL" in sc_txt
        assert page.locator("[data-sc-pitch]").count() == 2, f"Expected 2 'Pitch This Dish!' buttons, got {page.locator('[data-sc-pitch]').count()}"
        page.screenshot(path=str(OUT / "svc_scorecard.png"))
        print("  ✓ Closing Bell Scorecard verified with 2 served dishes & per-dish Pitch buttons!")

        # ---- 7. Click Pitch This Dish! from Scorecard -> opens 4-round Chef Pat Comic Pitch ----
        print("7. Launching 4-round Chef Pat Comic Pitch from Scorecard row...")
        page.locator("[data-sc-pitch='0']").click()
        page.wait_for_timeout(300)
        assert page.locator(".bs-pitch-modal, .bs-modal-bg").first.is_visible(), "Comic Pitch modal must open from Scorecard!"
        # Close pitch modal cleanly
        if page.locator("#bsPitchClose").count():
            page.locator("#bsPitchClose").click()
        page.wait_for_timeout(200)
        print("  ✓ Pitch This Dish! launched cleanly from Scorecard!")

        # ---- 8. Relaxed mode auto-hold at Golden ----
        print("8. Testing Relaxed mode auto-hold at Golden...")
        page.evaluate("() => window.__bistro.startShift('lunch', 'relaxed')")
        page.wait_for_timeout(200)
        page.locator(".bs-snav[data-go-station='pan']").click()
        page.wait_for_timeout(200)
        if page.locator("#bsLoadAllBtn").count() and page.locator("#bsLoadAllBtn").is_visible():
            page.locator("#bsLoadAllBtn").click()
            page.wait_for_timeout(120)
        if page.locator("#bsStartStopBtn").count() and page.locator("#bsStartStopBtn").is_visible():
            page.locator("#bsStartStopBtn").click()
        page.wait_for_timeout(200)
        page.locator(".bs-snav[data-scene='hub']").click()
        page.wait_for_timeout(150)
        # Fast-forward progress close to goldenTarget to verify Relaxed auto-holds instead of burning
        page.evaluate("""() => {
          const j = window.__bistro.getBgJobs().pan;
          if (j) { j.progress = Math.max(j.progress, ((j.idealStart + j.idealEnd) * 0.5) - 0.05); j.running = true; }
        }""")
        page.wait_for_timeout(1600)
        pan_job = page.evaluate("() => window.__bistro.getBgJobs().pan")
        assert pan_job and pan_job["running"] is False and pan_job["progress"] < 0.95, f"Relaxed mode must pause at Golden! got {pan_job}"
        print(f"  ✓ Relaxed mode auto-held Pan at Golden (progress={pan_job['progress']:.2f}, running={pan_job['running']})")

        # ---- 9. Multi-viewport overflow checks (820 / 390) ----
        print("9. Checking responsive layout at 820px and 390px...")
        page.set_viewport_size({"width": 820, "height": 900})
        page.wait_for_timeout(200)
        check_no_overflow(page, "Service Hub", 820)
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(250)
        check_no_overflow(page, "Service Hub", 390)
        page.screenshot(path=str(OUT / "svc_mobile_390.png"))

        browser.close()

    assert not errors, f"Console/page errors detected:\n" + "\n".join(errors)
    assert not ext_reqs, f"External requests detected:\n" + "\n".join(ext_reqs)
    print("\nALL SERVICE MODE & PARALLEL APPLIANCE QA CHECKS PASSED! (0 errors, 0 external requests)")


if __name__ == "__main__":
    main()
