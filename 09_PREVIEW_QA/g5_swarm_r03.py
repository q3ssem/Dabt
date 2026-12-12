from g5_asset_batch01 import *
import sys
from playwright.sync_api import expect
bname,mode,folder=sys.argv[1:]
out=Path(folder)
url=serve(Path.cwd()).split('/03_APPLICATION')[0]+'/NEUROGENESIS/R04/index.html'
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(7500)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 page.goto(url)
 q=page.locator
 q('#game + .ml-choice-chip').tap()
 page.get_by_role('dialog').get_by_role('button',name='سرب الفراشات').tap()
 q('#start').tap()
 expect(q('#round img.ng-fly')).to_have_count(9)
 def snap(name):
  page.screenshot(path=str(out/f'{bname}-swarm-{mode}-{name}.png'))
 snap('start')
 marked=q('.swarm .token').evaluate_all('els=>els.flatMap((e,i)=>e.matches(".marked")?[i]:[])')
 assert marked
 if mode=='after':assert q('.study-star').count()==len(marked)
 q('[data-action=begin]').tap()
 assert not q('.swarm .ng-overlay,.study-star').count()
 flies=q('.swarm .token').element_handles()
 assert len(flies)==9
 snap('play')
 expect(q('#round')).to_have_attribute('data-phase','play',timeout=45000)
 answers=[flies[i].evaluate('e=>Math.floor(parseFloat(e.style.top)*.03)*3+Math.floor(parseFloat(e.style.left)*.03)') for i in marked]
 snap('pick')
 for i in range(9):
  cell=q('.swarm button').nth(i)
  cell.tap()
  assert q('.swarm [aria-pressed=true]').count()==1
  assert cell.get_attribute('aria-pressed')=='true'
  cell.tap()
  assert q('.swarm [aria-pressed=true]').count()==0
 for i in answers:q('.swarm button').nth(i).tap()
 q('[data-action=submit]').tap()
 assert q('#round h3.result').inner_text()=='أحسنت'
 snap('win')
 assert not errs,errs
 print(bname,mode,'9 adjacent tokens, tracked targets, WIN',flush=True)
 b.close()
