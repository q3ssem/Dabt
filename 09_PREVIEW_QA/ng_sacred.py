"""SACRED RC6 candidate — actual menu and initial lab layouts.
Full round semantics are separately checked by ng_final.py.
"""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]
out=Path('preview-qa')/engine/'ng-sacred'
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:8765/NEUROGENESIS/index.html'
rows=[]
with sync_playwright() as p:
 b=getattr(p,engine).launch()
 for width,height in [(375,667),(390,844),(430,932)]:
  ctx=b.new_context(viewport={'width':width,'height':height},has_touch=True,service_workers='block')
  page=ctx.new_page();errors=[];failed=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:failed.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
  page.goto(url)
  expect(page.locator('.game[data-game]')).to_have_count(16)
  expect(page.locator('.game.research')).to_have_count(3)
  expect(page.locator('.sacred-game-icon')).to_have_count(16)
  page.wait_for_function("[...document.querySelectorAll('.sacred-game-icon')].every(x=>x.complete&&x.naturalWidth>0)")
  assert page.locator('.game[data-game]').evaluate_all("els=>els.every(x=>getComputedStyle(x).backgroundColor==='rgba(0, 0, 0, 0)')")
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  page.screenshot(path=str(out/f'{width}-index.png'),full_page=True,animations='disabled')
  routes=page.locator('.game[data-game]').evaluate_all("els=>els.map(e=>[e.dataset.game,e.href])")
  for id,href in routes:
   page.goto(href)
   expect(page.locator('#round')).to_have_attribute('data-game',id)
   expect(page.locator('#round h2')).to_be_visible()
   assert page.locator('link[href="../sacred-lab.css"]').count()==1
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(id,width)
   # Initial study/play must contain real piece art without clicking New.
   selectors={'NG03':'.board .ng-art','NG04':'.room .ng-room','NG06':'.ng-seal','NG07':'.ng-landmark','NG08':'.ng-landmark','NG09':'.ng-hole','NG10':'.ng-motif','NG16':'.radar-grid .ng-radar','NG17':'.ng-piece','NG21':'.ng-fly','NG22':'.ng-lamp','NG23':'.ng-archive','NG25':'.ng-task'}
   if id in selectors:
    expect(page.locator('#round '+selectors[id]).first).to_be_visible()
    page.wait_for_function("sel=>[...document.querySelectorAll('#round '+sel)].every(x=>x.complete&&x.naturalWidth>0)",arg=selectors[id])
   page.screenshot(path=str(out/f'{width}-{id}.png'),full_page=True,animations='disabled')
   rows.append({'id':id,'viewport':[width,height],'entryLayout':True})
  assert not errors,errors
  assert not failed,failed
  ctx.close()
 # Deliberately hold the manifest responses before round rendering.
 # This is not a timing sleep: pagehide happens while the gate is provably active.
 race_rows=[]
 for lab,id in [('R04','NG21'),('WAVE_2','NG13'),('WAVE_3','NG24'),('R04','NG22')]:
  for scenario in ('pagehide','visibility'):
   ctx=b.new_context(viewport={'width':375,'height':667},has_touch=True,service_workers='block')
   page=ctx.new_page();held=[];errors=[];released=False
   page.on('pageerror',lambda e:errors.append(str(e)))
   def hold(route):
    if released: route.continue_()
    else: held.append(route)
   page.route('**/NEUROGENESIS/art/*/index.json',hold)
   page.goto(f'http://127.0.0.1:8765/NEUROGENESIS/{lab}/index.html?game={id}',wait_until='commit')
   root=page.locator('#round')
   expect(root).to_have_attribute('aria-busy','true')
   expect(page.locator('#start')).to_be_disabled()
   expect(root.locator('h2')).to_have_count(0)
   if scenario=='pagehide':
    page.evaluate("window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('pagehide'))")
   else:
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));document.dispatchEvent(new Event('visibilitychange'))")
   # The UI must still be gated while the lifecycle handlers have already run.
   expect(root).to_have_attribute('aria-busy','true')
   released=True
   for route in list(held): route.continue_()
   assert held, (lab,id,'no intercepted manifest')
   expect(root).not_to_have_attribute('aria-busy','true',timeout=12000)
   expect(root).to_have_attribute('data-game',id)
   expect(root).to_have_attribute('data-phase','paused' if id=='NG22' else 'cancelled')
   expect(page.locator('#start')).to_be_enabled()
   if scenario=='pagehide':
    page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
   else:
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))")
   if id=='NG22':
    expect(root).to_have_attribute('data-phase','paused')
    root.locator('[data-action=resume]').click()
    expect(root).to_have_attribute('data-phase','play')
   else:
    expect(root).to_have_attribute('data-phase','study')
    expect(page.locator('#feedback')).to_contain_text('أُعيدت الجولة')
   assert not errors, errors
   race_rows.append({'game':id,'scenario':scenario,'passed':True})
   ctx.close()
 b.close()
(out/'report.json').write_text(json.dumps({'browser':engine,'routes':rows,'lifecycleRace':race_rows,'physicalDevice':False},indent=2))
print(f'{engine}: SACRED menu and {len(rows)} initial game layouts checked')
