# G5 deep polish survey: per visible library puzzle — board element, repeated piece classes, interaction
# primitives (drag/svg/canvas/range/select), state classes, the engine's own instruction text. Input for the
# per-puzzle polish profiles. usage: g5_deep_survey.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json
from playwright.sync_api import sync_playwright
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/03_APPLICATION/'
ids = [p['id'] for p in json.load(open(root + '/03_APPLICATION/content/routes.json'))['puzzles'] if p['visibility'] == 'normal']
Q = r"""()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;if(!r)return null;const all=[...r.querySelectorAll('*')];
const cls={};for(const e of all)for(const c of e.classList)cls[c]=(cls[c]||0)+1;
const rep=Object.entries(cls).filter(([c,n])=>n>=4).sort((a,b)=>b[1]-a[1]).slice(0,10);
const vis=e=>e.getClientRects().length;const area=e=>{const b=e.getBoundingClientRect();return b.width*b.height};
const boards=all.filter(e=>vis(e)&&e.tagName!=='MAIN'&&e.tagName!=='SECTION'&&e.tagName!=='BODY').filter(e=>{const b=e.getBoundingClientRect();return b.width>220&&b.height>180&&e.children.length>=3}).sort((a,b)=>area(a)-area(b));
const b=boards[0];const sel=e=>e?e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].join('.'):''):null;
const txt=[...r.querySelectorAll('p,.instructions,.help,.intro,.rules,small,[role=status]')].filter(vis).map(e=>e.textContent.trim()).filter(t=>t.length>12).slice(0,3);
return {board:sel(b),boardKids:b?b.children.length:0,boardBox:b?[Math.round(b.getBoundingClientRect().width),Math.round(b.getBoundingClientRect().height)]:null,
 rep,drag:r.querySelectorAll('[draggable=true]').length,svg:r.querySelectorAll('svg').length,canvas:r.querySelectorAll('canvas').length,
 range:r.querySelectorAll('input[type=range]').length,select:r.querySelectorAll('select').length,inputs:r.querySelectorAll('input:not([type=range])').length,
 ptr:/pointerdown|pointermove/.test([...r.querySelectorAll('script')].map(s=>s.textContent).join('')),
 stateCls:Object.keys(cls).filter(c=>/sel|active|pick|chosen|on$|lit|done|ok|wrong|err|correct|hit|placed|drag|rot|lock/i.test(c)).slice(0,10),
 title:(r.querySelector('h1,h2')?.textContent||'').trim().slice(0,40),instr:txt,
 btn:[...r.querySelectorAll('button')].filter(vis).length}}"""
out = {}
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    pg = b.new_context(viewport={'width': 430, 'height': 932}, has_touch=True).new_page()
    for i in ids:
        pg.goto(base + 'index.html#puzzle/' + i); pg.wait_for_timeout(1300)
        if pg.locator('.cr-stage-gate').is_visible() and pg.locator('.cr-stage-tile').count():
            pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(1100)
        out[i] = pg.evaluate(Q)
    b.close()
json.dump(out, open(outp, 'w'), ensure_ascii=False, indent=0); print(len(out))
