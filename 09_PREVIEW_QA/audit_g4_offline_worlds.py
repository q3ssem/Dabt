# MINDLAB VI audit defect 6: world shells opened before / after their pack is downloaded.
#   A) offline, pack not downloaded  -> a clear message (panel) with the download centre, retry and home
#   B) online,  pack not downloaded  -> the world loads normally from the network (no panel)
#   C) offline, pack downloaded       -> the world works offline (no panel) [Seven Seas, the smallest pack]
#   D) a non-precached world page opened offline -> the worker's offline-missing page (not "update in progress")
# Chromium: browser offline; WebKit: the server goes away (WebKit refuses requests before the worker).
import http.server, threading, sys, functools, json
from playwright.sync_api import sync_playwright
root, engine, out, tag = sys.argv[1:5]
DOWN = [False]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def do_GET(self):
        if DOWN[0]: self.close_connection = True; return
        super().do_GET()
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
PAGES = [('athran', 'ATHRAN/regenesis/index.html'), ('brain', 'NEUROGENESIS/index.html'), ('seas', 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html')]
ASK = "([type,group])=>new Promise((res,rej)=>{const c=new MessageChannel(),t=setTimeout(()=>rej(Error(type+' timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();res(e.data)};navigator.serviceWorker.controller.postMessage({type,group},[c.port2])})"
STATE = """()=>{const p=document.querySelector('.mindlab-world-offline');const r=p?.getBoundingClientRect();
 return {guard:document.documentElement.dataset.worldGuard??null,panel:!!p&&r.width>=400&&r.height>=900,
  links:p?[...p.querySelectorAll('a,button')].map(a=>[a.textContent,a.getAttribute('href'),Math.round(a.getBoundingClientRect().height)]):[],
  text:document.body.innerText.slice(0,160)}}"""
res = {}
def offline(ctx, on):
    DOWN[0] = on and engine == 'webkit'
    if engine != 'webkit': ctx.set_offline(on)
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    def fresh():
        c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
        pg = c.new_page(); pg.goto(base + '03_APPLICATION/index.html#home')
        pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=60000); pg.wait_for_timeout(1000)
        return c, pg
    for key, path in PAGES:
        for mode in ('A-offline-missing', 'B-online-missing'):
            c, pg = fresh(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
            offline(c, mode.startswith('A'))
            try: pg.goto(base + path, timeout=20000)
            except Exception as ex: errs.append('goto ' + str(ex)[:80])
            try: pg.wait_for_function("document.documentElement.dataset.worldGuard", timeout=15000)
            except Exception: pass
            pg.wait_for_timeout(1200)
            st = pg.evaluate(STATE); st['pageErrors'] = errs
            pg.screenshot(path=f'{out}/{tag}_{engine}_{key}_{mode}.png'); res[f'{key} {mode}'] = st
            offline(c, False); c.close()
    # C: Seven Seas pack downloaded, then offline
    c, pg = fresh()
    st = pg.evaluate(ASK, ['library-offline-status', 'seas'])
    for _ in range(300):
        if st.get('complete'): break
        st = pg.evaluate(ASK, ['library-offline-batch', 'seas']); assert st.get('status') == 'ok', st
    offline(c, True); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
    pg.goto(base + PAGES[2][1]); pg.wait_for_function("document.documentElement.dataset.worldGuard", timeout=15000); pg.wait_for_timeout(2500)
    st2 = pg.evaluate(STATE); st2['downloadComplete'] = st.get('complete'); st2['pageErrors'] = errs
    st2['stations'] = pg.evaluate("document.querySelectorAll('a[href*=station], button[data-station], [data-station]').length")
    pg.screenshot(path=f'{out}/{tag}_{engine}_seas_C-offline-downloaded.png'); res['seas C-offline-downloaded'] = st2
    # D: a world page that is not part of the boot generation, offline
    pg.goto(base + 'NEUROGENESIS/classic-play.html?game=dual'); pg.wait_for_timeout(1500)
    res['D classic-play offline'] = {'text': pg.evaluate("document.body.innerText.slice(0,200)"), 'links': pg.evaluate("[...document.querySelectorAll('a')].map(a=>a.textContent)")}
    pg.screenshot(path=f'{out}/{tag}_{engine}_D_classic_offline.png')
    offline(c, False); c.close(); b.close()
json.dump(res, open(f'{out}/{tag}_{engine}_offline_worlds.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False, indent=1))
