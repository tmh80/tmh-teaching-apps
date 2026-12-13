#!/usr/bin/env python3
"""Generate Grade 6 Stranded Toddle PDFs (Blank, Key, Sample Student) and AI Feedback text."""
import os
import re
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEST_HTML = f"file://{ROOT}/dist/test.html"
OUT_DIR = os.path.join(ROOT, "worksheets")
SHOT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/addf4620-c839-482f-9b18-c0e7c5d7926e/scratch"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SHOT_DIR, exist_ok=True)

FORBIDDEN_G6 = ["/8", "1–8", "1-8", "1-2", "1–2", "3-4", "3–4", "5-6", "5–6", "7-8", "7–8"]
FORBIDDEN_G6_REGEX = re.compile(r"(?:^|[\s(:])(?:out\s+of\s+8|level\s+[1-8]|grade\s+[1-8]/8)(?:$|[\s).,;:])", re.IGNORECASE)


def slugify(title):
    return re.sub(r"[^A-Za-z0-9]+", "-", title).strip("-")


def assert_clean_g6(text, label, allow_myp=False):
    for bad in FORBIDDEN_G6:
        assert bad not in text, f"[{label}] Forbidden G6 string '{bad}' found!"
    m = FORBIDDEN_G6_REGEX.search(text)
    assert not m, f"[{label}] Forbidden G6 pattern '{m.group(0)}' found!"
    if not allow_myp:
        assert "MYP" not in text, f"[{label}] Forbidden 'MYP' leaked on student/blank view!"


def open_and_print(page, eval_js, label, mode, pdf_path):
    page.evaluate(eval_js)
    page.wait_for_timeout(140)
    if page.locator("#shWarnGo").is_visible():
        page.click("#shWarnGo")
        page.wait_for_timeout(120)
    sheet = page.locator("#wsSheetInner")
    sheet.wait_for(state="visible", timeout=5000)
    txt = sheet.inner_text()
    assert_clean_g6(txt, f"{label}-{mode}", allow_myp=(mode == "key"))
    page.pdf(path=pdf_path, format="A4", print_background=True)
    assert os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 5000, f"PDF missing or empty: {pdf_path}"
    with open(pdf_path, "rb") as f:
        hdr = f.read(5)
        assert hdr == b"%PDF-", f"Invalid PDF header in {pdf_path}: {hdr!r}"
    return txt


def close_ws(page):
    if page.locator("#wsCloseBtn").is_visible():
        page.click("#wsCloseBtn")
        page.wait_for_timeout(80)


