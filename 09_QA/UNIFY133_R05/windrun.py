import sys,json,threading,functools,http.server,tempfile
from playwright.sync_api import sync_playwright
ROOT,OUT,B,W,H=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
SOL=json.load(open('/tmp/org/wind/SOLUTIONS.json'))
class Hd(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
INIT="(()=>{window.__plays=[];const P=HTMLMediaElement.prototype,o=P.play;P.play=function(){window.__plays.push({t:performance.now(),src:String(this.src).slice(0,60)});return o.apply(this,arguments)};})()"
res={'b':B,'w':W,'stages':{}}
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,B);opts=dict(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=B=='chromium',has_touch=True,service_workers='block',**({'args':['--no-sandbox','--autoplay-policy=no-user-gesture-required']} if B=='chromium' else {}))
  c=K.launch_persistent_context(prof,**opts);c.add_init_script(INIT);pg=c.pages[0] if c.pages else c.new_page();errs=[];bad=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:150]));pg.on('response',lambda r:bad.append(r.url[-60:]) if r.status>=400 else None)
  # library: one card, opens its route
  pg.goto(U+'#library');pg.wait_for_timeout(2500)
  s=pg.locator('#screen input').first;s.fill('ساعي الريح');pg.wait_for_timeout(700)
  res['search']=pg.evaluate("()=>[...document.querySelectorAll('.ml-lib-card h3')].map(h=>h.textContent)");res['search_text']=pg.locator('#screen').inner_text()[-160:].replace('\n',' ')
  pg.goto(U+'#puzzle/pz_wind');pg.wait_for_timeout(2500)
  res['gate_tiles']=pg.evaluate("()=>[...document.querySelectorAll('.cr-stage-tile')].map(b=>[b.dataset.stageId,b.disabled])")
  pg.locator('.cr-stage-tile[data-stage-id="WIND-R02-01"]').click();pg.wait_for_timeout(1500)
  q=pg.locator('.puzzle-runtime').locator
  pg.screenshot(path=f'{OUT}/WIND_{B}_{W}_stage1_start.jpg',type='jpeg',quality=62)
  for k,sol in enumerate(SOL):
    sid=sol['stageId']
    if k>0:
      pg.goto(U+'#library');pg.wait_for_timeout(600);pg.goto(U+'#puzzle/pz_wind');pg.wait_for_timeout(2200)
      t=pg.locator(f'.cr-stage-tile[data-stage-id="{sid}"]');t.first.scroll_into_view_if_needed();t.first.click();pg.wait_for_timeout(1400)
      q=pg.locator('.puzzle-runtime').locator
    nv=q('.wind-vane').count();info={'vanes':nv,'expected':len(sol['clockwiseClicksFromInitial'])}
    if k==4:  # partial save: one rotation, then reopen and check it came back
      q('.wind-vane[data-vane="0"]').first.click();pg.wait_for_timeout(300);part=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_wind')")
      pg.reload();pg.wait_for_timeout(2500);g=pg.locator('.cr-stage-gate [data-resume=true]')
      if g.count() and g.first.is_visible():g.first.click();pg.wait_for_timeout(1400)
      info['partial_restored']=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_wind')")==part
      q=pg.locator('.puzzle-runtime').locator
      # undo that rotation with three more turns
      for _ in range(3):q('.wind-vane[data-vane="0"]').first.click();pg.wait_for_timeout(200)
    for i,n in enumerate(sol['clockwiseClicksFromInitial']):
      for _ in range(n):q(f'.wind-vane[data-vane="{i}"]').first.click();pg.wait_for_timeout(200)
    pg.evaluate("()=>{window.__plays=[]}");t0=pg.evaluate('performance.now()')
    q('#launch').first.click()
    try:pg.wait_for_selector('dialog[open]',timeout=8000);info['won']=True
    except Exception:info['won']=False;info['msg']=q('#feedback').first.inner_text()
    info['panel_ms']=round(pg.evaluate('performance.now()')-t0)
    info['plane_delivered_before_panel']=pg.evaluate("()=>!!document.querySelector('.puzzle-runtime').shadowRoot.querySelector('.wind-plane.delivered')")
    info['plays']=[x['src'][-30:] for x in pg.evaluate('window.__plays')]
    if k in (0,2,4):pg.screenshot(path=f'{OUT}/WIND_{B}_{W}_{sid}_win.jpg',type='jpeg',quality=62)
    res['stages'][sid]=info
  save=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_wind')");c.close()
  c=K.launch_persistent_context(prof,**opts);pg=c.pages[0] if c.pages else c.new_page()
  pg.goto(U+'#puzzle/pz_wind');pg.wait_for_timeout(2500)
  res['save_same_after_reopen']=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_wind')")==save
  res['completed_tiles']=pg.evaluate("()=>[...document.querySelectorAll('.cr-stage-tile')].filter(b=>!b.disabled).length")
  t=pg.locator('.cr-stage-tile[data-stage-id="WIND-R02-03"]');t.first.click();pg.wait_for_timeout(1500)
  res['restored_win_no_reflight']=pg.evaluate("()=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;return !!r.querySelector('.wind-plane.delivered')&&r.querySelector('#launch').disabled}")
  pg.screenshot(path=f'{OUT}/WIND_{B}_{W}_restored.jpg',type='jpeg',quality=62);c.close()
res['errors']=errs;res['http_errors']=bad[:5]
print(json.dumps(res,ensure_ascii=False))
