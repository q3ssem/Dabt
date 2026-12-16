"""Production app touch regression and genuine P002 UI solution.
Usage: python sacred-dragon-aheart.py ROOT OUTPUT.json [CHROMIUM_PATH]
"""
import functools
import http.server
import json
from pathlib import Path
import sys
import threading

from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
out = Path(sys.argv[2])
exe = sys.argv[3] if len(sys.argv) > 3 else '/usr/bin/chromium'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
rows = []
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
    for width, height in [(430, 932), (390, 844), (375, 667)]:
        ctx = b.new_context(viewport={'width':width,'height':height}, has_touch=True,
                            is_mobile=True, device_scale_factor=3, reduced_motion='reduce')
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(12000)
        def check(key, actual, expected):
            rows.append(dict(viewport=[width,height], test=key, observed=actual, expected=expected, passed=actual == expected))
            print(rows[-1], flush=True)
        url = f'http://127.0.0.1:{server.server_port}/03_APPLICATION/index.html#library'
        page.goto(url, wait_until='domcontentloaded')
        page.wait_for_function("document.querySelector('#screen .grid,#screen .omega-library,#screen button')")
        page.evaluate("location.hash='#puzzle/pz_aheart'")
        page.locator('.cr-stage-tile:enabled').or_(page.locator('.puzzle-runtime #board [data-tile]')).first.wait_for()
        stage = page.locator('.cr-stage-tile:enabled').first
        if stage.is_visible(): stage.tap()
        runtime = page.locator('.puzzle-runtime')
        tile = runtime.locator('[data-tile="2"]')
        board = runtime.locator('#board')
        progress = runtime.locator('#progress')
        reset = runtime.locator('#reset')
        tile.wait_for()
        c = ctx.new_cdp_session(page)
        def drag(interrupt=''):
            tile.scroll_into_view_if_needed()
            bb = tile.bounding_box()
            x, y = round(bb['x'] + bb['width']/2), round(bb['y'] + bb['height']/2)
            def touch(kind, x, y):
                pts = [] if kind in ('End','Cancel') else [{'x':x,'y':y}]
                c.send('Input.dispatchTouchEvent', {'type':'touch'+kind,'touchPoints':pts})
            touch('Start', x, y)
            touch('Move', x-26, y)
            if interrupt == 'foreign':
                board.evaluate("e=>e.dispatchEvent(new PointerEvent('pointercancel',{pointerId:999,bubbles:true}))")
            elif interrupt == 'blur':
                # Use the board's own document, including if it is shadow-hosted.
                board.evaluate("e=>e.ownerDocument.defaultView.dispatchEvent(new Event('blur'))")
            elif interrupt == 'cancel':
                touch('Cancel', x, y)
                return
            touch('Move', x-53, y)
            touch('End', x-53, y)
        def moves(): return progress.text_content().strip()
        def restart(): reset.focus(); page.keyboard.press('Enter')
        check('mount', tile.count(), 1)
        drag('blur')
        check('lost focus preserves board', moves(), '٠ / ٥')
        restart()
        drag('foreign')
        check('foreign cancellation preserves primary swipe', moves(), '١ / ٥')
        restart()
        drag('cancel')
        check('native touch cancellation preserves board', moves(), '٠ / ٥')
        drag()
        check('normal swipe commits one move', moves(), '١ / ٥')
        restart()
        for line, arrow in [('r2','←'),('c2','↑'),('r0','→'),('c1','↑'),('r3','←')]:
            runtime.locator(f'button[data-line="{line}"]').filter(has_text=arrow).tap()
        check('genuine win via five touch controls', runtime.locator('#status').get_attribute('data-kind'), 'success')
        ctx.close()
    b.close()
out.write_text(json.dumps(dict(results=rows,errors=errors), ensure_ascii=False, indent=2))
server.shutdown()
sys.exit(0 if all(x['passed'] for x in rows) and not errors else 1)
