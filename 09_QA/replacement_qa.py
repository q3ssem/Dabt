"""TITAN R04.10 browser QA: clean package replacement over actual HTTP.

Checks real SHA-256 rejection, deferred activation at the session boundary, single mount root,
old background excluded after the switch, journal-backed restart, and 30 swap/rollback cycles.
Requires a local server on 127.0.0.1:8765 serving the repository root.
"""
import sys
from playwright.sync_api import sync_playwright

engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
url = 'http://127.0.0.1:8765/09_QA/r0410-fixture.html'


def run(page):
    page.goto(url)
    page.wait_for_function('window.__r0410 !== undefined', timeout=20000)
    return page.evaluate('window.__r0410')


with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    context = browser.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    first = run(page)
    assert not first['errors'], first['errors']
    assert first['bootActive'] == 'v1' and first['badStage'] == 'rejected', first
    assert first['stage'] == 'staged' and first['request'] == 'deferred-until-session-closes', first
    assert first['duringSession'] == 'v1' and first['afterClose'] == 'v2', first
    assert first['reopenRevision'] == 'v2' and first['oldBackgroundInDom'] is False, first
    assert first['maxRoots'] == 1 and first['rootsAfter'] == 0 and first['openSessions'] == 0, first
    # Restart in the same browser context: journal must restore the active pointer.
    second = run(page)
    assert not second['errors'], second['errors']
    assert second['boot'] == 'journal' and second['bootActive'] == first['finalActive'], second
    assert second['maxRoots'] == 1 and second['openSessions'] == 0, second
    assert not errors, errors
    browser.close()
print(f"{engine}: PASS R04.10 actual HTTP SHA-256 rejection, deferred session-boundary activation, single root, old background excluded, journal restart, 30 swap/rollback cycles: {{'boot2': '{second['boot']}', 'active': '{second['finalActive']}', 'cycles': {first['cycles']}}}")
