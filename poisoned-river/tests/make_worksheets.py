#!/usr/bin/env python3
"""Generate all 24 Grade 7/8 Poisoned River Toddle deliverables (PDFs & AI Feedback Pack)."""
import os
import re
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TEST_HTML = f"file://{ROOT}/dist/test.html"
OUT_DIR = os.path.join(ROOT, "worksheets")
os.makedirs(OUT_DIR, exist_ok=True)


def slugify(title):
    return re.sub(r"[^A-Za-z0-9]+", "-", title).strip("-")


def assert_student_clean(txt, label):
    assert "MYP" not in txt, f"[{label}] Forbidden 'MYP' leaked onto student/blank PDF!"
    assert "Criterion D" not in txt, f"[{label}] Forbidden 'Criterion D' leaked onto student/blank PDF!"


def open_and_print(page, eval_js, label, mode, pdf_path):
    page.evaluate(eval_js)
    page.wait_for_timeout(140)
    if page.locator("#shWarnGo").is_visible():
        page.click("#shWarnGo")
        page.wait_for_timeout(120)
    sheet = page.locator("#wsSheetInner")
    sheet.wait_for(state="visible", timeout=5000)
    txt = sheet.inner_text()
    if mode in ("student", "blank"):
        assert_student_clean(txt, f"{label}-{mode}")
    else:
        assert "MYP Year 3" in txt, f"[{label}-key] Answer key missing MYP Year 3 tag!"
    page.pdf(path=pdf_path, format="A4", print_background=True)
    assert os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 5000, f"Empty PDF: {pdf_path}"
    with open(pdf_path, "rb") as f:
        assert f.read(5) == b"%PDF-", f"Bad PDF header: {pdf_path}"


def close_ws(page):
    if page.locator("#wsCloseBtn").is_visible():
        page.click("#wsCloseBtn")
        page.wait_for_timeout(80)


def run():
    for fname in os.listdir(OUT_DIR):
        if fname.endswith(".pdf") or fname.endswith(".txt"):
            os.remove(os.path.join(OUT_DIR, fname))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        page.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        page.goto(TEST_HTML, wait_until="load")
        page.wait_for_timeout(200)

        page.click("#shGateTeachToggle")
        page.fill("#shGateCode", "CASE")
        page.click("#shGateCodeGo")
        page.wait_for_timeout(160)
        if page.locator("#shTourClose").is_visible():
            page.click("#shTourClose")

        chapters = page.evaluate("window.__river.registry.getChapters().map(c => ({num: c.num, title: c.title, sideFile: !!c.sideFile}))")
        assert len(chapters) == 8, f"Expected 8 story modules, got {len(chapters)}"

        created = []
        for ch in chapters:
            num = ch["num"]
            tag = "SideFile" if ch["sideFile"] else f"Ch{int(num)}"
            base = f"{tag}-{slugify(ch['title'])}"
            for mode, suf in [("blank", "Blank"), ("key", "Key")]:
                p_pdf = os.path.join(OUT_DIR, f"{base}-{suf}.pdf")
                open_and_print(page, f"window.__river.openWorksheet({num}, '{mode}')", base, mode, p_pdf)
                close_ws(page)
                created.append(p_pdf)

        builds = page.evaluate("window.__river.registry.getSections().filter(s => !s.num).map(s => ({id: s.id, title: s.title}))")
        assert len(builds) == 3, f"Expected 3 Open Build Tasks, got {len(builds)}"
        for idx, bs in enumerate(builds, start=1):
            clean = bs["title"].replace("Open Build Task:", "").strip()
            base = f"Build{idx}-{slugify(clean)}"
            for mode, suf in [("blank", "Blank"), ("key", "Key")]:
                p_pdf = os.path.join(OUT_DIR, f"{base}-{suf}.pdf")
                open_and_print(page, f"window.__river.openSectionWorksheet('{bs['id']}', '{mode}')", base, mode, p_pdf)
                close_ws(page)
                created.append(p_pdf)

        # Sample completed Ch 1 student PDF while Midnight Noir mode is active (proves white paper + blue ink!)
        page.evaluate("window.__river.setUser('Alex Rivera', '7B', false)")
        page.click("#topThemeBtn")
        page.evaluate("window.__river.setStageDone(1, 'science', true)")
        page.evaluate("window.__river.setStageDone(1, 'case', true)")
        page.evaluate("window.__river.setStageDone(1, 'solve', true)")
        page.evaluate("window.__river.go('chapter', 1, 'check')")
        page.wait_for_timeout(140)
        for i in range(4):
            grp = 0 if i < 2 else (1 if i == 2 else 2)
            page.locator(f"#qcard-c1_q1 [data-sort-item='{i}'][data-sort-grp='{grp}']").click()
        page.click("#qCheck-c1_q1")
        page.locator("#qcard-c1_q2 [data-opt='1']").click()
        page.locator("#qcard-c1_q2 [data-sure='Certain']").click()
        page.click("#qCheck-c1_q2")
        page.locator("#qcard-c1_q3 [data-gap='0']").fill("mixture")
        page.locator("#qcard-c1_q3 [data-gap='1']").fill("compound")
        page.click("#qCheck-c1_q3")
        page.fill("#qExp-c1_q6", "Copper flakes are a pure element while river sample is a physical mixture and fertiliser lacks copper atoms.")
        page.click("#qCheck-c1_q6")
        page.wait_for_timeout(80)
        page.locator("#qcard-c1_q6 [data-chk='0']").check()
        page.locator("#qcard-c1_q6 [data-chk='1']").check()

        sample_pdf = os.path.join(OUT_DIR, "Sample-Student-Ch1-The-River-Sample.pdf")
        open_and_print(page, "window.__river.openWorksheet(1, 'student')", "Sample-Student-Ch1", "student", sample_pdf)
        close_ws(page)
        created.append(sample_pdf)

        # AI Feedback Pack (.txt) from Teacher Page
        page.evaluate("window.__river.setUser('Teacher', 'Staff', true)")
        page.evaluate("window.__river.go('teacher')")
        page.wait_for_timeout(150)
        ai_txt = page.locator("#tpAI").input_value()
        assert "MYP LEVELS (Year 3 Sciences)" in ai_txt and "WRITTEN ANSWER KEY" in ai_txt
        ai_path = os.path.join(OUT_DIR, "Toddle-AI-Feedback-Grade78.txt")
        with open(ai_path, "w", encoding="utf-8") as f:
            f.write(ai_txt + "\n")
        created.append(ai_path)

        browser.close()
        assert len(created) == 24, f"Expected 24 artifacts, created {len(created)}"
        print(f"GENERATED {len(created)} TODDLE ARTIFACTS IN {OUT_DIR}")
        for pth in created:
            print(" -", os.path.basename(pth), os.path.getsize(pth), "bytes")
        print("RIVER_WORKSHEETS_PASS")


if __name__ == "__main__":
    run()
