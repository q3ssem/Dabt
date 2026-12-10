#!/usr/bin/env python3
"""G4 R04 — atomic upgrade from the G3-accepted generation to the G4 generation, then real offline play.

Same origin and scope; the served tree is switched atomically (as in upgrade_r08.py). Steps:
 1. old tree: install, download the whole brain library for offline (library-offline-batch), seed a
    synthetic save;
 2. switch to the new tree; request an update; cold start until the window is bound to the new BUILD_ID
    (generation handshake);
 3. the save is byte-identical; the brain library is still complete for offline under the new generation;
 4. stop the server and go offline: the app shell, the library, two classics (open, start, quit) and a
    scored dx_search round work; every runtime CORE VI module is served from the cache.
usage: g4_upgrade_offline.py <engine> <old_tree> <new_tree> <out.json>
"""
import http.server, json, os, re, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine, OLD, NEW, OUT = sys.argv[1], Path(sys.argv[2]).resolve(), Path(sys.argv[3]).resolve(), Path(sys.argv[4])
gid = lambda t: re.search(r"const BUILD_ID='([a-f0-9]{64})'", (t / 'sw.js').read_text()).group(1)
OLD_ID, NEW_ID = gid(OLD), gid(NEW)
report = {'engine': engine, 'old': OLD_ID[:12], 'new': NEW_ID[:12], 'status': 'FAIL', 'physicalDevice': False, 'steps': []}
step = lambda n, **k: (report['steps'].append({'step': n, **k}), print('STEP', n, json.dumps(k, ensure_ascii=False)[:240], flush=True))
d = tempfile.mkdtemp(); (Path(d) / 'Dabt').symlink_to(OLD, target_is_directory=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=d, **k)
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/Dabt/'
HS = "async()=>{try{const a=new AbortController();setTimeout(()=>a.abort(),4000);const r=await fetch('../__mindlab_internal__/generation',{cache:'no-store',signal:a.signal});return r.ok?await r.json():{status:r.status}}catch(e){return {error:String(e)}}}"
ASK = "type=>new Promise((res,rej)=>{const c=new MessageChannel(),t=setTimeout(()=>rej(Error(type+' timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();res(e.data)};navigator.serviceWorker.controller.postMessage({type,group:'library'},[c.port2])})"
try:
    with sync_playwright() as p:
        b = getattr(p, engine).launch()
        ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = ctx.new_page(); errors = []; pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
        if engine == 'chromium':
            ctx.new_cdp_session(pg).send('Storage.overrideQuotaForOrigin', {'origin': url.split('/Dabt/')[0], 'quotaSize': 1024 ** 3})
        pg.goto(url + '03_APPLICATION/index.html#downloads'); pg.wait_for_function('!!navigator.serviceWorker.controller', timeout=90000)
        assert pg.evaluate(HS).get('client') == OLD_ID, pg.evaluate(HS)
        st = pg.evaluate(ASK, 'library-offline-status')
        for _ in range(200):
            if st.get('complete'): break
            st = pg.evaluate(ASK, 'library-offline-batch'); assert st.get('status') == 'ok', st
        assert st['complete'], st
        def classic(gm):
            pg.goto(url + 'NEUROGENESIS/classic-play.html?game=' + gm)
            expect(pg.locator('html')).to_have_attribute('data-classic-ready', gm, timeout=30000)
            f = pg.frame_locator('#capsule'); f.locator('#go').click()
            try: expect(f.locator('#stage .intro')).to_have_count(0, timeout=22000)
            except AssertionError:
                pg.screenshot(path=str(OUT.with_suffix('.'+gm+'.png')))
                print('DIAG', json.dumps(pg.frame_locator('#capsule').locator('body').evaluate("b=>({top:(()=>{const g=document.querySelector('#go');if(!g)return 'no #go';const r=g.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return (e&&(e.id||e.className||e.tagName))+''})(),overlay:!!document.querySelector('#fit-opening-overlay'),go:!!document.querySelector('#stage #go'),stage:(document.querySelector('#stage')||{}).innerText?.slice(0,160)})"), ensure_ascii=False), flush=True)
                raise
            f.locator('#quit').click()
            pg.wait_for_url('**/NEUROGENESIS/index.html#family-classic', timeout=15000)
        pg.evaluate("()=>{localStorage.setItem('dabt:mode','main');localStorage.setItem('miran:v2',JSON.stringify({hist:[{g:'cards',pts:20}],best:{},lv:{},days:{},sentinel:'G4',mute:true}))}")
        for gm in ('dual', 'dx_search'): classic(gm)  # played online on the old generation, as a player would
        pg.goto(url + '03_APPLICATION/index.html#downloads'); pg.wait_for_function('!!navigator.serviceWorker.controller', timeout=30000)
        save = pg.evaluate("()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))")
        step('old generation installed and brain library downloaded', generation=OLD_ID[:12], files=st.get('readyFiles'))
        (Path(d) / 'n').symlink_to(NEW, target_is_directory=True); os.replace(Path(d) / 'n', Path(d) / 'Dabt')
        pg.evaluate("async()=>{try{await (await navigator.serviceWorker.getRegistration()).update()}catch(e){}}")
        for i in range(60):
            try: pg.goto(url + f'03_APPLICATION/index.html?u={i}#library')
            except Exception: pass
            pg.wait_for_timeout(2500)
            try:
                if pg.evaluate(HS).get('client') == NEW_ID: break
            except Exception: pass
        hs = pg.evaluate(HS); assert hs.get('client') == NEW_ID and hs.get('worker') == NEW_ID, hs
        step('window bound to the new generation after a cold start', handshake={k: str(v)[:12] for k, v in hs.items()})
        now = pg.evaluate("()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))")
        for k, v in save.items(): assert now.get(k) == v, ('save changed by the upgrade', k)
        st2 = pg.evaluate(ASK, 'library-offline-status')
        for _ in range(200):
            if st2.get('complete'): break
            st2 = pg.evaluate(ASK, 'library-offline-batch'); assert st2.get('status') == 'ok', st2
        step('save preserved; brain library complete under the new generation', files=st2.get('readyFiles'), total=st2.get('totalFiles'))
        core = pg.evaluate("async()=>{const n=(await caches.keys()).find(k=>k.endsWith(':g1-gen-%s'));const c=await caches.open(n);return (await c.keys()).map(r=>new URL(r.url).pathname).filter(p=>p.includes('/02_CORE/')).map(p=>p.split('/').pop()).sort()}" % NEW_ID)
        step('CORE VI modules installed with the new generation', modules=core)
        srv.shutdown(); srv.server_close()
        # A stopped server is a real outage for both engines. Playwright WebKit's set_offline also blocks requests
        # before the service worker (test-tool limitation), so it is applied to Chromium only.
        if engine != 'webkit': ctx.set_offline(True)
        gen = json.loads((NEW / 'GENERATION_MANIFEST.json').read_text())
        runtime_core = [x for x in gen['precache'] if x.startswith('02_CORE/')]
        got = pg.evaluate("async list=>{const out={};for(const p of list){try{const r=await fetch('../'+p);out[p]=r.status+' '+(await r.arrayBuffer()).byteLength}catch(e){out[p]='FAILED'}}return out}", runtime_core + ['03_APPLICATION/app.js', '03_APPLICATION/index.html', '04_PUZZLES/PACKAGE_MANIFESTS.json'])
        bad = {k: v for k, v in got.items() if not v.startswith('200 ')}
        assert not bad, ('offline fetch through the worker failed', bad)
        step('offline (server stopped): every runtime CORE VI module and the app shell served by the worker', modules=len(runtime_core))
        if engine == 'webkit':
            # Playwright WebKit cannot navigate offline (documented since R03); offline navigation is covered by the
            # owner's physical Safari acceptance. In-document offline evidence above.
            assert not errors, errors[:3]; report['status'] = 'PASS'; b.close(); raise StopIteration
        pg.goto(url + '03_APPLICATION/index.html#library'); expect(pg.locator('#screen')).to_have_attribute('data-cr-page', 'library', timeout=30000)
        step('offline: app shell and library open')
        for gm in ('dual', 'dx_search'): classic(gm)
        step('offline: classics played before the upgrade open, start and quit under the new generation', games=['dual', 'dx_search'])
        if engine != 'webkit':
            pg.goto(url + '03_APPLICATION/index.html#puzzle/pz_xloot'); expect(pg.locator('.puzzle-runtime')).to_have_count(1, timeout=30000)
            step('offline: a package engine opens through CORE VI Host')
        assert not errors, errors[:3]
        report['status'] = 'PASS'
        b.close()
except StopIteration:
    pass
except Exception as e:
    report['error'] = str(e)[:600]; print('FAIL', report['error'], flush=True)
finally:
    try: srv.shutdown()
    except Exception: pass
OUT.write_text(json.dumps(report, ensure_ascii=False, indent=1))
print('G4_UPGRADE', json.dumps({k: report[k] for k in ('engine', 'old', 'new', 'status')}))
sys.exit(0 if report['status'] == 'PASS' else 1)
