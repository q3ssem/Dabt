from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_zharp']='.harp'
notes=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/081/definition.mjs';import {solve} from './04_PUZZLES/dragonwar1/081/engine.js';console.log(JSON.stringify(solve(l)[0]))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_zharp')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-harp-{mode}-{name}.png'))
 snap('start')

 if mode=="after":
  for i in range(5):
   pad=board.locator("button span").nth(i);rect=pad.bounding_box();assert rect["width"]>=48 and rect["height"]>=48
   pad.tap();assert board.get_attribute("data-last")==str(i+1);q("[data-undo]").tap()
   r=board.bounding_box();page.touchscreen.tap(r["x"]+r["width"]*(.34+.09*i),r["y"]+r["height"]*.50);assert board.get_attribute("data-last")==str(i+1);q("[data-undo]").tap()
 for i,n in enumerate(notes):
  board.locator(f'[data-note="{n}"]').tap()
  assert board.get_attribute('data-last')==str(n)
  if i==3:snap('play')
 assert q('[data-state=success]').count() or page.get_by_text('أحسنت!',exact=False).count() or page.locator('[role=dialog]').count()

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
