import json, pathlib, subprocess, sys,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]; E=json.loads((root/'qa/INTERNAL_RESEARCH_EVIDENCE.json').read_text()); out=root/'qa/browser';out.mkdir(exist_ok=True); report=[]
server=subprocess.Popen([sys.executable,'-m','http.server','8767','--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.5)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1:8767');page.wait_for_selector('main')
  def click(sel):page.locator(sel).tap(timeout=2500)
  def phase(v):assert page.locator('main').get_attribute('data-phase')==v,(v,page.locator('main').get_attribute('data-phase'))
  def snap(id,state):page.screenshot(path=str(out/f'{id}_{state}.png'));assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');
  def start(id):
   click(f'[data-id={id}]');page.wait_for_selector('main');click('[data-action=reset]');phase('RESET');click('#close');click(f'[data-id={id}]');page.wait_for_selector('main');snap(id,'START_RESTORED_EMPTY')
  for id in E.keys():
   if not id.startswith('ml10_'):continue
   start(id);click('[data-action=hint]');phase('HINT');snap(id,'HINT')
   if id=='ml10_20':
    click('[data-token="0"]');click('[data-slot="1"]');phase('ERROR');snap(id,'ERROR');
    for i,arr in E[id]['solution'].items():
     for j,(r,g) in enumerate(arr):
      click(f'[data-token="{int(i)*2+j}"]');click(f'[data-slot="{(r-1)*4+g-1}"]');
      if i=='0' and j==0:snap(id,'INTERACT');page.reload();page.wait_for_selector('main');phase('RESTORE');snap(id,'RESTORE')
   elif id=='ml10_21':
    click('[data-action=confirm]');phase('ERROR');snap(id,'ERROR');closed={r*6+c for r,c in E[id]['blocked']};known={r*6+c for r,c,n in E[id]['clues']};
    for i in range(36):
     if i in known:continue
     click(f'[data-cell="{i}"]');
     if i in closed:click(f'[data-cell="{i}"]');
     if i==1:snap(id,'INTERACT');page.reload();page.wait_for_selector('main');phase('RESTORE');snap(id,'RESTORE')
    click('[data-action=confirm]');phase('INTERACT');
    for r,c in E[id]['witness']:click(f'[data-cell="{r*6+c}"]')
   else:
    click('[data-source="3"]');click('[data-tank="0"]');phase('ERROR');snap(id,'ERROR');
    for t,row in enumerate(E[id]['witness']):
     for s,n in enumerate(row):
      while n:
       c=3 if n%2 else 2;click(f'[data-source="{s}"]');click(f'[data-cup="{c}"]');click(f'[data-tank="{t}"]');n-=c
       if t==0 and s==0:snap(id,'INTERACT');page.reload();page.wait_for_selector('main');phase('RESTORE');snap(id,'RESTORE')
   phase('SUCCESS');snap(id,'SUCCESS');assert page.evaluate('qa.snapshot().solved');assert page.evaluate('qa.status().reward');page.reload();page.wait_for_selector('main');phase('SUCCESS');assert not page.evaluate('qa.status().reward');assert page.evaluate('qa.progress()').count('pz_'+id)==1;report.append({'stationId':id,'chromium':'PASS','input':'touchscreen tap','restore':'PASS','reward_once':'PASS','shots':len(list(out.glob(id+'*')))})
  assert not errors,errors
  browser.close()
except Exception as e:
 report.append({'error':str(e),'status':'FAIL'});raise
finally:
 (root/'qa/browser-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));server.terminate();server.wait()
