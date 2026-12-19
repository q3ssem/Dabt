"""P58 image request walk: every stage (real taps to a solution), clue page open/return, submit/win; logs every image URL the page requests."""
import json,threading,functools,http.server,re,os,glob
from playwright.sync_api import sync_playwright
S=json.load(open('/tmp/p58sols.json'))['sols']
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
req=set();R={'stages':[]}
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block')
  pg=ctx.new_page();pg.on('request',lambda r:req.add(r.url))
  pg.goto(f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html#puzzle/pz_pvalve');pg.wait_for_timeout(4000)
  q=pg.locator('.puzzle-runtime').locator
  for k,st in enumerate(S):
    pg.goto(f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html#library');pg.wait_for_timeout(800)
    pg.goto(f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html#puzzle/pz_pvalve');pg.wait_for_timeout(2500)
    t=pg.locator('.cr-stage-gate .cr-stage-tile')
    R.setdefault('tiles',t.count())
    if t.count()>k:
      if not t.nth(k).is_enabled():R['locked_at']=k;print('LOCKED',k,pg.evaluate("()=>localStorage.getItem('mindlab6:pz_pvalve')")[:600]);break
      t.nth(k).tap();pg.wait_for_timeout(2500)
    R.setdefault('active',[]).append(pg.locator('.puzzle-runtime').locator('.ab-stage-name').first.text_content())
    if k==0:
      # extra paths: hint, wrong submit (reject), reset
      q('.ab-btn-wood').nth(0).tap();pg.wait_for_timeout(700)
      q('.ab-valve[data-valve-index="0"]').first.tap();pg.wait_for_timeout(300);q('.ab-btn-submit').first.tap();pg.wait_for_timeout(1200)
      q('.ab-btn-wood').nth(1).tap();pg.wait_for_timeout(900)
    for i,n in enumerate(st['sol']):
      for _ in range(n):q(f'.ab-valve[data-valve-index="{i}"]').first.tap();pg.wait_for_timeout(260)
    q('.ab-clue-launch').first.tap();pg.wait_for_timeout(400);q('.ab-clue-return').first.tap();pg.wait_for_timeout(300)
    q('.ab-btn-submit').first.tap();pg.wait_for_timeout(1800)
    done=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_pvalve')")
    R['stages'].append({'id':st['id'],'enabled':True})
    for t in ['متابعة','التالي','المرحلة التالية','إغلاق']:
      x=pg.get_by_text(t,exact=False)
      if x.count() and x.first.is_visible():
        try:x.first.tap();pg.wait_for_timeout(800)
        except Exception:pass
  R['final_save']=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_pvalve')")[:300]
  pg.screenshot(path='09_QA/UNIFY133_R02/P58/netwalk_end.png');b.close()
img=sorted(u.split('/04_PUZZLES/dragonwar1/005/')[1] for u in req if '/04_PUZZLES/dragonwar1/005/' in u and re.search(r'\.(webp|png|jpe?g|svg)(\?|$)',u))
R['requested_005_images']=img
allimg=sorted(os.path.relpath(f,'04_PUZZLES/dragonwar1/005') for f in glob.glob('04_PUZZLES/dragonwar1/005/assets/**/*',recursive=True) if re.search(r'\.(webp|png|jpe?g|svg)$',f))
R['never_requested']=[f for f in allimg if f not in img]
json.dump(R,open('09_QA/UNIFY133_R02/P58/NETWALK.json','w'),ensure_ascii=False,indent=1)
print(len(img),'requested;',len(R['never_requested']),'never requested');print('\n'.join(R['never_requested']));print(R['final_save'][:200])
