# G5 LIQUID EXPERIENCE — regression of what the integration touches (430x932, RTL, touch).
#  home (W01 R03): approved symbol loaded, only one hero variant fetched per device (DPR 3 -> 768 from the
#    boot generation, DPR 1 -> 512 on demand through the worker), three live pills and their routes;
#  atlas (W02): five worlds, counts equal to the registries (acceptance matrix), each card's destination;
#  library (W03): state seal / ring on completed and last puzzles; offline: no active download action and the
#    offline cloud notice, both back when online;
#  stage path (W04): medallion art per state, legend art, a completed stage keeps its seal after reload, resume CTA;
#  play shell (W05): ambient wash per family, approved control art in the runtime bar;
#  accessibility: 48 CSS px targets, text scale 130 % without clipping, reduced motion = no transform.
# usage: g5_regression.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json, re, itertools
from playwright.sync_api import sync_playwright, expect
root, engine, outp = sys.argv[1:4]
REQ = []
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        REQ.append(self.path.split('?')[0]); super().do_GET()
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
APP = base + '03_APPLICATION/index.html'
res = {'engine': engine}
SR = "document.querySelector('.puzzle-runtime').shadowRoot"
def heroes(): return sorted({p.rsplit('/', 1)[-1] for p in REQ if 'W01_HERO_C_RUNTIME' in p or p.endswith('/art/omega/A_ROYAL.webp')})   # OMEGA: A ROYAL is the Home mark
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    def ctx(dpr=3, **kw): return b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=dpr, has_touch=True, locale='ar', **kw)
    # ---- home + variants (DPR 3) ----
    c = ctx(); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    REQ.clear(); pg.goto(APP + '#home'); pg.wait_for_timeout(2500)
    # OMEGA R02 (owner design lock, layout B / A_Royal_Home): Home = A ROYAL + resume plaque + two portals; the five
    # world cards live on the «عوالم الألغاز» hub (#campaign); the integrated strip holds four tabs.
    H1 = pg.evaluate("""()=>{const i=document.querySelector('.g5-hero-symbol');const r=b=>[b.textContent.trim(),Math.round(b.getBoundingClientRect().height),Math.round(b.getBoundingClientRect().width)];
      return {loaded:!!i&&i.complete&&i.naturalWidth>0,src:i?.currentSrc.split('/').pop(),cssW:Math.round(i?.getBoundingClientRect().width||0),
       pills:[...document.querySelectorAll('.omega-home .g5-pill,.omega-portal')].map(r),
       nav:[...document.querySelectorAll('nav[aria-label="التنقل الرئيسي"]>button')].map(b=>[b.dataset.page,...r(b)]),
       homeScroll:document.scrollingElement.scrollHeight-innerHeight,
       bodyArt:getComputedStyle(document.body,'::before').backgroundImage.split('/').pop().slice(0,40)}}""")
    H1['heroRequestsDpr3'] = heroes()
    pg.locator('.omega-portal', has_text='عوالم الألغاز').tap(); pg.wait_for_timeout(900)
    H1['worldsRoute'] = pg.evaluate('location.hash')
    H1['atlasInView'] = pg.evaluate("(()=>{const r=document.querySelector('.g5-atlas').getBoundingClientRect();return r.top>=0&&r.top<932})()")
    pg.wait_for_function("[...document.querySelectorAll('[data-world-detail]')].every(d=>!d.textContent.includes('…'))", timeout=10000)
    H1['worldsFinal'] = pg.evaluate("[...document.querySelectorAll('.g5-world')].map(w=>[w.dataset.world,w.querySelector('[data-world-detail]').textContent])")
    H1['worlds'] = pg.evaluate("[...document.querySelectorAll('.g5-world')].map(w=>[w.dataset.world,Math.round(w.getBoundingClientRect().height),w.querySelector('.g5-world-illus').naturalWidth>0||w.querySelector('.g5-world-illus').loading==='lazy'])")
    pg.locator('nav[aria-label="التنقل الرئيسي"]>button', has_text='السجل والإنجازات').tap(); pg.wait_for_timeout(900)
    H1['recordRoute'] = pg.evaluate('location.hash')
    pg.goto(APP + '#home'); pg.wait_for_timeout(1200)
    pg.locator('.omega-home .g5-pill', has_text='مواصلة الرحلة').tap(); pg.wait_for_timeout(900)
    H1['continueNoHistory'] = pg.evaluate('location.hash')
    pg.goto(APP + '#home'); pg.wait_for_timeout(1200)
    pg.locator('.omega-portal', has_text='ألعاب العقل').tap(); pg.wait_for_timeout(1500)
    H1['mindRoute'] = pg.url.split(str(s.server_port))[-1]
    targets = {}
    for w in ('library', 'athran', 'neuro', 'classic', 'seas'):
        pg.goto(APP + '#campaign'); pg.wait_for_timeout(1200)
        pg.locator(f'.g5-world[data-world={w}]').scroll_into_view_if_needed(); pg.locator(f'.g5-world[data-world={w}]').tap(); pg.wait_for_timeout(1500)
        targets[w] = pg.url.split(str(s.server_port))[-1]
    H1['worldTargets'] = targets
    # text scale 130 %: no clipped Home control, strip tab or world title; no horizontal overflow
    pg.goto(APP + '#home'); pg.wait_for_timeout(1200)
    pg.evaluate("document.documentElement.style.setProperty('--ml-text-scale','1.3')"); pg.wait_for_timeout(300)
    clip = "b=>b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+2"
    H1['scale130'] = pg.evaluate("()=>({pillsClipped:[...document.querySelectorAll('.omega-home .g5-pill,.omega-portal span,nav[aria-label=\"التنقل الرئيسي\"]>button')].filter(" + clip + ").length,docOverflowX:document.documentElement.scrollWidth>innerWidth+1})")
    pg.goto(APP + '#campaign'); pg.wait_for_timeout(1200)
    pg.evaluate("document.documentElement.style.setProperty('--ml-text-scale','1.3')"); pg.wait_for_timeout(300)
    H1['scale130']['worldsClipped'] = pg.evaluate("[...document.querySelectorAll('.g5-world strong')].filter(t=>t.scrollWidth>t.clientWidth+1).length")
    res['home'] = H1
    # ---- library states: play pz_xloot once (recent) ----
    pg.goto(APP + '#puzzle/pz_xloot'); pg.wait_for_timeout(2500)
    L = {'ambient': pg.evaluate("document.querySelector('#screen').dataset.g5Ambient"),
         'screenBg': pg.evaluate("getComputedStyle(document.querySelector('#screen')).backgroundImage.split('/').pop().slice(0,40)"),
         'barArt': pg.evaluate("[...document.querySelectorAll('.runtime-bar>button')].filter(b=>!b.hidden).map(b=>[b.className||'library',getComputedStyle(b,'::before').backgroundImage.split('/').pop().slice(0,36),Math.round(b.getBoundingClientRect().height)])")}
    pg.goto(APP + '#section/pirate'); pg.wait_for_timeout(1500)
    L['recentState'] = pg.evaluate("[...document.querySelectorAll('.cr-puzzle-card[data-state=recent] .g5-state')].map(i=>[i.src.split('/').pop(),i.complete&&i.naturalWidth>0])")
    pg.goto(APP + '#home'); pg.wait_for_timeout(1200)
    L['continueAfterPlay'] = pg.evaluate("document.querySelector('.g5-lede').textContent")
    pg.locator('.g5-pill', has_text='مواصلة الرحلة').tap(); pg.wait_for_timeout(1500)
    L['continueRoute'] = pg.evaluate('location.hash')
    res['libraryPlay'] = L
    # ---- stage path: laser, solve stage 1 by taps, reload, check medallions + resume ----
    pg.goto(APP + '#puzzle/pz_laser'); pg.wait_for_timeout(2500)
    G = {'tiles': pg.evaluate("""()=>[...document.querySelectorAll('.cr-stage-tile')].slice(0,3).map(t=>[t.dataset.state,t.dataset.g5Progress||'',getComputedStyle(t).backgroundImage.split('/').pop().slice(0,28),Math.round(t.getBoundingClientRect().width)])"""),
         'legend': pg.evaluate("[...document.querySelectorAll('.g5-stage-legend img')].map(i=>i.complete&&i.naturalWidth>0)"),
         'lockedNumber': pg.evaluate("getComputedStyle(document.querySelectorAll('.cr-stage-tile')[1],'::before').content")}
    # solve stage 1 by real taps on the mirrors (as in audit_g4_interact.py), reload: seal + resume CTA
    pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(1800)
    n = pg.evaluate(f"{SR}.querySelectorAll('.classic-mirror').length"); solved = False
    for combo in itertools.product([0, 1], repeat=n):
        cur = pg.evaluate(f"[...{SR}.querySelectorAll('.classic-mirror img')].map(i=>i.style.transform.includes('45deg)')&&!i.style.transform.includes('-45')?1:0)")
        for i, (want, have) in enumerate(zip(combo, cur)):
            if want != have:
                box = pg.evaluate(f"(i)=>{{const e={SR}.querySelectorAll('.classic-mirror')[i];e.scrollIntoView({{block:'center'}});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}}", i)
                pg.touchscreen.tap(box[0], box[1]); pg.wait_for_timeout(160)
        if 'تم حل' in pg.evaluate(f"{SR}.querySelector('.status').textContent"): solved = True; break
    G['solvedStage1'] = solved
    pg.reload(); pg.wait_for_timeout(2600)
    G['afterReload'] = pg.evaluate("""()=>[...document.querySelectorAll('.cr-stage-tile')].slice(0,3).map(t=>[t.dataset.state,t.dataset.g5Progress||'',getComputedStyle(t).backgroundImage.split('/').pop().slice(0,28)])""")
    # start stage 2, make one move, reload: stage 2 is in progress and the resume CTA names it
    pg.locator('.cr-stage-tile').nth(1).tap(); pg.wait_for_timeout(1800)
    box = pg.evaluate(f"(()=>{{const e={SR}.querySelector('.classic-mirror');e.scrollIntoView({{block:'center'}});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()")
    pg.touchscreen.tap(box[0], box[1]); pg.wait_for_timeout(600)
    pg.reload(); pg.wait_for_timeout(2600)
    G['afterStage2'] = pg.evaluate("""()=>[...document.querySelectorAll('.cr-stage-tile')].slice(0,3).map(t=>[t.dataset.state,t.dataset.g5Progress||'',getComputedStyle(t).backgroundImage.split('/').pop().slice(0,28)])""")
    G['resumeCta'] = pg.evaluate("(()=>{const r=document.querySelector('.g5-resume');return r?[r.textContent,Math.round(r.getBoundingClientRect().height),r.querySelector('img').naturalWidth>0]:null})()")
    if G['resumeCta']:
        pg.locator('.g5-resume').tap(); pg.wait_for_timeout(1500)
        G['resumeStarted'] = pg.evaluate("document.querySelector('.cr-stage-gate').hidden")
    res['stageGate'] = G
    # ---- offline download centre (W03.08) ----
    c2 = ctx(); p2 = c2.new_page(); e2 = []; p2.on('pageerror', lambda e: e2.append(str(e)[:160]))
    p2.goto(APP + '#home'); p2.wait_for_function('navigator.serviceWorker?.controller', timeout=60000); p2.wait_for_timeout(1500)
    p2.goto(APP + '#downloads'); p2.wait_for_timeout(1500)
    def dl():
        return p2.evaluate("""()=>({notes:[...document.querySelectorAll('[data-offline-note]')].map(n=>!n.hidden),
          activeDownload:[...document.querySelectorAll('button')].filter(b=>/^تنزيل/.test(b.textContent.trim())&&!b.disabled).length,
          cloud:[...document.querySelectorAll('[data-offline-note] img')].every(i=>i.complete&&i.naturalWidth>0)})""")
    O = {'online': dl()}
    if engine == 'webkit':
        p2.evaluate("Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false});dispatchEvent(new Event('offline'))")
    else:
        c2.set_offline(True)
    p2.wait_for_timeout(600); O['offline'] = dl()
    if engine == 'webkit':
        p2.evaluate("Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});dispatchEvent(new Event('online'))")
    else:
        c2.set_offline(False)
    p2.wait_for_timeout(600); O['backOnline'] = dl(); O['pageErrors'] = e2
    res['downloads'] = O
    # ---- DPR 1 device: on-demand 512 through the worker, nothing else ----
    REQ.clear(); p2.close(); c2.close()
    c3 = ctx(dpr=1); p3 = c3.new_page(); p3.goto(APP + '#home'); p3.wait_for_function('navigator.serviceWorker?.controller', timeout=60000)
    p3.reload(); p3.wait_for_timeout(2500)
    res['heroDpr1'] = {'src': p3.evaluate("document.querySelector('.g5-hero-symbol').currentSrc.split('/').pop()"), 'loaded': p3.evaluate("document.querySelector('.g5-hero-symbol').naturalWidth>0"), 'requests': heroes()}
    c3.close()
    # ---- reduced motion ----
    c4 = ctx(reduced_motion='reduce'); p4 = c4.new_page(); p4.goto(APP + '#home'); p4.wait_for_timeout(1500)
    res['reducedMotion'] = p4.evaluate("getComputedStyle(document.querySelector('.g5-pill')).transitionProperty")
    c4.close()
    res['pageErrors'] = errs
    b.close()
json.dump(res, open(outp, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False)[:4000])
