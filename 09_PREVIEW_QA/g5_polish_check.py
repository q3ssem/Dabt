# G5 polish verification: per visible puzzle, which engine controls received W05 art (data-g5-ctrl), page errors,
# and a capture of the board on its reconciled surface. usage: g5_polish_check.py <tree> <engine> <outdir>
import http.server, threading, sys, functools, json, os
from playwright.sync_api import sync_playwright
root, engine, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/03_APPLICATION/'
routes = json.load(open(root + '/03_APPLICATION/content/routes.json'))
ids = [p['id'] for p in routes['puzzles'] if p['visibility'] == 'normal']
Q = """()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;if(!r)return null;const t={};
for(const b of r.querySelectorAll('[data-g5-ctrl]'))t[b.dataset.g5Ctrl]=(t[b.dataset.g5Ctrl]||0)+1;
const cand=[...r.querySelectorAll('button')].filter(b=>/^(تلميح|تراجع|إعادة|إعادة البدء|من جديد|تحقّق|تحقق)$/.test((b.getAttribute('aria-label')||b.textContent||'').trim())&&!b.dataset.g5Ctrl).length;
return {tagged:t,untagged:cand}}"""
res = {}; errs = []
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    pg = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, has_touch=True).new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    for i in ids:
        pg.goto(base + 'index.html#puzzle/' + i); pg.wait_for_timeout(1400)
        if pg.locator('.cr-stage-gate').is_visible() and pg.locator('.cr-stage-tile').count():
            pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(1200)
        res[i] = pg.evaluate(Q)
        pg.screenshot(path=f'{out}/{i}.jpg', type='jpeg', quality=60)
    b.close()
json.dump({'puzzles': res, 'pageerrors': errs}, open(out + '/polish.json', 'w'), ensure_ascii=False, indent=0)
print(len(res), 'errors', len(errs), 'untagged', sum((v or {}).get('untagged', 0) for v in res.values()),
      'tagged', sum(sum((v or {}).get('tagged', {}).values()) for v in res.values()))
