from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, subprocess,json
root=Path(__file__).resolve().parents[1];src=root/'03_SOURCE_CODE';proof=json.loads((root/'INTERNAL_LOGIC_REPORT.json').read_text());bundle=subprocess.check_output(['node',str(Path(__file__).with_name('build_browser_harness.cjs'))],text=True)
html=(src/'qa.html').read_text().replace('<link rel="stylesheet" href="qa.css">','<style>'+(src/'qa.css').read_text()+'</style>').replace('<script type="module" src="qa.mjs"></script>','');assets={}
for f in list((root/'05_SEPARATED_ASSETS').rglob('*.webp'))+list((root/'05_SEPARATED_ASSETS').rglob('*.png'))+list((root/'06_ICONS').rglob('*.png'))+list((root/'04_ORIGINAL_ART').rglob('*.png'))+list((root/'07_AUDIO').rglob('*.wav')):
 mime='audio/wav' if f.suffix=='.wav' else 'image/'+f.suffix[1:];assets['/'+f.relative_to(root).as_posix()]='data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
report={'mode':'Chromium document / CDP touch events; in-memory storage; data URI resources; not real device or HTTP','touch':[],'audio':[],'page_errors':[]}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']);ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True);page=ctx.new_page();page.on('pageerror',lambda e:report['page_errors'].append(str(e)));page.set_content(html)
 page.evaluate('''assets=>{for(const name of ['localStorage','sessionStorage']){const map=new Map();Object.defineProperty(window,name,{value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}})}const path=v=>String(v).replace('https://qa.invalid','').replace(/^\\.\\./,'');const desc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:desc.get,set(v){desc.set.call(this,assets[path(v)]||v)}});const NativeAudio=window.Audio;window.qaAudio=[];window.Audio=function(url){const a=new NativeAudio(assets[path(url)]||url);qaAudio.push({a,url});return a;};}''',assets);page.evaluate(bundle);cdp=ctx.new_cdp_session(page)
 def tap(s):page.locator(s).tap(timeout=4000)
 def event(e):page.wait_for_function('e=>document.querySelector(".puzzle-runtime")?.dataset.event===e',arg=e,timeout=4000)
 def drag(a,b,cancel=False):
  a=page.locator(a).bounding_box();b=page.locator(b).bounding_box();x,y=a['x']+a['width']/2,a['y']+a['height']/2;u,v=b['x']+b['width']/2,b['y']+b['height']/2
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
  for i in range(1,7):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(u-x)*i/6,'y':y+(v-y)*i/6,'id':1}]})
  assert page.locator('.drag-ghost').count()==1, 'missing live drag sprite'
  cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel' if cancel else 'touchEnd','touchPoints':[]})
  assert page.locator('.drag-ghost').count()==0, 'drag sprite leaked after end/cancel'
 for id in ['ml10_04','ml10_05','ml10_06']:
  try:
   tap(f'[data-open={id}]');event('START');sol=proof[id]['solutions'][0];sol=sol if id=='ml10_04' else list(zip(sol[:6],sol[6:])) if id=='ml10_05' else sol[0];dst=f'[data-value="{sol[0]}"]' if id=='ml10_04' else f'[data-row="{sol[0][0]}"][data-col="{sol[0][1]}"]';drag('[data-piece="0"]',dst,True);event('START');drag('[data-piece="0"]',dst);event('INTERACT');assert page.locator(dst).get_attribute('data-piece-on')=='0' if id!='ml10_04' else str(sol[0]) in page.locator('[data-piece="0"]').inner_text();drag('[data-piece="1"]',dst);event('ERROR');report['touch'].append({'station':id,'status':'PASS','coverage':'CDP touch cancel, live sprite and cleanup, legal touch drag, occupied destination rejection'});tap('#close')
  except Exception as e:report['touch'].append({'station':id,'status':'FAIL','error':str(e)[:500]});tap('#close')
 tap('#sound')
 for id in ['ml10_04','ml10_05','ml10_06']:
  try:
   tap(f'[data-open={id}]');tap('[data-action=reset]');page.wait_for_function('()=>qaAudio.at(-1)?.a.readyState>=2 && !qaAudio.at(-1)?.a.paused',timeout=4000);assert page.evaluate('()=>qaAudio.at(-1).a.loop');tap('[data-action=hint]');page.wait_for_function('()=>qaAudio.at(-1)?.a.readyState>=2',timeout=4000);assert page.evaluate('()=>qaAudio.at(-2).a.paused');tap('#close');assert page.evaluate('()=>qaAudio.every(x=>x.a.paused)');report['audio'].append({'station':id,'status':'PASS','coverage':'native media decode/play, loop, interrupt, stop on close; not human listening'})
  except Exception as e:report['audio'].append({'station':id,'status':'FAIL','error':str(e)[:500]});tap('#close')
 # Real UI torque readout: same partial assignment, then perturb one mass in each direction.
 try:
  tap('[data-open=ml10_04]');tap('[data-action=reset]')
  def assign(i,v):tap(f'[data-piece="{i}"]');tap(f'[data-value="{v}"]')
  for i,v in [(0,7),(1,2),(2,10),(4,11)]:assign(i,v)
  stage=page.locator('.torque-stage');assert stage.get_attribute('data-reading')=='0' and float(stage.get_attribute('data-angle'))==0
  assign(0,8);assert stage.get_attribute('data-reading')=='1' and float(stage.get_attribute('data-angle'))<0
  page.wait_for_timeout(450);page.screenshot(path=str(root/'08_BROWSER_EVIDENCE/ml10_04_TORQUE_LEFT_WIP09_QA.png'))
  assign(0,6);assert stage.get_attribute('data-reading')=='-1' and float(stage.get_attribute('data-angle'))>0
  page.wait_for_timeout(450);page.screenshot(path=str(root/'08_BROWSER_EVIDENCE/ml10_04_TORQUE_RIGHT_WIP09_QA.png'))
  tap('[data-record="1"]');assert stage.get_attribute('data-reading')=='unknown' and float(stage.get_attribute('data-angle'))==0
  tap('[data-record="0"]');assert stage.get_attribute('data-reading')=='-1'
  tap('[data-action=reset]');assert stage.get_attribute('data-reading')=='unknown';tap('#close')
  report['torque']={'status':'PASS','coverage':'real touch assignments: balanced, positive torque (left down), negative torque (right down), unknown, record selection, reset'}
 except Exception as e:report['torque']={'status':'FAIL','error':str(e)[:500]}
 b.close()
(root/'09_TEST_REPORTS/extra_chromium_qa_wip09.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
