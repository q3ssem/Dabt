from playwright.sync_api import sync_playwright
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]; report=json.loads((root/'09_TEST_REPORTS/design-enumeration.json').read_text()); evidence=root/'08_BROWSER_EVIDENCE';results=[]
url='http://127.0.0.1:8765/03_SOURCE_CODE/lab/index.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); c=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True); page=c.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url);page.wait_for_function('typeof window.qa === "function"');
 def tap(k):page.locator(f'[data-key="{k}"]').tap()
 def state():return page.evaluate('window.qa()')
 def snap(n,kind):page.screenshot(path=str(evidence/f'ml10_{n}_{kind}.png'))
 def open_n(n):page.locator(f'[data-open="{n}"]').tap();page.wait_for_function(f'window.qa().snapshot?.stationId === "ml10_{n}"')
 for n in ['07','08','09']:
  open_n(n);assert not state()['snapshot']['solved'];snap(n,'START');tap('hint');assert state()['snapshot']['event']['type']=='HINT';snap(n,'HINT');
  if n=='07':tap('task-A');tap('time-1');
  elif n=='08':tap('group-a');tap('node-Z');
  else:tap('doc-D');
  assert state()['snapshot']['event']['type']=='ERROR';snap(n,'ERROR');tap('reset');assert state()['snapshot']['state']=={};
  w=report['ml10_'+n]['internalWitnesses'][0];moves=[]
  if n=='07':moves=[['task-'+k,'time-'+str(v)] for k,v in w.items()]
  elif n=='08':moves=[['group-'+k,'node-'+v] for k,path in w.items() for v in path[1:]]
  else:moves=[['doc-'+v] for arr in w.values() for v in arr]
  for k in moves[0]:tap(k)
  partial=state()['snapshot']['state'];assert partial;snap(n,'INTERACT');page.reload();page.wait_for_function('typeof window.qa === "function"');open_n(n);assert state()['snapshot']['state']==partial;snap(n,'RESTORE');
  for move in moves[1:]:
   for k in move:tap(k)
  assert state()['snapshot']['solved'];assert state()['status']['reward'];snap(n,'SUCCESS');reward=len(state()['progress']);assert not page.locator('.board').count();
  page.reload();page.wait_for_function('typeof window.qa === "function"');open_n(n);assert state()['snapshot']['solved'];assert len(state()['progress'])==reward;assert not state()['status']['reward'];
  page.locator('#close').tap();assert state()['roots']==0;assert not errors,errors;results.append({'station':'ml10_'+n,'touchActions':sum(map(len,moves)),'start':True,'hint':True,'error':True,'reset':True,'partialReload':True,'success':True,'successReload':True,'noDuplicateReward':True,'disposeRoot':True,'errors':errors.copy()})
 c.close();b.close()
 (root/'09_TEST_REPORTS/browser-qa.json').write_text(json.dumps(results,indent=2))
 print(json.dumps(results,indent=2))
