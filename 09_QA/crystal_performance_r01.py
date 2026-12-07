"""Independent Chromium resource audit; no production code instrumentation."""
import json,sys,time,subprocess,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('/tmp/crystal-performance');OUT.mkdir(parents=True,exist_ok=True)
ROOT='http://127.0.0.1:8765'; APP=ROOT+'/03_APPLICATION/index.html'
r={'revision':'adf12678a438ce37ff77bfebd11cc3f1b7a75028','scope':'Linux Chromium, local HTTP, iPhone viewport simulation, not physical iPhone','cold':[],'cycles':[],'errors':[]}
server=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.7)
def ready(p,url,selector):
 start=time.perf_counter();p.goto(url,wait_until='domcontentloaded');p.locator(selector).first.wait_for(state='visible',timeout=15000)
 return round((time.perf_counter()-start)*1000,1)
def resources(p):
 return p.evaluate("""()=>{const rows=performance.getEntriesByType('resource').map(x=>({url:x.name,transfer:x.transferSize,encoded:x.encodedBodySize,decoded:x.decodedBodySize,duration:x.duration}));return {requests:rows.length,transfer:rows.reduce((s,x)=>s+x.transfer,0),encoded:rows.reduce((s,x)=>s+x.encoded,0),decoded:rows.reduce((s,x)=>s+x.decoded,0),external:rows.filter(x=>!x.url.startsWith(location.origin+'/')&&!x.url.startsWith('blob:')&&!x.url.startsWith('data:')),top:rows.sort((a,b)=>b.transfer-a.transfer).slice(0,8),nav:performance.getEntriesByType('navigation').map(x=>({domContentLoaded:x.domContentLoadedEventEnd,load:x.loadEventEnd}))}}""")
def metric(c):
 c.send('HeapProfiler.collectGarbage')
 h=c.send('Runtime.getHeapUsage'); d=c.send('Memory.getDOMCounters')
 p={x['name']:x['value'] for x in c.send('Performance.getMetrics')['metrics']}
 return {'heap':h['usedSize'],'heap_total':h['totalSize'],'nodes':d['nodes'],'documents':d['documents'],'listeners':d['jsEventListeners'],'task_s':p.get('TaskDuration'),'script_s':p.get('ScriptDuration'),'layout_s':p.get('LayoutDuration')}
def idle(c,seconds=3):
 a=metric(c);time.sleep(seconds);b=metric(c)
 return {'seconds':seconds,'task_ms':round((b['task_s']-a['task_s'])*1000,2) if a['task_s'] is not None and b['task_s'] is not None else None,'script_ms':round((b['script_s']-a['script_s'])*1000,2) if a['script_s'] is not None and b['script_s'] is not None else None,'before':a,'after':b}
try:
 with sync_playwright() as p:
  browser=p.chromium.launch()
  r['browser']=browser.version
  for i in range(3):
   ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True,service_workers='block')
   page=ctx.new_page();page.on('pageerror',lambda e:r['errors'].append(str(e)))
   elapsed=ready(page,APP+'#home','.cr-hero')
   r['cold'].append({'iteration':i+1,'ready_ms':elapsed,**resources(page)});ctx.close()
  ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
  page=ctx.new_page();page.on('pageerror',lambda e:r['errors'].append(str(e)));ready(page,APP+'#home','.cr-hero')
  c=ctx.new_cdp_session(page);c.send('Performance.enable')
  def switch(hash,selector):
   start=time.perf_counter();page.evaluate('(h)=>location.hash=h',hash);page.locator(selector).first.wait_for(state='visible',timeout=15000);return round((time.perf_counter()-start)*1000,1)
  # Warm both modules first. Measure repeated same-module sessions, not unique engine cache growth.
  switch('#puzzle/pz_rush','[data-target="004"] .board');switch('#puzzle/pz_aring','[data-target="018"] #trunk-location svg');switch('#home','.cr-hero')
  r['warm_baseline']=metric(c);r['home_idle']=idle(c)
  for i in range(12):
   a=switch('#puzzle/pz_rush','[data-target="004"] .board');assert page.locator('.puzzle-runtime').count()==1
   b=switch('#puzzle/pz_aring','[data-target="018"] #trunk-location svg');assert page.locator('.puzzle-runtime').count()==1
   if i==0:r['engine_idle']=idle(c)
   switch('#home','.cr-hero');assert page.locator('.puzzle-runtime').count()==0
   r['cycles'].append({'cycle':i+1,'rush_ms':a,'aring_ms':b,**metric(c)})
  r['final_idle']=idle(c);r['median_cold_ready_ms']=statistics.median(x['ready_ms'] for x in r['cold'])
  r['heap_delta']=r['cycles'][-1]['heap']-r['warm_baseline']['heap']
  r['node_delta']=r['cycles'][-1]['nodes']-r['warm_baseline']['nodes'];r['listener_delta']=r['cycles'][-1]['listeners']-r['warm_baseline']['listeners']
  r['completed']=True
  print('PERFORMANCE_SUMMARY '+json.dumps({k:v for k,v in r.items() if k not in ('cold','cycles')},ensure_ascii=False),flush=True)
  for x in r['cold']:print('COLD '+json.dumps(x),flush=True)
  for x in r['cycles']:print('CYCLE '+json.dumps(x),flush=True)
  ctx.close();browser.close()
finally:
 server.terminate();(OUT/'performance.json').write_text(json.dumps(r,indent=2,ensure_ascii=False))
if not r.get('completed') or r['errors']:sys.exit(1)
