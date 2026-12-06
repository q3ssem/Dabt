from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, time, json
root=Path(__file__).resolve().parent.parent
server=subprocess.Popen(['python','-m','http.server','18743','--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
results=[]
try:
 time.sleep(.5)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  for station in ['ml10_23','ml10_24','ml10_25']:
   for phase in ['START','INTERACT','ERROR','HINT','SUCCESS']:
    page.goto(f'http://127.0.0.1:18743/preview.html?station={station}&phase={phase}');page.wait_for_function('window.ready === true');page.wait_for_function('document.querySelector("img").complete && document.querySelector("img").naturalWidth > 0');
    a=page.locator('.b08-character').bounding_box();b=page.locator('.reserved').bounding_box();assert a['y']+a['height']<=b['y'];assert page.locator('.b08-character').get_attribute('data-phase')==phase;assert page.locator('.b08-character').get_attribute('data-pose-available')=='false';assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');
    if phase=='START':page.screenshot(path=str(root/'evidence'/f'{station}_COMPONENT_FIXTURE_NOT_GAMEPLAY.png'))
    page.evaluate('window.component.dispose()');assert page.locator('.b08-character').count()==0
    results.append({'station':station,'phase':phase,'status':'PASS','scope':'isolated component fixture; portrait only; no gameplay'})
  browser.close()
finally:
 server.terminate();server.wait()
(root/'tests'/'browser-results.json').write_text(json.dumps(results,indent=2));print(len(results),'isolated browser checks passed')
