from g5_asset_batch01 import *
import sys,subprocess
PUZZLES['pz_pvalve']='.ab-machine'
browser,mode=sys.argv[1:3]
out=Path(sys.argv[3])
out.mkdir(parents=True,exist_ok=True)
def snap(name):
 page.wait_for_timeout(570)
 page.screenshot(path=str(out/f'{browser}-{mode}-{name}.png'))
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,browser).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
 page.set_default_timeout(5500)
 m=open_puzzle(page,url,'pz_pvalve')
 q=page.locator
 v=q('.ab-valve')
 def rates():return list(map(int,q('.ab-valve-rate').all_text_contents()))
 snap('start')
 print(q('.ab-stage').evaluate('e=>[e.offsetHeight,e.scrollHeight,getComputedStyle(e).fontFamily]'),q('.ab-pipe').evaluate_all('a=>a.map(e=>[e.offsetLeft,e.offsetTop,e.width,e.height,getComputedStyle(e).transform,e.naturalWidth])'))
 v.first.tap()
 assert rates()==[1,0,0,0],rates()
 drag(page,v.first,-35,0,True)
 assert rates()==[1,0,0,0]
 drag(page,v.first,-35,0)
 assert rates()==[0]*4
 q('.ab-btn-submit').tap()
 print(q('.ab-telemetry').inner_text(),errors)
 snap('test')
 if mode!='before':
  for i in range(4):
   v.nth(i).tap()
   q('.ab-minus').tap()
   assert rates()==[0]*4
  drag(page,v.first,0,38)
  assert rates()==[0]*4
 answer=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import * as E from './04_PUZZLES/dragonwar1/005/abyss-engine.mjs';const d=E.definition(E.initial()),n=d.maxRate+1; for(let i=0;i<n**4;i++){let a=[0,1,2,3].map(k=>Math.floor(i/n**k)%n);if(E.solved(d,a)){console.log(JSON.stringify(a));break}}"""]))
 for i,n in enumerate(answer):
  for j in range(n):v.nth(i).tap()
 assert rates()==answer,rates()
 snap('flow')
 q('.ab-btn-submit').tap()
 q('.ab-stage.is-victory').wait_for(state='attached')
 snap('win')
 assert not errors,errors
 print(browser,mode,'WIN')
 b.close()
