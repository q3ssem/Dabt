from pathlib import Path
from playwright.sync_api import sync_playwright
import json,mimetypes
R=Path(__file__).resolve().parent.parent; E=R/'08_BROWSER_EVIDENCE'; E.mkdir(exist_ok=True)
report=json.loads((R/'09_TEST_REPORTS/LEVEL_PROOF.json').read_text())
import os
base=os.environ.get('B06_TEST_URL','http://127.0.0.1:8765/'); url=base+'03_SOURCE_CODE/touch.html'; result={}; errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
 def route(r):
  f=R/r.request.url.removeprefix(base).split('?')[0]; mime='text/javascript' if f.suffix in ['.js','.mjs'] else mimetypes.guess_type(f)[0] or 'application/octet-stream'; r.fulfill(path=str(f),content_type=mime) if f.is_file() else r.fulfill(status=404,body='missing')
 page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url);page.wait_for_function('window.qa'); cdp=ctx.new_cdp_session(page)
 def center(sel):
  x=page.locator(sel).bounding_box();return (x['x']+x['width']/2,x['y']+x['height']/2)
 def gesture(sel,end=None,dy=None,dx=None):
  x,y=center(sel); xx,yy=center(end) if end else (x+(dx or 0),y+(dy or 0));
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});
  for i in range(1,5):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(xx-x)*i/4,'y':y+(yy-y)*i/4}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  page.wait_for_timeout(50)
 def snap():return page.evaluate('window.qa.snapshot()')
 def cap(n,name):page.screenshot(path=str(E/f'ml10_{n}_{name}.png'))
 def phase(v):assert snap()['character']['phase']==v,snap()
 def click_action(op,p=None):
  if p: page.locator(f'button[data-action=\'{json.dumps({"type":"mechanical","move":[op,p]},separators=(",",":"))}\']').tap()
  else:page.locator('button[data-action=\''+json.dumps({'type':op},separators=(',',':'))+'\']').tap()
 for n in [17,18,19]:
  try:
   page.locator(f'#open-{n}').tap();phase('START');cap(n,'start');
   click_action('check');phase('ERROR');cap(n,'error');click_action('hint');phase('HINT');cap(n,'hint');click_action('reset');phase('START');
   if n==17:
    for i,count in enumerate([1,2,3]):
     for _ in range(count):gesture(f'[data-dial="{i}"]',dx=25)
    assert snap()['state']['offset']==[1,2,3],snap();cap(n,'interact');
    # Native range: user-facing keyboard interaction on focused control, no direct engine call.
    page.locator('input[data-time]').focus();page.keyboard.press('Home');
    for _ in range(16):page.keyboard.press('ArrowRight')
   elif n==18:
    for i,piece in enumerate(report['cases'][2]['details']['solutions'][0]):
     gesture(f'.tray [data-piece="{piece}"]',f'[data-slot="{i}"]');assert snap()['state'][i]==piece,snap();
     if i==0:cap(n,'interact')
   else:
    for i,act in enumerate(report['cases'][4]['details']['witness']):
     op,p,*extra=act
     if op=='weight':gesture(f'[data-weight="{p}"]',f'[data-dest="{extra[0]}"]')
     elif op=='rail':gesture('[data-rail-source]',f'[data-rail="{p}"]')
     elif op=='attach':gesture(f'[data-load="{extra[0]}"]',f'[data-pulley="{p}"]')
     elif op in ['lift','secure']:gesture(f'[data-pulley="{p}"]',dy=-30 if op=='lift' else 30)
     else:click_action(op,p)
     assert snap()['character']['phase'] in ['INTERACT','SUCCESS'],(act,snap())
     if i==0:cap(n,'interact')
   phase('SUCCESS');cap(n,'success');old=page.evaluate('window.qa.progress()');page.locator('#close').tap();page.locator(f'#open-{n}').tap();phase('SUCCESS');assert old==page.evaluate('window.qa.progress()');cap(n,'restore');result[str(n)]={'status':'PASS','progress':len(old),'height':page.evaluate('document.documentElement.scrollHeight')}
  except Exception as e:
   result[str(n)]={'status':'FAIL','error':str(e)};cap(n,'failure');page.locator('#close').tap()
 b.close()
(R/'09_TEST_REPORTS/TOUCH_BROWSER_ROUTED.json').write_text(json.dumps({'method':'Chromium touch via CDP on HTTP server; keyboard interaction on time slider','results':result,'pageErrors':errors},ensure_ascii=False,indent=2));print(result,errors)
