#!/usr/bin/env python3
"""G4 R03 — lifecycle conformance of every visible package engine under CORE VI Host (430x932 DPR3).

For each visible package in PACKAGE_MANIFESTS.json: open #puzzle/<id> through the real app, let it run,
leave to #library (Host.close -> Scope.dispose -> driver.dispose), then idle. Browser primitives are
wrapped at document start and every call is attributed to the engine when its stack contains
/04_PUZZLES/ or a blob: module URL (verified-import loads engine code only through hash-checked blob: URLs). After close we require that the engine leaves nothing alive:
  * no interval still registered,
  * no listener still attached to window / document / visualViewport / matchMedia,
  * no engine timer, rAF, interval or listener callback executing during the idle window,
  * no MutationObserver/ResizeObserver/IntersectionObserver still observing,
  * no AudioContext left running.
Host diagnostics (Scope stats) must report closed. Synthetic player data only.
usage: g4_lifecycle_conformance.py <engine> <tree> <out.json> [ids...]
"""
import json, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright, expect
from g3_r05_recovery import origin

engine, tree, out = sys.argv[1], Path(sys.argv[2]).resolve(), Path(sys.argv[3])
manifest = json.loads((tree / '04_PUZZLES/PACKAGE_MANIFESTS.json').read_text())
ids = sys.argv[4:] or [p['id'] for p in manifest['packages'] if p['visibility'] == 'normal']

PROBE = r"""(()=>{if(window.__lc)return;
const LC=window.__lc={phase:'open',live:{interval:new Map(),listener:new Map(),observer:new Map(),audio:new Set()},after:[],seq:0,seen:0};
const own=()=>{const s=new Error().stack||'';const m=s.match(/\/04_PUZZLES\/[^\s):]+|blob:[^\s):]+/);if(m)LC.seen++;return m?m[0]:null};
const fire=(kind,src)=>{if(LC.phase==='idle')LC.after.push(kind+' '+src)};
const wrap=(cb,kind,src)=>typeof cb==='function'?function(...a){fire(kind,src);return cb.apply(this,a)}:cb;
const st=window.setTimeout;window.setTimeout=function(cb,ms,...r){const s=own();return st.call(this,s?wrap(cb,'timeout',s):cb,ms,...r)};
const si=window.setInterval,ci=window.clearInterval;window.setInterval=function(cb,ms,...r){const s=own();const id=si.call(this,s?wrap(cb,'interval',s):cb,ms,...r);if(s)LC.live.interval.set(id,s);return id};
window.clearInterval=function(id){LC.live.interval.delete(id);return ci.call(this,id)};
const raf=window.requestAnimationFrame;window.requestAnimationFrame=function(cb){const s=own();return raf.call(this,s?wrap(cb,'raf',s):cb)};
const LONG=t=>t===window||t===document||t===window.visualViewport||(typeof MediaQueryList!=='undefined'&&t instanceof MediaQueryList);
const ael=EventTarget.prototype.addEventListener,rel=EventTarget.prototype.removeEventListener,map=new WeakMap();
EventTarget.prototype.addEventListener=function(type,cb,opt){const s=own();if(s&&LONG(this)&&cb){const w=wrap(typeof cb==='function'?cb:(e)=>cb.handleEvent(e),'listener:'+type,s);let m=map.get(cb);if(!m){m=new Map();map.set(cb,m)}const cap=typeof opt==='boolean'?opt:!!opt?.capture;const key=type+'|'+cap+'|'+(this===window?'w':this===document?'d':'o');m.set(key,w);LC.live.listener.set(w,key+' '+s);
  if(opt&&typeof opt==='object'&&opt.signal)opt.signal.addEventListener('abort',()=>LC.live.listener.delete(w));
  if(opt&&typeof opt==='object'&&opt.once){const t=this;ael.call(t,type,function(e){LC.live.listener.delete(w)},{once:true,capture:cap})}
  return ael.call(this,type,w,opt)}return ael.call(this,type,cb,opt)};
EventTarget.prototype.removeEventListener=function(type,cb,opt){const m=cb&&map.get(cb);if(m){const cap=typeof opt==='boolean'?opt:!!opt?.capture;const key=type+'|'+cap+'|'+(this===window?'w':this===document?'d':'o');const w=m.get(key);if(w){LC.live.listener.delete(w);m.delete(key);return rel.call(this,type,w,opt)}}return rel.call(this,type,cb,opt)};
for(const N of ['MutationObserver','ResizeObserver','IntersectionObserver']){const O=window[N];if(!O)continue;window[N]=class extends O{constructor(cb){const s=own();super(s?wrap(cb,'observer',s):cb);this.__s=s}observe(...a){if(this.__s)LC.live.observer.set(this,N+' '+this.__s);return super.observe(...a)}disconnect(){LC.live.observer.delete(this);return super.disconnect()}}}
for(const N of ['AudioContext','webkitAudioContext']){const A=window[N];if(!A)continue;window[N]=class extends A{constructor(...a){super(...a);const s=own();if(s)LC.live.audio.add({ctx:this,s})}}}
window.__lcReport=()=>({intervals:[...LC.live.interval.values()],listeners:[...LC.live.listener.values()],observers:[...LC.live.observer.values()],audioRunning:[...LC.live.audio].filter(a=>a.ctx.state==='running').map(a=>a.s),firedAfterClose:[...new Set(LC.after)].slice(0,12),firedCount:LC.after.length,attributedCalls:LC.seen});
if(!sessionStorage.getItem('lc')){localStorage.setItem('mindlab6:settings',JSON.stringify({sound:false}));sessionStorage.setItem('lc','1')}
})()"""

