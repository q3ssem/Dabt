import sys,json,time,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
out=Path('/tmp/crystal-sw-isolation');out.mkdir(exist_ok=True)
requests=[]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  requests.append(self.path);super().do_GET()
srv=ThreadingHTTPServer(('127.0.0.1',8765),Handler);threading.Thread(target=srv.serve_forever,daemon=True).start()
app='http://127.0.0.1:8765/03_APPLICATION/index.html'
version='mindlab6-sw-crystal-r06'
required=['/' if x=='./' else '/'+x[2:] for x in json.loads(Path('sw.js').read_text().split('const SHELL=',1)[1].split(';',1)[0])]
snap="""async ({v,paths})=>{const r=await navigator.serviceWorker.getRegistration(),names=await caches.keys(),c=names.includes(v)?await caches.open(v):null,keys=c?new Set((await c.keys()).map(x=>new URL(x.url).pathname)):new Set();return {active:r?.active?.state,controller:navigator.serviceWorker.controller?.state,installing:r?.installing?.state,cacheCount:keys.size,missing:paths.filter(x=>!keys.has(x)),unmatched:c? (await Promise.all(paths.map(async x=>(await c.match(new URL(x,location.origin).href))?null:x))).filter(Boolean):paths}}"""
args={'v':version,'paths':required};rows=[]
try:
 with sync_playwright() as p:
  b=p.webkit.launch()
  for i in range(3):
   start=len(requests);c=b.new_context(viewport={'width':430,'height':932},service_workers='allow');page=c.new_page();page.goto(app+'#home');page.locator('.cr-hero').wait_for()
   page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=30000)
   states=[]
   for pause in [0,250,750,2000,5000]:
    page.wait_for_timeout(pause);state=page.evaluate(snap,args);states.append(state)
    if not state['missing'] and not state['unmatched']:break
   result={'cycle':i+1,'states':states,'missing_server_requests':[x for x in required if x not in requests[start:]],'complete':not states[-1]['missing'] and not states[-1]['unmatched']}
   print('ISOLATION '+json.dumps(result,ensure_ascii=False),flush=True);rows.append(result);c.close()
  b.close()
finally:
 srv.shutdown();srv.server_close();(out/'results.json').write_text(json.dumps({'revision':'dccb8588ff9aea11837354f0c8daf279eadde666','runs':rows},ensure_ascii=False,indent=2))
sys.exit(0 if len(rows)==3 and all(r['complete'] for r in rows) else 1)
