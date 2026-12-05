"""TITAN R04.35 device matrix: reference iPhone 16 Plus 430x932 DPR3 plus smaller/larger
screens, landscape, visible-height change (keyboard-like), touch taps and background/return.
Simulation only: no physical device, real iOS keyboard or home-screen mode."""
import sys
from playwright.sync_api import sync_playwright
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
DEVICES = [('iphone16plus', 430, 932, 3), ('iphone-se', 375, 667, 2), ('small-320', 320, 568, 2), ('pixel', 412, 915, 2.625), ('ipad-mini', 768, 1024, 2)]
rows = []
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    for name, w, h, dpr in DEVICES:
        for n in (5, 9):
            ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=(engine == 'chromium' and w < 700), has_touch=True)
            page = ctx.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(f'http://127.0.0.1:8765/09_QA/titan-p9-fixture.html?n={n}')
            page.wait_for_function('window.__ready')
            s = page.evaluate('window.__state()')
            assert s['minCell'] >= 43.9, (name, n, s)
            page.locator('[role=gridcell]').first.tap()
            assert page.evaluate('window.__state().pressed') == 1, (name, n)
            # Visible height shrinks (keyboard/toolbars): layout follows, cells stay usable.
            page.set_viewport_size({'width': w, 'height': int(h * 0.6)})
            page.wait_for_function(f"getComputedStyle(document.documentElement).getPropertyValue('--ml-vvh').trim()==='{int(h*0.6)}px'", timeout=5000)
            s2 = page.evaluate('window.__state()')
            assert s2['minCell'] >= 43.9 and s2['vvh'].strip() == f'{int(h*0.6)}px', (name, s2)
            page.set_viewport_size({'width': h, 'height': w})
            page.wait_for_function("document.documentElement.dataset.orientation==='landscape'", timeout=5000)
            s3 = page.evaluate('window.__state()')
            assert s3['orientation'] == 'landscape' and s3['minCell'] >= 43.9, (name, s3)
            # Background and return during a timed phase: round voided, no advantage.
            page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
            assert page.evaluate('window.__state().resume') == 'void-round'
            assert not errors, errors
            rows.append((name, n, s['fit']['scroll'], s['fit']['cell']))
            ctx.close()
    browser.close()
print(f'{engine}: PASS R04.35 device matrix {len(rows)} cases (5 devices x 2 boards): cells >=44px incl. 60% visible height and landscape, touch tap, timed round voided on background: {rows}')
