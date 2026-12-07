"""Resource isolation, no Playwright locators during measurement, weak references only."""
import json,sys,time,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('/tmp/crystal-resource-isolation');OUT.mkdir(parents=True,exist_ok=True)
r={'revision':'adf12678a438ce37ff77bfebd11cc3f1b7a75028','cohorts':[],'scope':'Chromium CDP forced garbage collection; isolated contexts; no DOM handles retained by audit; weak references to mounts'}
server=subprocess.Popen([sys.executable,'-m','http.server','8765','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
def metrics(c):
 for i in range(3):
  c.send('HeapProfiler.collectGarbage');time.sleep(.15)
 return {**c.send('Memory.getDOMCounters'),**c.send('Runtime.getHeapUsage')}
JS="""async ({route,selector,count})=>{
 const wait=async (sel)=>{const deadline=performance.now()+12000;while(!document.querySelector(sel)){if(performance.now()>deadline)throw Error('timeout: '+sel);await new Promise(r=>setTimeout(r,20))}};
 for(let i=0;i<count;i++){location.hash=route;await wait(selector);if(route.startsWith('#puzzle')){const root=document.querySelector('.puzzle-runtime');if(!root)throw Error('no runtime');window.__weakMounts.push(new WeakRef(root));}
 location.hash='#home';await wait('.cr-hero');if(document.querySelector('.puzzle-runtime'))throw Error('runtime retained in document');}
 return count;
}"""
# Puzzle selectors inside shadow root: wait using the host and its open shadowRoot.
JS=JS.replace('while(!document.querySelector(sel))','while(!(document.querySelector(sel)||document.querySelector(".puzzle-runtime")?.shadowRoot?.querySelector(sel)))')
try:
 with sync_playwright() as p:
  browser=p.chromium.launch()
  for name,route,selector in [('catalog','#library','.cr-search-box'),('rush','#puzzle/pz_rush','.board'),('aring','#puzzle/pz_aring','#trunk-location svg')]:
   ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,service_workers='block')
   page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1:8765/03_APPLICATION/index.html#home',wait_until='domcontentloaded')
   page.wait_for_function("!!document.querySelector('.cr-hero')")
   page.evaluate("window.__weakMounts=[]")
   c=ctx.new_cdp_session(page)
   page.evaluate(JS,{'route':route,'selector':selector,'count':2})
   initial=metrics(c);stages=[]
   for batch in range(3):
    page.evaluate(JS,{'route':route,'selector':selector,'count':8})
    m=metrics(c);m['weak_mounts_alive']=page.evaluate("window.__weakMounts.filter(x=>x.deref()!==undefined).length");m['weak_mounts_total']=page.evaluate("window.__weakMounts.length");m['cycles']=(batch+1)*8;stages.append(m)
   row={'cohort':name,'baseline':initial,'stages':stages,'errors':errors};r['cohorts'].append(row);print('ISOLATION '+json.dumps(row),flush=True)
   # Additional control: let event loop settle and collect again, then report detached mounts.
   time.sleep(2);row['settled']=metrics(c);row['settled']['weak_mounts_alive']=page.evaluate("window.__weakMounts.filter(x=>x.deref()!==undefined).length");print('SETTLED '+json.dumps({'cohort':name,**row['settled']}),flush=True)
   ctx.close()
  browser.close()
finally:
 server.terminate();(OUT/'isolation.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
