#!/usr/bin/env python3
"""Playwright QA for Chef Pat's Secret Bistro (Session 3):
- Full 4-round Comic Pitch + Verdict Stamp + SFX hook check
- Dynamic Words to use chips (Round 3) & Chef Pat/Pip trap callouts (Round 2 & Verdict)
- Pitch saved on bistro.lastPlate and bistro.history + quick button + Plate Log
- Bistro Tasting Card PDF (#savePdfBtn + Teacher Page code CHEF)
- Actual A4 page.pdf page-count check (strictly <= 2 pages for student, blank, key)
- Multi-viewport overflow checks (1280 / 820 / 390)
- 0 console/page errors, 0 external network requests
"""
import os
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "dist" / "test.html"
OUT = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d1464d5a-c9de-4324-bbd9-8d415e6aba36/scratch/bistro_s3")
OUT.mkdir(parents=True, exist_ok=True)


def pdf_page_count(pdf_path: Path) -> int:
    try:
        res = subprocess.run(["pdfinfo", str(pdf_path)], capture_output=True, text=True, check=True)
        m = re.search(r"^Pages:\s+(\d+)", res.stdout, re.M)
        if m:
            return int(m.group(1))
    except Exception:
        pass
    raw = pdf_path.read_bytes()
    return len(re.findall(rb"/Type\s*/Page(?!s)\b", raw))


