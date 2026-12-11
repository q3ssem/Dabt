# Final engineering acceptance probe (reproduce before / verify after).
#  A  shell chrome during play: is the navigation / masthead / world link covered by the playing surface yet
#     still exposed in the accessibility tree and reachable by Tab (and does it come back after leaving)?
#  B  «قصر ذاكرتك» (classic mylist): full 9-item tour by touch, result shown, saved to history + list,
#     summary page reflects it, saved-list quiz and due spaced review update the record, survives reload.
#  C  «جارٍ تجهيز اللعبة»: shown while the capsule loads, replaced by the game, and what happens when the
#     capsule cannot be loaded (offline after install without the brain pack) - how long and with what message.
# usage: final_acceptance_probe.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json, time, socket
from playwright.sync_api import sync_playwright, expect
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
srv = {'s': None}
def up(port=0):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=root))
    threading.Thread(target=s.serve_forever, daemon=True).start(); srv['s'] = s; return s.server_port
def down():
    srv['s'].shutdown(); srv['s'].server_close()
port = up(); base = f'http://127.0.0.1:{port}/'
res = {'engine': engine}
CHROME = """()=>{const q=s=>document.querySelector(s);const out={};
 for(const [k,s] of [['nav','nav'],['mast','header.mast'],['worlds','a.preview-home']]){const e=q(s);if(!e){out[k]=null;continue}
  const r=e.getBoundingClientRect(),cx=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),cy=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));
  const t=document.elementFromPoint(cx,cy);const hiddenAttr=!!e.closest('[aria-hidden=true],[inert]')||e.inert;
  out[k]={covered:r.width>0&&r.height>0&&!!t&&!(t===e||e.contains(t)),hiddenFromAT:hiddenAttr,displayNone:getComputedStyle(e).display==='none'||getComputedStyle(e).visibility==='hidden'}}
 return out}"""
