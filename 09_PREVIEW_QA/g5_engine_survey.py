# G5 polish survey: for every visible library puzzle, the controls the engine itself draws (text, label,
# data-action, size), the board surface colours, and touch-action — the input for the adaptive dock and the
# wash/board reconciliation. usage: g5_engine_survey.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json
from playwright.sync_api import sync_playwright
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/03_APPLICATION/'
routes = json.load(open(root + '/03_APPLICATION/content/routes.json'))
ids = [p['id'] for p in routes['puzzles'] if p['visibility'] == 'normal']
SURVEY = """()=>{const h=document.querySelector('.puzzle-runtime');const r=h?.shadowRoot;if(!r)return null;
 const bs=[...r.querySelectorAll('button,[role=button]')].filter(b=>b.getClientRects().length);
 const bg=e=>{if(!e)return null;const c=getComputedStyle(e);return c.backgroundImage!=='none'?'image':c.backgroundColor};
 const top=[...r.children].filter(e=>e.tagName!=='STYLE'&&e.tagName!=='LINK');
 const big=[...r.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width>300&&b.height>300}).slice(0,4);
 return {buttons:bs.map(b=>{const q=b.getBoundingClientRect();return {t:(b.textContent||'').trim().slice(0,24),a:b.getAttribute('aria-label')||'',d:b.dataset.action||b.dataset.test||'',c:(b.className||'').toString().slice(0,40),w:Math.round(q.width),h:Math.round(q.height)}}),
  surfaces:big.map(e=>[e.tagName+'.'+(e.className||'').toString().slice(0,24),bg(e)]),top:top.map(e=>[e.tagName,bg(e)]),
  touchAction:[...new Set([...r.querySelectorAll('*')].map(e=>getComputedStyle(e).touchAction))].slice(0,5)}}"""
out = {}
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    pg = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True).new_page()
    for i in ids:
        pg.goto(base + 'index.html#puzzle/' + i); pg.wait_for_timeout(1400)
        if pg.locator('.cr-stage-tile').count() and pg.locator('.cr-stage-gate').is_visible():
            pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(1200)
        out[i] = pg.evaluate(SURVEY)
    b.close()
json.dump(out, open(outp, 'w'), ensure_ascii=False, indent=0)
print(len(out))
