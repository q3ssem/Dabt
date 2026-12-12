from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_abridge']='.map'
route=json.loads(subprocess.check_output(['node','-e',"""
const E=require('./04_PUZZLES/dragonwar1/006/engine.js'),q=[[0]];
while(q.length){const p=q.shift();if(E.solved(p)){console.log(JSON.stringify(p));break}
 if(E.energy(p)>=E.budget||p.at(-1)==E.goal)continue;
 for(const n of E.nodes)if(!p.includes(n.id)&&E.linked(p.at(-1),n.id))q.push([...p,n.id])}
"""]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_abridge')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-bridge-{mode}-{name}.png'))
 def node(i):return board.locator(f'[data-node="{i}"]')
 snap('start')
 node(0).drag_to(node(route[1]))
 assert board.locator('.beam.selected').count()==1
 node(0).tap()
 assert board.locator('.beam.selected').count()==0
 for j,i in enumerate(route[1:],1):
  node(i).tap()
  assert board.locator('.beam.selected').count()==j
  if j==3:snap('play')
 snap('ready')
 node(route[-1]).tap()
 assert 'اشتعلت' in q('#status').inner_text(),q('#status').inner_text()
 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
