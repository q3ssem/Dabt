from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1];server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
results=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/tests/component.html');page.wait_for_function('typeof window.setup === "function"')
  for station in ['ml10_13','ml10_14','ml10_16']:
   page.evaluate('(id)=>setup(id)',station);guide=page.locator('.ward-guide');img=guide.locator('img');img.evaluate('(i)=>i.decode()');assert img.evaluate('(i)=>i.naturalWidth')==256; assert guide.bounding_box()['width']<=398
   for state in ['START','INTERACT','ERROR','HINT','SUCCESS']:
    page.evaluate('(e)=>outcome(e)',{'kind':state,'solved':state=='SUCCESS','message':'رسالة اختبار المكوّن فقط'});assert guide.get_attribute('data-phase')==state;assert guide.get_attribute('data-asset-status')=='PORTRAIT_FALLBACK';assert guide.locator('p').inner_text();results.append({'station':station,'phase':state,'pass':True,'visualPose':'FALLBACK_ONLY'})
   page.evaluate('()=>outcome({kind:"START",solved:false})');guide.screenshot(path=str(root/'evidence'/f'{station}_COMPONENT_ONLY.png'))
   page.evaluate('()=>closeGuide()');assert guide.count()==0
  assert not errors,errors;browser.close()
finally:server.shutdown()
(root/'evidence'/'BROWSER_COMPONENT.json').write_text(json.dumps({'scope':'view component only; synthetic event fixtures, no gameplay or host integration','browser':'Chromium system HTTP','results':results},indent=2));print(f'{len(results)}/15 component state render checks passed')
