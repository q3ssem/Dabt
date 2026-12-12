from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
routes=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import level from './04_PUZZLES/dragonwar1/048/definition.mjs'
import * as E from './04_PUZZLES/dragonwar1/048/engine.js'
function path(d){
let s=E.initial(d);return E.solve(d).witness.map(a=>{s=E.act(d,s,a);return {p:s.p,ports:d.masks.map((_,i)=>E.ports(d,s,i))}})}
console.log(JSON.stringify([path(level),path({...level,...level.expert})]))
"""]))
PUZZLES['pz_pmaze']='.board'
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 for index,route in enumerate(routes):
  page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,reduced_motion='reduce' if index else 'no-preference')
  page.set_default_timeout(6300)
  errs=[]
  page.on('pageerror',lambda e:errs.append(str(e)))
  page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
  board=open_puzzle(page,url,'pz_pmaze')
  q=page.locator('.puzzle-runtime').locator
  def snap(name):
   page.wait_for_timeout(430)
   if not index:page.screenshot(path=str(out/f'{bname}-maze-{mode}-{name}.png'))
  if index:q('[data-challenge=expert]').tap()
  snap('start')
  y=board.bounding_box()['y']
  for j,r in enumerate(route):
   board.locator(f'[data-cell="{r["p"]}"]').tap()
   assert board.locator('.current').get_attribute('data-cell')==str(r['p'])
   if mode=='after':
    assert board.locator('[data-cell]').evaluate_all('a=>a.map(e=>Number(e.dataset.ports))')==r['ports']
    assert abs(board.bounding_box()['y']-y)<2
   if j==4:snap('play')
  assert q('#feedback').get_attribute('data-state')=='success',q('#feedback').inner_text()
  snap('win')
  assert not errs,errs
  print(bname,mode,index,len(route),'WIN',flush=True)
  page.close()
 b.close()
