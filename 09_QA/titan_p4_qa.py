"""TITAN R04.13/R04.14 browser QA (real shadow DOM, real CacheStorage).
Optional real-content check when the R03 tree is served under /r03/ (local evidence run)."""
import sys, json
from playwright.sync_api import sync_playwright
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    page = browser.new_page(viewport={'width': 430, 'height': 932})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/09_QA/titan-p4-fixture.html')
    page.wait_for_function('window.__p4 !== undefined', timeout=20000)
    r = page.evaluate('window.__p4')
    assert not r['errors'] and not errors, (r['errors'], errors)
    assert r['outsideColor'] == 'rgb(1, 2, 3)', r
    assert r['aColor'] == 'rgb(200, 0, 0)' and r['bColor'] == 'rgb(0, 0, 200)' and r['bStillWorks'] == 'rgb(0, 0, 200)', r
    assert r['pageBackground'] in ('rgba(0, 0, 0, 0)', 'transparent'), r
    assert r['faultState'] == 'FAULTED' and r['recoveryPanels'] == 1 and r['rootsLeft'] == 0, r
    assert r['install'] in ('installed', 'already-installed') and r['available'] is True and r['offlineBytes'] > 0, r
    browser.close()
print(f"{engine}: PASS R04.13 shadow isolation (no leak into page or sibling), fault boundary recovery, R04.14 CacheStorage verified install/read; real pz_aring: {json.dumps({k: r.get(k) for k in ('aringLint', 'aringTabBackground', 'aringTabBackgroundWithRootMapped')}, ensure_ascii=False)}")