def render_pdf_preview(pdf_path: Path, prefix: str):
    try:
        subprocess.run(
            ["pdftoppm", "-png", "-r", "120", str(pdf_path), str(OUT / prefix)],
            check=True, capture_output=True
        )
    except Exception as e:
        print(f"WARN: pdftoppm failed for {pdf_path.name}: {e}")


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

        # Spy on SC.bistroSfx.play calls
        page.evaluate("""() => {
            window.__sfxCalls = [];
            const orig = window.SC.bistroSfx.play;
            window.SC.bistroSfx.play = function(name) {
                window.__sfxCalls.push(name);
                return orig.apply(this, arguments);
            };
        }""")

        if page.locator("#shGateName").is_visible():
            page.fill("#shGateName", "Maya")
            page.fill("#shGateCls", "6B")
            page.click("#shGateGo")
            page.wait_for_timeout(250)
        dismiss_tour(page)

        # Open Bistro via top-bar button
        page.locator("#bistroNavBtn").click()
        page.wait_for_timeout(250)
        if page.locator("#bsOpenAnywayBtn").is_visible():
            page.locator("#bsOpenAnywayBtn").click()
            page.wait_for_timeout(200)

        # Check empty Tasting Card prompt before cooking
        page.locator("#savePdfBtn").click()
        page.wait_for_timeout(150)
        assert page.locator(".bt-sheet").count() == 0, "Should not open Tasting Card before cooking"

        # Cook Egg + Butter (default 1 Physical + 1 Chemical aim)
        page.locator("#bsCookBtn").click()
        page.wait_for_timeout(950)
        assert page.locator(".bs-reveal-card").is_visible(), "Expected reveal card"
        dish_name = page.locator(".bs-dish-name").inner_text()
        page.locator("#bsUndoBtn").click()
        page.locator("#bsXrayBtn").click()
        page.wait_for_timeout(150)

        # Click #bsPitchBtn (Session 3 wiring!)
        pitch_btn_txt = page.locator("#bsPitchBtn").inner_text()
        assert "Coming in Session 3" not in pitch_btn_txt, f"Stale pitch button text: {pitch_btn_txt}"
        page.locator("#bsPitchBtn").click()
        page.wait_for_timeout(220)
        assert page.locator(".bs-pitch-card").is_visible(), "Expected Comic Pitch modal"

        # Round 1: Aim Check
        page.locator("[data-r1hit='yes']").click()
        page.fill("#bsR1Note", "The egg turned firm and white while the butter melted into golden liquid.")
        page.screenshot(path=str(OUT / "s3_pitch_r1_1280.png"))
        page.locator("#bsPitchNext").click()
        page.wait_for_timeout(150)

        # Round 2: Intentionally trigger Heat Trap callout first!
        page.locator("[data-r2side='chemical']").click()
        page.wait_for_timeout(150)
        assert page.locator(".bs-trap-callout").is_visible(), "Expected Chef Pat trap callout when calling melted butter chemical"
        assert "Heat trap" in page.locator(".bs-trap-callout").inner_text()
        page.screenshot(path=str(OUT / "s3_pitch_r2_trap_1280.png"))

        # Check trap callout also appears in Verdict if submitted wrong
        page.locator("[data-r2main='chemical']").click()
        page.locator("[data-clue='perm_colour']").click()
        page.locator("[data-clue='state_change']").click()
        page.locator("#bsPitchNext").click()
        page.wait_for_timeout(150)

        # Round 3: Dynamic Words to use chips
        wchips = page.locator("[data-wchip]")
        assert wchips.count() >= 4, "Expected dynamic Words to use chips in Round 3"
        wchips.nth(0).click()
        wchips.nth(1).click()
        page.fill(
            "#bsR3Why",
            "Heat made the butter particles move faster and weaken their pull so it melted (a physical change that can undo). Heat made the egg form a new substance we cannot undo (a chemical change)."
        )
        page.wait_for_timeout(150)
        assert page.locator("[data-wchip].used").count() >= 2, "Expected dynamic chips to highlight as used"
        page.screenshot(path=str(OUT / "s3_pitch_r3_1280.png"))
        page.locator("#bsPitchNext").click()
        page.wait_for_timeout(150)

        # Round 4: What-If twist
        page.fill(
            "#bsR4WhatIf",
            "If I heated the butter on High for 15 min, it would burn into new brown substances and become a chemical change."
        )
        page.locator("#bsPitchSubmit").click()
        page.wait_for_timeout(250)

        # Verify Verdict Stamp + SFX 'stamp' + trap callout
        assert page.locator("#bsVerdictStamp").is_visible(), "Expected Verdict Stamp"
        sfx_calls = page.evaluate("() => window.__sfxCalls")
        assert "stamp" in sfx_calls, f"Expected SC.bistroSfx.play('stamp'), got: {sfx_calls}"
        assert page.locator(".bs-verdict-traps .bs-trap-callout").is_visible(), "Expected trap callout on Verdict"
        stamp_score_1 = page.locator(".bs-vs-score").inner_text()
        assert "5 / 6" in stamp_score_1, f"Expected 5/6 with wrong side guess, got {stamp_score_1}"
        page.screenshot(path=str(OUT / "s3_verdict_trap_1280.png"))

        # Revise Pitch to fix Round 2 -> 6/6 Master Bistro Chef!
        page.locator("#bsRevisePitchBtn").click()
        page.wait_for_timeout(120)
        page.locator("[data-pstep='2']").click()
        page.wait_for_timeout(120)
        page.locator("[data-r2side='physical']").click()
        page.locator("[data-clue='undo_yes']").click()
        page.locator("[data-clue='undo_no']").click()
        page.locator("[data-pstep='4']").click()
        page.wait_for_timeout(120)
        page.locator("#bsPitchSubmit").click()
        page.wait_for_timeout(250)
        stamp_score_2 = page.locator(".bs-vs-score").inner_text()
        assert "6 / 6" in stamp_score_2, f"Expected 6/6 after fixing R2, got {stamp_score_2}"
        assert "Master Bistro Chef" in page.locator(".bs-vs-title").inner_text().title() or "MASTER BISTRO CHEF" in page.locator(".bs-vs-title").inner_text().upper()
        page.screenshot(path=str(OUT / "s3_verdict_6of6_1280.png"))

        # Confirm pitch saved on BOTH bistro.lastPlate and bistro.history
        saved_check = page.evaluate("""() => {
            const s = window.__chef.store;
            const lp = s.get('bistro.lastPlate');
            const h0 = (s.get('bistro.history') || [])[0];
            return {
                lpScore: lp && lp.pitch && lp.pitch.result ? lp.pitch.result.score : null,
                lpUndo: lp ? lp.undoTested : null,
                lpXray: lp ? lp.xrayUsed : null,
                h0Score: h0 && h0.pitch && h0.pitch.result ? h0.pitch.result.score : null
            };
        }""")
        assert saved_check == {"lpScore": 6, "lpUndo": True, "lpXray": True, "h0Score": 6}, f"Pitch persistence mismatch: {saved_check}"

        # Close Verdict and check quick button + Discovery Book Plate Log
        page.locator("#bsVerdictDoneBtn").click()
        page.wait_for_timeout(180)
        assert page.locator("#bsPitchLatestBtn").is_visible(), "Expected quick Pitch Latest Plate button"
        assert "6/6" in page.locator("#bsPitchLatestBtn").inner_text()
        assert page.locator("#bsTastingCardBtn").is_visible(), "Expected quick Tasting Card button"

        # Multi-viewport checks (1280 / 820 / 390) on Kitchen + Pitch modal
        for vw, vh, tag in [(1280, 840, "1280"), (820, 1180, "820"), (390, 844, "390")]:
            page.set_viewport_size({"width": vw, "height": vh})
            page.wait_for_timeout(180)
            ov_k = check_no_overflow(page, f"Kitchen {tag}")
            if tag in ("820", "390"):
                page.screenshot(path=str(OUT / f"s3_kitchen_{tag}.png"), full_page=False)
            page.locator("#bsPitchLatestBtn").click()
            page.wait_for_timeout(180)
            ov_p = check_no_overflow(page, f"Pitch {tag}")
            if tag == "390":
                page.screenshot(path=str(OUT / "s3_pitch_r1_390.png"), full_page=False)
            page.locator("#bsPitchClose").click()
            page.wait_for_timeout(120)
            print(f"Viewport {tag}: kitchen overflow={ov_k}px, pitch overflow={ov_p}px")

        # Restore desktop viewport & verify Discovery Book Plate Log shows stamp + PDF button
        page.set_viewport_size({"width": 1280, "height": 840})
        page.locator("#bsBookBtn").click()
        page.wait_for_timeout(160)
        page.locator("[data-btab='log']").click()
        page.wait_for_timeout(160)
        log_txt = page.locator(".bs-log-list").inner_text()
        assert "Master Bistro Chef" in log_txt and "6/6" in log_txt, f"Expected stamp in Plate Log: {log_txt}"
        page.locator("#bsBookClose").click()

        # Verify #savePdfBtn in Bistro opens Tasting Card PDF (student mode)
        page.locator("#savePdfBtn").click()
        page.wait_for_timeout(250)
        assert page.locator(".bt-sheet").is_visible(), "Expected Tasting Card overlay from #savePdfBtn"
        sheet_txt = page.locator(".bt-sheet").inner_text()
        assert dish_name in sheet_txt, "Dish name missing from Tasting Card"
        assert "teacher comment" not in sheet_txt.lower(), "Must have NO teacher comment box!"
        assert "6 / 6" in sheet_txt, "Verdict score missing from Tasting Card"
        assert page.locator(".bt-sheet .ws-blue").count() >= 5, "Expected blue student answers"

        stu_pdf = OUT / "tasting_card_student.pdf"
        page.pdf(path=str(stu_pdf), format="A4", print_background=True)
        stu_pages = pdf_page_count(stu_pdf)
        assert stu_pages <= 2, f"Student Tasting Card PDF exceeded 2 A4 pages: {stu_pages} pages!"
        page.locator(".bt-page-1").screenshot(path=str(OUT / "s3_pdf_student_p1.png"))
        page.locator(".bt-page-2").screenshot(path=str(OUT / "s3_pdf_student_p2.png"))
        page.locator("#wsCloseBtn").click()
        page.wait_for_timeout(150)

        # Verify Teacher Page (code CHEF) integration!
        page.locator("#teacherNavBtn").click()
        page.wait_for_timeout(250)
        assert "Chef Pat's Secret Bistro" in page.locator("#view-teacher").inner_text()
        tp_prompt = page.locator("#tpPrompt").input_value()
        assert "Secret Bistro" in tp_prompt and "Tasting Card PDF" in tp_prompt, f"Prompt missing Bistro text: {tp_prompt[:400]}"

        # Unlock teacher code CHEF via real identity gate UI
        page.locator("#tpUnlockBtn").click()
        page.wait_for_timeout(180)
        page.locator("#shGateTeachToggle").click()
        page.wait_for_timeout(100)
        page.fill("#shGateCode", "CHEF")
        page.locator("#shGateCodeGo").click()
        page.wait_for_timeout(250)

        assert page.locator("#tpAI").is_visible(), "Expected Step 5 AI feedback box unlocked after code CHEF"
        ai_txt = page.locator("#tpAI").input_value()
        assert "STATED" in ai_txt and "Chef Pat's Secret Bistro" in ai_txt, "AI feedback text missing STATED or Bistro section"
        assert "Sample Tasting Card:" in ai_txt, "AI feedback text missing Bistro sample tasting card"
        print(f"Teacher AI feedback unlocked OK via code CHEF ({len(ai_txt)} chars)")
        page.locator("#view-teacher").screenshot(path=str(OUT / "s3_teacher_page.png"))

        # Test Blank Template PDF (<= 2 pages)
        page.locator("[data-pr='blank'][data-pid='bistro_tasting_card']").click()
        page.wait_for_timeout(220)
        blank_pdf = OUT / "tasting_card_blank.pdf"
        page.pdf(path=str(blank_pdf), format="A4", print_background=True)
        blank_pages = pdf_page_count(blank_pdf)
        assert blank_pages <= 2, f"Blank Tasting Card PDF exceeded 2 A4 pages: {blank_pages} pages!"
        page.locator(".bt-page-1").screenshot(path=str(OUT / "s3_pdf_blank_p1.png"))
        page.locator(".bt-page-2").screenshot(path=str(OUT / "s3_pdf_blank_p2.png"))
        page.locator("#wsCloseBtn").click()
        page.wait_for_timeout(150)

        # Test Answer Key PDF (<= 2 pages)
        page.locator("[data-pr='key'][data-pid='bistro_tasting_card']").click()
        page.wait_for_timeout(220)
        key_pdf = OUT / "tasting_card_key.pdf"
        page.pdf(path=str(key_pdf), format="A4", print_background=True)
        key_pages = pdf_page_count(key_pdf)
        assert key_pages <= 2, f"Key Tasting Card PDF exceeded 2 A4 pages: {key_pages} pages!"
        page.locator(".bt-page-1").screenshot(path=str(OUT / "s3_pdf_key_p1.png"))
        page.locator(".bt-page-2").screenshot(path=str(OUT / "s3_pdf_key_p2.png"))
        page.locator("#wsCloseBtn").click()
        page.wait_for_timeout(150)

        # Test Marking Scheme preview
        page.locator("[data-pr='scheme'][data-pid='bistro_tasting_card']").click()
        page.wait_for_timeout(180)
        scheme_txt = page.locator("#wsSheetInner").inner_text()
        assert "STATED" in scheme_txt and "Total Marks" in scheme_txt and "6" in scheme_txt
        page.locator("#wsCloseBtn").click()

        browser.close()

    assert not errors, f"Console/Page errors: {errors}"
    assert not ext_reqs, f"External requests made: {ext_reqs}"
    print(f"PASS test_bistro_s3.py! PDF pages: student={stu_pages}, blank={blank_pages}, key={key_pages} | 0 errors | 0 external requests")
    print(f"Artifacts saved to: {OUT}")


if __name__ == "__main__":
    run()
