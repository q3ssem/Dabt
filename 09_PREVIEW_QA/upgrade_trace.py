"""G0-T3 — forensic trace of a same-origin upgrade (QA only; the application is not modified).

The previously published tree and the current tree are served at the SAME origin and scope. The test HTTP server
tags every response with X-ML-Tree (old|new) and X-ML-Seq. Those headers travel into Cache Storage with the response,
so every byte the page receives after the upgrade can be traced to the tree it came from. The server also logs every
request it receives (path, tree, time). The page side records service-worker lifecycle events and a cache/registration
timeline. Nothing here changes application or service-worker code.

Usage: upgrade_trace.py <chromium|webkit> <old_tree_dir> <out_dir> [puzzle_id=pz_xloot] [probe_delay_ms=0]
Env: TRACE_NO_RESPONSE_LISTENER=1 run without the Playwright response observer; TRACE_FAST=1 open the puzzle as soon as the library shows; TRACE_MIDINSTALL=1 reload while the new worker installs.
Exit 0 = the puzzle opened after the upgrade; 1 = it failed (the trace is written either way).
"""
import http.server, json, os, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

engine, old = sys.argv[1], Path(sys.argv[2]).resolve()
out = Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
pid = sys.argv[4] if len(sys.argv) > 4 else 'pz_xloot'
probe_delay = int(sys.argv[5]) if len(sys.argv) > 5 else 0
new = Path(__file__).resolve().parents[1]
T0 = time.time()
ms = lambda: int((time.time() - T0) * 1000)
SERVER_LOG, CURRENT = [], {'tree': 'old'}
seq = [0]

