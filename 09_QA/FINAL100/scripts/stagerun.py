# FINAL100 in-app stage runner (adapted from ART5 R01). Plays every stage of one game in picker order through the
# real UI (taps/keys on the runtime's own controls), from a fresh profile, and records per stage:
#   lockedBefore   the tile was disabled until the previous stage was won (sequential unlock, existing rule)
#   wrongTry       a deliberate wrong attempt (where cheap) shows the engine's error and play continues
#   won            host victory dialog appeared after the solution
#   foreignAssets  art files of OTHER stages requested while this stage was open (must be empty)
#   assetsBytes    bytes of images fetched while this stage was open
# plus a partial save -> reload -> resume check, a full reopen of the game, page/console/HTTP errors.
# usage: python3 stagerun.py ROOT OUTDIR BROWSER W H GAME PLANS.json [shots: some|all|none]
import sys,json,threading,functools,http.server,tempfile,time,re,os
from playwright.sync_api import sync_playwright
ROOT,OUT,B,W,H,GAME,SOLF=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),sys.argv[6],sys.argv[7]
SHOTS=sys.argv[8] if len(sys.argv)>8 else 'some'
SOL=json.load(open(SOLF));os.makedirs(OUT,exist_ok=True)
class Hd(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
res={'browser':B,'w':W,'h':H,'game':GAME,'stages':{}}
RT='.puzzle-runtime'
def tap(pg,sel,wait=0):
  pg.locator(RT).locator(sel).first.click()
  if wait:pg.wait_for_timeout(wait)
def play(pg,sol):
  if GAME=='pz_wind':
    for i,n in enumerate(sol['clockwiseClicksFromInitial']):
      for _ in range(n):tap(pg,f'.wind-vane[data-vane="{i}"]',150)
    tap(pg,'#launch')
  elif GAME=='pz_ice':
    for d in sol['moves']:
      pg.wait_for_function("()=>{const r=document.querySelector('.puzzle-runtime');const b=r&&r.shadowRoot&&r.shadowRoot.querySelector('.controls button[data-direction=\"0\"]');return !!b&&!b.disabled}",timeout=6000)
      tap(pg,f'.controls button[data-direction="{d}"]',120)
  else:
    pg.evaluate("s=>window.__f100play(s)",sol);pg.wait_for_timeout(300)
def wrong(pg,sol):
  # one wrong attempt the engine must refuse, then return to a clean stage
  if GAME=='pz_wind':
    if not any(sol['clockwiseClicksFromInitial']):return None
    tap(pg,'#launch',2300);m=pg.locator(RT).locator('[role=status]').first.inner_text()
    tap(pg,'#launch',400)  # retry button
    return m[:80]
  return pg.evaluate("s=>window.__f100wrong?window.__f100wrong(s):null",sol)
def first_move(pg,sol):
  if GAME=='pz_wind':tap(pg,'.wind-vane[data-vane="0"]',300)
  elif GAME=='pz_ice':tap(pg,f'.controls button[data-direction="{sol["moves"][0]}"]',900)
  else:pg.evaluate("s=>window.__f100first(s)",sol);pg.wait_for_timeout(500)
def undo_first(pg,sol):
  if GAME=='pz_wind':
    for _ in range(3):tap(pg,'.wind-vane[data-vane="0"]',150)
  elif GAME=='pz_ice':tap(pg,'[data-action="reset"]',500)
  else:pg.evaluate("s=>window.__f100reset(s)",sol);pg.wait_for_timeout(400)
HELPER=open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])),'helpers.js')).read() if GAME not in ('pz_wind','pz_ice') else ''
STAGE_IDS=[s['stageId'] for s in SOL]
def foreign(urls,sid):
  bad=[]
  for u in urls:
    m=re.search(r'/assets/f100/([^/]+)/',u)
    if m and m.group(1) in STAGE_IDS and m.group(1)!=sid:bad.append(u[-70:])
  return bad
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,B);opts=dict(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=B=='chromium',has_touch=True,service_workers='block',**({'args':['--no-sandbox']} if B=='chromium' else {}))
  c=K.launch_persistent_context(prof,**opts)
  if HELPER:c.add_init_script(HELPER)
  pg=c.pages[0] if c.pages else c.new_page();errs=[];bad=[];cons=[];reqs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('response',lambda r:bad.append(str(r.status)+' '+r.url[-80:]) if r.status>=400 else None)
  pg.on('console',lambda m:cons.append(m.text[:160]) if m.type=='error' else None)
  pg.on('requestfinished',lambda r:reqs.append(r))
  pg.goto(U+'#library');pg.wait_for_timeout(2500)
  pg.goto(U+'#puzzle/'+GAME);pg.wait_for_timeout(2500)
  res['tiles']=pg.evaluate("()=>[...document.querySelectorAll('.cr-stage-tile')].map(b=>[b.dataset.stageId,b.disabled])")
  res['tileOrderMatches']=[t[0] for t in res['tiles']]==STAGE_IDS
  for k,sol in enumerate(SOL):
    sid=sol['stageId']
    if k>0:pg.goto(U+'#library');pg.wait_for_timeout(400);pg.goto(U+'#puzzle/'+GAME);pg.wait_for_timeout(1700)
    info={'slot':k+1}
    tiles=dict(pg.evaluate("()=>[...document.querySelectorAll('.cr-stage-tile')].map(b=>[b.dataset.stageId,b.disabled])"))
    info['enabledNow']=not tiles.get(sid,True)
    if k+1<len(SOL):info['nextLockedBefore']=tiles.get(SOL[k+1]['stageId'])==True
    reqs.clear();t0=time.time()
    t=pg.locator(f'.cr-stage-tile[data-stage-id="{sid}"]');t.first.scroll_into_view_if_needed();t.first.click();pg.wait_for_timeout(1500)
    if SHOTS=='all' or (SHOTS=='some' and k in (0,len(SOL)-1)):pg.screenshot(path=f'{OUT}/{GAME}_{B}_{W}_{k+1:02d}_{sid}_start.jpg',type='jpeg',quality=60)
    if k in (2,len(SOL)-3):
      first_move(pg,sol);part=pg.evaluate(f"()=>localStorage.getItem('mindlab6:{GAME}')")
      pg.reload();pg.wait_for_timeout(2600);g=pg.locator('.cr-stage-gate [data-resume=true]')
      if g.count() and g.first.is_visible():g.first.click();pg.wait_for_timeout(1500)
      info['partialRestored']=pg.evaluate(f"()=>localStorage.getItem('mindlab6:{GAME}')")==part
      info['resumedOnStage']=pg.evaluate("()=>{const r=document.querySelector('.puzzle-runtime');return !!r&&r.shadowRoot?.innerHTML.length>0}")
      undo_first(pg,sol)
    if k%4==1:info['wrongTry']=wrong(pg,sol)
    play(pg,sol)
    try:pg.wait_for_selector('dialog[open]',timeout=12000);info['won']=True
    except Exception:
      info['won']=False
      try:info['msg']=pg.locator(RT).locator('[role=status]').first.inner_text()[:120]
      except Exception:pass
    info['secs']=round(time.time()-t0,1)
    urls=[r.url for r in reqs if r.resource_type=='image']
    info['foreignAssets']=foreign(urls,sid)
    sz=0
    for r in reqs:
      if r.resource_type=='image':
        try:sz+=r.sizes()['responseBodySize']
        except Exception:pass
    info['assetsBytes']=sz;info['assetsCount']=len(urls)
    if SHOTS=='all' or (SHOTS=='some' and k in (0,len(SOL)-1)):pg.screenshot(path=f'{OUT}/{GAME}_{B}_{W}_{k+1:02d}_{sid}_win.jpg',type='jpeg',quality=60)
    res['stages'][sid]=info
  save=pg.evaluate(f"()=>localStorage.getItem('mindlab6:{GAME}')");c.close()
  c=K.launch_persistent_context(prof,**opts)
  if HELPER:c.add_init_script(HELPER)
  pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  pg.goto(U+'#puzzle/'+GAME);pg.wait_for_timeout(2600)
  res['saveSameAfterReopen']=pg.evaluate(f"()=>localStorage.getItem('mindlab6:{GAME}')")==save
  res['openTilesAfterReopen']=pg.evaluate("()=>[...document.querySelectorAll('.cr-stage-tile')].filter(b=>!b.disabled).length")
  c.close()
res['pageErrors']=errs;res['httpErrors']=bad[:10];res['consoleErrors']=cons[:10]
st=res['stages'].values()
res['summary']={'stages':len(SOL),'won':sum(1 for s in st if s['won']),'foreign':sum(len(s['foreignAssets']) for s in st),
 'unlockOk':all(s.get('enabledNow') for s in st) and all(s.get('nextLockedBefore',True) for s in st),
 'partialOk':all(s.get('partialRestored',True) and s.get('resumedOnStage',True) for s in st)}
json.dump(res,open(f'{OUT}/{GAME}_{B}_{W}x{H}.json','w'),ensure_ascii=False,indent=1)
print(json.dumps({'summary':res['summary'],'tileOrder':res['tileOrderMatches'],'reopen':[res['saveSameAfterReopen'],res['openTilesAfterReopen']],'err':errs[:3],'http':bad[:3],'console':cons[:3]},ensure_ascii=False))
