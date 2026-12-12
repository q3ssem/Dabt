from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_pclock']='.clocks'

import itertools
counts=min((x for x in itertools.product(range(12),repeat=3) if all((v+sum(n*y for n,y in zip(x,g)))%12==0 for v,g in zip([6,8,8],[[1,2,0],[0,1,3],[2,0,1]]))),key=sum)

url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_pclock')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-clock-{mode}-{name}.png'))
 snap('start')

 def gear(j):return q(f'[data-gear="{j}"]')
 if mode=='after':
  original=q('.hand').evaluate_all('a=>a.map(e=>e.style.transform)')
  drag(page,gear(1),-26,0,True)
  assert q('.hand').evaluate_all('a=>a.map(e=>e.style.transform)')==original
  drag(page,gear(0),-26,0)
  assert q('.clock.linked').count()==2
  drag(page,gear(0),26,0)
  assert q('.hand').evaluate_all('a=>a.map(e=>e.style.transform)')==original
 for i,n in enumerate(counts):
  for _ in range(n):gear(i).tap()
  if i==0:snap('play')
 q('#bell').tap()
 assert 'تزامنت الساعات!' in q('#feedback').inner_text()

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