with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    (root / 'Dabt').symlink_to(old, target_is_directory=True)

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw): super().__init__(*a, directory=directory, **kw)
        def end_headers(self):
            seq[0] += 1
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-ML-Tree', CURRENT['tree'])
            self.send_header('X-ML-Seq', str(seq[0]))
            self.send_header('Access-Control-Expose-Headers', 'X-ML-Tree, X-ML-Seq')
            super().end_headers()
        def do_GET(self):
            if 'If-Modified-Since' in self.headers: del self.headers['If-Modified-Since']
            SERVER_LOG.append({'t': ms(), 'path': self.path.split('?')[0].replace('/Dabt/', '/'), 'q': '?' in self.path,
                               'tree': CURRENT['tree'], 'sw_script': self.headers.get('Service-Worker') == 'script'})
            super().do_GET()
        def log_message(self, *a): pass

    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/Dabt/'
    trace = {'engine': engine, 'old': str(old), 'new': str(new), 'puzzle': pid, 'events': [], 'timeline': [], 'responses': [], 'failed': []}
    ev = lambda kind, **kw: trace['events'].append({'t': ms(), 'kind': kind, **kw})
    SNAP = """async()=>{const r=await navigator.serviceWorker.getRegistration();const st=w=>w?w.state:null;
      const keys=(await caches.keys()).map(k=>k.split(':').pop().replace(/^crystal-iii-smart-preload-r03-5-storage-r04-2-/,''));
      return {controller:!!navigator.serviceWorker.controller,active:st(r&&r.active),waiting:st(r&&r.waiting),installing:st(r&&r.installing),caches:keys}}"""
    ok = False
    with sync_playwright() as p:
        browser = getattr(p, engine).launch()
        ctx = browser.new_context(viewport={'width': 430, 'height': 932}, has_touch=True, is_mobile=True, **({'device_scale_factor': float(os.environ['TRACE_DSF'])} if os.environ.get('TRACE_DSF') else {}))
        page = ctx.new_page()
        page.on('console', lambda m: ev('console', type=m.type, text=m.text[:400]) if m.type in ('error', 'warning') else None)
        page.on('requestfailed', lambda r: trace['failed'].append({'t': ms(), 'url': r.url.split('/Dabt/')[-1], 'type': r.resource_type, 'err': r.failure}))
        def on_resp(r):
            u = r.url.split('/Dabt/')[-1]
            if any(k in u for k in ('index.html', 'app.js', 'PACKAGE_MANIFESTS', '/071/', 'tone.js', 'verified-import', 'titan-integration', 'sw.js')) or r.request.resource_type == 'document':
                h = r.headers
                trace['responses'].append({'t': ms(), 'url': u, 'status': r.status, 'type': r.request.resource_type,
                                           'fromSW': r.from_service_worker, 'tree': h.get('x-ml-tree'), 'seq': h.get('x-ml-seq')})
        if not os.environ.get('TRACE_NO_RESPONSE_LISTENER'): page.on('response', on_resp)  # G0: observer-sensitivity control
        def snap(tag):
            try: s = page.evaluate(SNAP)
            except Exception as e: s = {'error': str(e)[:120]}
            trace['timeline'].append({'t': ms(), 'at': tag, **s})
            return s
        try:
            ev('phase', name='load old tree')
            page.goto(url)
            page.wait_for_function("!!navigator.serviceWorker.controller", timeout=60000)
            # same preparation as 09_PREVIEW_QA/upgrade_r08.py: settings, one real move (save), explicit smart-prefetch
            page.goto(url + '03_APPLICATION/index.html#settings')
            page.locator('input[name="performance-mode"][value="off"]').check()
            page.locator('input[name="effects"][value="false"]').check()
            page.evaluate(f"location.hash='#puzzle/{pid}'")
            if pid == 'pz_xloot':
                page.locator('.puzzle-runtime .bag').first.wait_for(timeout=45000); page.locator('.puzzle-runtime .bag').first.tap()
                page.wait_for_function("!!localStorage.getItem('mindlab6:pz_xloot')")
            else:
                page.wait_for_timeout(4000)
            page.evaluate("location.hash='#library'"); page.wait_for_timeout(800)
            trace['save_before'] = page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mindlab6:')).sort().map(k=>[k,localStorage.getItem(k)]))")
            if not os.environ.get('TRACE_NO_PREFETCH'):
                trace['prefetch'] = page.evaluate("""id=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error('preload timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type:'smart-prefetch',ids:[id]},[c.port2])})""", pid)
                ev('prefetch', result=trace['prefetch'])
            snap('old ready')
            page.evaluate("""()=>{window.__lc=[];const L=(k,x)=>window.__lc.push([Math.round(performance.now()),k,x]);
              navigator.serviceWorker.addEventListener('controllerchange',()=>L('controllerchange'));
              navigator.serviceWorker.getRegistration().then(r=>{r.addEventListener('updatefound',()=>{L('updatefound');const w=r.installing;w&&w.addEventListener('statechange',()=>L('new-worker',w.state))})})}""")
            ev('phase', name='switch server to new tree (same origin + scope)')
            (root / 'next').symlink_to(new, target_is_directory=True); os.replace(root / 'next', root / 'Dabt'); CURRENT['tree'] = 'new'
            page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()}")
            mid = bool(os.environ.get('TRACE_MIDINSTALL'))  # reload while the new worker is still installing (real-world case)
            for _ in range(0 if mid else 240):
                s = snap('waiting for new generation')
                if s.get('controller') and any('r08' in c and c.endswith('-verified') for c in s.get('caches', [])) and not any('r07' in c for c in s.get('caches', [])):
                    break
                page.wait_for_timeout(250)
            if mid: snap('reload during install')
            ev('lifecycle-before-reload', log=page.evaluate("window.__lc||[]"))
            ev('phase', name='reload')
            page.reload()
            fast = bool(os.environ.get('TRACE_FAST'))  # open as soon as the library is shown, like upgrade_r08.py
            if fast:
                page.locator('#screen[data-cr-page="library"]').wait_for(timeout=30000)
            else:
                page.wait_for_timeout(300)
                for i in range(12):
                    snap(f'after reload +{(i + 1) * 250}ms'); page.wait_for_timeout(250)
            if probe_delay: page.wait_for_timeout(probe_delay); snap(f'after extra delay {probe_delay}ms')
            # Which tree is the RUNNING page code from? (headers of what this document itself loaded)
            if fast: snap('after reload (fast)')
            if not os.environ.get('TRACE_SKIP_PAGECODE'): trace['page_code'] = page.evaluate("""async()=>{const out={};for(const p of ['03_APPLICATION/index.html','03_APPLICATION/app.js','04_PUZZLES/PACKAGE_MANIFESTS.json','04_PUZZLES/dragonwar1/071/style.css']){
                const u=new URL('../'+p,location.href).href;out[p]={};for(const k of await caches.keys()){const m=await (await caches.open(k)).match(u);if(m)out[p][k.split(':').pop().slice(-22)]=m.headers.get('x-ml-tree')}}return out}""")
            ev('phase', name=f'open {pid}')
            page.evaluate(f"location.hash='#puzzle/{pid}'")
            try:
                page.wait_for_function("""()=>{const r=document.querySelector('.puzzle-runtime');return r&&r.shadowRoot&&r.shadowRoot.childElementCount>0}""", timeout=30000)
                ok = True
            except Exception:
                ok = False
            page.wait_for_timeout(1500); snap('after open')
            trace['screen'] = page.locator('#screen').inner_text(timeout=3000)[:400]
            trace['ready'] = page.evaluate("""()=>{const r=document.querySelector('.puzzle-runtime');const sr=r&&r.shadowRoot;
                return {runtime:!!r,bags:document.querySelectorAll('.puzzle-runtime .bag').length,shadowChildren:sr?sr.childElementCount:0,
                        alert:(document.querySelector('#screen [role=alert]')||{}).innerText||null}}""")
            trace['ready']['bags'] = page.locator('.puzzle-runtime .bag').count()  # Playwright locators pierce the shadow root
            trace['ready']['alert'] = trace['ready']['alert'] or (page.locator('#screen [role=alert]').first.inner_text(timeout=1000) if page.locator('#screen [role=alert]').count() else None)
            ok = ok and not trace['ready']['alert'] and (pid != 'pz_xloot' or trace['ready']['bags'] == 12)
            trace['save_after'] = page.evaluate("()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mindlab6:')).sort().map(k=>[k,localStorage.getItem(k)]))")
            trace['openFailures'] = page.evaluate("window.mindlabLiquidDiagnostics?.openFailures?.()??[]")
            for i in range(16): snap(f'settle +{(i + 1) * 500}ms'); page.wait_for_timeout(500)
        finally:
            trace['opened'] = ok
            trace['server'] = SERVER_LOG
            (out / f'trace_{engine}.json').write_text(json.dumps(trace, ensure_ascii=False, indent=1))
            ctx.close(); browser.close()
    server.shutdown()
print(json.dumps({'engine': engine, 'puzzle': pid, 'opened': ok}))
sys.exit(0 if ok else 1)
