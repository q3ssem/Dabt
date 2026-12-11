# MINDLAB VI audit corrections: reproduce / verify the layout defects with geometry, at 430x932 DPR 3.
# usage: capture.py <tree> <engine> <outdir> <tag>
import http.server, threading, sys, functools, json
from playwright.sync_api import sync_playwright
root, engine, out, tag = sys.argv[1:5]
SEEN = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def do_GET(self):
        SEEN.append(self.path.split('?')[0]); super().do_GET()
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
SR = "(()=>{const h=document.querySelector('.puzzle-runtime');return h&&h.shadowRoot||document})()"
OVER = "(a,b)=>{const x=Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)),y=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));return Math.round(x*y)}"
CHECKS = {
 'pz_tmap': f"""()=>{{const r={SR};const t=r.querySelector('#instructions').getBoundingClientRect();const o={OVER};
   const bs=[...r.querySelectorAll('nav button')].map(b=>b.getBoundingClientRect());
   return {{overlapPx:bs.reduce((n,b)=>n+o(t,b),0),textBottom:Math.round(t.bottom),buttonsTop:Math.round(Math.min(...bs.map(b=>b.top)))}}}}""",
 'pz_lock': f"""()=>{{const r={SR};const t=r.querySelector('.rule').getBoundingClientRect();const o={OVER};
   const bs=[...r.querySelectorAll('.tools button')].map(b=>b.getBoundingClientRect());
   return {{overlapPx:bs.reduce((n,b)=>n+o(t,b),0),textBottom:Math.round(t.bottom),buttonsTop:Math.round(Math.min(...bs.map(b=>b.top)))}}}}""",
 'pz_laser': f"""()=>{{const r={SR};const o={OVER};const c=r.querySelector('.conditions').getBoundingClientRect();
   const src=[...r.querySelectorAll('.classic-source img')].map(i=>i.getBoundingClientRect());
   const mir=[...r.querySelectorAll('.classic-mirror')].map(b=>b.getBoundingClientRect());
   return {{emitterMinLeft:Math.round(Math.min(...src.map(b=>b.left))),emitterMaxRight:Math.round(Math.max(...src.map(b=>b.right))),viewport:innerWidth,
     emitterOverConditionsPx:src.reduce((n,b)=>n+o(c,b),0),minMirrorTouch:Math.round(Math.min(...mir.map(b=>Math.min(b.width,b.height))))}}}}""",
 'pz_acity': f"""()=>{{const r={SR};const bs=[...r.querySelectorAll('footer button')].map(b=>b.getBoundingClientRect());
   return {{footerBottom:Math.round(Math.max(...bs.map(b=>b.bottom))),viewport:innerHeight,visibleWithoutScroll:bs.every(b=>b.bottom<=innerHeight&&b.top>=0),
     minTouch:Math.round(Math.min(...bs.map(b=>Math.min(b.width,b.height))))}}}}""",
}
METER = """()=>{const m=[...document.querySelectorAll('#screen *')].find(e=>/MB من/.test(e.textContent)&&e.children.length<=8&&/ملف/.test(e.textContent)&&e.textContent.length<90);
 if(!m)return {found:false};const txt=m.textContent;const parts=[];
 for(const q of [txt.match(/[\\d.]+ MB/g)[0],txt.match(/[\\d.]+ MB/g)[1],txt.match(/\\d+ \\/ \\d+/)[0],txt.match(/\\d+%/)[0]]){
  const walker=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);let full='',nodes=[];while(walker.nextNode()){nodes.push([walker.currentNode,full.length]);full+=walker.currentNode.data}
  const at=full.indexOf(q),end=at+q.length,range=document.createRange();
  for(const [n,off] of nodes){if(at>=off&&at<=off+n.data.length)range.setStart(n,at-off);if(end>=off&&end<=off+n.data.length){range.setEnd(n,end-off);break}}
  const rects=[...range.getClientRects()].filter(r=>r.width>0);parts.push({q,rects:rects.length,x:Math.round(rects[0]?.right??0)})}
 // in an RTL line each quantity must stay one visual run, and they must appear right-to-left in reading order
 const order=parts.every((p,i)=>i===0||p.x<parts[i-1].x);
 return {found:true,text:txt,parts,isolated:parts.every(p=>p.rects===1),readingOrder:order}}"""
res = {}
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    def ctx():
        return b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
    for pid, js in CHECKS.items():
        c = ctx(); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
        pg.goto(base + '03_APPLICATION/index.html#puzzle/' + pid); pg.wait_for_timeout(3000)
        if pg.locator('.cr-stage-tile').count():
            pg.locator('.cr-stage-tile').first.click(); pg.wait_for_timeout(2500)
        r = pg.evaluate(js); r['pageErrors'] = errs
        pg.screenshot(path=f'{out}/{tag}_{engine}_{pid}.png'); res[pid] = r; c.close()
    c = ctx(); pg = c.new_page(); pg.goto(base + '03_APPLICATION/index.html#home')
    pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=60000)
    pg.goto(base + '03_APPLICATION/index.html#downloads'); pg.wait_for_timeout(1500)
    if not pg.evaluate("[...document.querySelectorAll('#screen p')].some(e=>/ MB من /.test(e.textContent))"):
        pg.get_by_role('button', name='فحص الملفات').first.click()
    try: pg.wait_for_function("[...document.querySelectorAll('#screen p')].some(e=>/ MB من /.test(e.textContent))", timeout=60000)
    except Exception: pass
    pg.wait_for_timeout(500)
    res['downloads'] = pg.evaluate(METER); pg.screenshot(path=f'{out}/{tag}_{engine}_downloads.png'); c.close()
    for path in ('NEUROGENESIS/index.html', 'ATHRAN/regenesis/index.html', 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'):
        c = ctx(); pg = c.new_page(); miss = []; SEEN.clear()
        pg.on('response', lambda r: miss.append(r.url.split(base)[-1]) if r.status == 404 else None)
        pg.goto(base + path); pg.wait_for_timeout(2500)
        pg.wait_for_timeout(1500)
        res['favicon ' + path] = {'favicon404': [u for u in miss if 'favicon' in u], 'faviconRequestedFromServer': [u for u in SEEN if 'favicon' in u], 'icon': pg.evaluate("document.querySelector('link[rel~=icon]')?.getAttribute('href')??null")}
        c.close()
    b.close()
    if engine == 'chromium':  # only a full (non headless-shell) Chromium requests /favicon.ico by itself
        fb = p.chromium.launch(channel='chromium')
        for path in ('NEUROGENESIS/index.html', 'ATHRAN/regenesis/index.html', 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'):
            c = fb.new_context(viewport={'width': 430, 'height': 932}); pg = c.new_page(); SEEN.clear()
            pg.goto(base + path); pg.wait_for_timeout(2500)
            res['favicon ' + path]['fullChromiumFaviconRequests'] = [u for u in SEEN if 'favicon' in u or 'app-icon' in u]
            c.close()
        fb.close()
json.dump(res, open(f'{out}/{tag}_{engine}_geometry.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False))
