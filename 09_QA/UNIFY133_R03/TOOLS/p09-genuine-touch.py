#!/usr/bin/env python3
import argparse,asyncio,json,subprocess,threading,copy
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.async_api import async_playwright
from motion_acceptance import BASE,Quiet
OUT=Path(__file__).parent
G="id=>location.hash.includes(id)&&[...document.querySelectorAll('*')].some(el=>{const b=el.shadowRoot?.querySelector('.rush .car');return b?.getBoundingClientRect().width>0})"
DUMP="""() => {const root=[...document.querySelectorAll('*')].find(el=>el.shadowRoot?.querySelector('.rush .car')).shadowRoot, out = {scroll:scrollY, href:location.hash, journal: null, moves:root.querySelector('.moves').textContent, seals:[...root.querySelectorAll('.seal')].map(el=>[el.style.transform,el.getBoundingClientRect().x,el.getBoundingClientRect().y]),drag:root.querySelectorAll('.dragging').length}; const raw=localStorage.getItem('mindlab6:pz_rush'); if(raw){const s=JSON.parse(raw),v=s.state||s;out.journal=v.stageStates?.[v.currentStageId]?.journal??[];out.stage=v.currentStageId;out.storage=raw;} else {out.journal=[];out.stage='RUSH-01';out.storage=null;} return out;}"""
FIXTURE="""async()=>{const {createState}=await import('/04_PUZZLES/dragonwar1/004/state.mjs'); const s=createState(),g=s.engine.stage;const el=[...document.querySelectorAll('*')].find(el=>el.shadowRoot?.querySelector('.rush .car')).shadowRoot.querySelector('.grid'); const box=el.getBoundingClientRect(); const b=g.cars.map((c,i)=>({...s.engine.bounds(i),c,i})); const legal=b.find(x=>x.i!==0&&(x.left<0||x.right>0));const blocked=b.find(x=>x.i!==0&&(x.left===0||x.right===0) && (x.c[3]?x.c[0]:x.c[1])>0 && (x.c[3]?x.c[0]:x.c[1])+x.c[2]<6)||b.find(x=>x.i!==0&&(x.left===0||x.right===0));return {legal,blocked,unit:box.width/6,stage:g.id}}"""
async def run(browser,base,w,h,red,out,shots):
 c=await browser.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True,reduced_motion=red,service_workers='block')
 page=await c.new_page();cdp=await c.new_cdp_session(page) if browser.browser_type.name=='chromium' else None;errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)[:160]))
 url=base+'/03_APPLICATION/index.html#puzzle/pz_rush'
 async def enter():
  gate=page.locator('.cr-stage-tile:visible:not([disabled])')
  await page.locator('.cr-stage-tile:visible:not([disabled]), .rush .car:visible').first.wait_for(timeout=18000)
  if await gate.count() and await gate.first.is_visible():await gate.first.tap(timeout=5000)
  await page.wait_for_function(G,arg='pz_rush',timeout=11000)
 await page.goto(url,wait_until='domcontentloaded');await enter()
 await page.locator('.rush .car').first.wait_for()
 await page.locator('.rush .board').scroll_into_view_if_needed()
 await page.wait_for_timeout(120)
 f=await page.evaluate(FIXTURE)
 if not f['legal'] or not f['blocked']:raise ValueError('legal/blocked fresh-stage fixtures missing')
 dump=lambda:page.evaluate(DUMP)
 b=await dump()
 async def pointer(kind,x=None,y=None):
  await cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if x is None else [{'x':x,'y':y,'id':1}]})
 def pos(x,d):
  return (d,0) if x['c'][3]==0 else (0,d)
 async def trace(x,d,*,cross=False,drift=False,cancel=False,prefix=''):
  loc=page.locator('.rush .car[data-car="'+str(x['i'])+'"]')
  o=await loc.bounding_box();ox,oy=o['x']+o['width']/2,o['y']+o['height']/2
  assert 0<=ox<w and 0<=oy<h,(ox,oy)
  dx,dy=pos(x,d)
  if cross:dx,dy=dy,dx
  await pointer('touchStart',ox,oy)
  samples=[]
  try:
   for j in (0.25,0.5,0.75,1):
    cx,cy=pos(x,0)
    if drift and j>.5:cx,cy=((0,unit*.77) if x['c'][3]==0 else (unit*.77,0))
    await pointer('touchMove',ox+dx*j+cx,oy+dy*j+cy)
    await page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    n=await loc.bounding_box(); samples.append([round(n['x']-o['x'],2),round(n['y']-o['y'],2)])
   mid=await dump()
   if shots and prefix:await page.screenshot(path=shots/f'{out}-{w}-{red}-{prefix}.jpg',type='jpeg',quality=79)
  finally:
   await pointer('touchCancel' if cancel else 'touchEnd')
  post=await dump()
  release_box=await loc.bounding_box()
  immediately_after_release=[round(release_box['x']-o['x'],2),round(release_box['y']-o['y'],2)]
  animation=await loc.evaluate('(e)=>e.getAnimations().map(a=>[a.constructor.name,a.transitionProperty||null,a.effect?.getTiming().duration??-1])')
  await page.wait_for_timeout(330)
  end=await loc.bounding_box()
  settled=await dump()
  return {'samples':samples,'mid':mid,'post':post,'settled':settled,'immediately_after_release':immediately_after_release,'running_after_release':animation,'settled_px':[round(end['x']-o['x'],2),round(end['y']-o['y'],2)]}
 legal=f['legal'];direction=1 if legal['right']>0 else -1
 before_epoch=b['journal'];unit=f['unit']
 abandoned=await trace(legal,direction*unit*.92,cancel=True)
 cross=await trace(legal,unit*.78,cross=True)
 diagonal=await trace(legal,direction*unit*.63,drift=True,cancel=True,prefix='late-drift' if w==430 and red=='no-preference' else '')
 blocked=f['blocked'];blocked_dir=-1 if blocked['left']==0 else 1
 rejected=await trace(blocked,blocked_dir*unit*.9)
 valid=await trace(legal,direction*unit*.84,prefix='direct-contact' if w==430 and red=='no-preference' else '')
 await page.reload(wait_until='domcontentloaded');await enter()
 reopened=await dump()
 a=valid['samples'][-1]; along=legal['c'][3]
 want=[legal['i'],direction]
 expected=before_epoch+[want]
 checks={
  'direct_motion_tracks_finger_before_release': abs(a[along]-direction*unit*.84)<2.1 and abs(a[1-along])<1.1,
  'axis_lock_survives_cross_axis_drift_after_grab': abs(diagonal['samples'][-1][along]-direction*unit*.63)<2.1 and abs(diagonal['samples'][-1][1-along])<1.1,
  'preview_does_not_commit': all(x['mid']['journal']==before_epoch for x in (abandoned,cross,rejected,valid)),
  'cancel_no_commit_and_no_stuck_pointer': abandoned['settled']['journal']==before_epoch and abandoned['settled']['drag']==0 and max(map(abs,abandoned['settled_px']))<1,
  'cross_axis_no_visual_motion_or_commit': max(map(abs,cross['samples'][-1]))<1 and cross['post']['journal']==before_epoch,
  'wall_or_vehicle_caps_preview_without_commit': max(map(abs,rejected['samples'][-1]))<1 and rejected['post']['journal']==before_epoch,
  'valid_one_engine_move': valid['post']['journal']==expected and abs(valid['settled_px'][along]-direction*unit)<1.6,
  'stable_seal_previews': all(x['mid']['seals']==b['seals'] for x in (abandoned,cross,rejected,valid)),
  'save_persists_reload': reopened['journal']==expected and reopened['storage']==valid['post']['storage'],
  'reduced_motion_no_car_animation': red!='reduce' or not valid['running_after_release'],
  'no_js_errors':not errs
 }
 await c.close()
 return {'viewport':[w,h],'reduced_motion':red,'fixture':f,'checks':checks,'cancel':abandoned,'cross_axis':cross,'late_drift':diagonal,'blocked':rejected,'valid':valid,'restored_journal':reopened['journal'],'page_errors':errs}