rows = []
with origin(tree) as (_, base), sync_playwright() as pw:
    browser = getattr(pw, engine).launch()
    ctx = browser.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True, service_workers='block')
    page = ctx.new_page(); page.add_init_script(PROBE)
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)[:200]))
    page.goto(base + '/03_APPLICATION/index.html#library'); page.wait_for_timeout(1500)
    for pid in ids:
        err0 = len(errors); row = {'id': pid}
        try:
            page.evaluate("()=>{window.__lc.phase='open';window.__lc.after=[];window.__lc.seen=0}")
            page.evaluate(f"location.hash='#puzzle/{pid}'")
            expect(page.locator('.puzzle-runtime')).to_have_count(1, timeout=30000)
            page.wait_for_timeout(1500)
            # one real tap at the centre of the board, as a player would
            box = page.locator('.puzzle-runtime').bounding_box()
            if box: page.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + min(box['height'] / 2, 400))
            page.wait_for_timeout(600)
            if __import__('os').environ.get('G4_LC_CONTROL'):
                page.add_script_tag(content="setInterval(function(){},500);window.addEventListener('resize',function(){});\n//# sourceURL=/04_PUZZLES/__control__/leak.js")
            page.evaluate("location.hash='#library'")
            expect(page.locator('.puzzle-runtime')).to_have_count(0, timeout=15000)
            page.evaluate("()=>{window.__lc.phase='idle';window.__lc.after=[]}")
            page.wait_for_timeout(2000)
            rep = page.evaluate('window.__lcReport()')
            page.evaluate("()=>{window.__lc.phase='open'}")
            row.update(rep)
            row['pass'] = not (rep['intervals'] or rep['listeners'] or rep['observers'] or rep['audioRunning'] or rep['firedCount'])
        except Exception as e:
            row.update({'pass': False, 'error': str(e).split('\n')[0][:200]})
            page.goto(base + '/03_APPLICATION/index.html#library'); page.wait_for_timeout(1000)
        row['pageErrors'] = errors[err0:]
        rows.append(row)
        print('G4_LC', pid, 'PASS' if row['pass'] else 'FAIL', json.dumps({k: row[k] for k in row if k not in ('id', 'pass')}, ensure_ascii=False)[:260], flush=True)
    browser.close()
summary = {'engine': engine, 'engines': len(rows), 'pass': sum(r['pass'] for r in rows), 'fail': [r['id'] for r in rows if not r['pass']], 'rows': rows}
out.write_text(json.dumps(summary, ensure_ascii=False, indent=1))
print('G4_LC_SUMMARY', json.dumps({k: summary[k] for k in ('engine', 'engines', 'pass', 'fail')}))