def run():
    # Clean old generated files so stale renamed artifacts never linger
    for fname in os.listdir(OUT_DIR):
        if fname.endswith(".pdf") or fname.endswith(".txt"):
            os.remove(os.path.join(OUT_DIR, fname))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())

        page.goto(TEST_HTML, wait_until="load")
        page.wait_for_timeout(200)

        # Unlock Teacher mode through the real Name Gate so #shGateBg closes cleanly
        page.click("#shGateTeachToggle")
        page.fill("#shGateCode", "STRANDED")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(180)
        if page.locator("#shTourClose").is_visible():
            page.click("#shTourClose")

        chapters = page.evaluate("window.__stranded.registry.getChapters().map(c => ({num: c.num, title: c.title}))")
        assert len(chapters) == 8, f"Expected 8 chapters (0-7), got {len(chapters)}"

        created = []
        for ch in chapters:
            num = ch["num"]
            base = f"Ch{num}-{slugify(ch['title'])}"
            blank_pdf = os.path.join(OUT_DIR, f"{base}-Blank.pdf")
            open_and_print(page, f"window.__stranded.openWorksheet({num}, 'blank')", base, "blank", blank_pdf)
            close_ws(page)
            created.append(blank_pdf)

            key_pdf = os.path.join(OUT_DIR, f"{base}-Key.pdf")
            open_and_print(page, f"window.__stranded.openWorksheet({num}, 'key')", base, "key", key_pdf)
            close_ws(page)
            created.append(key_pdf)

        # Open Builder Tasks Blank & Key PDFs
        build_secs = page.evaluate("window.__stranded.registry.getSections().filter(s => s.num == null).map(s => ({id: s.id, title: s.title}))")
        assert len(build_secs) == 3, f"Expected 3 Open Build Task sections, got {len(build_secs)}"
        for idx, bsec in enumerate(build_secs, start=1):
            clean_title = bsec["title"].replace("Open Build Task:", "").strip()
            base = f"Build{idx}-{slugify(clean_title)}"
            blank_pdf = os.path.join(OUT_DIR, f"{base}-Blank.pdf")
            open_and_print(page, f"window.__stranded.openSectionWorksheet('{bsec['id']}', 'blank')", base, "blank", blank_pdf)
            close_ws(page)
            created.append(blank_pdf)

            key_pdf = os.path.join(OUT_DIR, f"{base}-Key.pdf")
            open_and_print(page, f"window.__stranded.openSectionWorksheet('{bsec['id']}', 'key')", base, "key", key_pdf)
            close_ws(page)
            created.append(key_pdf)

        # Sample completed Ch 1 student worksheet, intentionally tested under Dark/Dusk mode
        page.evaluate("window.__stranded.setUser('Jordan Lee', '6A', false)")
        page.evaluate("window.__stranded.setStageDone(1, 'learn', true)")
        page.evaluate("window.__stranded.setStageDone(1, 'activity', true)")
        page.evaluate("window.__stranded.setStageDone(1, 'build', true)")
        page.evaluate("window.__stranded.go('chapter', 1, 'check')")
        page.wait_for_timeout(180)
        # Fill Ch 1 Check questions interactively so student answers render in blue
        for i in range(4):
            page.locator(f"#qcard-c1_q1 [data-sort-item='{i}']").first.click()
        page.click("#qCheck-c1_q1")
        page.click("[data-dtab-id='c1_q2']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q2 [data-opt='0']").click()
        page.locator("#qcard-c1_q2 [data-sure='Certain']").click()
        page.click("#qCheck-c1_q2")
        page.click("[data-dtab-id='c1_q3']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q3 [data-gap='0']").fill("reversible")
        page.locator("#qcard-c1_q3 [data-gap='1']").fill("chemical")
        page.click("#qCheck-c1_q3")
        page.click("[data-dtab-id='c1_q4']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q4 [data-ra='1']").click()
        page.locator("#qcard-c1_q4 [data-rr='1']").click()
        page.click("#qCheck-c1_q4")
        page.click("[data-dtab-id='c1_q5']")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q5 [data-pick='0']").select_option("0")
        page.locator("#qcard-c1_q5 [data-pick='1']").select_option("1")
        page.locator("#qcard-c1_q5 [data-pick='2']").select_option("2")
        page.click("#qCheck-c1_q5")
        page.click("[data-dtab-id='c1_q6']")
        page.wait_for_timeout(80)
        page.fill("#qExp-c1_q6", "Melting chocolate is a reversible physical change because the particles stay chocolate particles and freeze again when cooled, whereas burning driftwood is an irreversible chemical change forming new ash and gas particles.")
        page.click("#qCheck-c1_q6")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q6 [data-chk='0']").check()
        page.locator("#qcard-c1_q6 [data-chk='1']").check()

        # Toggle Dusk (Dark) theme ON before opening & printing student worksheet
        if page.evaluate("document.documentElement.getAttribute('data-theme')") != "dark":
            page.click("#topThemeBtn")
            page.wait_for_timeout(120)
        assert page.evaluate("document.documentElement.getAttribute('data-theme')") == "dark"

        sample_pdf = os.path.join(OUT_DIR, "Sample-Student-Ch1-Washed-Up.pdf")
        sample_txt = open_and_print(page, "window.__stranded.openWorksheet(1, 'student')", "Ch1-Sample", "student", sample_pdf)
        assert "Everything printed in blue was added by the student in the sim." in sample_txt
        assert "Feedback Summary" in sample_txt

        # Verify print media computes white paper background & dark ink & blue student color even under Dark theme
        page.emulate_media(media="print")
        page.wait_for_timeout(80)
        styles = page.evaluate("""() => {
          const s = document.querySelector('#wsSheetInner');
          const b = s.querySelector('.ws-blue');
          return {
            htmlBg: getComputedStyle(document.documentElement).backgroundColor,
            sheetBg: getComputedStyle(s).backgroundColor,
            sheetInk: getComputedStyle(s).color,
            blueCol: b ? getComputedStyle(b).color : ''
          };
        }""")
        page.screenshot(path=f"{SHOT_DIR}/pdf_sample_ch1_print_preview.png")
        page.emulate_media(media="screen")
        assert styles["htmlBg"] in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), f"Expected clean html bg in print, got {styles}"
        assert styles["sheetBg"] == "rgb(255, 255, 255)", f"Expected white worksheet bg in print, got {styles}"
        assert styles["sheetInk"] in ("rgb(17, 17, 17)", "rgb(0, 0, 0)"), f"Expected dark ink in print, got {styles}"
        assert styles["blueCol"], f"Missing blue student ink color: {styles}"
        close_ws(page)
        created.append(sample_pdf)

        # Toggle back to light mode and extract full Teacher AI Feedback Pack
        if page.evaluate("document.documentElement.getAttribute('data-theme')") == "dark":
            page.click("#topThemeBtn")
            page.wait_for_timeout(100)
        page.evaluate("window.__stranded.setUser('Tom Hatch', 'Staff', true)")
        page.evaluate("window.__stranded.go('teacher')")
        page.wait_for_timeout(180)
        page.click("#tpSelAll")
        page.wait_for_timeout(120)
        ai_txt = page.locator("#tpAI").input_value()
        prompt_txt = page.locator("#tpPrompt").input_value()

        assert_clean_g6(ai_txt, "Toddle-AI-Feedback-Grade6", allow_myp=True)
        for band in ("Beginning", "Developing", "Proficient", "Mastering"):
            assert band in ai_txt, f"Missing Grade 6 band '{band}' in Toddle-AI-Feedback-Grade6.txt"
        assert "Your score: X/Y" in ai_txt and "Highlights:" in ai_txt and "Next steps:" in ai_txt
        assert "Chapter 7" in ai_txt and "Build Task" in ai_txt or "Design a High-Yield Solar Still" in ai_txt
        assert "Chapter 7" in prompt_txt and "Stranded" in prompt_txt

        ai_file = os.path.join(OUT_DIR, "Toddle-AI-Feedback-Grade6.txt")
        with open(ai_file, "w", encoding="utf-8") as f:
            f.write(ai_txt.rstrip() + "\n")
        created.append(ai_file)

        ctx.close()
        browser.close()
        assert not errors, "Console/Page errors detected:\n" + "\n".join(errors)

    print(f"GENERATED {len(created)} TODDLE ARTIFACTS IN {OUT_DIR}")
    for path in created:
        print(" -", os.path.basename(path), os.path.getsize(path), "bytes")
    print("WORKSHEETS_GEN_PASS")


if __name__ == "__main__":
    run()
