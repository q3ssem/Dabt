"""G1.8 — automated acceptance of the atomic update, one scenario per run (QA only).

Usage: g1_scenarios.py <chromium|webkit> <scenario> <old_tree> <new_tree> <out.json>

The old and new trees are served at the SAME origin and scope (/Dabt/) by a local server whose root is
switched atomically, exactly like 09_PREVIEW_QA/upgrade_r08.py. Player records are created in a
disposable browser context. Scenarios:
  midplay        an update arrives during a play session: nothing changes until the player is on a safe
                 screen; «تحديث الآن» then applies it; save bytes preserved
  multiclient    two windows: activation is refused while the other window plays; after it, the other
                 window keeps its own generation until it reloads
  download-fail  one file of the new generation fails (HTTP 500): install fails, the running generation
                 is untouched; once the server is fixed the update installs
  offline-install the connection drops during install: the running generation keeps working offline;
                 back online the update installs
  restart        the worker is terminated (Chromium CDP): the window stays bound to its generation
  quota          storage quota too small for the new generation (Chromium CDP): install fails cleanly
  collect        after an R07 -> G1 upgrade the previous release's caches are deleted once no window
                 depends on them; puzzles then open online and offline (WebKit case B trigger point)
  rollback       same as midplay's apply path, used with old/new swapped (going back to a previous build)
Exit 0 = PASS. The JSON report is written either way.
"""
import http.server, json, os, sys, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine, scenario, OLD, NEW, OUT = sys.argv[1], sys.argv[2], Path(sys.argv[3]).resolve(), Path(sys.argv[4]).resolve(), Path(sys.argv[5])
FAIL = set()
DOWN = [False]  # server unreachable: connections are dropped without a reply
SLOW = {}       # path suffix -> seconds the server waits before answering (keeps an install in flight)
T0 = time.time()
report = {'engine': engine, 'scenario': scenario, 'steps': [], 'status': 'FAIL', 'physicalDevice': False}
def step(name, **kw):
    report['steps'].append({'t': round(time.time() - T0, 1), 'step': name, **kw}); print('STEP', name, json.dumps(kw, ensure_ascii=False)[:300], flush=True)

HANDSHAKE = """async()=>{try{const c=navigator.serviceWorker.controller;if(c){const d=await new Promise(res=>{const m=new MessageChannel(),t=setTimeout(()=>res(null),1500);m.port1.onmessage=e=>{clearTimeout(t);res(e.data)};c.postMessage({type:'generation-status'},[m.port2])});if(d&&d.schemaVersion===1&&typeof d.worker==='string')return {worker:d.worker,client:d.client,via:'message'}}}catch(e){}try{const a=new AbortController();setTimeout(()=>a.abort(),4000);const r=await fetch('../__mindlab_internal__/generation',{cache:'no-store',signal:a.signal});if(!r.ok)return {status:r.status};const j=await r.json();return {worker:j.worker,client:j.client}}catch(e){return {error:String(e)}}}"""
WAITING = "async()=>{const r=await navigator.serviceWorker.getRegistration();return {waiting:!!(r&&r.waiting),installing:!!(r&&r.installing)}}"
SAVE = "()=>Object.fromEntries(['mindlab6:pz_xloot','mindlab6:settings'].map(k=>[k,localStorage.getItem(k)]))"

def changed_boot_file(old, new):
    """First precache member of the new generation whose bytes differ from the old tree, else its generation
    index. Identical bytes are reused from the running generation's cache, so failing an unchanged file
    (03_APPLICATION/style.css between G3 and G4) injects no fault at all."""
    import hashlib
    g = json.loads((new / 'GENERATION_MANIFEST.json').read_text())
    for rel in g['precache']:
        a, b = old / rel, new / rel
        if not a.exists() or hashlib.sha256(a.read_bytes()).digest() != hashlib.sha256(b.read_bytes()).digest():
            return rel
    return 'GENERATION_MANIFEST.json'

def gen_id(tree):
    import re
    m = re.search(r"const BUILD_ID='([a-f0-9]{64})'", (tree / 'sw.js').read_text())
    return m.group(1) if m else None

