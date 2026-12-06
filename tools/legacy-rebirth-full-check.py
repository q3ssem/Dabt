"""Full-solution and return-path smoke checks through the real legacy preview.
Run only on the isolated QA server; never use personal player storage."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
url=sys.argv[2]
prefix='mindlab:legacy-rebirth-pilot:r01:'
cases=[
 ('pz_pvalve','صمامات الأعماق',[('[data-valve="%d"]'%i,n) for i,n in enumerate([1,5,2,4])]+[('#submit',1)]),
 ('pz_abridge','جسور الضباب',[('[data-node="%d"]'%i,1) for i in [3,6,9,10,7,8,11,11]]),
 ('pz_aport','ميناء ما وراء المد',[('#hours button >> nth=5',1)]+[('#routes .route >> nth=%d >> button >> nth=%d'%(i,j),1) for i,j in enumerate([1,0,1,0,0])]+[('#submit',1)])
]
results=[]
with sync_playwright() as p:
 for engine in ['chromium','webkit']:
  browser=getattr(p,engine).launch()
  for width in [375,390,430]:
   ctx=browser.new_context(viewport={'width':width,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block')
   ctx.add_init_script("if(window===window.top && !localStorage.getItem('dabt:mode')) localStorage.setItem('dabt:mode','main')")
   page=ctx.new_page()
   page.goto(url,wait_until='domcontentloaded')
   entry=page.locator('#rebirth-entry')
   entry.wait_for(state='visible')
   for id,title,steps in cases:
    old=page.evaluate("(prefix)=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith(prefix)))",prefix)
    entry.click()
    frame=page.frame_locator('#rebirth-overlay iframe')
    frame.get_by_role('button',name=title,exact=True).click()
    page.wait_for_function("document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics?.().host.mounted===true")
    for selector,n in steps:
     for _ in range(n):frame.locator(selector).first.click()
    snap=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics()")
    assert snap['snapshot']['submitted'] is True,(engine,width,id)
    assert snap['status']['save']=='ok',(engine,width,id)
    progress=page.evaluate("(prefix)=>JSON.parse(localStorage.getItem(prefix+'mindlab6:progress:pilot:v1')||'[]')",prefix)
    assert progress.count(id)==1,(engine,width,id,progress)
    page.locator('#rebirth-close').click()
    assert entry.is_visible()
    assert page.locator('#rebirth-overlay iframe').count()==0
    after=page.evaluate("(prefix)=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith(prefix)))",prefix)
    assert old==after,(engine,width,id,'legacy storage changed')
    entry.click()
    frame=page.frame_locator('#rebirth-overlay iframe')
    frame.get_by_role('button',name=title,exact=True).click()
    page.wait_for_function("document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics?.().host.mounted===true")
    restored=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().snapshot")
    assert restored==snap['snapshot'],(engine,width,id,'restore')
    if width==390:page.screenshot(path=str(out/(engine+'-'+id+'-solved.png')))
    page.locator('#rebirth-close').click()
    results.append({'engine':engine,'width':width,'id':id,'solve':True,'reward_once':True,'restore':True,'return':True,'legacy_storage_unchanged':True})
    (out/'extended-results.json').write_text(json.dumps({'cases':results,'iphone':'NOT_RUN','native_replacement':'NOT_RUN'},indent=2))
   ctx.close()
  browser.close()
assert len(results)==18
print('PASS: 18 browser/width/puzzle combinations')
