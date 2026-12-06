from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,re,subprocess
root=Path(__file__).resolve().parents[1]
source=root/'03_SOURCE_CODE'
proof=json.loads((root/'INTERNAL_LOGIC_REPORT.json').read_text())
bundle=subprocess.check_output(['node',str(Path(__file__).with_name('build_browser_harness.cjs'))],text=True)
html=(source/'qa.html').read_text().replace('<link rel="stylesheet" href="qa.css">','<style>'+ (source/'qa.css').read_text()+'</style>').replace('<script type="module" src="qa.mjs"></script>','')
assets={}
for f in list((root/'05_SEPARATED_ASSETS/characters').glob('*.webp'))+list((root/'04_ORIGINAL_ART/ml10_04').glob('*.png'))+list((root/'05_SEPARATED_ASSETS').rglob('*.png'))+list((root/'06_ICONS').rglob('*.png')):
 assets['/'+f.relative_to(root).as_posix()]='data:image/'+f.suffix[1:]+';base64,'+base64.b64encode(f.read_bytes()).decode()
report={'mode':'Chromium about:blank set_content; test-only bundled modules and in-memory storage; no HTTP/navigation/reload claims','tests':[],'page_errors':[]}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
 page=ctx.new_page();page.on('pageerror',lambda e:report['page_errors'].append(str(e)))
 page.set_content(html)
 page.evaluate('''assets=>{for(const name of ['localStorage','sessionStorage']){const map=new Map();Object.defineProperty(window,name,{value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}})}const desc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:desc.get,set(v){const path=String(v).replace('https://qa.invalid','').replace(/^\\.\\./,'');desc.set.call(this,assets[path]||v)}})}''',assets)
 page.evaluate(bundle)
 def tap(s):page.locator(s).tap(timeout=3000)
 def event(e):page.wait_for_function('e=>document.querySelector(".puzzle-runtime")?.dataset.event===e',arg=e,timeout=3000)
 def shot(id,tag):
  page.evaluate('async()=>{await Promise.all(Array.from(document.images,i=>i.decode().catch(()=>{})));await document.fonts.ready}')
  dims=page.evaluate('()=>({innerWidth,scrollWidth:document.documentElement.scrollWidth,viewport:visualViewport.width,brokenImages:[...document.images].filter(x=>!x.naturalWidth).length,pose:document.querySelector(".hero-scene")?.dataset.poseRequested,poseAvailable:document.querySelector(".hero-scene")?.dataset.poseAvailable,scrollHeight:document.documentElement.scrollHeight,minButtonWidth:Math.min(...[...document.querySelectorAll(".puzzle-runtime button")].map(b=>b.getBoundingClientRect().width)),minButtonHeight:Math.min(...[...document.querySelectorAll(".puzzle-runtime button")].map(b=>b.getBoundingClientRect().height))})');report.setdefault('layout',[]).append({'station':id,'event':tag,**dims})
  assert dims['poseAvailable']=='true' and dims['brokenImages']==0 and dims['scrollWidth']<=430 and dims['scrollHeight']<=932 and dims['minButtonWidth']>=44 and dims['minButtonHeight']>=44, dims; page.screenshot(path=str(root/'08_BROWSER_EVIDENCE'/f'{id}_{tag}_WIP09_QA.png'),timeout=5000)
 def open_(id):tap(f'[data-open={id}]');page.locator('.puzzle-runtime h1').wait_for(timeout=3000)
 for id in ['ml10_04','ml10_05','ml10_06']:
  try:
   open_(id);event('START');shot(id,'START');tap('[data-action=hint]');event('HINT');shot(id,'HINT');tap('[data-action=reset]');event('RESET')
   sol=proof[id]['solutions'][0];sol=sol if id=='ml10_04' else list(zip(sol[:6],sol[6:])) if id=='ml10_05' else sol[0]
   def place(i,v):
    tap(f'[data-piece="{i}"]');tap(f'[data-value="{v}"]' if id=='ml10_04' else f'[data-row="{v[0]}"][data-col="{v[1]}"]')
   place(0,sol[0]);event('INTERACT');shot(id,'INTERACT');tap('#close');open_(id);event('RESTORE');shot(id,'RESTORE')
   if id=='ml10_04':place(1,sol[0]);event('ERROR')
   else:
    # Browser pointer drag (mouse, not a real touch drag).
    a=page.locator('[data-piece="1"]');b=page.locator(f'[data-row="{sol[0][0]}"][data-col="{sol[0][1]}"]');a.drag_to(b,timeout=3000);event('ERROR')
   shot(id,'ERROR');tap('[data-action=reset]');event('RESET');
   for i,v in enumerate(sol):place(i,v)
   event('SUCCESS');assert page.locator('.board').count()==0;shot(id,'SUCCESS')
   key='B02-QA:mindlab6:progress:v1';before=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);assert before.count('pz_qa_'+id)==1
   tap('#close');open_(id);event('RESTORE');assert page.locator('.board').count()==0;assert before==page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);tap('[data-action=reset]');tap('#close')
   report['tests'].append({'station':id,'status':'PASS','coverage':'touch taps, state transitions, success, in-memory close/open restore, progress dedupe; mouse drag for 05/06'})
  except Exception as e:
   report['tests'].append({'station':id,'status':'FAIL','error':str(e)[:1800]});
   try:tap('#close')
   except:pass
 browser.close()
(root/'09_TEST_REPORTS/browser_document_wip09.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False,indent=2))
