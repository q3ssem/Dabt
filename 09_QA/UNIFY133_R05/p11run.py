import sys,json,threading,functools,http.server,tempfile
from playwright.sync_api import sync_playwright
ROOT,OUT,TAG,B,W,H=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],int(sys.argv[5]),int(sys.argv[6])
SOL=json.load(open('/tmp/p11_master_sol.json'))
class Hd(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
res={'b':B,'w':W,'stages':{}}
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,B);c=K.launch_persistent_context(prof,viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=B=='chromium',has_touch=True,service_workers='block',**({'args':['--no-sandbox']} if B=='chromium' else {}))
  pg=c.pages[0] if c.pages else c.new_page();errs=[];bad=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:150]));pg.on('response',lambda r:bad.append(r.url[-60:]) if r.status>=400 else None)
  pg.goto(U+'#puzzle/pz_pipe');pg.wait_for_timeout(2500)
  pg.locator('.cr-stage-tile[data-stage-id="PIPE-01"]').click();pg.wait_for_timeout(1500)
  for sid in ['PIPE-0%d'%i for i in range(1,10)]:
    q=pg.locator('.puzzle-runtime').locator
    pg.wait_for_timeout(600);n=q('.af-cell').count();res.setdefault('titles',[]).append(pg.locator('.puzzle-runtime').inner_text()[:60])
    if sid in ('PIPE-01','PIPE-05','PIPE-09'):pg.screenshot(path=f'{OUT}/P11_{TAG}_{B}_{W}_{sid}_start.jpg',type='jpeg',quality=62)
    for i,k in enumerate(SOL[sid]):
      for _ in range(k):q(f'.af-cell[data-index="{i}"]').first.click(force=True);pg.wait_for_timeout(35)
    try:pg.wait_for_selector('dialog[open]',timeout=6000);won=True
    except Exception:
      won=False;res['fail_text']=pg.locator('.puzzle-runtime').inner_text()[:200];pg.screenshot(path=f'{OUT}/P11_fail_{B}_{W}_{sid}.jpg',type='jpeg',quality=60)
    if sid in ('PIPE-01','PIPE-05','PIPE-09'):pg.screenshot(path=f'{OUT}/P11_{TAG}_{B}_{W}_{sid}_win.jpg',type='jpeg',quality=62)
    res['stages'][sid]={'cells':n,'won':won}
    if not won:break
    nxt='PIPE-0%d'%(int(sid[-2:])+1)
    pg.goto(U+'#library');pg.wait_for_timeout(700);pg.goto(U+'#puzzle/pz_pipe');pg.wait_for_timeout(2200)
    t=pg.locator(f'.cr-stage-tile[data-stage-id="{nxt}"]')
    if t.count():t.first.scroll_into_view_if_needed();t.first.click();pg.wait_for_timeout(1500)
  save=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_pipe')")
  c.close()
  c=K.launch_persistent_context(prof,viewport={'width':W,'height':H},service_workers='block',**({'args':['--no-sandbox']} if B=='chromium' else {}));pg=c.pages[0] if c.pages else c.new_page()
  pg.goto(U+'#puzzle/pz_pipe');pg.wait_for_timeout(2500)
  res['save_same_after_reopen']=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_pipe')")==save
  res['unlocked_after_reopen']=pg.evaluate("()=>[...document.querySelectorAll('.cr-stage-tile')].filter(b=>!b.disabled).length")
  c.close()
res['errors']=errs;res['http_errors']=bad[:5]
print(json.dumps(res,ensure_ascii=False))
