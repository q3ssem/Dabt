import sys,json,tempfile,functools,threading,http.server
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,br,out=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{s.server_port}/09_PREVIEW_QA/absolute_master_r01/p57_a01_stages/index.html'
SH=[['00100','01110','11111','00100','00100'],['00100','01110','11111','01110','00100'],['10001','11011','10101','10001','10001']]
PROD='{"schemaVersion":1,"id":"pz_pcrypt","sentinel":"production-save-must-stay"}'
res={'browser':br,'stages':[],'errors':[]}
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,br);opt=dict(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda e:res['errors'].append(str(e)[:200]))
  pg.goto(url);pg.evaluate(f"localStorage.setItem('mindlab6:pz_pcrypt',{json.dumps(PROD)})");pg.reload();pg.wait_for_timeout(800)
  for k,sh in enumerate(SH):
    pg.locator(f'.stages button[data-stage="{k}"]').tap();pg.wait_for_timeout(300)
    for r in range(5):
      for cc in range(5):pg.locator(f'.cell[data-r="{r}"][data-c="{cc}"]').tap()
    pg.locator('.check').tap();pg.wait_for_timeout(200);wrong=pg.evaluate("document.body.dataset.won")=='false' and pg.locator('#feedback').get_attribute('data-phase')=='error'
    for r in range(5):
      for cc in range(5):
        if sh[r][cc]=='0':pg.locator(f'.cell[data-r="{r}"][data-c="{cc}"]').tap()
    pg.locator('.check').tap();pg.wait_for_timeout(300);won=pg.evaluate("document.body.dataset.won")=='true'
    pg.screenshot(path=f'{out}_stage{k+1}_win.png')
    res['stages'].append({'stage':k+1,'wrong_rejected':wrong,'win':won})
  c.close()
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.goto(url);pg.wait_for_timeout(800)
  for k in range(3):
    pg.locator(f'.stages button[data-stage="{k}"]').tap();pg.wait_for_timeout(300)
    res['stages'][k]['restored_after_close']=pg.evaluate("document.body.dataset.restored")=='true' and pg.evaluate("document.body.dataset.won")=='true'
  res['production_pcrypt_save_untouched']=pg.evaluate("localStorage.getItem('mindlab6:pz_pcrypt')")==PROD
  res['review_keys']=sorted(k for k in pg.evaluate("Object.keys(localStorage)") if 'review' in k)
  pg.screenshot(path=f'{out}_reopen.png');c.close()
print(json.dumps(res,ensure_ascii=False))
