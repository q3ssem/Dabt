from g5_asset_batch01 import *
import subprocess,sys
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_aroot']='.roots'
routes=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import d from './04_PUZZLES/dragonwar1/019/definition.mjs'
import {create,act} from './04_PUZZLES/dragonwar1/019/engine.js'
function path(level){
 const q=[[create(level),'']],seen=new Set;
 while(q.length){
  let [s,p]=q.shift();if(s.won)return p;
  let k=[s.row,s.col,s.turn%level.width].join();if(seen.has(k))continue;
  seen.add(k);
  for(let a of 'ulrw'){
   let r=act(s,{type:'move',args:[a]});if(r.accepted)q.push([r.state,p+a])
  }
 }throw Error('unreachable')
}
console.log(JSON.stringify([path(d),path({...d,...d.expert})]))
"""]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 for expert,route in enumerate(routes):
  page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,reduced_motion='reduce' if expert else 'no-preference')
  page.set_default_timeout(5000)
  errs=[]
  page.on('pageerror',lambda e:errs.append(str(e)))
  page.on('response',lambda r: errs.append(r.url) if r.status>=400 else None)
  board=open_puzzle(page,url,'pz_aroot')
  q=page.locator
  if expert:q('[data-action="challenge:expert"]').tap()
  def snap(name):
   page.wait_for_timeout(650)
   if not expert:page.screenshot(path=str(out/f'{bname}-roots-{mode}-{name}.png'))
  snap('start')
  if mode=='after':
   for c in board.locator('button').all():
    assert c.evaluate('e=>e.offsetHeight>=44&&e.offsetWidth>=44')
   start=board.bounding_box()
   q('[data-action="move:w"]').tap()
   assert abs(board.bounding_box()['y']-start['y'])<2
   q('#undo').tap()
  for step,a in enumerate(route):
   q(f'[data-action="move:{a}"]').tap()
   if step==2:snap('play')
   if mode=='after' and expert:assert board.evaluate('e=>e.getAnimations({subtree:true}).length')==0
  assert q('#feedback').get_attribute('data-phase')=='success',q('#feedback').inner_text()
  snap('win')
  assert not errs,errs
  print(bname,mode,expert,len(route),'WIN',flush=True)
  page.close()
 b.close()
