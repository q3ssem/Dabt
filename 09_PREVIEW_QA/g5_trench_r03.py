from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_zshadow']='.shadow-grid'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/084/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/084/engine.js';console.log(JSON.stringify(E.createEngine(l).solutions()[0]))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_zshadow')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-trench-{mode}-{name}.png'))
 snap('start')

 def slot(i):return board.locator(f'button[data-i="{i}"]')
 if mode=='after':
  first=slot((data[0]+1)%5);first.tap()
  start=first.bounding_box();end=slot(data[0]).bounding_box()
  dx,dy=end['x']-start['x'],end['y']-start['y']
  drag(page,first,dx,dy,True);assert 'active' in first.get_attribute('class')
  drag(page,first,dx,dy);assert 'active' in slot(data[0]).get_attribute('class')
 else:slot(data[0]).tap()
 snap('play')
 for i in data[1:]:slot(i).tap()
 if not slot(0).is_disabled():q('#check').tap()
 assert q('#message').get_attribute('data-state')=='success'

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