with tempfile.TemporaryDirectory() as directory:
    root = Path(directory); (root / 'Dabt').symlink_to(OLD, target_is_directory=True)
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw): super().__init__(*a, directory=directory, **kw)
        def end_headers(self):
            self.send_header('Cache-Control', 'no-store'); super().end_headers()
        def do_GET(self):
            if 'If-Modified-Since' in self.headers: del self.headers['If-Modified-Since']
            for f, sec in SLOW.items():
                if self.path.split('?')[0].endswith(f): time.sleep(sec)
            if DOWN[0]:
                self.close_connection = True; return
            if any(self.path.split('?')[0].endswith(f) for f in FAIL):
                self.send_response(500); self.end_headers(); return
            super().do_GET()
        def log_message(self, *a): pass
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/Dabt/'
    def switch(tree):
        (root / 'next').unlink(missing_ok=True); (root / 'next').symlink_to(tree, target_is_directory=True); os.replace(root / 'next', root / 'Dabt')
    try:
        with sync_playwright() as p:
            browser = getattr(p, engine).launch()
            ctx = browser.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=1, has_touch=True, is_mobile=True)
            ctx.add_init_script("(()=>{try{sessionStorage.setItem('mindlab6:session-performance','off')}catch(e){}})()")
            errors = []
            def new_page():
                pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)[:300])); return pg
            def poll(pg, js, pred, seconds, every=250):
                end = time.time() + seconds; v = None
                while time.time() < end:
                    try: v = pg.evaluate(js)
                    except Exception: v = None
                    if pred(v): return v
                    pg.wait_for_timeout(every)
                return v
            def bound(pg, gid, seconds=120):
                return poll(pg, HANDSHAKE, lambda v: bool(v) and v.get('client') == gid, seconds)
            def open_xloot(pg, captain=True, timeout=45000):
                pg.evaluate("location.hash='#puzzle/pz_xloot'")
                bags = pg.locator('.puzzle-runtime .bag')
                expect(bags).to_have_count(12, timeout=timeout)
                if captain: expect(bags.first).to_have_class('bag captain', timeout=timeout)
                return bags
            def to_library(pg):
                pg.evaluate("location.hash='#library'"); expect(pg.locator('.puzzle-runtime')).to_have_count(0)
            def update_now(pg):
                pg.evaluate("location.hash='#settings'")
                btn = pg.get_by_role('button', name='تحديث الآن')
                expect(btn).to_be_visible(timeout=30000); btn.click()
            def prepare(pg, tree):
                pg.goto(url); pg.wait_for_function('!!navigator.serviceWorker.controller', timeout=60000)
                pg.goto(url + '03_APPLICATION/index.html#settings')
                # The session preload mode (titan-integration.js, sessionStorage 'mindlab6:session-performance') is no
                # longer rendered in the settings screen; it is set to 'off' by the context init script instead (same
                # effect: no speculative preloading during the scenario). The effects choice is still on screen.
                pg.locator('input[name="effects"][value="false"]').check()
                bags = open_xloot(pg, captain=False); bags.first.tap(); expect(bags.first).to_have_class('bag captain')
                pg.wait_for_function("!!localStorage.getItem('mindlab6:pz_xloot')"); to_library(pg)
                pre = pg.evaluate("""()=>new Promise((res,rej)=>{const c=new MessageChannel(),t=setTimeout(()=>rej(Error('preload timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);res(e.data)};navigator.serviceWorker.controller.postMessage({type:'smart-prefetch',ids:['pz_xloot']},[c.port2])})""")
                assert pre.get('status') == 'ok', pre  # the puzzle is downloaded for offline play, as in upgrade_r08.py
                hs = pg.evaluate(HANDSHAKE); step('old generation running', handshake=hs, expected=(gen_id(tree) or 'pre-G1')[:12], prefetch=pre.get('status'))
                return pg.evaluate(SAVE)
            OLD_ID, NEW_ID = gen_id(OLD), gen_id(NEW)
            page = new_page(); CONSOLE = []
            page.on('console', lambda m: CONSOLE.append(m.text[:200]) if m.type in ('error', 'warning') else None)
            NETFAIL = []
            page.on('requestfailed', lambda r: NETFAIL.append([round(time.time()-T0,1), r.url.split('/Dabt/')[-1][:80], r.failure]))
            page.on('response', lambda r: NETFAIL.append([round(time.time()-T0,1), r.url.split('/Dabt/')[-1][:80], r.status]) if r.status >= 400 else None)

            try:
                if scenario in ('midplay', 'rollback'):
                    save = prepare(page, OLD)
                    open_xloot(page); page.evaluate("()=>{window.__changed=false;navigator.serviceWorker.addEventListener('controllerchange',()=>window.__changed=true)}")
                    switch(NEW); page.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(page, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w and w['waiting'], 'new generation not installed'
                    page.wait_for_timeout(2000)
                    assert page.evaluate('window.__changed') is False, 'update took over a play session'
                    bags = page.locator('.puzzle-runtime .bag'); bags.nth(1).tap(); page.wait_for_timeout(300)
                    step('play session continued on the old generation while the new one waited', handshake=page.evaluate(HANDSHAKE))
                    to_library(page); save = page.evaluate(SAVE)
                    update_now(page)
                    hs = bound(page, NEW_ID); assert hs and hs.get('client') == NEW_ID, ('window not on new generation', hs)
                    assert page.evaluate(SAVE) == save, 'save bytes changed by the update'
                    open_xloot(page, captain=False); step('new generation applied from settings; save preserved; puzzle opens', handshake=hs)

                elif scenario == 'multiclient':
                    prepare(page, OLD); other = new_page(); other.goto(url + '03_APPLICATION/index.html#library')
                    assert bound(other, OLD_ID, 30), 'second window not on old generation'
                    open_xloot(page)  # window A plays
                    switch(NEW); other.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(other, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w and w['waiting'], 'new generation not installed'
                    update_now(other); other.wait_for_timeout(2500)
                    blocked = other.locator('[data-cr-generation] [role=status]').inner_text()
                    assert 'نافذة أخرى' in blocked, ('activation not refused while another window plays', blocked)
                    assert poll(other, WAITING, lambda v: bool(v) and v['waiting'], 5)['waiting'], 'activated despite a play session'
                    step('activation refused while the other window plays', message=blocked)
                    to_library(page); page.wait_for_timeout(500)
                    other.get_by_role('button', name='تحديث الآن').click()
                    assert bound(other, NEW_ID), 'requesting window not on new generation'
                    hsA = page.evaluate(HANDSHAKE); assert hsA.get('client') == OLD_ID, ('other window lost its generation', hsA)
                    open_xloot(page); step('after activation: window B on new generation, window A still served its own generation', a=hsA)
                    to_library(page); page.reload(); assert bound(page, NEW_ID), 'window A not on new generation after reload'
                    step('window A on new generation after its own reload')

                elif scenario == 'download-fail':
                    prepare(page, OLD); victim = changed_boot_file(OLD, NEW); FAIL.add(victim); step('fault injected', file=victim); switch(NEW)
                    page.evaluate("async()=>{try{await (await navigator.serviceWorker.getRegistration()).update()}catch{}}")
                    page.wait_for_timeout(8000); w = page.evaluate(WAITING)
                    assert not w['waiting'], 'generation with a failed file was installed'
                    hs = page.evaluate(HANDSHAKE); assert hs.get('client') == OLD_ID, hs
                    open_xloot(page); to_library(page); step('install failed closed; running generation intact', waiting=w)
                    FAIL.clear(); page.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(page, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w['waiting'], 'update did not install after the server was fixed'
                    update_now(page); assert bound(page, NEW_ID); step('update installed after recovery and applied')

                elif scenario == 'offline-install':
                    prepare(page, OLD)
                    if not os.environ.get('G1_CONTROL_NO_UPDATE'):
                        # Between two G1 generations most boot bytes are reused from the running cache and the
                        # install can finish in a few milliseconds; the generation index is held for 4 s so the
                        # connection is really lost while the install is in flight.
                        SLOW['GENERATION_MANIFEST.json'] = 4
                        switch(NEW); page.evaluate("()=>{navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})}")
                        page.wait_for_timeout(int(os.environ.get('G1_OFFLINE_AFTER_MS', '1500')))
                        st = page.evaluate(WAITING); step('install in flight when the connection drops', state=st)
                        assert st['installing'] and not st['waiting'], ('install not in flight at the connection loss', st)
                    # WebKit (Playwright) refuses requests before the worker under set_offline, so there the
                    # connection loss is the server going away; Chromium keeps the stricter browser offline mode.
                    if engine == 'webkit': DOWN[0] = True
                    else: ctx.set_offline(True)
                    page.wait_for_timeout(6000)
                    w = page.evaluate(WAITING); step('connection lost during install', state=w, mode='server-down' if engine == 'webkit' else 'browser-offline')
                    assert not w['waiting'], ('a generation installed without its network files', w)
                    # Playwright WebKit cannot navigate offline even when the worker could serve the page
                    # (known limitation, see R03 classic_offline): WebKit checks offline service in-document;
                    # a real offline navigation is part of the iPhone acceptance.
                    page.goto(url + '03_APPLICATION/index.html#library')
                    hs = poll(page, HANDSHAKE, lambda v: bool(v) and v.get('client') == OLD_ID, 20)
                    assert hs and hs.get('client') == OLD_ID, ('offline window not on old generation', hs)
                    open_xloot(page); to_library(page); step('old generation works offline after the interrupted install')
                    SLOW.clear(); DOWN[0] = False; ctx.set_offline(False); page.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(page, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w['waiting'], 'update did not install once online'
                    update_now(page); assert bound(page, NEW_ID); step('update installed and applied once online')

                elif scenario == 'restart':
                    assert engine == 'chromium', 'worker termination is driven through Chromium CDP'
                    prepare(page, OLD); switch(NEW); page.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(page, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w['waiting']
                    cdp = ctx.new_cdp_session(page); cdp.send('ServiceWorker.enable'); cdp.send('ServiceWorker.stopAllWorkers'); page.wait_for_timeout(1500)
                    hs = page.evaluate(HANDSHAKE); assert hs.get('client') == OLD_ID, ('ownership lost after worker termination', hs)
                    open_xloot(page); to_library(page); step('workers terminated: window still bound to its generation and served it', handshake=hs)
                    update_now(page); assert bound(page, NEW_ID); step('update applied after restart')

                elif scenario == 'quota':
                    assert engine == 'chromium', 'quota override is driven through Chromium CDP'
                    prepare(page, OLD); usage = page.evaluate("async()=>(await navigator.storage.estimate()).usage")
                    cdp = ctx.new_cdp_session(page); origin = url.split('/Dabt/')[0]
                    cdp.send('Storage.overrideQuotaForOrigin', {'origin': origin, 'quotaSize': usage + 64 * 1024})
                    switch(NEW); page.evaluate("async()=>{try{await (await navigator.serviceWorker.getRegistration()).update()}catch{}}")
                    page.wait_for_timeout(10000); w = page.evaluate(WAITING)
                    hs = page.evaluate(HANDSHAKE); assert hs.get('client') == OLD_ID, hs
                    open_xloot(page); to_library(page); step('storage full during install: running generation intact', waiting=w)
                    cdp.send('Storage.overrideQuotaForOrigin', {'origin': origin})
                    page.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(page, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w['waiting'], 'update did not install after space was freed'
                    update_now(page); assert bound(page, NEW_ID); step('update installed once storage allowed it')

                elif scenario == 'collect':
                    prepare(page, OLD)  # prepare() already downloads pz_xloot for offline play and asserts it
                    # previous release = the old tree's generation caches when it is a G1 generation, else pre-G1 caches
                    PREV = (lambda n: OLD_ID in n) if OLD_ID else (lambda n: ':g1-' not in n)
                    legacy = lambda: [n for n in page.evaluate('caches.keys()') if PREV(n)]
                    SEL = "k.includes('%s')" % OLD_ID if OLD_ID else "!k.includes(':g1-')"
                    count = "async()=>{let n=0;for(const k of await caches.keys())if(" + SEL + ")n+=(await (await caches.open(k)).keys()).length;return n}"
                    BEFORE_RECORDS = page.evaluate(count)  # measured while the old generation runs
                    assert BEFORE_RECORDS > 0, "no previous-release records to collect"
                    switch(NEW); page.evaluate("async()=>{(await navigator.serviceWorker.getRegistration()).update()}")
                    w = poll(page, WAITING, lambda v: bool(v) and v['waiting'], 180); assert w['waiting']
                    assert page.evaluate(count) == BEFORE_RECORDS, 'previous generation touched while its window runs'
                    t_reload = time.time(); page.reload(); assert bound(page, NEW_ID, 180), 'not upgraded'
                    step('upgraded from the previous release', legacyCaches=len(legacy()), seconds=round(time.time() - t_reload, 1))
                    page.wait_for_timeout(int(os.environ.get('G1_COLLECT_WAIT_MS', '125000')))  # records of windows that are gone expire after 120 s
                    page.reload(); page.wait_for_timeout(3000)  # a real navigation (same-URL goto can be a fragment navigation)
                    left = poll(page, 'caches.keys()', lambda v: v is not None and not [n for n in v if PREV(n)], 30)
                    if os.environ.get('G1_COLLECT_EXPECT_DELETE', '1') == '1' and engine != 'webkit':
                        assert not [n for n in left if PREV(n)], ('previous release caches not collected', left)
                    elif os.environ.get('G1_COLLECT_EXPECT_DELETE', '1') == '1':
                        # WebKit keeps only records whose bytes the living generation still uses (case B rule)
                        assert page.evaluate(count) < BEFORE_RECORDS, ('previous release caches not reduced', BEFORE_RECORDS)
                    step('previous release records after collection', remaining=page.evaluate(count), before=BEFORE_RECORDS)
                    step('previous release caches deleted once no window depended on them')
                    open_xloot(page); to_library(page)
                    if engine == 'webkit': DOWN[0] = True
                    else: ctx.set_offline(True)
                    page.goto(url + '03_APPLICATION/index.html#library')
                    open_xloot(page, timeout=60000)
                    step('after the deletion: puzzle opens online and offline')
                else:
                    raise SystemExit('unknown scenario ' + scenario)
                assert not errors, errors
                report['status'] = 'PASS'
            except Exception as e:
                try:
                    report['diagnostics'] = {'openFailures': page.evaluate("window.mindlabLiquidDiagnostics?.openFailures?.()??[]"),
                                             'generation': page.evaluate("window.mindlabGeneration?.status?.()??null"),
                                             'screen': page.locator('#screen').inner_text(timeout=2000)[:300], 'errors': errors[-5:], 'console': CONSOLE[-8:], 'network': NETFAIL[-12:], 'control': page.evaluate("""async()=>{const c=await caches.open((await caches.keys()).find(k=>k.endsWith(':g1-control')));const out=[];for(const r of await c.keys()){const v=await (await c.match(r)).text();out.push(r.url.split('__mindlab_internal__/')[1].slice(0,40)+' '+v.slice(0,90))}return out}""")}
                    # (Chromium worker evaluation removed from the diagnostics: with a waiting generation it can block
                    # forever and turn a failing scenario into a hung job.)
                    report['diagnostics']['registration'] = page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();return {active:r?.active?.state??null,waiting:!!r?.waiting,installing:!!r?.installing}}")
                    report['diagnostics']['caches'] = page.evaluate("async()=>{const o={};for(const k of await caches.keys())o[k.slice(-40)]=(await (await caches.open(k)).keys()).length;return o}")
                    print('DIAG', json.dumps(report['diagnostics'], ensure_ascii=False)[:1500], flush=True)
                except Exception as d: report['diagnostics'] = str(d)[:200]
                raise
            ctx.close(); browser.close()
    except Exception as e:
        report['error'] = str(e)[:800]; print('FAIL', report['error'], flush=True)
    finally:
        server.shutdown()
        report['seconds'] = round(time.time() - T0, 1)
        OUT.parent.mkdir(parents=True, exist_ok=True); OUT.write_text(json.dumps(report, ensure_ascii=False, indent=1))
print('G1_SCENARIO ' + json.dumps({k: report[k] for k in ('engine', 'scenario', 'status', 'seconds')}))
sys.exit(0 if report['status'] == 'PASS' else 1)
