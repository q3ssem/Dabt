"""Measure live image churn during 50 valid state-changing actions per puzzle.
Desktop browser emulation only, not a physical iPhone or visual flicker test."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,time,statistics
out=Path(sys.argv[1]);url=sys.argv[2]
results=[]
cases=[('pz_pvalve','صمامات الأعماق',['[data-valve="0"]']),('pz_abridge','جسور الضباب',['[data-node="1"]','[data-node="0"]']),('pz_aport','ميناء ما وراء المد',['#hours button >> nth=0','#hours button >> nth=1'])]
with sync_playwright() as p:
 for name in ('chromium','webkit'):
  browser=getattr(p,name).launch()
  for id,title,selectors in cases:
   ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block')
   ctx.add_init_script("if(window===window.top && !localStorage.getItem('dabt:mode')) localStorage.setItem('dabt:mode','main')")
   page=ctx.new_page()
   page.goto(url,wait_until='domcontentloaded')
   page.locator('#rebirth-entry').click()
   frame=page.frame_locator('#rebirth-overlay iframe')
   frame.get_by_role('button',name=title,exact=True).click()
   doc=page.locator('#rebirth-overlay iframe').content_frame
   frame.locator(selectors[0]).first.wait_for()
   page.wait_for_function("document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics?.().host.mounted===true")
   assert not frame.locator('#menu').is_visible()
   warmed=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().preload")
   assert warmed['status']=='ready' and warmed['retained']==warmed['count'] and warmed['count']>0
   assert warmed['estimatedBytes']<=12*1024*1024
   if name=='chromium': page.screenshot(path=str(out/(id+'-compact.png')))
   page.evaluate("""() => {
    const w=document.querySelector('#rebirth-overlay iframe').contentWindow;
    const root=w.document.querySelector('.puzzle-runtime').shadowRoot;
    const count=(n)=>n.nodeType===1?((n.matches('img,svg image')?1:0)+n.querySelectorAll('img,svg image').length):0;
    w.motionStats={addedImages:0,removedImages:0,sourceChanges:0,addedElements:0};
    const observer=new w.MutationObserver(records=>{for(const r of records){
      if(r.type==='attributes'){if(r.target.matches('img,svg image')&&['src','href'].includes(r.attributeName))w.motionStats.sourceChanges++;continue;}
      for(const n of r.addedNodes){w.motionStats.addedImages+=count(n);if(n.nodeType===1)w.motionStats.addedElements+=1+n.querySelectorAll('*').length;}
      for(const n of r.removedNodes)w.motionStats.removedImages+=count(n);
    }});
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href']});
    w.motionObserver=observer;
   }""")
   durations=[]
   for i in range(50):
    before=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().snapshot")
    start=time.perf_counter()
    frame.locator(selectors[i%len(selectors)]).first.click()
    after=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().snapshot")
    durations.append((time.perf_counter()-start)*1000)
    assert before!=after,(name,id,i)
   stats=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.motionStats")
   assert stats['addedImages']==stats['removedImages']==stats['sourceChanges']==0,(name,id,stats)
   assert stats['addedElements']==0,(name,id,stats)
   frame.locator('#close').click()
   released=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics()")
   assert released['preload']['retained']==0 and released['host']['resources']['total']==0
   results.append({'preload':warmed,'retained_after_close':released['preload']['retained'],'browser':name,'id':id,'changed_actions':50,**stats,'automation_roundtrip_median_ms':round(statistics.median(durations),2),'automation_roundtrip_p95_ms':round(sorted(durations)[47],2)})
   (out/'motion-results.json').write_text(json.dumps({'cases':results,'metric_note':'automation roundtrip includes Playwright overhead; not input latency','iphone':'NOT_RUN','visual_flicker':'NOT_MEASURED'},indent=2))
   page.locator('#rebirth-close').click();ctx.close()
  browser.close()
assert len(results)==6
