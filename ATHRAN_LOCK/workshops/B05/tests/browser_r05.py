from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]; report={'scope':'R05 functional candidate; not final art; physical device not tested','cases':[]}; server=None
try:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)));Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True); page.goto(f'http://127.0.0.1:{server.server_port}/integration/play.html',timeout=8000)
  proof=json.loads((root/'tests/logic_proof_internal.json').read_text())
  for id in ('ml10_13','ml10_14','ml10_16'):
   page.locator('#station').select_option(id);page.locator('#open').tap();g=page.locator('.ward-guide');g.wait_for();assert g.get_attribute('data-phase')=='START';page.locator('#hint').tap();assert g.get_attribute('data-phase')=='HINT';page.locator('#reset').tap();assert g.get_attribute('data-phase')=='START';
   if id=='ml10_13':
    for a in proof[id]['trace']:
     if a['turn']=='player':i,n=a['move'];page.locator(f'[data-key=scale-{i}-{n}]').tap()
   elif id=='ml10_14':
    for x,y,z in proof[id]['solution']:page.locator(f'[data-key=toggle-{x}-{y}-{z}]').tap()
   else:
    t,w,[d]=proof[id]['solutions'][0]
    for i in range(6):page.locator(f'[data-key=cargo-{i}]').tap();page.locator(f'[data-key=slot-{t[i]}]').tap();page.locator(f'[data-key=warehouse-{w[i]}]').tap()
    page.locator(f'[data-key=doc-{d}]').tap()
   assert g.get_attribute('data-phase')=='SUCCESS';page.screenshot(path=str(root/'evidence'/f'{id}_R05_FUNCTIONAL.png'));page.reload();page.locator('#station').select_option(id);page.locator('#open').tap();g.wait_for();assert g.get_attribute('data-phase')=='SUCCESS';page.locator('#close').tap();report['cases'].append({'id':id,'status':'PASS'})
  b.close();report['status']='PASS_FUNCTIONAL_CANDIDATE'
except Exception as e:report.update(status='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAILED_OR_BLOCKED',error=str(e))
finally:
 if server:server.shutdown()
 (root/'evidence/BROWSER_R05.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
