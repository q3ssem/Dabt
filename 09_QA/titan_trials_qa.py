"""R04.43 acceptance trials over HTTP in a real browser. Requires `node 11_MAINTENANCE/pipeline.mjs`
to have produced qa-pipeline/trial/. Trial 1: factory-made engine package verified, staged and
conformance-tested. Trial 2: Story-SDK journey played by touch taps, station receipts, unlock
order, persistence across a browser restart."""
import sys, json
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
URL = 'http://127.0.0.1:8765/09_QA/titan-trials.html'
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    ctx = browser.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_function('window.__ready')
    r = page.evaluate('window.__trial.result()')
    assert not r['errors'], r['errors']
    assert r['stage'] == 'staged' and r['activation'] == 'active', r
    assert r['conformance']['pass'], r['conformance']
    assert all(not d['unreachable'] and not d['deadEnds'] for d in r['dialogue']), r['dialogue']
    order = []
    for _ in range(3):
        avail = page.evaluate('window.__trial.available()')
        assert len(avail) == 1, avail
        sid = avail[0]
        opened = page.evaluate(f"window.__trial.open('{sid}')")
        assert opened['ok'], opened
        expect(page.locator('.sdk-engine button[role=gridcell]').first).to_be_visible()
        for i in opened['presses']:
            page.locator(f'.sdk-engine button[data-i="{i}"]').tap()
        expect(page.locator('.sdk-engine [role=status]')).to_have_text('أُطفئت الفوانيس كلها.')
        assert sid in page.evaluate('window.__trial.receipts()'), sid
        page.evaluate('window.__trial.close()')
        order.append(sid)
    assert order == ['trial_s1', 'trial_s2', 'trial_s3'], order
    assert page.evaluate('window.__trial.available()') == []
    # Browser restart: receipts and the solved station save persist.
    page.close()
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_function('window.__ready')
    assert page.evaluate('window.__trial.receipts()') == order
    reopened = page.evaluate("window.__trial.open('trial_s3')")
    assert reopened['restored'] == 'ok' and reopened['solved'] is True, reopened
    assert not errors, errors
    browser.close()
print(f"{engine}: PASS R04.43 trials: factory engine package verified+staged+conformance ({r['conformance']['checks']} checks), Story-SDK journey played by taps {order}, receipts and save persisted across restart")
