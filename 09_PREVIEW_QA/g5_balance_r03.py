from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_pheart']='.balance-scene'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/041/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/041/engine.js';console.log(JSON.stringify((()=>{let e=E.createEngine(l),a=e.snapshot().placement;function f(b){if(b.length===a.length)return e.evaluate(b).solved?b:null;for(let x of l.slots)if(!b.includes(x)){let r=f([...b,x]);if(r)return r}}return f([]).flatMap((v,i)=>v===a[i]?[]:[[i,v]])})()))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_pheart')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-balance-{mode}-{name}.png'))
 snap('start')

 for k,(i,slot) in enumerate(data):
  piece=q(f'[data-piece="{i}"]');hook=q(f'[data-slot="{slot}"]')
  if k==0 and mode=='after':
   piece.scroll_into_view_if_needed()
   a=piece.bounding_box();dest=hook.bounding_box()
   dx=dest['x']+dest['width']/2-a['x']-a['width']/2;dy=dest['y']+dest['height']/2-a['y']-a['height']/2
   drag(page,piece,dx,dy,True);assert not q('.drop-preview').count()
   drag(page,piece,dx,dy)
  else:piece.tap();hook.tap()
  if k==1:snap('play')
 assert q('#message').get_attribute('data-phase')=='success'

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
