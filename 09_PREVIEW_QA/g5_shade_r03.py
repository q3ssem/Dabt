from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_ashade']='.shade-board'
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/020/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/020/engine.js';console.log(JSON.stringify([l.clues.map(c=>E.shade(l,c).length),Array.from({length:49},(_,i)=>i).find(i=>!l.pillars.some(([x,y])=>y*7+x===i)&&l.clues.every(c=>E.shade(l,c).includes(i)===c.shadow))]))"]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_ashade')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-shade-{mode}-{name}.png'))
 snap('start')

 for i in range(3):
  q('.tabs button').nth(i).tap()
  assert board.locator('.shadow').count()==data[0][i]
  if i==1:snap('play')
 board.locator('.tile').nth(data[1]).tap()
 q('#check').tap()
 assert 'انكشف' in q('#feedback').inner_text()

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
