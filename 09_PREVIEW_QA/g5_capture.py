# G5 before/after screens at the reference device (430x932 CSS px, DPR 3, RTL, touch).
# usage: g5_capture.py <tree> <engine> <outdir> <tag>
import http.server, threading, sys, functools, json, os
from playwright.sync_api import sync_playwright
root, engine, out, tag = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
SHOTS = [
    ('home', '03_APPLICATION/index.html#home', None),
    ('library', '03_APPLICATION/index.html#library', None),
    ('stagegate_laser', '03_APPLICATION/index.html#puzzle/pz_laser', 'gate'),
    ('play_laser', '03_APPLICATION/index.html#puzzle/pz_laser', 'play'),
    ('play_xloot', '03_APPLICATION/index.html#puzzle/pz_xloot', 'plain'),
    ('brain', 'NEUROGENESIS/index.html', None),
    ('worlds', 'index.html?worlds=1', None),
]
res = {}
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    for name, url, mode in SHOTS:
        pg.goto(base + url); pg.wait_for_timeout(2600)
        if mode == 'play' and pg.locator('.cr-stage-tile').count():
            pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(1800)
        pg.screenshot(path=f'{out}/{tag}_{engine}_{name}.jpg', type='jpeg', quality=80)
        res[name] = pg.evaluate("""()=>({h:document.documentElement.scrollHeight,imgs:[...document.images].filter(i=>i.complete&&i.naturalWidth).map(i=>i.currentSrc.split('/').pop()).slice(0,12),
          bg:getComputedStyle(document.body).backgroundImage.slice(0,120)})""")
    res['pageErrors'] = errs
    b.close()
json.dump(res, open(f'{out}/{tag}_{engine}.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False)[:1500])
