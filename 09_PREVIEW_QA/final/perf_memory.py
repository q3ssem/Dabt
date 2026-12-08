"""QA — frame timing, memory and cleanup-after-exit (R03 final QA). Lab measurement on a headless browser
without GPU: it shows main-thread jank and leaks, not the frame rate of a physical iPhone.
Frames: every animation frame interval while the screen is being used (scroll / taps / sheet) for 4 s.
Memory + cleanup (Chromium, CDP): open → use → leave, 20 times over puzzles and classic games; after forced GC
compare JS heap, DOM nodes, event listeners, and live timers (setInterval/setTimeout hooked from page start).
Usage: perf_memory.py <engine> <base> <out.json>"""
import sys, json, statistics
from playwright.sync_api import sync_playwright
ENG, B, OUT = sys.argv[1], sys.argv[2].rstrip('/'), sys.argv[3]
HOOK = """(()=>{const live=new Set();const si=setInterval,ci=clearInterval;window.__liveIntervals=live;
 window.setInterval=function(f,t,...a){const id=si.call(this,f,t,...a);live.add(id);return id};
 window.clearInterval=function(id){live.delete(id);return ci.call(this,id)};
 window.__frames=[];let last=0;const tick=t=>{if(last)window.__frames.push(t-last);last=t;requestAnimationFrame(tick)};requestAnimationFrame(tick)})()"""
DEEP = """sel=>{let o=[];const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(e.matches&&e.matches(sel)&&!e.disabled&&e.getBoundingClientRect().width>8)o.push(e)});w(document);return o.length}"""
TAPN = """([sel,i])=>{let o=[];const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(e.matches&&e.matches(sel)&&!e.disabled&&e.getBoundingClientRect().width>8)o.push(e)});w(document);if(o.length)o[i%o.length].click();return o.length}"""
def frames(pg, action, ms=4000):
    pg.evaluate("window.__frames.length=0")
    t = 0
    while t < ms:
        action(t); pg.wait_for_timeout(100); t += 100
    f = pg.evaluate("window.__frames.slice()")
    f = [x for x in f if x > 0]
    if not f: return {'frames': 0}
    s = sorted(f)
    p95 = s[int(len(s) * .95) - 1]
    return {'frames': len(f), 'p95_ms': round(p95, 1), 'median_ms': round(statistics.median(f), 1),
            'fps_avg': round(1000 / statistics.mean(f), 1), 'long_over_50ms': sum(1 for x in f if x > 50)}
res = {'engine': ENG, 'viewport': '430x932@3', 'headless': True, 'gpu': False, 'screens': {}, 'cleanup': None}
with sync_playwright() as p:
    br = getattr(p, ENG).launch()
    ctx = br.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3)
    ctx.add_init_script(HOOK)
    pg = ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
    def go(u, wait=2200): pg.goto(B + u); pg.wait_for_timeout(wait)
    scroll = lambda t: pg.mouse.wheel(0, 260 if (t // 1000) % 2 == 0 else -260)
    def taps(sel): return lambda t: pg.evaluate(TAPN, [sel, t // 100])
    plan = [
        ('landing scroll', '/index.html', scroll),
        ('library scroll', '/03_APPLICATION/index.html#library', scroll),
        ('puzzle pz_binary taps', '/03_APPLICATION/index.html#puzzle/pz_binary', taps('.cell')),
        ('puzzle pz_laser taps', '/03_APPLICATION/index.html#puzzle/pz_laser', taps('button')),
        ('puzzle pz_rush taps', '/03_APPLICATION/index.html#puzzle/pz_rush', taps('button')),
        ('stage sheet open/close', '/03_APPLICATION/index.html#puzzle/pz_ice', lambda t: (pg.evaluate(TAPN, ['.ml-stage-chip', 0]) if (t // 300) % 2 == 0 else pg.keyboard.press('Escape'))),
        ('brain menu scroll', '/NEUROGENESIS/index.html', scroll),
        ('classic game crash', '/LEGACY_NEURO/index.html?game=crash', lambda t: pg.evaluate(TAPN, ['#play button:not(#quit):not(#dxPauseBtn)', t // 100])),
        ('classic game mot', '/LEGACY_NEURO/index.html?game=mot', lambda t: pg.evaluate(TAPN, ['#play #go', 0])),
        ('seven seas catalog scroll', '/SEVEN_SEAS/07_LAB/seven-seas-host/index.html', scroll),
        ('athran scroll', '/ATHRAN/regenesis/index.html', scroll),
    ]
    for name, url, act in plan:
        try:
            go(url); res['screens'][name] = frames(pg, act)
        except Exception as e:
            res['screens'][name] = {'error': str(e)[:160]}
        print(name, res['screens'][name], flush=True)
    if ENG == 'chromium':
        cdp = ctx.new_cdp_session(pg)
        def sample(tag):
            cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.collectGarbage'); pg.wait_for_timeout(300)
            m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
            d = cdp.send('Memory.getDOMCounters')
            return {'at': tag, 'heapMB': round(m['JSHeapUsedSize'] / 1048576, 2), 'nodes': d['nodes'], 'listeners': d['jsEventListeners'],
                    'liveIntervals': pg.evaluate("window.__liveIntervals?window.__liveIntervals.size:-1"),
                    'stageSheets': pg.evaluate("document.querySelectorAll('.ml-stage-sheet').length")}
        cdp.send('Performance.enable')
        go('/03_APPLICATION/index.html#library')
        ids = ['pz_binary', 'pz_laser', 'pz_rush', 'pz_ice', 'pz_lock', 'pz_soko', 'pz_rid', 'pz_tpath', 'pz_pmaze', 'pz_aring']
        samples = [sample('start (library)')]
        for rnd in range(2):
            for i in ids:
                pg.evaluate("h=>location.hash=h", '#puzzle/' + i); pg.wait_for_timeout(1500)
                pg.evaluate(TAPN, ['button', 3]); pg.evaluate(TAPN, ['.ml-stage-chip', 0]); pg.keyboard.press('Escape')
                pg.evaluate("h=>location.hash=h", '#library'); pg.wait_for_timeout(600)
            samples.append(sample(f'after round {rnd + 1} (20 puzzle open/leave)'))
        res['cleanup'] = {'puzzles_in_app_document': samples}
        go('/LEGACY_NEURO/index.html', 2500)
        cs = [sample('classic start')]
        for rnd in range(2):
            for g in ['crash', 'dual', 'mot', 'series', 'dx_cargo']:
                pg.evaluate("g=>startRun([g])", g); pg.wait_for_timeout(900)
                pg.evaluate(TAPN, ['#play #go', 0]); pg.wait_for_timeout(1200)
                pg.evaluate("()=>{const q=document.querySelector('#quit');q&&q.click()}"); pg.wait_for_timeout(700)
                pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/خروج|نعم|إنهاء/.test(x.textContent));b&&b.click()}"); pg.wait_for_timeout(500)
            cs.append(sample(f'after round {rnd + 1} (5 games open/quit)'))
        res['cleanup']['classic_games'] = cs
        for k, v in res['cleanup'].items(): print(k, v, flush=True)
    res['errors'] = errs
    br.close()
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