async def main(a):
 root=Path(a.repo);sha=subprocess.check_output(['git','-C',root,'rev-parse','HEAD'],text=True).strip()
 if a.label=='baseline' and sha!=BASE:raise ValueError('not exact baseline '+sha)
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
 threading.Thread(target=s.serve_forever,daemon=True).start()
 results=[]
 async with async_playwright() as p:
  b=await (p.webkit.launch() if a.chromium=='webkit' else p.chromium.launch(executable_path=a.chromium,args=['--no-sandbox']))
  for w,h in [(430,932),(375,667)]:
   for red in ['no-preference','reduce']:
    try:results.append(await run(b,'http://127.0.0.1:'+str(s.server_port),w,h,red,a.label,OUT))
    except Exception as e:
     results.append({'viewport':[w,h],'reduced_motion':red,'error':str(e)})
    print(results[-1].get('checks',results[-1].get('error')),flush=True)
  await b.close()
 print(json.dumps([{k:v for k,v in r.items() if k in ('viewport','reduced_motion','checks','error')} for r in results]),flush=True)
 (OUT/(a.label+'-P09-trace.json')).write_text(json.dumps({'sha':sha,'label':a.label,'results':results,'scope':'actual CDP touch; P09 first authorized production stage only; no Safari/real iPhone'},ensure_ascii=False,indent=2))
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('repo');p.add_argument('--label',default='baseline');p.add_argument('--chromium',required=True);asyncio.run(main(p.parse_args()))
