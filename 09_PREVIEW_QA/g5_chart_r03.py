from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
routes=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import level from './04_PUZZLES/dragonwar1/050/definition.mjs'
import * as E from './04_PUZZLES/dragonwar1/050/engine.js'
function path(d){
const q=[[d.start,[]]],seen=new Set
while(q.length){let [s,p]=q.shift();if(E.won(d,s))return p;if(seen.has(String(s)))continue;seen.add(String(s))
for(const a of [{dx:-1,dy:0},{dx:0,dy:1},{rotate:true},{dx:1,dy:0},{dx:0,dy:-1}]){
const v=E.act(d,s,a);if(v)q.push([v,[...p,{a,count:E.matches(d,v)}]])}}}
console.log(JSON.stringify([path(level),path({...level,...level.expert})]))
"""]))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 for index,route in enumerate(routes):
  page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,reduced_motion='reduce' if index else 'no-preference')
  page.set_default_timeout(6300)
  errs=[]
  page.on('pageerror',lambda e:errs.append(str(e)))
  page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
  board=open_puzzle(page,url,'pz_pobs')
  q=page.locator('.puzzle-runtime').locator
  def snap(name):
   page.wait_for_timeout(430)
   if not index:page.screenshot(path=str(out/f'{bname}-chart-{mode}-{name}.png'))
  if index:q('[data-challenge=expert]').tap()
  snap('start')
  y=board.bounding_box()['y']
  layer=q('.gold-layer')
  initial=layer.get_attribute('style')
  drag(page,board,-60,0,True)
  assert layer.get_attribute('style')==initial
  for j,r in enumerate(route):
   a=r['a']
   if 'rotate' in a:q('#rotate').tap()
   elif index and mode=='after':q(f'[data-step="{a["dx"]},{a["dy"]}"]').tap()
   else:drag(page,board,55*a['dx'],55*a['dy'])
   page.wait_for_timeout(310)
   if mode=='after':
    assert q('.aligned-star').count()==r['count'],(j,r)
    assert abs(board.bounding_box()['y']-y)<2
   if j==1:snap('play')
  assert q('#feedback').get_attribute('data-state')=='success',q('#feedback').inner_text()
  snap('win')
  assert not errs,errs
  print(bname,mode,index,len(route),'WIN',flush=True)
  page.close()
 b.close()
