from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_ydoor']='.face'

import itertools
level=json.loads(Path('04_PUZZLES/dragonwar1/074/definition.mjs').read_text().split('export default')[1].strip().rstrip(';'))
counts=next(n for n in itertools.product(range(6),repeat=3) if all((v+sum(a*b[r] for a,b in zip(n,level['levers'])))%6==0 for r,v in enumerate(level['initial'])))
plan=[a for a,n in enumerate(counts) for _ in range(n)]
assert len(plan)<=level['limit']

url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_ydoor')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-door-{mode}-{name}.png'))
 snap('start')

 for i,lever in enumerate(plan):
  control=q(f'[data-lever="{lever}"]')
  if mode=="after" and i==0:
   before=q("#info").inner_text()
   drag(page,control,0,35,True)
   assert q("#info").inner_text()==before
   drag(page,control,0,35)
  else:control.tap()
  page.wait_for_timeout(365)
  if mode=='after':
   expected=[level['runes'][r][-(level['initial'][r]+sum(level['levers'][a][r] for a in plan[:i+1]))%6] for r in range(3)]
   assert q('.read-rune').all_text_contents()==expected
  if i==1:snap('play')
 assert q('#game').get_attribute('data-state')=='success'

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
