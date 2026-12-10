#!/usr/bin/env python3
"""G4 R03 — lifecycle of the 40 registered classics in ONE page (430x932 DPR3), synthetic saves.

Wraps setInterval/setTimeout/rAF/window+document listeners/observers at document start. After the hub is
ready a baseline is taken; then every classic is started through the app's own entry (startRun([id]),
as classic-mode.js does), played for 1.5 s, quit with the visible #quit button, and the page idles 1.5 s.
After each quit we require: no interval created during that game still registered, no window/document
listener added during that game still attached, and no callback created during that game firing in the
idle window. Growth across the whole run is reported (intervals, listeners, DOM nodes, Chromium heap).
usage: g4_classic_lifecycle.py <engine> <tree> <out.json> [ids...]
"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright, expect
from g3_r05_recovery import origin

engine, tree, out = sys.argv[1], Path(sys.argv[2]).resolve(), Path(sys.argv[3])
PROBE = r"""(()=>{if(window.__cl)return;const C=window.__cl={game:null,idle:false,iv:new Map(),ls:new Map(),fired:[]};
const tag=()=>C.game;const fire=(k,g)=>{if(C.idle&&g)C.fired.push(k+' '+g)};
const wrap=(cb,k,g)=>typeof cb==='function'&&g?function(...a){fire(k,g);return cb.apply(this,a)}:cb;
const where=()=>{const f=(new Error().stack||'').split('\n').slice(2).find(l=>/LEGACY_NEURO|NEUROGENESIS|03_APPLICATION/.test(l)&&!/upgrade\/core\.js/.test(l))||'';const m=f.match(/([A-Za-z_]*\/[^\/\s]+\.(?:m?js|html)):(\d+):(\d+)/);return m?m[1]+':'+m[2]+':'+m[3]:'?'};
const st=setTimeout;window.setTimeout=function(cb,ms,...r){const g=tag();return st.call(this,wrap(cb,'timeout('+(+ms|0)+'ms) '+(g?where():''),g),ms,...r)};
const si=setInterval,ci=clearInterval;window.setInterval=function(cb,ms,...r){const g=tag();const id=si.call(this,wrap(cb,'interval',g),ms,...r);if(g)C.iv.set(id,g);return id};
window.clearInterval=function(id){C.iv.delete(id);return ci.call(this,id)};
const raf=requestAnimationFrame;window.requestAnimationFrame=function(cb){return raf.call(this,wrap(cb,'raf',tag()))};
const ael=EventTarget.prototype.addEventListener,rel=EventTarget.prototype.removeEventListener,M=new WeakMap();
EventTarget.prototype.addEventListener=function(t,cb,o){const g=tag();if(g&&cb&&(this===window||this===document)){const cap=typeof o==='boolean'?o:!!o?.capture;const w=wrap(typeof cb==='function'?cb:e=>cb.handleEvent(e),'listener:'+t,g);let m=M.get(cb);if(!m){m=new Map();M.set(cb,m)}const k=t+'|'+cap+'|'+(this===window?'w':'d');m.set(k,w);C.ls.set(w,k+' '+g);if(o?.signal)o.signal.addEventListener('abort',()=>C.ls.delete(w));if(o?.once)ael.call(this,t,()=>C.ls.delete(w),{once:true,capture:cap});return ael.call(this,t,w,o)}return ael.call(this,t,cb,o)};
EventTarget.prototype.removeEventListener=function(t,cb,o){const m=cb&&M.get(cb);if(m){const cap=typeof o==='boolean'?o:!!o?.capture;const k=t+'|'+cap+'|'+(this===window?'w':'d');const w=m.get(k);if(w){C.ls.delete(w);m.delete(k);return rel.call(this,t,w,o)}}return rel.call(this,t,cb,o)};
// App-level, not engine-owned (documented G4 R03): engine-core.js:4866 is the global capture click listener that
// schedules the layout tick 30 ms after ANY tap (the quit tap itself); engine-core.js:17 is the shared sleep()
// used only by the two boot polls for window.claude (24x and 40x 250 ms). Everything else fails the game.
const APP=/LEGACY_NEURO\/engine-core\.js:(4866|17):/;
window.__clReport=g=>({intervals:[...C.iv.values()].filter(x=>x===g),listeners:[...C.ls.values()].filter(x=>x.endsWith(' '+g)),fired:[...new Set(C.fired.filter(x=>x.endsWith(' '+g)&&!APP.test(x)))].slice(0,8),appLevel:[...new Set(C.fired.filter(x=>x.endsWith(' '+g)&&APP.test(x)))].length});
window.__clTotals=()=>({intervals:C.iv.size,listeners:C.ls.size,dom:document.getElementsByTagName('*').length});
if(!sessionStorage.getItem('cl')){localStorage.setItem('dabt:mode','main');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true}));sessionStorage.setItem('cl','1')}})()"""
rows = []
with origin(tree) as (_, base), sync_playwright() as pw:
    b = getattr(pw, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True, service_workers='block')
    page = ctx.new_page(); page.add_init_script(PROBE)
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)[:160]))
    page.goto(base + '/LEGACY_NEURO/index.html')
    page.wait_for_function("typeof startRun==='function'&&typeof G!=='undefined'&&G.length>0", timeout=30000); page.wait_for_timeout(11000)  # boot polls (40x250 ms) end
    ids = sys.argv[4:] or page.evaluate("()=>(window.__ML_CLASSIC_IDS||G.filter(g=>!g.kid&&g.id!=='delay').map(g=>g.id))")
    cdp = ctx.new_cdp_session(page) if engine == 'chromium' else None
    def heap():
        if not cdp: return None
        cdp.send('HeapProfiler.enable'); cdp.send('HeapProfiler.collectGarbage'); return cdp.send('Runtime.getHeapUsage')['usedSize']
    start = {**page.evaluate('window.__clTotals()'), 'heap': heap()}
    for gid in ids:
        e0 = len(errors); row = {'id': gid}
        try:
            page.evaluate("g=>{window.__cl.game=g;window.__cl.idle=false;window.__cl.fired=[];startRun([g])}", gid)
            expect(page.locator('#play')).to_be_visible(timeout=20000)
            if page.locator('#stage > #go').count(): page.locator('#stage > #go').tap()
            page.wait_for_timeout(1500)
            page.locator('#quit').tap(); expect(page.locator('#play')).to_be_hidden(timeout=10000)
            page.evaluate("()=>{window.__cl.game=null;window.__cl.idle=true}"); page.wait_for_timeout(1500)
            rep = page.evaluate('g=>window.__clReport(g)', gid); page.evaluate("()=>{window.__cl.idle=false}")
            row.update(rep); row['pass'] = not (rep['intervals'] or rep['listeners'] or rep['fired'])
        except Exception as e:
            row.update({'pass': False, 'error': str(e).split('\n')[0][:160]})
            page.evaluate("()=>{window.__cl.game=null}")
            if page.locator('#quit').is_visible(): page.locator('#quit').tap()
        row['pageErrors'] = errors[e0:]; rows.append(row)
        print('G4_CL', gid, 'PASS' if row['pass'] else 'FAIL', json.dumps({k: v for k, v in row.items() if k not in ('id', 'pass')}, ensure_ascii=False)[:240], flush=True)
    end = {**page.evaluate('window.__clTotals()'), 'heap': heap()}
    b.close()
summary = {'engine': engine, 'classics': len(rows), 'pass': sum(r['pass'] for r in rows), 'fail': [r['id'] for r in rows if not r['pass']], 'start': start, 'end': end, 'rows': rows}
out.write_text(json.dumps(summary, ensure_ascii=False, indent=1))
print('G4_CL_SUMMARY', json.dumps({k: summary[k] for k in ('engine', 'classics', 'pass', 'fail', 'start', 'end')}))
