from g5_asset_batch01 import *
import sys,subprocess
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_yhold']='.board[data-puzzle=pz_yhold]'
from collections import deque
tree=Path.cwd()
def definition(num):
    raw=(tree/f'04_PUZZLES/dragonwar1/{num}/definition.mjs').read_text()
    return json.loads(raw.split('export default',1)[1].strip().rstrip(';'))
ship=definition('075')
w,h=ship['width'],ship['height']
queue=deque([(ship['start'],False,False,[])])
seen=set()
while queue:
    at,key,gate,path=queue.popleft()
    if at==ship['exit'] and key and gate:break
    state=(at,key,gate,len(path))
    if state in seen:continue
    seen.add(state)
    for nbor in [at-w,at+w,at-1,at+1]:
        if not 0<=nbor<w*h or abs(at//w-nbor//w)+abs(at%w-nbor%w)!=1:continue
        if nbor in ship['walls'] or nbor in ship['doors'] and not gate or nbor==ship['exit'] and not(key and gate):continue
        if nbor//w>=h-(len(path)+1)//ship['interval']:continue
        queue.append((nbor,key or nbor==ship['key'],gate or nbor==ship['lever'],path+[nbor]))
else:raise AssertionError('no test witness')

url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6200)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r:errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_yhold')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(520)
  page.screenshot(path=str(out/f'{bname}-ship-{mode}-{name}.png'))
 snap('start')

 if mode=='after':
  assert all(q(f'[data-cell="{i}"]').evaluate('b=>b.offsetWidth>=48&&b.offsetHeight>=48') for i in range(35))
  drag(page,board.locator('[data-cell="34"]'),0,-40,True)
  assert board.locator('.current').get_attribute('data-cell')=='34'
 for turn,c in enumerate(path,1):
  if mode=='after' and turn==1:drag(page,board.locator('[data-cell="34"]'),0,-36)
  else:board.locator(f'[data-cell="{c}"]').tap()
  assert board.locator('.current').get_attribute('data-cell')==str(c),(turn,c)
  assert board.locator('.flood').count()==w*(turn//ship['interval'])
  if turn==4:snap('play')
  if c==ship['lever']:assert board.locator('.open').count()==2
 assert board.locator(':disabled').count()==35

 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
