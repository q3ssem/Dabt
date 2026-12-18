"""Catalog -> play -> real-tap win -> save -> close browser -> reopen (online, then offline). Evidence JSON + screenshots."""
import argparse,json,os,subprocess,tempfile,threading,functools,http.server
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--root');ap.add_argument('--browser',default='chromium');ap.add_argument('--puzzle');ap.add_argument('--out')
a=ap.parse_args();os.makedirs(a.out,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=a.root));threading.Thread(target=srv.serve_forever,daemon=True).start()
entry=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
def compass(pg,q):
  d=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import l from './04_PUZZLES/dragonwar1/079/definition.mjs';import * as E from './04_PUZZLES/dragonwar1/079/engine.js';const p=E.proof(l)[0];console.log(JSON.stringify([p.bearings,p.tile]))"],cwd=a.root))
  for i,b in enumerate(d[0]):q(f'#lm-{i}').tap();q(f'#bearing-{b}').tap()
  q('#tile-'+d[1].replace(',','-')).tap()
def song(pg,q):
  q('[data-action="tab:1"]').tap();q('[data-action="listen:1:0"]').tap();pg.wait_for_timeout(400)
  q('[data-action="pick:4"]').tap();pg.locator('#check').tap()
def throne(pg,q):
  q('#classic').tap()
  for t,sk in [(0,1),(1,5),(2,4)]:q(f'#tray .tool[data-i="{t}"]').tap();q(f'.socket[data-i="{sk}"]').tap()
  q('.clue[data-i="0"]').tap();pg.locator('#check:visible, .puzzle-runtime #check').first.tap();pg.wait_for_timeout(700)
  res['wrong_rejected']=not won(pg)
  q('.clue[data-i="2"]').tap();pg.wait_for_timeout(600)
  if not won(pg):pg.locator('#check:visible').first.tap()
def statues(pg,q):
  q('.door[data-i="4"]').tap()
  for i in range(5):q(f'.stamp[data-i="{i}"]').tap()
  pg.locator('#verify:visible').first.tap();pg.wait_for_timeout(700);res['wrong_rejected']=not won(pg)
  for i in (0,1):q(f'.stamp[data-i="{i}"]').tap()
  pg.wait_for_timeout(300)
  if not won(pg):pg.locator('#verify:visible').first.tap()
def coral(pg,q):
  q('#launch').tap();pg.wait_for_timeout(3200);res['wrong_rejected']=not won(pg)
  for g in range(5):
    for k in range(3):q(f'[id^="gate-{g}-"]').first.tap();pg.wait_for_timeout(120)
  q('#launch').tap();pg.wait_for_timeout(3500)
SOLVE={'pz_zcur':coral,'pz_pliar':statues,'pz_zthrone':throne,'pz_zcomp':compass,'pz_asong':song}
LS="()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))"
res={'puzzle':a.puzzle,'browser':a.browser,'errors':[]}
def won(pg):
  if pg.get_by_text('تم حفظ تقدمك').count():return True
  return pg.evaluate("()=>!!document.querySelector('.puzzle-runtime [data-phase=success]')||document.querySelector('#check')?.disabled===true||/success|won/.test(document.querySelector('.puzzle-runtime')?.dataset?.phase||'')")
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,a.browser);opt=dict(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  def open_ctx(offline=False):
    c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page()
    pg.on('pageerror',lambda e:res['errors'].append(str(e)[:200]))
    if offline and a.browser=='chromium':c.set_offline(True)
    return c,pg
  c,pg=open_ctx();pg.goto(entry);pg.locator('[data-portal=journey]').wait_for(timeout=30000)
  pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000);pg.screenshot(path=f'{a.out}/1_catalog.png')
  before=pg.evaluate(LS)
  pg.goto(entry+'#puzzle/'+a.puzzle);gate=pg.locator('.cr-stage-gate .cr-stage-tile').first
  pg.wait_for_timeout(2500)
  if gate.count() and gate.is_visible():gate.tap();pg.wait_for_timeout(1500)
  pg.screenshot(path=f'{a.out}/2_play.png');q=pg.locator('.puzzle-runtime').locator
  SOLVE[a.puzzle](pg,q);pg.wait_for_timeout(1500);res['win_online']=won(pg);pg.screenshot(path=f'{a.out}/3_win.png')
  pg.wait_for_timeout(1200);after=pg.evaluate(LS)
  res['save_keys']=sorted(k for k in after if before.get(k)!=after[k])
  res['save_mentions_puzzle']=[k for k in res['save_keys'] if a.puzzle in after[k] or a.puzzle in k]
  MSG='''({group,type})=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error('worker timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group,mode:'fast'},[c.port2])})'''
  for n in range(400):
    bt=pg.evaluate(MSG,{'group':'library','type':'library-offline-batch'})
    if bt['status']=='busy':pg.wait_for_timeout(150);continue
    assert bt['status']=='ok',bt
    if bt['complete']:break
  st=pg.evaluate(MSG,{'group':'library','type':'library-offline-status'});res['offline_library']=[st['readyFiles'],st['totalFiles'],st['complete']]
  res['saved_values']={k:after[k][:300] for k in res['save_keys']}
  c.close()
  for mode in ['online','offline']:
    if mode=='offline':srv.shutdown()
    c,pg=open_ctx(mode=='offline');pg.goto(entry+'#puzzle/'+a.puzzle,timeout=30000);pg.wait_for_timeout(3500)
    ls=pg.evaluate(LS);res[f'reopen_{mode}_keys']={k:(ls.get(k)==after[k]) for k in res['save_keys']}
    res[f'reopen_{mode}_puzzle_save']=ls.get('mindlab6:'+a.puzzle)==after.get('mindlab6:'+a.puzzle) and ('mindlab6:'+a.puzzle) in after
    res[f'reopen_{mode}_progress_has_puzzle']=a.puzzle in (ls.get('mindlab6:progress:dragonwar1-library:v1') or '')
    res[f'reopen_{mode}_mounted']=pg.locator('.puzzle-runtime, .cr-stage-gate').count()>0
    pg.screenshot(path=f'{a.out}/4_reopen_{mode}.png');c.close()
json.dump(res,open(f'{a.out}/result.json','w'),ensure_ascii=False,indent=1);print(json.dumps(res,ensure_ascii=False))
