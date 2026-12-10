#!/usr/bin/env python3
"""Fail-safe diagnostic of the *untouched* legacy entry: capture actual pointer events and DOM state."""
import json,sys,time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from g3_r05_recovery import origin
engine=sys.argv[1]
out=Path('/tmp/r06b-diagnose');out.mkdir(exist_ok=True)
report={}
with origin(Path.cwd()) as (_,base),sync_playwright() as pw:
 b=getattr(pw,engine).launch()
 for route in ('query','catalog','direct'):
  for game in ('dual','cards'):
   ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
   p=ctx.new_page()
   errors=[];failed=[];requests=set();console=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('requestfailed',lambda req:failed.append([urlsplit(req.url).path,req.failure]))
   p.on('request',lambda req:requests.add(urlsplit(req.url).path))
   p.on('console',lambda msg:console.append([msg.type,msg.text[:500]]) if msg.type in ('warning','error') else None)
   p.add_init_script("""(()=>{if(!sessionStorage.getItem('r06b-init')){localStorage.setItem('dabt:mode','main');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true,sentinel:'R06B'}));sessionStorage.setItem('r06b-init','1')}window.r06Events=[];for(const type of ['pointerdown','pointerup','touchstart','touchend','click'])document.addEventListener(type,e=>{if(window.r06Events.length<100)window.r06Events.push({type,id:e.target.id,cls:String(e.target.className),prevented:e.defaultPrevented})},true)})()""")
   tag=route+'-'+game
   row={'errors':errors,'failedRequests':failed,'console':console}
   try:
    if route=='direct':
     p.goto(base+'/NEUROGENESIS/classic-play.html?game='+game)
     p.locator('html[data-classic-ready="'+game+'"]').wait_for(timeout=30000)
     surface=p.frame_locator('#capsule')
    elif route=='query':
     p.goto(base+'/LEGACY_NEURO/index.html?game='+game)
     surface=p
    else:
     p.goto(base+'/LEGACY_NEURO/index.html')
     p.locator('.tab[data-tab="games"]').tap()
     p.locator('[data-open="'+game+'"]').tap()
     surface=p
    go=surface.locator('#go');go.wait_for(state='visible',timeout=30000)
    # Sample actual DOM before the real UI event; do not invoke any internal gameplay API.
    row['before']=go.evaluate("""e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {text:e.textContent,onclick:typeof e.onclick,hit:hit?.id,hitClass:String(hit?.className),run:typeof RUN!=='undefined'?RUN?.queue:null,stage:document.querySelector('#stage')?.innerText.slice(0,300),ready:!!window.__mlPlayReady}}""")
    p.screenshot(path=out/(tag+'-before.png'))
    go.tap()
    p.wait_for_timeout(3200)
    row['after']=surface.locator('#stage').evaluate("""e=>({text:e.innerText.slice(0,600),intro:!!e.querySelector('.intro'),go:!!e.querySelector('#go'),run:typeof RUN!=='undefined'?RUN?.queue:null,events:window.r06Events,ready:!!window.__mlPlayReady})""")
    row['started']=not row['after']['intro']
    p.screenshot(path=out/(tag+'-after.png'))
   except Exception as e:row['error']=str(e)
   row['storyRequests']=sorted(x for x in requests if x.startswith('/LEGACY_NEURO/motion/') or '/LEGACY_NEURO/atheran/' in x or '/LEGACY_NEURO/ui/journey-' in x)
   report[tag]=row
   (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
   print('R06B_DIAG',tag,json.dumps(row,ensure_ascii=False),flush=True)
   ctx.close()
 b.close()
