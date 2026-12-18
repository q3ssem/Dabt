"""Content-sync evidence: open puzzle in app, real taps, partial save -> reopen (resume), finish -> win -> reopen,
and optional old-save seed check. Usage:
  python3 evidence.py --root R --puzzle pz_tent --moves '[".cell[data-cell=\"0\"]",...]' --out DIR [--seed saved.json]
"""
import argparse,json,os,tempfile,threading,functools,http.server
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
for k in ['root','puzzle','moves','out','seed','browser','vw','vh']:ap.add_argument('--'+k)
a=ap.parse_args();os.makedirs(a.out,exist_ok=True);moves=json.loads(a.moves);B=a.browser or 'chromium'
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=a.root));threading.Thread(target=srv.serve_forever,daemon=True).start()
entry=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
KEY='mindlab6:'+a.puzzle
res={'puzzle':a.puzzle,'errors':[],'browser':B}
def act(pg,q,m):
  if m.startswith('WAIT:'):pg.wait_for_timeout(int(m[5:]));return
  if m.startswith('KEY:'):
    sel,key=m[4:].rsplit(':',1);e=q(sel).first;e.focus();e.press(key);pg.wait_for_timeout(300);return
  q(m).first.tap();pg.wait_for_timeout(250)
LS='()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))'
def won(pg):return pg.get_by_text('تم حفظ تقدمك').count()>0 or pg.evaluate("()=>!!document.querySelector('.puzzle-runtime [data-phase=success]')||/success|won/.test(document.querySelector('.puzzle-runtime')?.dataset?.phase||'')")
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,B);opt=dict(viewport={'width':int(a.vw or 430),'height':int(a.vh or 932)},device_scale_factor=3,is_mobile=True,has_touch=True)
  def ctx():
    c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page()
    pg.on('pageerror',lambda e:res['errors'].append(str(e)[:200]));return c,pg
  def openp(pg):
    pg.goto(entry+'#puzzle/'+a.puzzle);pg.wait_for_timeout(2500)
    g=pg.locator('.cr-stage-gate [data-resume=true]')
    if g.count() and g.first.is_visible():res.setdefault('resume_button_seen',True);g.first.tap();pg.wait_for_timeout(1200)
    else:
      t=pg.locator('.cr-stage-gate .cr-stage-tile')
      if t.count() and t.first.is_visible():t.first.tap();pg.wait_for_timeout(1200)
    pg.locator('.puzzle-runtime').first.wait_for(timeout=20000);pg.wait_for_timeout(800)
    return pg.locator('.puzzle-runtime').locator
  c,pg=ctx();pg.goto(entry);pg.locator('[data-portal=journey]').wait_for(timeout=30000)
  pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  if a.seed:
    seed=json.load(open(a.seed));pg.evaluate('(s)=>{for(const[k,v] of Object.entries(s))localStorage.setItem(k,v)}',seed)
    res['seeded_keys']=sorted(seed)
  q=openp(pg);pg.screenshot(path=f'{a.out}/1_open.png')
  res['mounted']=pg.locator('.puzzle-runtime').count()>0
  res['assets_failed']=pg.evaluate("()=>[...document.querySelectorAll('.puzzle-runtime img')].filter(i=>i.complete&&i.naturalWidth===0&&i.style.display!=='none').map(i=>i.src)")
  if a.seed:
    res['seed_state_after_open']=pg.evaluate(f'()=>localStorage.getItem({json.dumps(KEY)})')
    res['seed_intact']=res['seed_state_after_open'] is not None
    c.close();json.dump(res,open(f'{a.out}/result.json','w'),ensure_ascii=False,indent=1);print(json.dumps(res,ensure_ascii=False));raise SystemExit
  act(pg,q,moves[0]);pg.wait_for_timeout(900);pg.screenshot(path=f'{a.out}/2_move.png')
  s1=pg.evaluate(LS);res['save_after_move']=s1.get(KEY);json.dump({KEY:s1.get(KEY)},open(f'{a.out}/save_after_move.json','w'))
  c.close()
  c,pg=ctx();q=openp(pg);pg.screenshot(path=f'{a.out}/3_reopen_partial.png')
  res['reopen_partial_save_equal']=pg.evaluate(LS).get(KEY)==res['save_after_move']
  for m in moves[1:]:act(pg,q,m)
  pg.wait_for_timeout(1500);res['win']=won(pg);pg.screenshot(path=f'{a.out}/4_win.png')
  s2=pg.evaluate(LS);res['save_after_win']=(s2.get(KEY) or '')[:400];c.close()
  c,pg=ctx();openp(pg);pg.screenshot(path=f'{a.out}/5_reopen_win.png')
  res['reopen_win_save_equal']=pg.evaluate(LS).get(KEY)==s2.get(KEY);res['reopen_win_phase_success']=won(pg)
  MSG='''({group,type})=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error('worker timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group,mode:'fast'},[c.port2])})'''
  try:
    for n in range(400):
      bt=pg.evaluate(MSG,{'group':'library','type':'library-offline-batch'})
      if bt.get('status')=='busy':pg.wait_for_timeout(150);continue
      if bt.get('complete') or bt.get('status')!='ok':break
    st=pg.evaluate(MSG,{'group':'library','type':'library-offline-status'});res['offline_library']=[st.get('readyFiles'),st.get('totalFiles'),st.get('complete')]
  except Exception as e:res['offline_prep_error']=str(e)[:200]
  c.close()
  # offline reopen: stop the server, reopen from service-worker cache only
  srv.shutdown()
  c,pg=ctx()
  if B=='chromium':c.set_offline(True)
  try:
    openp(pg);pg.screenshot(path=f'{a.out}/6_reopen_offline.png')
    res['reopen_offline_save_equal']=pg.evaluate(LS).get(KEY)==s2.get(KEY);res['reopen_offline_mounted']=pg.locator('.puzzle-runtime').count()>0
    res['offline_assets_failed']=pg.evaluate("()=>{const out=[];const walk=r=>{for(const i of r.querySelectorAll('img'))if(i.complete&&i.naturalWidth===0&&getComputedStyle(i).display!=='none'&&!i.hidden)out.push(i.src);for(const e of r.querySelectorAll('*'))if(e.shadowRoot)walk(e.shadowRoot)};walk(document);return out}")
  except Exception as e:res['reopen_offline_error']=str(e)[:200]
  c.close()
json.dump(res,open(f'{a.out}/result.json','w'),ensure_ascii=False,indent=1);print(json.dumps(res,ensure_ascii=False))
