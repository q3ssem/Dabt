from g5_asset_batch01 import *
import subprocess,sys
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_aflow']='#river-map'
answer=json.loads(subprocess.check_output(['node','-e',"""
const E=require('./04_PUZZLES/dragonwar1/008/engine.js');
for(let i=0;i<729;i++){const g=Array.from({length:6},(_,j)=>1+Math.floor(i/3**j)%3),r=E.evaluate(g);if(r.won){console.log(JSON.stringify({g,...r}));break}}
"""]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6400)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r: errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_aflow')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(530)
  page.screenshot(path=str(out/f'{bname}-flow-{mode}-{name}.png'))
 snap('start')
 assert q('#submit').is_disabled()
 for i,v in enumerate(answer['g']):
  q('.river-node').nth(i).tap()
  q('.opts button').nth(v-1).tap()
  if i==1:snap('play')
 if mode=='after':
  assert [int(n) for n in q('[data-volume]').evaluate_all('els=>els.map(e=>e.dataset.volume)')]==answer['values']
  assert sum(answer['values'][-3:])==64
 snap('ready')
 q('#submit').tap()
 assert 'توازنت' in q('#status').inner_text(),q('#status').inner_text()
 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
