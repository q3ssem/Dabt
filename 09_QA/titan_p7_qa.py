"""TITAN R04.19–R04.23 in a real browser: components, tokens, a11y audit, RTL keyboard grid,
native dialog, text scale 1.4 without blocking geometry, language switch."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
CHECK = (Path(__file__).parent / 'visual-check.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    results = {}
    for width in (320, 430):
        page = browser.new_page(viewport={'width': width, 'height': 932}, has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:8765/09_QA/titan-p7-fixture.html')
        page.wait_for_function('window.__p7 !== undefined')
        r = page.evaluate('window.__p7')
        assert not r['errors'], r['errors']
        assert r['audit']['pass'], r['audit']['findings']
        for scale in (1.0, 1.4):
            page.evaluate(f'window.__setScale({scale})')
            g = page.evaluate(CHECK)
            assert g['blocking'] == 0 and not g['small'] and not g['unlabeled'], (width, scale, g)
        # RTL roving focus: ArrowLeft moves forward in RTL.
        page.locator('[role=gridcell]').first.focus()
        page.keyboard.press('ArrowLeft')
        expect(page.locator('[role=gridcell]').nth(1)).to_be_focused()
        page.keyboard.press('ArrowDown')
        expect(page.locator('[role=gridcell]').nth(4)).to_be_focused()
        page.evaluate('window.__openDialog()')
        expect(page.locator('dialog.ml-dialog')).to_be_visible()
        page.keyboard.press('Escape')
        expect(page.locator('dialog.ml-dialog')).to_be_hidden()
        assert page.evaluate("window.__switch('en')") == ['ltr', 'Mind Lab']
        assert page.evaluate("window.__switch('ar')") == ['rtl', 'مختبر العقل']
        assert not errors, errors
        results[width] = r['audit']['checked']
        page.close()
    browser.close()
print(f'{engine}: PASS R04.19-23 components a11y audit {results}, text scale 1.0/1.4 no blocking geometry, RTL arrow grid, native dialog Escape, ar/en direction switch')
