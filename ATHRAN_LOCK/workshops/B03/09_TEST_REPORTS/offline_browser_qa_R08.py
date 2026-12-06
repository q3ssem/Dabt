"""Offline DOM QA: no network/navigation, explicitly not HTTP or native browser persistence."""
from pathlib import Path
import base64,json,re
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];lab=root/'03_SOURCE_CODE/lab'; ev=root/'08_BROWSER_EVIDENCE'/'OFFLINE_CHROMIUM_R08_FINAL';ev.mkdir(parents=True,exist_ok=True)
def data_url(p,mime):return 'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
levels={n:json.loads((root/f'02_LOGIC_AND_LEVELS/ml10_{n}.json').read_text()) for n in ('07','08','09')}
portraits={c:data_url(root/f'05_SEPARATED_ASSETS/characters/{c}_portrait.webp','image/webp') for c in ('ward','roaa','noha')}
poses={c+':'+pose:data_url(root/f'05_SEPARATED_ASSETS/characters/{c}-{pose}.webp','image/webp') for c in ('ward','roaa','noha') for pose in ('welcome','thinking','worried','curious','happy')}
# Only transport substitutions: module resolver, embedded assets, and injected fixture storage.
def module(p):
 s=p.read_text();s=re.sub(r"(from\s*['\"])(\.[^'\"]+)(['\"])",lambda m:m[1]+module((p.parent/m[2]).resolve())+m[3],s)
 if p.name=='verified-poses.mjs':
  s='export const verifiedPosePaths=Object.freeze(globalThis.fixturePoses);'
 if p.name=='view.mjs':
  s=s.replace('new URL(`../../06_ICONS/${d.stationId}/icon.png`,import.meta.url).href','globalThis.fixtureIcons[d.stationId]'); s=s.replace("new URL('../../05_SEPARATED_ASSETS/ml10_07/task-parchment.png',import.meta.url).href",'globalThis.fixtureTaskArt')
 if p.name=='driver.mjs':
  s=s.replace('new URL(`../../05_SEPARATED_ASSETS/characters/${view.leader}_portrait.webp`,import.meta.url).href','globalThis.fixturePortraits[view.leader]')
  s=s.replace('new URL(`../../07_AUDIO/${data.stationId}/${name}.wav`,import.meta.url)','globalThis.fixtureAudio[data.stationId+"/"+name]')
 return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
