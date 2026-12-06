"""Offline DOM QA: no network/navigation, explicitly not HTTP or native browser persistence."""
from pathlib import Path
import base64,json,re
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];lab=root/'03_SOURCE_CODE/lab'; ev=root/'08_BROWSER_EVIDENCE'/'OFFLINE_CHROMIUM_R07_FINAL';ev.mkdir(parents=True,exist_ok=True)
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
  s=s.replace('new URL(`../../06_ICONS/${d.stationId}/icon.png`,import.meta.url).href','globalThis.fixtureIcons[d.stationId]')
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
  page=c.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.evaluate('([s,l,p,a,i,v])=>{globalThis.fixtureMap=new Map(Object.entries(s));globalThis.fixtureStorage={getItem:k=>fixtureMap.get(k)??null,setItem:(k,v)=>fixtureMap.set(k,v)};globalThis.fixtureLevels=l;globalThis.fixturePortraits=p;globalThis.fixtureAudio=a;globalThis.fixtureIcons=i;globalThis.fixturePoses=v}',[saved,levels,portraits,{k:v for k,v in audio.items() if k.startswith('ml10_'+n+'/')},{f'ml10_{n}':data_url(root/f'06_ICONS/ml10_{n}/icon.png','image/png')},{k:v for k,v in poses.items() if k.startswith(('roaa' if n=='08' else 'ward')+':')}]);page.add_script_tag(type='module',content=main);page.wait_for_function('typeof window.qa === "function"')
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
  fresh(n);open_n(n)
  page.evaluate("""()=>{window.mediaEvents=[];window.mediaInstances=[];const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){window.mediaInstances.push(this);for(const ev of ['playing','pause','ended','error'])this.addEventListener(ev,()=>window.mediaEvents.push(ev));return original.apply(this,args)}}""")
  page.locator('#sound').tap();tap('reset');page.wait_for_function("mediaEvents.includes('playing')",timeout=6000)
  assert page.evaluate("mediaInstances.at(-1).loop && !mediaInstances.at(-1).paused")
  tap('hint');page.wait_for_function("mediaInstances.length===2 && mediaEvents.filter(x=>x==='playing').length>=2",timeout=6000)
  assert page.evaluate("mediaInstances[0].paused")
  page.locator('#close').tap();assert page.evaluate("mediaInstances.every(x=>x.paused && x.currentTime===0)")
  results.append({'station':'ml10_'+n,'actualMediaPlayingEvent':True,'loopStoppedOnHint':True,'allPausedAndRewoundOnClose':True,'audibleHumanListening':'NOT_EXECUTED','pageErrors':errors.copy()});assert not errors;print(n,'MEDIA PASS',flush=True)
 c.close();b.close()
(root/'09_TEST_REPORTS/R07_audio_browser_events.json').write_text(json.dumps({'mode':'OFFLINE Chromium media element events; no listening or device audio assessment','results':results},indent=2))
