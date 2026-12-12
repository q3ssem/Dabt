from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_alight']='.dial'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/012/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/012/engine.js';console.log(JSON.stringify(l.initial.flatMap((v,i)=>v===E.createEngine(l).solutions()[0][i]?[]:[i])))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_alight')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-light-{mode}-{name}.png'))
 snap('start')

 for i in data:
  board.locator(f'[data-index="{i}"]').tap()
  if mode=="after":assert board.locator(".beam[data-lit='1']").count()==board.locator(".shutter[aria-pressed=true]").count()
  if i==data[0]:snap('play')
 q('[data-action=check]').tap()
 assert q('[data-state=success]').count()

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
