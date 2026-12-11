# Touch / select / move in the puzzles whose layout changed (pz_tmap, pz_lock, pz_laser, pz_acity), with real
# touch taps (Playwright touchscreen at element centres, so a control covered by another element would not
# receive the tap). Laser: every mirror combination is tried by taps until stage 1 is solved, then the
# completion survives a reload (save). usage: interact.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json, itertools
from playwright.sync_api import sync_playwright
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html#puzzle/'
SR = "document.querySelector('.puzzle-runtime').shadowRoot"
res = {}
def tap(pg, sel, i=0):
    """Tap the centre of the i-th match and report which element actually received it."""
    box = pg.evaluate(f"([s,i])=>{{const e={SR}.querySelectorAll(s)[i];e.scrollIntoView({{block:'center'}});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}}", [sel, i])
    hit = pg.evaluate(f"([x,y,s,i])=>{{const t={SR}.elementFromPoint(x,y);const e={SR}.querySelectorAll(s)[i];return !!t&&(t===e||e.contains(t))}}", [box[0], box[1], sel, i])
    pg.touchscreen.tap(box[0], box[1]); pg.wait_for_timeout(180)
    return hit
def open_(pg, pid):
    pg.goto(base + pid); pg.wait_for_timeout(2500)
    if pg.locator('.cr-stage-tile').count():
        pg.locator('.cr-stage-tile').first.click(); pg.wait_for_timeout(2000)
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
    # pz_tmap: select the false clue (toggle), tap a map cell, hint, reset
    open_(pg, 'pz_tmap'); r = {}
    r['clueHit'] = tap(pg, '.clues button', 0)
    r['clueSelected'] = pg.evaluate(f"{SR}.querySelectorAll('.clues button')[0].getAttribute('aria-pressed')")
    before = pg.evaluate(f"{SR}.querySelector('#board').innerHTML.length")
    r['cellHit'] = tap(pg, '.map-grid .cell', 24); r['boardChanged'] = pg.evaluate(f"{SR}.querySelector('#board').innerHTML.length") != before
    r['hintHit'] = tap(pg, 'nav button#hint'); r['resetHit'] = tap(pg, 'nav button#reset')
    r['afterReset'] = pg.evaluate(f"{SR}.querySelectorAll('.clues button')[0].getAttribute('aria-pressed')")
    res['pz_tmap'] = r
    # pz_lock: enter digits on the pad, erase, tools respond
    open_(pg, 'pz_lock'); r = {}
    code = lambda: pg.evaluate(f"{SR}.querySelector('.code').textContent")
    c0 = code(); r['digitHit'] = tap(pg, '[data-test=digit1]'); tap(pg, '[data-test=digit2]')
    r['codeChanged'] = code() != c0; r['code'] = code()
    r['eraseHit'] = tap(pg, '[data-test=erase]'); r['afterErase'] = code()
    r['toolsHit'] = [tap(pg, '.tools button', i) for i in range(2)]
    res['pz_lock'] = r
    # pz_laser: rotate mirrors by taps until stage 1 is solved; then reload and check the completion persists
    open_(pg, 'pz_laser'); r = {'hits': [], 'solved': False}
    n = pg.evaluate(f"{SR}.querySelectorAll('.classic-mirror').length")
    status = lambda: pg.evaluate(f"{SR}.querySelector('.status').textContent")
    tries = 0
    for combo in itertools.product([0, 1], repeat=n):
        tries += 1
        cur = pg.evaluate(f"[...{SR}.querySelectorAll('.classic-mirror img')].map(i=>i.style.transform.includes('45deg)')&&!i.style.transform.includes('-45')?1:0)")
        for i, (want, have) in enumerate(zip(combo, cur)):
            if want != have: r['hits'].append(tap(pg, '.classic-mirror', i))
        if 'تم حل' in status(): r['solved'] = True; break
    r['tries'] = tries; r['allTapsReachedMirror'] = all(r['hits']); r['hits'] = len(r['hits'])
    pg.reload(); pg.wait_for_timeout(2500)
    r['completedTileAfterReload'] = pg.evaluate("[...document.querySelectorAll('.cr-stage-tile')].slice(0,1).map(t=>t.textContent+'|'+t.getAttribute('aria-label')+'|'+t.className)")
    r['metaAfterReload'] = pg.evaluate("document.querySelector('.cr-stage-meta')?.textContent??null")
    res['pz_laser'] = r
    # pz_acity: select creatures by touch, hint, test the hypothesis, reset
    open_(pg, 'pz_acity'); r = {}
    detail = lambda: pg.evaluate(f"{SR}.querySelector('.city-detail').textContent")
    d0 = detail(); r['nodeHit'] = tap(pg, '.city-node', 3); r['detailChanged'] = detail() != d0
    r['hintHit'] = tap(pg, 'footer #hint'); r['hintFeedback'] = pg.evaluate(f"{SR}.querySelector('#feedback').textContent")[:60]
    r['resetHit'] = tap(pg, 'footer #reset'); tap(pg, '.city-node', 3)
    r['checkHit'] = tap(pg, 'footer #check'); r['feedback'] = pg.evaluate(f"{SR}.querySelector('#feedback').textContent")[:80]
    res['pz_acity'] = r
    res['pageErrors'] = errs
    b.close()
json.dump(res, open(outp, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False))
