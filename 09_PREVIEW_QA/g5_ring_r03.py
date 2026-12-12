from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_aring']='.trunk-location'
answers=json.loads(subprocess.check_output(['node','-e',"""
const E=require('./04_PUZZLES/dragonwar1/018/engine.js');console.log(JSON.stringify(E.samples.map((s,i)=>E.rings.findIndex((_,j)=>E.matching(i,j)))))
"""]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_aring')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-ring-{mode}-{name}.png'))
 snap('start')
 def box():return q('#sample-plot').evaluate('e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight]')
 for index,n in enumerate(answers):
  q(f'[data-sample="{index}"]').tap()
  previous=box()
  if mode=='after':
   for selector in ['#earlier','#later','[data-sample="0"]','#check']:
    assert q(selector).evaluate('e=>e.offsetWidth>=48&&e.offsetHeight>=48'),selector
  for i in range(n):
   q('#later').tap()
   assert q('#move').input_value()==str(i+1)
   if mode=='after':assert box()==previous
  if index==0:snap('play')
  q('#check').tap()
  assert '✓' in q(f'[data-sample="{index}"]').inner_text()
 assert 'أحسنت' in q('#status').inner_text()
 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
