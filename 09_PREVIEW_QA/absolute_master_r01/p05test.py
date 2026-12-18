import sys,json,tempfile,functools,threading,http.server,subprocess
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,br,out=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{s.server_port}/09_PREVIEW_QA/absolute_master_r01/p05_lever/index.html'
sol=json.loads(subprocess.check_output(['node','-e',"const G=require('./09_PREVIEW_QA/absolute_master_r01/p05_lever/engine.js');console.log(JSON.stringify(G.levels.map(G.solve)))"],cwd=root))
YD='{"schemaVersion":1,"id":"pz_ydoor","sentinel":"ydoor-save-must-stay"}'
res={'browser':br,'solution_lengths':[len(x) for x in sol],'stages':[],'errors':[]}
def taps(pg,acts):
  for a in acts:pg.locator(f'[data-a="{a}"]').tap()
def moves(pg):return pg.locator('#moves').inner_text()
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,br);opt=dict(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda e:res['errors'].append(str(e)[:200]))
  pg.goto(url);pg.evaluate(f"localStorage.setItem('mindlab6:pz_ydoor',{json.dumps(YD)})");pg.reload();pg.wait_for_timeout(800)
  # stage 1: an invalid action first (hook on an empty cell) must be refused without counting a move
  m0=moves(pg);pg.locator('[data-a="hook"]').tap() if sol[0][0]!='hook' else None;pg.wait_for_timeout(150)
  res['invalid_hook_refused']=moves(pg)==m0
  taps(pg,sol[0]);pg.wait_for_timeout(300);st=pg.locator('#status').inner_text();res['stages'].append({'stage':1,'win':any(w in st for w in ('اكتملت','أحسنت','أتممت','نجحت'))});pg.screenshot(path=out+'_s1.png')
  pg.locator('#next').tap();pg.wait_for_timeout(300)
  half=len(sol[1])//2;taps(pg,sol[1][:half]);mid=moves(pg);c.close()
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.goto(url);pg.wait_for_timeout(900)
  res['restore_mid_stage2']={'stage_label':pg.locator('#stage').inner_text(),'moves_before':mid,'moves_after':moves(pg)}
  taps(pg,sol[1][half:]);pg.wait_for_timeout(300);res['stages'].append({'stage':2,'win':any(w in pg.locator('#status').inner_text() for w in ('اكتملت','أحسنت','أتممت','نجحت'))});pg.screenshot(path=out+'_s2.png')
  pg.locator('#next').tap();pg.wait_for_timeout(300);taps(pg,sol[2]);pg.wait_for_timeout(300)
  res['stages'].append({'stage':3,'win':any(w in pg.locator('#status').inner_text() for w in ('اكتملت','أحسنت','أتممت','نجحت'))});pg.screenshot(path=out+'_s3.png');c.close()
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.goto(url);pg.wait_for_timeout(900)
  res['reopen_after_stage3']={'stage_label':pg.locator('#stage').inner_text(),'status':pg.locator('#status').inner_text()}
  ls=pg.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
  res['ydoor_save_untouched']=ls.get('mindlab6:pz_ydoor')==YD;res['keys']=sorted(ls);res['lever_save']=ls.get('mindlab6:review:pz_lever_review:v1','')[:120]
  pg.screenshot(path=out+'_reopen.png');c.close()
print(json.dumps(res,ensure_ascii=False))
