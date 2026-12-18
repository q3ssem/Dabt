"""Same-origin upgrade test: profile loads OLD tree (+ full offline library), then the server switches to NEW tree.
After reload/SW update: report any removed path still present in CacheStorage or requested over the network."""
import argparse,json,os,tempfile,threading,http.server
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--old');ap.add_argument('--new');ap.add_argument('--removed');ap.add_argument('--puzzle');ap.add_argument('--out');a=ap.parse_args()
removed=json.load(open(a.removed));cur={'d':a.old}
class H(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*x,**k):super().__init__(*x,directory=cur['d'],**k)
  def log_message(s,*x):pass
  def send_head(s):
    # test harness: never answer 304 (the old worktree is newer on disk than the new tree)
    if 'If-Modified-Since' in s.headers:del s.headers['If-Modified-Since']
    return super().send_head()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
MSG='''({group,type})=>new Promise((res,rej)=>{const c=new MessageChannel(),t=setTimeout(()=>rej(Error('timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);res(e.data)};navigator.serviceWorker.controller.postMessage({type,group,mode:'fast'},[c.port2])})'''
CACHED='''async(names)=>{const out=[];for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys()){if(names.some(n=>r.url.includes(n)))out.push(k+' '+r.url.split('/').slice(-3).join('/'))}}return out}'''
res={}
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  ctx=lambda:p.chromium.launch_persistent_context(prof,viewport={'width':430,'height':932},is_mobile=True,has_touch=True)
  c=ctx();pg=c.pages[0];pg.goto(base);pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  for n in range(500):
    bt=pg.evaluate(MSG,{'group':'library','type':'library-offline-batch'})
    if bt.get('status')=='busy':pg.wait_for_timeout(150);continue
    if bt.get('complete') or bt.get('status')!='ok':break
  res['old_cached_hits']=len(pg.evaluate(CACHED,removed));c.close()
  cur['d']=a.new
  oldgen=None
  res['cold_starts']=[]
  for k in range(4):
    c=ctx();pg=c.pages[0];pg.goto(base);pg.wait_for_timeout(6000)
    try:st=pg.evaluate("async()=>(await caches.keys())")
    except Exception:st=[]
    res['cold_starts'].append(st);c.close()
    if k>=1 and len(res['cold_starts'][-1])>0 and res['cold_starts'][-1]!=res['cold_starts'][0]:break
  c=ctx();pg=c.pages[0];req=[]
  pg.on('request',lambda r:req.append(r.url))
  pg.goto(base);pg.wait_for_timeout(4000)
  try:pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=60000)
  except:pass
  for n in range(500):
    try:bt=pg.evaluate(MSG,{'group':'library','type':'library-offline-batch'})
    except Exception as e:res['batch_err']=str(e)[:120];break
    if bt.get('status')=='busy':pg.wait_for_timeout(150);continue
    if bt.get('complete') or bt.get('status')!='ok':break
  pg.goto(base+'#puzzle/'+a.puzzle);pg.wait_for_timeout(4000)
  g=pg.locator('.cr-stage-gate .cr-stage-tile')
  if g.count() and g.first.is_visible():g.first.tap();pg.wait_for_timeout(2500)
  pg.wait_for_timeout(3000)
  res['new_cached_hits']=pg.evaluate(CACHED,removed)
  res['new_requests_hits']=[u for u in req if any(n in u for n in removed)]
  res['sw_generation']=pg.evaluate("async()=>(await caches.keys())")
  pg.screenshot(path=a.out+'_upgraded.png')
  # G1 collects a previous generation once no window reports it (records older than 120 s); wait, then navigate to trigger collection
  pg.wait_for_timeout(130000);pg.goto(base);pg.wait_for_timeout(5000);pg.goto(base+'#library');pg.wait_for_timeout(5000)
  res['after_gc_cached_hits']=pg.evaluate(CACHED,removed);res['after_gc_generations']=pg.evaluate("async()=>(await caches.keys())")
  c.close()
json.dump(res,open(a.out+'.json','w'),ensure_ascii=False,indent=1);print(json.dumps({k:(v if not isinstance(v,list) else v[:6]) for k,v in res.items()},ensure_ascii=False))
