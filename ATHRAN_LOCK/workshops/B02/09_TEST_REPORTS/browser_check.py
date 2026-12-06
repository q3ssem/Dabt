from pathlib import Path
from playwright.sync_api import sync_playwright
import json,mimetypes
root=Path(__file__).resolve().parents[1]
proof=json.loads((root/'INTERNAL_LOGIC_REPORT.json').read_text())
reports=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
 def route(r):
  f=(root/r.request.url.split('qa.invalid/',1)[-1].split('?')[0]).resolve()
  if f.is_relative_to(root) and f.is_file():
   mime='text/javascript' if f.suffix in ('.mjs','.js') else mimetypes.guess_type(str(f))[0] or 'application/octet-stream';r.fulfill(status=200,content_type=mime,body=f.read_bytes())
  else:r.abort()
 ctx.route('https://qa.invalid/**',route)
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('https://qa.invalid/03_SOURCE_CODE/qa.html')
 def shot(id,name):
  page.screenshot(path=str(root/'08_BROWSER_EVIDENCE'/f'{id}_{name}.png'))
 def tap(sel):page.locator(sel).tap()
 def event(name):page.locator('.puzzle-runtime').wait_for();assert page.locator('.puzzle-runtime').get_attribute('data-event')==name
 for id in ['ml10_04','ml10_05','ml10_06']:
  try:
   tap(f'[data-open={id}]');page.wait_for_selector('.puzzle-runtime h1');event('START');shot(id,'START');tap('[data-action=hint]');event('HINT');shot(id,'HINT');tap('[data-action=reset]');event('RESET')
   sol=proof[id]['solutions'][0];sol=sol if id=='ml10_04' else list(zip(sol[:6],sol[6:])) if id=='ml10_05' else sol[0]
   def place(i,v):
    tap(f'[data-piece="{i}"]');tap(f'[data-value="{v}"]' if id=='ml10_04' else f'[data-row="{v[0]}"][data-col="{v[1]}"]')
   place(0,sol[0]);shot(id,'INTERACT');page.reload();page.wait_for_selector('.puzzle-runtime h1');event('RESTORE');shot(id,'RESTORE');
   # Real interaction error: duplicate value (04), occupied cell via drag (05/06)
   if id=='ml10_04':place(1,sol[0]);event('ERROR')
   else:
    src=page.locator('[data-piece="1"]').bounding_box();dst=page.locator(f'[data-row="{sol[0][0]}"][data-col="{sol[0][1]}"]').bounding_box();page.mouse.move(src['x']+src['width']/2,src['y']+src['height']/2);page.mouse.down();page.mouse.move(dst['x']+dst['width']/2,dst['y']+dst['height']/2,steps=6);page.mouse.up();event('ERROR')
   shot(id,'ERROR');tap('[data-action=reset]');event('RESET');
   for i,v in enumerate(sol):place(i,v)
   event('SUCCESS');assert page.locator('.board').count()==0;shot(id,'SUCCESS');
   key='B02-QA:mindlab6:progress:v1';before=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);assert before.count('pz_qa_'+id)==1
   page.reload();page.wait_for_selector('.puzzle-runtime h1');event('RESTORE');assert page.locator('.board').count()==0;after=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);assert before==after
   tap('[data-action=reset]');event('RESET');tap('#close');assert page.locator('.puzzle-runtime').count()==0
   reports.append({'station':id,'status':'PASS','coverage':'START,HINT,RESET,INTERACT,ERROR,partial reload,SUCCESS,solved reload,reward dedupe,close','transport':'Chromium intercepted HTTPS route; NOT real HTTP'})
  except Exception as e:
   reports.append({'station':id,'status':'FAIL','error':str(e)});break
 b.close()
 print(json.dumps({'tests':reports,'page_errors':errors},ensure_ascii=False,indent=2));(root/'09_TEST_REPORTS/browser_intercepted.json').write_text(json.dumps({'tests':reports,'page_errors':errors},ensure_ascii=False,indent=2))
