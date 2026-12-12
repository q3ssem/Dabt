from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_aheart']='.coast'
data=json.loads(subprocess.check_output(['node','-e',"let e=require('./04_PUZZLES/dragonwar1/002/engine.js');console.log(JSON.stringify(e.enumerate().find(m=>e.win(m)&&m[0].line[0]==='r')))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_aheart')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-coast-{mode}-{name}.png'))
 snap('start')

 for k,m in enumerate(data):
  line=m['line'];sign=m['sign'];buttons=q('[data-line="'+line+'"]')
  if k==0:
   tile=board.locator('[data-tile]').nth(4*int(line[1]))
   drag(page,tile,sign*40,0,True);assert not buttons.first.is_disabled()
   drag(page,tile,sign*40,0)
  else:buttons.nth(int(sign>0)).tap()
  assert buttons.first.is_disabled()
  if k==2:snap('play')
 assert q('#status').get_attribute('data-kind')=='success'

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
