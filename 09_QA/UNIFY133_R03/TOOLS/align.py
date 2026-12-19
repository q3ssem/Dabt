"""Alignment check: open puzzle, screenshot, count text elements overflowing their own box or the board.
Usage: align.py ROOT OUT BROWSER W H"""
import sys, json, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
ROOT, OUT, B, W, H = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
os.makedirs(OUT, exist_ok=True)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hd, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
PZ = {'P28': ('pz_xcave', '[data-action^="pick:"]'), 'P49': ('pz_zthrone', None), 'P54': ('pz_pjail', None),
      'P66': ('pz_aswarm', None), 'P70': ('pz_aherd', None), 'P74': ('pz_asong', None)}
MEASURE = """()=>{const r=document.querySelector('.puzzle-runtime');const s=r.shadowRoot||r;const out=[];
 const walk=n=>{for(const e of n.querySelectorAll('*')){if(e.shadowRoot)walk(e.shadowRoot);
  const t=[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim());if(!t)continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;
  const b=e.getBoundingClientRect();if(!b.width)continue;
  if(e.scrollWidth>e.clientWidth+2&&cs.overflowX!=='auto'&&cs.overflowX!=='scroll'&&e.clientWidth>0)out.push({kind:'text-overflow',tag:e.tagName,cls:e.className&&String(e.className).slice(0,40),text:e.textContent.trim().slice(0,30),sw:e.scrollWidth,cw:e.clientWidth});
  if(b.right>innerWidth+1||b.left<-1)out.push({kind:'off-screen',tag:e.tagName,text:e.textContent.trim().slice(0,30),l:Math.round(b.left),r:Math.round(b.right)});}};
 walk(s);return {issues:out,docScroll:document.documentElement.scrollWidth>innerWidth}}"""
res = {'browser': B, 'viewport': [W, H]}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--no-sandbox']) if B == 'chromium' else p.webkit.launch()
    ctx = br.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=(B == 'chromium'), has_touch=True, service_workers='block')
    errs = []
    for pid, (rt, act) in PZ.items():
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(rt + ':' + str(e)[:150]))
        try:
            pg.goto(BASE + '#puzzle/' + rt); pg.wait_for_timeout(2200)
            t = pg.locator('.cr-stage-gate [data-resume=true], .cr-stage-gate .cr-stage-tile:not([disabled])')
            if t.count() and t.first.is_visible(): t.first.tap(); pg.wait_for_timeout(1200)
            pg.locator('.puzzle-runtime').first.wait_for(timeout=20000); pg.wait_for_timeout(900)
            if act: pg.locator('.puzzle-runtime').locator(act).first.tap(); pg.wait_for_timeout(400)
            m = pg.evaluate(MEASURE)
            pg.screenshot(path=f'{OUT}/{pid}_{B}_{W}.jpg', type='jpeg', quality=65, full_page=True)
            res[pid] = {'issues': m['issues'][:8], 'issue_count': len(m['issues']), 'page_hscroll': m['docScroll']}
        except Exception as e:
            res[pid] = {'error': str(e)[:200]}
        pg.close()
    res['errors'] = errs
    br.close()
json.dump(res, open(f'{OUT}/align_{B}_{W}.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: (v if not isinstance(v, dict) else {'n': v.get('issue_count'), 'h': v.get('page_hscroll'), 'e': v.get('error')}) for k, v in res.items()}, ensure_ascii=False))
