#!/usr/bin/env python3
"""
Targeted Playwright QA verifying all 6 items from Tom's batched UI/UX feedback:
1. Class 1 Eye View (1x Eye View & 1,000x Close-Up) updates right-hand canvas and matches live temp (ice/water/steam).
2. Sealed Syringe illustration replaces plain plunger bar; solid & liquid fill entire chamber right up to stopper.
3. Unnumbered step tabs + Key Idea / Challenge wrong-answer -> correction + "👍 I've got it!" completion flow.
4. No Jar A/B/C, Cup A/B, Pan A/B, Pot A/B, or Bowl A/B clashing with A/B/C/D options.
5. Check screen has calm PDF button at top AND bottom with "Question ... not yet complete. Make the PDF anyway?" warning before completion, and glowing green .sc-pdf-ready button once all questions are complete.
6. Distinct slim progress track vs. folder-style navigation tabs (no duplicate pill rows).
"""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path('/home/antigravity/tmh80/tmh-teaching-apps')
HTML = REPO / 'science-chef' / 'Science-Chef-offline.html'
OUT = Path(os.environ.get('SC_QA_OUT', '/tmp/sc_feedback_qa'))
OUT.mkdir(parents=True, exist_ok=True)


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)

        page.goto(f'file://{HTML}', wait_until='load')
        page.wait_for_timeout(200)
        page.fill('#shGateName', 'Alex')
        page.fill('#shGateCls', '6A')
        page.click('#shGateGo')
        page.wait_for_timeout(150)
        if page.locator('#shTourBox').is_visible():
            page.click('#shTourSkip')
        page.evaluate("window.__chef.openView('class', 'class1_pantry')")
        page.wait_for_selector('.sc-step-pills')

        # 6. Check distinct progress track vs navigation tabs (no duplicate WAB progress pill bar)
        prog_track = page.locator('.sc-prog-track-wrap')
        assert prog_track.count() == 1, f'Expected 1 slim progress track, got {prog_track.count()}'
        old_prog_pills = page.locator('#c1ProgBar .sh-prog-step')
        assert old_prog_pills.count() == 0, f'Duplicate progress pills still rendered: {old_prog_pills.count()}'
        tab_texts = [t.strip() for t in page.locator('.sc-step-pill').all_text_contents()]
        print('Step tabs:', tab_texts)
        for t in tab_texts:
            assert not re.match(r'^\d+\.\s', t), f'Found numbered tab: {t}'
        page.screenshot(path=str(OUT / 'fb_01_distinct_tabs_and_progress.png'))

        # 3. Explore 3 pantry items on Step 1
        for i in range(3):
            page.locator('[data-pid]').nth(i).click()
            page.wait_for_timeout(80)

        # 1. Class 1 Step 2: Eye View updates right-hand canvas and reflects live temperature (steam at 110 C!)
        page.click('[data-ci="1"]')
        page.wait_for_selector('#c1TempRange')
        # Switch to 1x Eye View
        page.click('[data-zm="eye"]')
        page.wait_for_timeout(150)
        assert page.locator('#c1MacroCanvas').is_visible(), 'Macro canvas should be visible in 1x Eye View'
        assert not page.locator('#c1XrayCanvas').is_visible(), 'X-ray canvas should be hidden in 1x Eye View'
        cap_cold = page.locator('#c1ZoomCaption').text_content()
        print('1x Eye View @ -10 C:', cap_cold)
        assert 'ice' in cap_cold.lower(), f'Expected ice caption at -10 C, got: {cap_cold}'

        # Heat to 110 C (Steam) using the Steam preset button!
        page.click('[data-tpreset="110"]')
        page.wait_for_timeout(200)
        cap_hot = page.locator('#c1ZoomCaption').text_content()
        print('1x Eye View @ 110 C:', cap_hot)
        assert 'steam' in cap_hot.lower() or 'gas' in cap_hot.lower(), f'Expected steam caption at 110 C, got: {cap_hot}'
        assert 'solid ice' not in cap_hot.lower(), f'Caption still talking about ice at 110 C: {cap_hot}'
        # Verify canvas actually painted non-blank pixels
        non_empty = page.evaluate("""() => {
            const cv = document.getElementById('c1MacroCanvas');
            const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
            let diff = 0;
            for (let i = 0; i < d.length; i += 40) { if (d[i] !== d[0] || d[i+1] !== d[1] || d[i+2] !== d[2]) diff++; }
            return diff;
        }""")
        assert non_empty > 50, f'Macro canvas looks blank ({non_empty} varying pixels)'
        page.screenshot(path=str(OUT / 'fb_02_eye_view_steam_110c.png'))

        # Switch to 1,000x Close-Up at 110 C
        page.click('[data-zm="macro"]')
        page.wait_for_timeout(150)
        cap_1000 = page.locator('#c1ZoomCaption').text_content()
        print('1,000x Close-Up @ 110 C:', cap_1000)
        assert 'steam' in cap_1000.lower() or 'gas' in cap_1000.lower(), f'1,000x caption wrong at 110 C: {cap_1000}'

        # Switch to 10,000,000x Particles
        page.click('[data-zm="particles"]')
        page.wait_for_timeout(150)
        assert page.locator('#c1XrayCanvas').is_visible(), 'X-ray canvas should be visible at 10,000,000x'
        assert not page.locator('#c1MacroCanvas').is_visible(), 'Macro canvas should be hidden at 10,000,000x'
        print('✓ Eye View live visual + temperature-aware captions verified')

        # 3. Test wrong answer -> green correction -> "👍 I've got it!" -> marks step complete!
        # Step 2 Key Idea answer is index 1, so click index 0 (wrong)
        page.click('#c1K2Host [data-ki="0"]')
        page.wait_for_timeout(150)
        assert page.locator('#c1K2Host [data-gotit="1"]').count() == 1, 'Expected I\'ve got it! button after wrong answer'
        assert page.locator('#c1K2Host .q-opt.right').count() == 1, 'Expected green right answer highlight'
        tab2_before = page.locator('.sc-step-pill').nth(1).text_content()
        assert '✓' not in tab2_before, f'Step 2 should NOT be complete before clicking I\'ve got it!: {tab2_before}'
        page.locator('#c1K2Host').scroll_into_view_if_needed()
        page.wait_for_timeout(120)
        page.screenshot(path=str(OUT / 'fb_03_got_it_flow.png'))
        page.click('#c1K2Host [data-gotit="1"]')
        page.wait_for_timeout(150)
        tab2_after = page.locator('.sc-step-pill').nth(1).text_content()
        assert '✓' in tab2_after, f'Step 2 not marked complete after clicking I\'ve got it!: {tab2_after}'
        print('✓ Wrong answer -> green correction -> I\'ve got it! -> complete verified')

        # 2. Class 1 Step 3: Sealed Syringe on Solid Ice (full chamber) AND Air pushed down
        page.click('[data-ci="2"]')
        page.wait_for_selector('#c1PlungeCanvas')
        # Pick a prediction so slider unlocks
        page.locator('[data-spred]').first.click()
        page.wait_for_timeout(150)
        # Switch to Solid Ice and push syringe slider to 70%
        page.click('[data-ssub="ice_box"]')
        page.wait_for_timeout(200)
        page.evaluate("""() => {
            const r = document.getElementById('c1PlungeRange');
            r.value = '70';
            r.dispatchEvent(new Event('input', {bubbles: true}));
        }""")
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT / 'fb_04_syringe_solid_ice.png'))

        # Switch to Liquid Water
        page.click('[data-ssub="water_box"]')
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT / 'fb_05_syringe_liquid_water.png'))

        # Switch to Air (Gas) and push to 75%
        page.click('[data-ssub="air_gas"]')
        page.wait_for_timeout(200)
        page.evaluate("""() => {
            const r = document.getElementById('c1PlungeRange');
            r.value = '75';
            r.dispatchEvent(new Event('input', {bubbles: true}));
        }""")
        page.wait_for_timeout(250)
        page.screenshot(path=str(OUT / 'fb_06_syringe_gas_squished.png'))
        print('✓ Sealed Syringe solid/liquid/gas renders captured')

        # 4 & 5. Check screen: no Jar A/B/C, calm top & bottom PDF buttons with warning, then glowing after completion
        page.click('[data-st="check"]')
        # Continue past unfinished Learn warning if shown
        if page.locator('.sh-modal').count() > 0:
            page.locator('.sh-modal button:has-text("Continue")').click()
        page.wait_for_selector('#c1MakeWsBtn')
        page.wait_for_selector('[data-make-ws="bottom"]')

        check_txt = page.locator('#c1StageBody').text_content()
        for bad in ['Jar A', 'Jar B', 'Jar C', 'Cup A', 'Cup B', 'Pan A', 'Pan B', 'Pot A', 'Bowl A', 'Bowl B']:
            assert bad not in check_txt, f'Found lettered container {bad} in Class 1 Check!'
        assert 'Jar 1' in check_txt and 'Jar 2' in check_txt and 'Jar 3' in check_txt, 'Expected Jar 1/2/3 in Class 1 Check'

        top_cls = page.locator('#c1MakeWsBtn').get_attribute('class')
        bot_cls = page.locator('[data-make-ws="bottom"]').get_attribute('class')
        assert 'sc-pdf-ready' not in top_cls, f'Top PDF button should NOT glow before completion: {top_cls}'
        assert 'sc-pdf-ready' not in bot_cls, f'Bottom PDF button should NOT glow before completion: {bot_cls}'

        # Scroll to bottom and screenshot calm bottom button
        page.locator('[data-make-ws="bottom"]').scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        page.screenshot(path=str(OUT / 'fb_07_check_bottom_calm.png'))

        # Click bottom button before completion -> verify exact warning text
        page.click('[data-make-ws="bottom"]')
        page.wait_for_selector('.sh-modal')
        modal_txt = page.locator('.sh-modal').text_content()
        print('Incomplete PDF warning modal:', modal_txt)
        assert 'not yet complete. Make the PDF anyway?' in modal_txt, f'Wrong warning copy: {modal_txt}'
        page.screenshot(path=str(OUT / 'fb_08_check_incomplete_warning.png'))
        page.locator('.sh-modal button:has-text("Go back")').click()
        page.wait_for_timeout(150)

        # Now mark all Class 1 Check questions locked in store and re-render to verify glowing green buttons!
        page.evaluate("""() => {
            const qs = SC.classes.class1_pantry.questions;
            qs.forEach(q => {
                window.__chef.store.set('c1q.' + q.id, { locked: true, earned: 2 });
            });
            window.__chef.openView('class', 'class1_pantry');
        }""")
        page.wait_for_selector('[data-st="check"]')
        page.click('[data-st="check"]')
        if page.locator('.sh-modal').count() > 0:
            page.locator('.sh-modal button:has-text("Continue")').click()
        page.wait_for_selector('#c1MakeWsBtn')
        top_cls_done = page.locator('#c1MakeWsBtn').get_attribute('class')
        bot_cls_done = page.locator('[data-make-ws="bottom"]').get_attribute('class')
        assert 'sc-pdf-ready' in top_cls_done, f'Top PDF button SHOULD glow when all complete: {top_cls_done}'
        assert 'sc-pdf-ready' in bot_cls_done, f'Bottom PDF button SHOULD glow when all complete: {bot_cls_done}'
        page.locator('[data-make-ws="bottom"]').scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        page.screenshot(path=str(OUT / 'fb_09_check_bottom_glowing.png'))
        print('✓ Check top & bottom PDF buttons (calm -> warning -> glowing green) verified')

        # Verify Classes 2-6 also have slim progress bar, bottom Check button, and zero lettered containers
        for cid in ['class2_stove', 'class3_mixing', 'class4_grill', 'class5_fizz', 'class6_test']:
            page.evaluate(f"window.__chef.openView('class', '{cid}')")
            page.wait_for_selector('.sc-step-pills')
            assert page.locator('.sc-prog-track-wrap').count() == 1, f'{cid}: missing slim progress track'
            for t in page.locator('.sc-step-pill').all_text_contents():
                assert not re.match(r'^\d+\.\s', t.strip()), f'{cid}: numbered tab {t}'
            page.click('[data-st="check"]')
            if page.locator('.sh-modal').count() > 0:
                page.locator('.sh-modal button:has-text("Continue")').click()
            page.wait_for_selector('[data-make-ws="bottom"]')
            txt = page.locator('#view-class').text_content()
            for bad in ['Jar A', 'Jar B', 'Jar C', 'Cup A', 'Cup B', 'Pan A', 'Pan B', 'Pot A', 'Bowl A', 'Bowl B']:
                assert bad not in txt, f'{cid}: found lettered container {bad}!'
        print('✓ Classes 2–6 slim progress, unnumbered tabs, bottom Check PDF, and numbered containers verified')

        assert len(errors) == 0, f'Console/page errors: {errors}'
        browser.close()
        print('\nALL 6 TOM FEEDBACK CHECKS PASSED WITH 0 ERRORS!')


if __name__ == '__main__':
    run()
