"""G0 — retired puzzle 055 (pz_soko): player progress records are never deleted or changed by the application.
A realistic 055 save envelope and progress entry are planted, then the app is used normally (library, settings,
self-check panel, several puzzles, brain menu, reload twice). Every mindlab6:*soko* key must be byte-identical.
QA only. Usage: save_protection_055.py <chromium|webkit> <base_url>"""
import json, sys
from playwright.sync_api import sync_playwright
ENG, B = sys.argv[1], sys.argv[2].rstrip('/')
SAVE = json.dumps({"schemaVersion": 1, "id": "pz_soko", "version": "warehouse-r02-1", "state": {"schema": 2, "stageId": "pz_soko-07",
       "stages": {"pz_soko-01": {"solved": True, "moves": 31}, "pz_soko-07": {"player": [3, 4], "boxes": [[2, 2], [4, 3]], "pushes": 12}}}, "pendingCompletion": False}, separators=(',', ':'))
KEYS = """()=>Object.fromEntries(Object.keys(localStorage).filter(k=>/soko/i.test(k)).sort().map(k=>[k,localStorage.getItem(k)]))"""
with sync_playwright() as p:
    br = getattr(p, ENG).launch(); pg = br.new_context(viewport={'width': 430, 'height': 932}).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto(B + '/03_APPLICATION/index.html#library'); pg.wait_for_timeout(1500)
    pg.evaluate("v=>{localStorage.setItem('mindlab6:pz_soko',v);localStorage.setItem('mindlab6:pz_soko:quarantine:example','legacy-bytes')}", SAVE)
    before = pg.evaluate(KEYS)
    steps = ['#library', '#settings', '#puzzle/pz_rush', '#library', '#puzzle/pz_xloot', '#library', '#puzzle/pz_binary', '#settings']
    for h in steps:
        pg.evaluate("h=>location.hash=h", h); pg.wait_for_timeout(1800)
    try:  # open the self-check / maintenance section if present (CRYSTAL runs the check when opened)
        pg.locator('details.cr-diagnostics > summary').first.click(timeout=3000); pg.wait_for_timeout(2500)
    except Exception: pass
    for u in ['/NEUROGENESIS/index.html', '/index.html', '/03_APPLICATION/index.html#library']:
        pg.goto(B + u); pg.wait_for_timeout(1500)
    pg.reload(); pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(1500)
    after = pg.evaluate(KEYS)
    br.close()
ok = before == after and len(before) == 2
print(json.dumps({'engine': ENG, 'keys_before': list(before), 'identical_after_use': before == after, 'pageErrors': errs[:3]}, ensure_ascii=False))
print(ENG, 'PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