def tab_walk(pg, n=40):
    seen = []
    pg.evaluate("document.activeElement?.blur?.()"); pg.evaluate("document.body.focus?.()")
    for _ in range(n):
        pg.keyboard.press('Tab')
        seen.append(pg.evaluate("""()=>{const a=document.activeElement;if(!a)return null;const c=a.closest('nav')?'nav':a.closest('header.mast')?'mast':a.closest('a.preview-home')?'worlds':a.closest('#screen')?'screen':a.tagName;return c}"""))
    return seen
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    # ---------- A ----------
    A = {}
    for pid in ['pz_aring', 'pz_tmap']:
        pg.goto(base + '03_APPLICATION/index.html#puzzle/' + pid); pg.wait_for_timeout(2500)
        if pg.locator('.cr-stage-tile').count(): pg.locator('.cr-stage-tile').first.click(); pg.wait_for_timeout(1500)
        snap = pg.locator('body').aria_snapshot()
        walk = tab_walk(pg)
        A[pid] = {'chrome': pg.evaluate(CHROME), 'ariaHasNav': 'navigation "التنقل الرئيسي"' in snap,
                  'ariaHasWorldsLink': 'جميع العوالم' in snap, 'ariaHasSoundButton': 'تشغيل الصوت' in snap,
                  'tabReachesHidden': sorted({x for x in walk if x in ('nav', 'mast', 'worlds')}),
                  'tabReachesScreen': 'screen' in walk}
    pg.goto(base + '03_APPLICATION/index.html#library'); pg.wait_for_timeout(1200)
    snap = pg.locator('body').aria_snapshot()
    A['after-leave'] = {'chrome': pg.evaluate(CHROME), 'ariaHasNav': 'navigation "التنقل الرئيسي"' in snap,
                        'tabReachesNav': 'nav' in tab_walk(pg, 60)}
    res['A'] = A
    # ---------- B ----------
    B = {}
    # let the library's own idle warm-up finish before leaving the app (a WebKit lab race otherwise reports
    # the cancelled request as a page error; the same request happens on the base build)
    pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(2500)
    NG = base + 'NEUROGENESIS/'
    pg.goto(NG + 'index.html#family-classic')
    pg.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true,sentinel:'FINAL-ACC'}))""")
    t0 = time.time(); pg.goto(NG + 'classic-play.html?game=mylist')
    B['loadingShownFirst'] = pg.evaluate("!document.getElementById('classic-loading').hidden&&document.querySelector('#classic-loading h1').textContent")
    expect(pg.locator('html')).to_have_attribute('data-classic-ready', 'mylist', timeout=22000)
    B['readyMs'] = round((time.time() - t0) * 1000)
    B['loadingHiddenWhenReady'] = pg.evaluate("document.getElementById('classic-loading').hidden")
    fr = pg.frame_locator('#capsule')
    fr.locator('#go').tap()
    items = ['حليب', 'خبز', 'موعد الطبيب الساعة 4', 'أتصل على خالد', 'شاحن الجوال', 'كتاب', 'مفتاح', 'برتقال', 'دواء القطة']
    fr.locator('#ml-in').fill('\n'.join(items)); fr.locator('#bld').tap()
    for it in items:
        expect(fr.locator('.litem')).to_have_text(it); fr.locator('#nx').tap()
    for i, it in enumerate(items, 1):
        expect(fr.locator('#tl')).to_have_text(f'{i}/{len(items)}')
        btn = fr.locator('#lp').get_by_role('button', name=it, exact=True)
        btn.tap()
    expect(fr.locator('#stage .res')).to_be_visible(timeout=15000)
    pg.wait_for_timeout(2500); B['resultText'] = fr.locator('#stage .res').inner_text()[:300]
    d = json.loads(pg.evaluate("localStorage.getItem('miran:v2')"))
    B['hist'] = [{'g': h.get('g'), 'pts': h.get('pts')} for h in d.get('hist', [])]
    B['listSaved'] = d.get('mylist', {}).get('items') == items
    B['reviewsAfterTour'] = d.get('mylist', {}).get('reviews')
    B['nextDays'] = round((d['mylist']['next'] - d['mylist']['ts']) / 864e5, 2) if d.get('mylist') else None
    B['sentinelKept'] = d.get('sentinel') == 'FINAL-ACC'
    fr.locator('#quit').tap(); pg.wait_for_url('**/NEUROGENESIS/index.html#family-classic')
    pg.goto(NG + 'classic-summary.html'); pg.wait_for_timeout(1200)
    B['summaryText'] = pg.locator('#summary').inner_text().replace('\n', ' ')[:120]
    # make the review due, reopen: saved-list quiz (spaced review)
    pg.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('miran:v2'));s.mylist.next=Date.now()-1000;localStorage.setItem('miran:v2',JSON.stringify(s))}""")
    pg.goto(NG + 'classic-play.html?game=mylist'); expect(pg.locator('html')).to_have_attribute('data-classic-ready', 'mylist', timeout=22000)
    fr = pg.frame_locator('#capsule'); fr.locator('#go').tap(); expect(fr.locator('#ml-in')).to_be_visible(timeout=10000)
    B['savedListOffered'] = fr.locator('#rev').count() == 1
    if B['savedListOffered']:
        fr.locator('#rev').tap()
        for i, it in enumerate(items, 1):
            expect(fr.locator('#tl')).to_have_text(f'{i}/{len(items)}')
            fr.locator('#lp').get_by_role('button', name=it, exact=True).tap()
        expect(fr.locator('#stage .res')).to_be_visible(timeout=15000)
        d2 = json.loads(pg.evaluate("localStorage.getItem('miran:v2')"))
        B['reviewsAfterReview'] = d2['mylist']['reviews']; B['histAfterReview'] = len(d2['hist'])
        B['nextDaysAfterReview'] = round((d2['mylist']['next'] - time.time() * 1000) / 864e5, 1)
        saved = pg.evaluate("localStorage.getItem('miran:v2')"); pg.reload(); pg.wait_for_timeout(800)
        B['persistsReload'] = pg.evaluate("localStorage.getItem('miran:v2')") == saved
    res['B'] = B
    res['errors'] = list(errs); pg.close()  # the shared lab server goes down for WebKit offline below
    # ---------- C ----------
    C = {}
    # C1: installed app (service worker) then offline, brain pack never downloaded
    ctx2 = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
    p2 = ctx2.new_page(); e2 = []; p2.on('pageerror', lambda e: e2.append(str(e)[:160]))
    p2.goto(base + '03_APPLICATION/index.html#home')
    p2.wait_for_function("navigator.serviceWorker?.controller", timeout=30000); p2.wait_for_timeout(4000)
    # open the classic list once online so its own page is cached the way a player would
    p2.goto(NG + 'index.html'); p2.wait_for_timeout(1500)
    if engine == 'webkit':
        down()
    else:
        ctx2.set_offline(True)
    t0 = time.time(); p2.goto(NG + 'classic-play.html?game=mylist', wait_until='domcontentloaded')
    seen = []
    for _ in range(26):
        st = p2.evaluate("""()=>{const l=document.getElementById('classic-loading');return {title:document.title,h1:l?l.querySelector('h1')?.textContent:null,loadingVisible:l?!l.hidden:null,retry:l?!document.getElementById('classic-retry').hidden:null,ready:document.documentElement.dataset.classicReady||null,body:document.body.innerText.slice(0,160)}}""")
        seen.append([round(time.time() - t0, 1), st])
        if st['ready'] or (st['h1'] and 'جارٍ تجهيز' not in st['h1']) or st['h1'] is None: break
        p2.wait_for_timeout(1000)
    C['offlineNotDownloaded'] = {'timeline': seen[:3] + seen[-2:], 'secondsUntilClear': seen[-1][0], 'final': seen[-1][1]}
    if engine == 'webkit':
        up(port)
    else:
        ctx2.set_offline(False)
    # C2: online, capsule replies with an error -> message + retry
    p2.goto(NG + 'classic-play.html?game=mylist'); expect(p2.locator('html')).to_have_attribute('data-classic-ready', 'mylist', timeout=22000)
    C['onlineReady'] = True
    C['pageErrors'] = e2
    ctx2.close()
    # C3: brain pack downloaded -> offline: the round plays and saves; C4: one capsule file evicted -> offline
    ASK = "([type,group])=>new Promise((res,rej)=>{const c=new MessageChannel(),t=setTimeout(()=>rej(Error(type+' timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();res(e.data)};navigator.serviceWorker.controller.postMessage({type,group},[c.port2])})"
    ctx3 = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, has_touch=True, locale='ar')
    p3 = ctx3.new_page(); e3 = []; p3.on('pageerror', lambda e: e3.append(str(e)[:160]))
    p3.goto(base + '03_APPLICATION/index.html#home'); p3.wait_for_function("navigator.serviceWorker?.controller", timeout=60000); p3.wait_for_timeout(1500)
    st = p3.evaluate(ASK, ['library-offline-status', 'brain'])
    for _ in range(400):
        if st.get('complete'): break
        st = p3.evaluate(ASK, ['library-offline-batch', 'brain']); assert st.get('status') == 'ok', st
    C['brainDownloaded'] = bool(st.get('complete'))
    p3.goto(NG + 'index.html'); p3.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true,sentinel:'OFF'}))""")
    def off(on):
        if engine == 'webkit':
            down() if on else up(port)
        else:
            ctx3.set_offline(on)
    off(True)
    try:
        t0 = time.time(); p3.goto(NG + 'classic-play.html?game=mylist')
        expect(p3.locator('html')).to_have_attribute('data-classic-ready', 'mylist', timeout=22000)
        C['offlineDownloadedReadyMs'] = round((time.time() - t0) * 1000)
        fr = p3.frame_locator('#capsule'); fr.locator('#go').tap()
        its = ['كتاب', 'مفتاح', 'برتقال']; fr.locator('#ml-in').fill('\n'.join(its)); fr.locator('#bld').tap()
        for it in its: expect(fr.locator('.litem')).to_have_text(it); fr.locator('#nx').tap()
        for i, it in enumerate(its, 1):
            expect(fr.locator('#tl')).to_have_text(f'{i}/3'); fr.locator('#lp').get_by_role('button', name=it, exact=True).tap()
        expect(fr.locator('#stage .res')).to_be_visible(timeout=15000)
        d = json.loads(p3.evaluate("localStorage.getItem('miran:v2')"))
        C['offlineRoundSaved'] = len(d['hist']) == 1 and d['hist'][0]['g'] == 'mylist' and d['mylist']['items'] == its and d['sentinel'] == 'OFF'
    except Exception as ex:
        C['offlineDownloadedError'] = str(ex)[:300]
    off(False)
    p3.goto(base + '03_APPLICATION/index.html#home'); p3.wait_for_timeout(800)
    C['evicted'] = p3.evaluate("""async()=>{let n=0;for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())if(r.url.includes('classic-capsule.html')){await c.delete(r);n++}}return n}""")
    off(True)
    t0 = time.time(); p3.goto(NG + 'classic-play.html?game=mylist', wait_until='domcontentloaded')
    seen = []
    for _ in range(26):
        st = p3.evaluate("""()=>{const l=document.getElementById('classic-loading');return {h1:l?l.querySelector('h1')?.textContent:null,retry:l?!document.getElementById('classic-retry').hidden:null,links:l?[...l.querySelectorAll('a,button:not([hidden])')].map(a=>a.textContent.trim()):[],ready:document.documentElement.dataset.classicReady||null}}""")
        seen.append([round(time.time() - t0, 1), st])
        if st['ready'] or (st['h1'] and 'جارٍ تجهيز' not in st['h1']) or st['h1'] is None: break
        p3.wait_for_timeout(1000)
    C['partialPack'] = {'secondsInPreparing': seen[-1][0], 'final': seen[-1][1]}
    p3.screenshot(path=outp.replace('.json', '_partial.png'))
    off(False)
    C['pageErrors3'] = e3; res['C'] = C
    ctx3.close()
    b.close()
json.dump(res, open(outp, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False)[:3000])
