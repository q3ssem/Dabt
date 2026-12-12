from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_zcur']='.oceangrid'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/080/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/080/engine.js';console.log(JSON.stringify(E.proof(l)[0].groups.map((v,i)=>[Object.keys(l.gates).find(k=>l.gates[k][0]===i),(4+v-l.initial[i])%4])))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_zcur')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-coral-{mode}-{name}.png'))
 snap('start')

 if mode=="after":assert board.locator(".checkpoint").count()==3
 for k,(cell,n) in enumerate(data):
  for _ in range(n):
   board.locator(f'[data-cell="{cell}"]').tap()
  if k==1:snap('play')
 q('#launch').tap()
 assert q('.message').get_attribute('data-phase')=='success'
 page.wait_for_timeout(1700)

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
