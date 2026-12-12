from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_zcomp']='.navigation-scene'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/079/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/079/engine.js';console.log(JSON.stringify(Array.from({length:8},(_,i)=>[(i+3)%8,i,(i+1)%8]).map(b=>[b,E.intersections(l,b)[0]]).find(p=>p[1])))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_zcomp')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-compass-{mode}-{name}.png'))
 snap('start')

 if mode=="after":
  drag(page,q(".compass"),46,0,True);assert not q(".bearing.selected").count()
  drag(page,q(".compass"),46,0);assert "selected" in q("#bearing-2").get_attribute("class")
 for i,d in enumerate(data[0]):
  q(f'#lm-{i}').tap()
  q(f'#bearing-{d}').tap()
 snap('play')
 q('#tile-'+data[1].replace(',','-')).tap()
 assert q('.message').get_attribute('data-phase')=='success'

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
