"""Play the first valve cycle and probe all supported branch fractions."""
from g5_asset_batch01 import *
import sys
PUZZLES['pz_pvalve']='.ab-machine'
PUZZLES['pz_aflow']='.river-scene'
base=serve(Path.cwd())
with sync_playwright() as pw:
 browser=getattr(pw,sys.argv[1]).launch()
 for width,mode in [(430,'no-preference'),(375,'reduce')]:
  p=browser.new_page(viewport=dict(width=width,height=932),device_scale_factor=3,reduced_motion=mode,has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  m=open_puzzle(p,base,'pz_pvalve')
  dial=m.locator('.ab-live-dial')
  valves=m.locator('.ab-valve')
  period=[]
  for i in range(7):
   valves.first.tap()
   rates=list(map(int,m.locator('.ab-valve-rate').all_text_contents()))
   assert int(dial.get_attribute('data-total'))==sum(rates)
   deg=float(dial.evaluate("e=>e.style.getPropertyValue('--bearing')")[:-3])
   assert abs(deg+110-220*sum(rates)/int(dial.get_attribute('data-limit')))<.001
   assert m.locator('.ab-pipe').evaluate_all('xs=>xs.map(x=>Number(x.dataset.rate))')==rates
   assert m.locator('[data-result=idle]').count()
   if rates[0]:period.append(float(m.locator('.ab-pipe').first.evaluate("e=>e.style.getPropertyValue('--period')")[:-1]))
  assert period==sorted(period,reverse=True) and len(set(period))>2
  p.locator('.ab-btn-submit').tap()
  assert m.locator('[data-result=retry]').count()
  if mode=='reduce':assert not dial.evaluate('e=>e.getAnimations({subtree:true}).length')
  print(width,mode,'flow and pressure',period,flush=True)
  p.goto(base+'#library');p.wait_for_timeout(600)
  scene=open_puzzle(p,base,'pz_aflow')
  q=p.locator('.puzzle-runtime').locator
  assert q('.opts button').count()==3
  for v in [1,2,3,1]:
   q('.opts button').nth(v-1).tap()
   totals=q('[data-volume]').evaluate_all("els=>els.map(e=>+e.dataset.volume)")
   assert totals[:2]==[16*v,64-16*v],totals
  scene.locator('.river-node').nth(1).tap()
  assert q('.inflow-meter').inner_text()=='١٦'
  assert not errors,errors
  print('branches',width,'PASS',flush=True)
  p.close()
 browser.close()
