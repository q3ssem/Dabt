from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_parm']='.tray'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/033/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/033/engine.js';console.log(JSON.stringify((()=>{function f(s,i){if(i===l.pieces.length)return E.solved(s,l)?s.placed:null;s=E.step(s,{type:'select',i},l);for(let r=0;r<4;r++){for(let x=0;x<5;x++)for(let y=0;y<5;y++){let t=E.step(s,{type:'place',x,y},l);if(!t.error){let a=f(t,i+1);if(a)return a}}s=E.step(s,{type:'rotate'},l)}}return f(E.initial(l),0)})()))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_parm')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-relic-{mode}-{name}.png'))
 snap('start')

 for i,m in enumerate(data):
  piece=q(f'[data-test=piece{i}]')
  piece.tap()
  for _ in range(m['r']):q('[data-test=rotate]').tap()
  cell=q('[data-test=cell-%s-%s]'%(m['x'],m['y']))
  if mode=='after' and i==0:
   a=piece.bounding_box();dest=cell.bounding_box()
   x=a['x']+a['width']/2;y=a['y']+a['height']/2
   for cancel in [True,False]:
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(dest['x']+dest['width']/2,dest['y']+dest['height']/2,steps=6)
    assert q('.fit-preview').count()==4
    if cancel:piece.dispatch_event('pointercancel',{'pointerId':1})
    else:snap('ghost')
    page.mouse.up()
    assert not q('.fit-preview').count()
  else:cell.tap()
  if i==2:snap('play')
 assert q('[data-test=feedback]').get_attribute('data-phase')=='success'

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
