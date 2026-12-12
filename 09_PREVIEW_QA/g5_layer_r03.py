from g5_asset_batch01 import *
import sys
bname,mode,folder=sys.argv[1:]
out=Path(folder)
PUZZLES['pz_alayer']='#strata'
level=json.loads(Path('04_PUZZLES/dragonwar1/011/definition.mjs').read_text().split('export default')[1].strip().rstrip(';'))
path=[]
for i,l in enumerate(level['layers']):
 path.append(l['id'])
 path.extend(c['id'] for c in level['cuts'] if c['top']==i)
url=serve(Path.cwd())
with sync_playwright() as p:
 b=getattr(p,bname).launch()
 page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True)
 page.set_default_timeout(6300)
 errs=[]
 page.on('pageerror',lambda e:errs.append(str(e)))
 page.on('response',lambda r: errs.append(r.url) if r.status>=400 else None)
 board=open_puzzle(page,url,'pz_alayer')
 q=page.locator('.puzzle-runtime').locator
 def snap(name):
  page.wait_for_timeout(400)
  page.screenshot(path=str(out/f'{bname}-layer-{mode}-{name}.png'))
 def tile(id):return q(f'#bank [data-id="{id}"]')
 snap('start')
 if mode=='after':
  drag(page,tile(path[1]),0,-120,True)
  assert not q('#timeline button').count()
  tile(path[1]).tap()
  tile(path[0]).drag_to(q('#timeline'))
  assert q('#timeline button').count()==2
  q('#earlier').tap()
  assert q('#timeline button').first.get_attribute('data-id')==path[0]
  q('#timeline button').last.tap()
 else:tile(path[0]).tap()
 for i,id in enumerate(path[1:]):
  tile(id).tap()
  if i==4:snap('play')
 assert q('#status').get_attribute('data-kind')=='success',q('#status').inner_text()
 snap('win')
 assert not errs,errs
 print(bname,mode,'WIN',flush=True)
 b.close()
