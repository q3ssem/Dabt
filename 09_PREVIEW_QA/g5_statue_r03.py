from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_pliar']='.statues'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/045/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/045/engine.js';console.log(JSON.stringify(E.solve(l)[0]))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_pliar')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-statue-{mode}-{name}.png'))
 snap('start')

 q('.door').nth(data['door']).tap()
 if mode=="after":
  board.locator(".guardian-row>span").first.tap();assert board.locator("[data-truth]").first.get_attribute("data-value")=="0"
 for i,v in enumerate(data['truth']):
  btn=board.locator('[data-truth]').nth(i)
  for _ in range(v):btn.tap()
  assert int(btn.get_attribute('data-value'))==v
  if i==2:snap('play')
 if not q('.door').first.is_disabled():q('[data-action=check]').tap()
 assert q('.door').first.is_disabled()

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