main=(lab/'main.mjs').read_text();main=re.sub(r"(from\s*['\"])(\.[^'\"]+)(['\"])",lambda m:m[1]+module((lab/m[2]).resolve())+m[3],main)
main=main.replace('localStorage.getItem','globalThis.fixtureStorage.getItem').replace('localStorage.setItem','globalThis.fixtureStorage.setItem').replace('await fetch(`../../02_LOGIC_AND_LEVELS/ml10_${n}.json`).then(r=>r.json())','globalThis.fixtureLevels[n]')
html=(lab/'index.html').read_text().replace('<script type="module" src="./main.mjs"></script>','')
report=json.loads((root/'09_TEST_REPORTS/design-enumeration.json').read_text()); results=[]
# Include actual sounds as data URLs so no fetch is required; browser audio remains muted by default.
audio={p.parent.name+'/'+p.stem:data_url(p,'audio/wav') for p in (root/'07_AUDIO').glob('ml10_*/*.wav')}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); c=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True);page=None; errors=[];saved={}
 def fresh(n):
  global page,saved
  if page:
   saved=page.evaluate('Object.fromEntries(fixtureMap)');page.close()
  page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.evaluate('([s,l,p,a,i,v])=>{globalThis.fixtureMap=new Map(Object.entries(s));globalThis.fixtureStorage={getItem:k=>fixtureMap.get(k)??null,setItem:(k,v)=>fixtureMap.set(k,v)};globalThis.fixtureLevels=l;globalThis.fixturePortraits=p;globalThis.fixtureAudio=a;globalThis.fixtureIcons=i;globalThis.fixturePoses=v}',[saved,levels,portraits,{k:v for k,v in audio.items() if k.startswith('ml10_'+n+'/')},{f'ml10_{n}':data_url(root/f'06_ICONS/ml10_{n}/icon.png','image/png')},{k:v for k,v in poses.items() if k.startswith(('roaa' if n=='08' else 'ward')+':')}]);page.evaluate('(v)=>globalThis.fixtureTaskArt=v',data_url(root/'05_SEPARATED_ASSETS/ml10_07/task-parchment.png','image/png') if n=='07' else '');page.add_script_tag(type='module',content=main);page.wait_for_function('typeof window.qa === "function"')
 def tap(k):page.locator(f'[data-key="{k}"]').tap()
 def state():return page.evaluate('window.qa()')
 def drag(src,dst,cancel=False):
  a=page.locator(f'[data-key="{src}"]');b=page.locator(f'[data-key="{dst}"]');a.scroll_into_view_if_needed();b.scroll_into_view_if_needed();aa=a.bounding_box();bb=b.bounding_box();x=aa['x']+aa['width']/2;y=aa['y']+aa['height']/2;u=bb['x']+bb['width']/2;v=bb['y']+bb['height']/2
  session=c.new_cdp_session(page)
  try:
   session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
   for f in (.25,.5,.75,1):session.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(u-x)*f,'y':y+(v-y)*f}]})
   session.send('Input.dispatchTouchEvent',{'type':'touchCancel' if cancel else 'touchEnd','touchPoints':[]})
  finally:session.detach()
  page.wait_for_timeout(450)
 def snap(n,kind):
  expected={'START':'welcome','HINT':'curious','ERROR':'worried','INTERACT':'thinking','RESTORE':'thinking','SUCCESS':'happy'}[kind];leader='roaa' if n=='08' else 'ward';hero=page.locator('.hero img');assert hero.get_attribute('data-pose')==expected;assert hero.get_attribute('data-asset-status')=='POSE_VERIFIED';page.wait_for_function('''()=>{const i=document.querySelector('.hero img');return i?.complete&&i.naturalWidth>0}''');assert hero.get_attribute('src')==poses[leader+':'+expected];path=ev/f'ml10_{n}_{kind}.png';page.evaluate('scrollTo(0,0)');page.screenshot(path=str(path));assert Image.open(path).size==(1290,2796)
 def open_n(n):page.locator(f'[data-open="{n}"]').tap();page.wait_for_function(f'window.qa().snapshot?.stationId === "ml10_{n}"')
 def measure():return page.evaluate('''()=>({viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],targets:[...document.querySelectorAll('button:not(:disabled),summary')].map(b=>{let r=b.getBoundingClientRect();return [b.textContent,r.width,r.height]})})''')
 for n in ['07','08','09']:
  fresh(n);open_n(n);assert not state()['snapshot']['solved'];layout=measure();assert layout['scroll'][0]==430 and min(t[1] for t in layout['targets'])>=44 and min(t[2] for t in layout['targets'])>=44;assert page.locator('.station-emblem').evaluate('(i)=>i.complete&&i.naturalWidth===1414');
  if n=='07':
   assert page.locator('.task-parchment').count()==8;assert page.locator('.task-parchment').first.evaluate('(e)=>getComputedStyle(e).backgroundImage.includes("data:image/png")');assert page.evaluate("async()=>{const i=new Image();i.src=fixtureTaskArt;await i.decode();return i.naturalWidth>0}")
  snap(n,'START');page.locator('summary').tap();assert page.locator('details').get_attribute('open') is not None;tap('hint');assert page.locator('details').get_attribute('open') is not None;page.locator('summary').tap();assert state()['snapshot']['event']['type']=='HINT';snap(n,'HINT')
  if n=='07':tap('task-A');tap('time-1')
  elif n=='08':tap('group-a');tap('node-Z')
  else:tap('doc-D')
  assert state()['snapshot']['event']['type']=='ERROR';snap(n,'ERROR');tap('reset');assert state()['snapshot']['state']=={}
  w=report['ml10_'+n]['internalWitnesses'][0]
  moves=([['task-'+k,'time-'+str(v)] for k,v in w.items()] if n=='07' else [['group-'+k,'node-'+v] for k,path in w.items() for v in path[1:]] if n=='08' else [['doc-'+v] for arr in w.values() for v in arr])
  dragTest='NOT_APPLICABLE'
  if n in ('07','08'):
   drag(*moves[0],cancel=True);assert state()['snapshot']['state']=={};drag(*moves[0]);assert state()['snapshot']['event']['type']=='INTERACT';dragTest='PASS_REAL_CDP_TOUCH_AND_CANCEL'
  else:
   for k in moves[0]:tap(k)
  partial=state()['snapshot']['state'];assert partial;snap(n,'INTERACT');fresh(n);open_n(n);assert state()['snapshot']['state']==partial;snap(n,'RESTORE')
  for move in moves[1:]:
   for k in move:tap(k)
  assert state()['snapshot']['solved'];assert state()['status']['reward'];assert page.locator('.discovery-art').count()==1;snap(n,'SUCCESS');reward=len(state()['progress']);assert not page.locator('.board').count()
  fresh(n);open_n(n);assert state()['snapshot']['solved'];assert len(state()['progress'])==reward;assert not state()['status']['reward'];alternateActions=0
  for alt in report['ml10_'+n]['internalWitnesses'][1:]:
   tap('reset');assert not state()['snapshot']['solved'];altmoves=([['group-'+k,'node-'+v] for k,path in alt.items() for v in path[1:]] if n=='08' else [['doc-'+v] for arr in alt.values() for v in arr]);
   for move in altmoves:
    for k in move:tap(k);alternateActions+=1
   assert state()['snapshot']['solved'] and not state()['status']['reward'] and len(state()['progress'])==reward
  page.locator('#close').tap();assert state()['roots']==0;assert not errors,errors
  results.append({'station':'ml10_'+n,'touchActions':sum(map(len,moves)),'alternateTouchActions':alternateActions,'dragTest':dragTest,'allFiveOriginalPosesVerifiedInDOM':True,'clueDisclosurePersists':True,'start':True,'hint':True,'error':True,'reset':True,'partialFixtureRestore':True,'success':True,'successFixtureRestore':True,'noDuplicateReward':True,'disposeRoot':True,'layout':layout,'pageErrors':errors.copy()});print(n,'PASS',layout['viewport'],layout['scroll'],flush=True);(root/'09_TEST_REPORTS/offline-browser-R08-final-progress.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 c.close();b.close()
(root/'09_TEST_REPORTS/offline-browser-R08.json').write_text(json.dumps({'mode':'OFFLINE_DOCUMENT_FIXTURE; real DOM/Chromium touch; injected storage; not HTTP nor physical iPhone','results':results},ensure_ascii=False,indent=2))
