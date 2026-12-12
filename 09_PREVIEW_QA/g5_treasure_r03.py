from collections import deque
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
from g5_asset_batch01 import open_puzzle, serve

tree=Path(sys.argv[1]).resolve()
def definition(num):
    raw=(tree/f'04_PUZZLES/dragonwar1/{num}/definition.mjs').read_text()
    return json.loads(raw.split('export default',1)[1].strip().rstrip(';'))
level=definition('061')
n=level['n']
def distance(a,b):return abs(a//n-b//n)+abs(a%n-b%n)
answers=[]
for cell in level['land']:
    matches=[distance(a,cell)==d for a,d in zip(level['anchors'],level['distances'])]
    if sum(matches)==len(matches)-1:answers.append((matches.index(False),cell))
assert len(answers)==1
clue, treasure=answers[0]
url=serve(tree)
browser,mode=sys.argv[2:4]
out=Path(sys.argv[4])
with sync_playwright() as p:
 b=getattr(p,browser).launch()
 for width,reduce in [(430,False),(375,True)]:
  page=b.new_page(viewport={'width':width,'height':932 if width==430 else 812},device_scale_factor=3,has_touch=True,reduced_motion='reduce' if reduce else 'no-preference')
  page.set_default_timeout(6300)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
  board=open_puzzle(page,url,'pz_tmap')
  def snap(name):
   page.wait_for_timeout(420)
   if width==430:page.screenshot(path=str(out/f'{browser}-map-{mode}-{name}.png'))
  snap('start')
  cards=page.locator('[data-clue]')
  def box():return board.evaluate('e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight]')
  original=box()
  if mode=='after':
   for c in cards.all():
    assert c.evaluate('c=>c.offsetHeight>=48&&c.scrollHeight<=c.clientHeight+1')
    assert c.bounding_box()['y']+c.bounding_box()['height'] <= board.bounding_box()['y']
   assert board.locator('button:enabled').count()==21
   board.locator('button:enabled').first.tap()
   assert not board.locator('.dig-marker:not([hidden])').count()
   assert page.locator('.puzzle-runtime #status').get_attribute('data-phase')=='hint'
  for i in [0,1,2,3,3,clue]:
   cards.nth(i).tap()
   if mode=='after':assert box()==original,(original,box())
  assert not board.locator('img[src*=treasure_chest]').count()
  snap('pick')
  board.locator(f'[data-cell="{next(k for k in level["land"] if k!=treasure)}"]').tap()
  assert not board.locator('img[src*=treasure_chest]').count()
  snap('miss')
  board.locator(f'[data-cell="{treasure}"]').tap()
  assert board.locator('img[src*=treasure_chest]').count()==1
  snap('win')
  assert not errors,errors
  print(browser,mode,width,original,'WIN',flush=True)
  page.close()
 b.close()
