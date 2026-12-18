import sys,functools,threading,http.server,json,tempfile
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,br,out=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
e=f'http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html'
res={'browser':br,'families':{},'errors':[]}
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,br);opt=dict(viewport={'width':430,'height':932},device_scale_factor=2,is_mobile=True,has_touch=True)
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda x:res['errors'].append(str(x)[:200]))
  pg.goto(e+'#library');pg.wait_for_timeout(3000)
  ids=pg.evaluate("[...document.querySelectorAll('.ml-lib-list.multi .ml-lib-card')].map(c=>c.dataset.game)")
  for gid in ids:
    pg.goto(e+'#library');pg.wait_for_timeout(1500)
    pg.locator(f'.ml-lib-card[data-game="{gid}"] .ml-lib-face').tap();pg.wait_for_timeout(2500)
    tiles=pg.locator('.cr-stage-gate .cr-stage-tile:not(:disabled)')
    n=tiles.count();pick=tiles.nth(1) if n>1 else tiles.nth(0)
    num=pick.get_attribute('data-num');pick.tap();pg.wait_for_timeout(1200)
    for i in range(4):
      bs=pg.locator('.puzzle-runtime button:visible:enabled')
      if bs.count():
        try:bs.nth(min(i,bs.count()-1)).tap(timeout=3000)
        except Exception:pass
      pg.wait_for_timeout(350)
    res['families'].setdefault(gid,{})['saved']=pg.evaluate(f"!!localStorage.getItem('mindlab6:{gid}')")
    pg.goto(e+'#library');pg.wait_for_timeout(1800)
    lab=pg.locator(f'.ml-lib-card[data-game="{gid}"] .ml-lib-launch').inner_text()
    res['families'][gid].update({'open_tiles':n,'picked':num,'card_label':lab})
  c.close()
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda x:res['errors'].append(str(x)[:200]))
  pg.goto(e+'#library');pg.wait_for_timeout(3000)
  for gid,r in res['families'].items():
    pg.goto(e+'#library');pg.wait_for_timeout(1500)
    b=pg.locator(f'.ml-lib-card[data-game="{gid}"] .ml-lib-launch');r['label_after_reopen']=b.inner_text();b.tap();pg.wait_for_timeout(2800)
    gate_hidden=pg.evaluate("(()=>{const g=document.querySelector('.cr-stage-gate');return !g||g.hidden})()")
    r['opened_into_play']=gate_hidden
    pg.locator('.runtime-stages-back:visible').first.tap() if pg.locator('.runtime-stages-back:visible').count() else None;pg.wait_for_timeout(800)
    r['active_tile']=pg.evaluate("document.querySelector('.cr-stage-gate [data-resume=true]')?.dataset.num||null")
    r['ok']=(not r['saved'] and r['card_label']=='ابدأ') or r['card_label'].endswith(r['picked']) and r['label_after_reopen']==r['card_label'] and (gate_hidden and r['active_tile']==r['picked'] if r['saved'] else True)
  pg.screenshot(path=out);c.close()
print(json.dumps(res,ensure_ascii=False))
