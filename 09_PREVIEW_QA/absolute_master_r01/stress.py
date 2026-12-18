"""30-minute continuous Chromium stress on the assembled review build: loops the six ported puzzles (real-tap wins,
puzzle save cleared before each loop so the round is played again; library progress kept), P05/P57 review pages and
the brain hub; logs one JSON line per step with JS heap, DOM nodes, listeners, page errors and HTTP errors."""
import sys,json,time,functools,threading,http.server,subprocess,tempfile
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,log,minutes=sys.argv[1],sys.argv[2],float(sys.argv[3]);ONLY_PUZ=len(sys.argv)>4 and sys.argv[4]=='puzzles'
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{s.server_port}/';entry=base+'03_APPLICATION/index.html'
P42=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/079/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/079/engine.js';const p=E.proof(l)[0];console.log(JSON.stringify([p.bearings,p.tile]))"],cwd=root))
def won(pg):return pg.get_by_text('تم حفظ تقدمك').count()>0
def compass(pg,q):
  for i,b in enumerate(P42[0]):q(f'#lm-{i}').tap();q(f'#bearing-{b}').tap()
  q('#tile-'+P42[1].replace(',','-')).tap()
def song(pg,q):
  q('[data-action="tab:1"]').tap();q('[data-action="listen:1:0"]').tap();pg.wait_for_timeout(300);q('[data-action="pick:4"]').tap();pg.locator('#check:visible').first.tap()
def throne(pg,q):
  q('#classic').tap()
  for t,sk in [(0,1),(1,5),(2,4)]:q(f'#tray .tool[data-i="{t}"]').tap();q(f'.socket[data-i="{sk}"]').tap()
  q('.clue[data-i="2"]').tap();pg.wait_for_timeout(400)
  if not won(pg):pg.locator('#check:visible').first.tap()
def statues(pg,q):
  q('.door[data-i="4"]').tap()
  for i,n in enumerate([2,2,1,1,1]):
    for _ in range(n):q(f'.stamp[data-i="{i}"]').tap()
  pg.wait_for_timeout(300)
  if not won(pg):pg.locator('#verify:visible').first.tap()
def coral(pg,q):
  for g in range(5):
    for k in range(3):q(f'[id^="gate-{g}-"]').first.tap();pg.wait_for_timeout(60)
  q('#launch').tap();pg.wait_for_timeout(3200)
PUZ=[('pz_zcomp',compass),('pz_asong',song),('pz_zthrone',throne),('pz_pliar',statues),('pz_zcur',coral)]
out=open(log,'a');t_end=time.time()+minutes*60;it=0
def rec(pg,cdp,d):
  m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
  d.update(t=round(time.time(),1),heapMB=round(m.get('JSHeapUsedSize',0)/1e6,2),nodes=int(m.get('Nodes',0)),listeners=int(m.get('JSEventListeners',0)),docs=int(m.get('Documents',0)))
  out.write(json.dumps(d,ensure_ascii=False)+'\n');out.flush()
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  c=p.chromium.launch_persistent_context(prof,viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  pg=c.pages[0] if c.pages else c.new_page();errs=[];http=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.on('response',lambda r:http.append(f'{r.status} {r.url[-60:]}') if r.status>=400 else None)
  cdp=c.new_cdp_session(pg);cdp.send('Performance.enable')
  pg.goto(entry);pg.locator('[data-portal=journey]').wait_for(timeout=30000)
  rec(pg,cdp,{'step':'start','it':0})
  while time.time()<t_end:
    it+=1
    for pid,solve in PUZ:
      if time.time()>=t_end:break
      t0=time.time();e0=len(errs);ok=False;note=''
      try:
        pg.evaluate(f"localStorage.removeItem('mindlab6:{pid}')")
        pg.goto(entry+'#puzzle/'+pid);pg.wait_for_timeout(1800)
        g=pg.locator('.cr-stage-gate .cr-stage-tile').first
        if g.count() and g.is_visible():g.tap();pg.wait_for_timeout(800)
        solve(pg,pg.locator('.puzzle-runtime').locator);pg.wait_for_timeout(1200);ok=won(pg)
      except Exception as ex:note=str(ex)[:160]
      rec(pg,cdp,{'step':pid,'it':it,'win':ok,'sec':round(time.time()-t0,1),'newErrors':errs[e0:],'http4xx':http[-3:] if http else [],'note':note})
    t0=time.time();e0=len(errs)
    try:
      pg.goto(entry+'#library');pg.wait_for_timeout(1200)
      for g in ['multi','single','brain']:
        pg.locator(f'.ml-lib-tab[data-group={g}]').tap();pg.wait_for_timeout(700);pg.mouse.wheel(0,3000);pg.wait_for_timeout(300)
      okl=pg.locator('.ml-lib-card').count()>0;notel=''
    except Exception as ex:okl=False;notel=str(ex)[:160]
    rec(pg,cdp,{'step':'library_grid','it':it,'loaded':okl,'sec':round(time.time()-t0,1),'newErrors':errs[e0:],'note':notel})
    for page in [] if ONLY_PUZ else ['09_PREVIEW_QA/absolute_master_r01/p05_lever/index.html','09_PREVIEW_QA/absolute_master_r01/p57_a01_stages/index.html','NEUROGENESIS/index.html']:
      if time.time()>=t_end:break
      t0=time.time();e0=len(errs)
      try:pg.goto(base+page);pg.wait_for_timeout(1500);ok=True;note=''
      except Exception as ex:ok=False;note=str(ex)[:160]
      rec(pg,cdp,{'step':page.split('/')[-2],'it':it,'loaded':ok,'sec':round(time.time()-t0,1),'newErrors':errs[e0:],'note':note})
  rec(pg,cdp,{'step':'end','it':it,'totalErrors':len(errs),'http4xx_total':len(http)});c.close()
