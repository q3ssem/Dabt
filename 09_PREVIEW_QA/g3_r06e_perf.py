#!/usr/bin/env python3
"""G3 R06-E — measured runtime cost of the historical entry (430x932, DPR 3). Read-only, synthetic saves.

Per engine and per classic (dual, cards, dx_balance), CYCLES real open -> start -> quit cycles in one
page, measuring: time until #go is visible on a cold load, requests and transferred bytes of the cold
load, live setInterval timers, MutationObservers created, window/document listeners, rAF callbacks per
second while idle on the hub, and (Chromium) JS heap after forced GC following the cycles.
usage: g3_r06e_perf.py <engine> <tree> <label> <out.json> [cycles]
"""
import json, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright, expect
from g3_r05_recovery import origin

engine, tree, label, out = sys.argv[1], Path(sys.argv[2]).resolve(), sys.argv[3], Path(sys.argv[4])
CYCLES = int(sys.argv[5]) if len(sys.argv) > 5 else 12
PROBE = """(()=>{if(window.__perf)return;const P=window.__perf={intervals:new Set(),mo:0,raf:0,listeners:0};
 const si=window.setInterval,ci=window.clearInterval;window.setInterval=function(...a){const id=si.apply(this,a);P.intervals.add(id);return id};
 window.clearInterval=function(id){P.intervals.delete(id);return ci.call(this,id)};
 const MO=window.MutationObserver;window.MutationObserver=class extends MO{constructor(c){super(c);P.mo++}};
 const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(c){P.raf++;return raf.call(this,c)};
 for(const T of [Window.prototype,Document.prototype]){const add=T.addEventListener;T.addEventListener=function(...a){P.listeners++;return add.apply(this,a)}}
 if(!sessionStorage.getItem('p')){localStorage.setItem('dabt:mode','main');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true}));sessionStorage.setItem('p','1')}})()"""
STATE = "({intervals:window.__perf.intervals.size,mutationObservers:window.__perf.mo,rafCalls:window.__perf.raf,windowDocListeners:window.__perf.listeners})"
result = {'engine': engine, 'label': label, 'viewport': '430x932@3', 'cycles': CYCLES, 'games': {}}
with origin(tree) as (_, base), sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    for game in ('dual', 'cards', 'dx_balance'):
        ctx = browser.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True)
        page = ctx.new_page(); page.add_init_script(PROBE)
        reqs = []; page.on('requestfinished', lambda r: reqs.append(r))
        t = time.monotonic(); page.goto(base + '/LEGACY_NEURO/index.html?game=' + game)
        expect(page.locator('#stage > #go')).to_be_visible(timeout=45000); ready = round(1000 * (time.monotonic() - t))
        page.wait_for_timeout(1500)
        cold = len(reqs)
        size = 0
        for r in reqs:
            try: size += r.sizes()['responseBodySize']
            except Exception: pass
        cdp = ctx.new_cdp_session(page) if engine == 'chromium' else None
        def heap():
            if not cdp: return None
            cdp.send('HeapProfiler.enable'); cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.collectGarbage')
            return cdp.send('Runtime.getHeapUsage')['usedSize']
        h0 = heap(); dom0 = page.evaluate('document.getElementsByTagName("*").length')
        for i in range(CYCLES):
            if not page.locator('#stage > #go').count():
                page.goto(base + '/LEGACY_NEURO/index.html?game=' + game); expect(page.locator('#stage > #go')).to_be_visible(timeout=45000)
            page.locator('#stage > #go').tap(); page.wait_for_timeout(700)
            if page.locator('#fit-op-start').count(): page.locator('#fit-op-start').tap(); page.wait_for_timeout(500)
            page.locator('#quit').tap(); expect(page.locator('#play')).to_be_hidden()
            # same page, no reload: reopen through the app's own entry (as classic-mode.js does)
            page.evaluate("id=>startRun([id])", game); expect(page.locator('#stage > #go')).to_be_visible(timeout=45000)
        page.wait_for_timeout(1000)
        st0 = page.evaluate(STATE); page.wait_for_timeout(2000); st1 = page.evaluate(STATE)
        idle_raf = round((st1['rafCalls'] - st0['rafCalls']) / 2, 1)
        h1 = heap(); dom1 = page.evaluate('document.getElementsByTagName("*").length')
        result['games'][game] = {'coldReadyMs': ready, 'coldRequests': cold, 'coldBodyBytes': size, **st1, 'idleRafPerSec': idle_raf,
                                 'heapAfterGcStart': h0, 'heapAfterGcEnd': h1, 'domNodesStart': dom0, 'domNodesEnd': dom1}
        print('R06E', label, engine, game, json.dumps(result['games'][game]), flush=True)
        ctx.close()
    browser.close()
out.write_text(json.dumps(result, indent=1))
