from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,traceback
root=Path(__file__).resolve().parents[1]
report={'scope':'diagnostic interface, actual Host via HTTP, not final art','tests':[]}
server=None
try:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=browser.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  page.goto(f'http://127.0.0.1:{server.server_port}/integration/index.html',timeout=8000)
  proof=json.loads((root/'tests/logic_proof_internal.json').read_text())
  for id in ['ml10_13','ml10_14','ml10_16']:
   page.locator('#station').select_option(id);page.locator('#open').tap();guide=page.locator('.ward-guide');guide.wait_for();assert guide.get_attribute('data-phase')=='START';page.locator('[data-key=hint]').tap();assert guide.get_attribute('data-phase')=='HINT';page.locator('[data-key=reset]').tap();assert guide.get_attribute('data-phase')=='START'
   if id=='ml10_13':
    for r in proof[id]['trace']:
     if r['turn']=='player':i,n=r['move'];page.locator(f'[data-key=take-{i}-{n}]').tap()
   elif id=='ml10_14':
    for x,y,z in proof[id]['solution']:page.locator(f'[data-key=toggle-{x}-{y}-{z}]').tap()
   else:
    t,w,[d]=proof[id]['solutions'][0]
    for c in range(6):
     page.locator(f'select[data-cargo="{c}"][data-type=slot]').select_option(str(t[c]));page.locator(f'select[data-cargo="{c}"][data-type=warehouse]').select_option(str(w[c]))
    page.locator(f'[data-key=doc-{d}]').tap()
   assert guide.get_attribute('data-phase')=='SUCCESS';page.screenshot(path=str(root/'evidence'/f'{id}_R04_DIAGNOSTIC.png'));page.reload();page.locator('#station').select_option(id);page.locator('#open').tap();guide.wait_for();assert guide.get_attribute('data-phase')=='SUCCESS';page.locator('#close').tap();assert guide.count()==0;report['tests'].append({'station':id,'result':'PASS'})
  browser.close();report['status']='PASS_DIAGNOSTIC'
except Exception as e:
 report.update(status='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAILED_OR_BLOCKED',error=str(e));traceback.print_exc()
finally:
 if server:server.shutdown()
 (root/'evidence/BROWSER_R04.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
