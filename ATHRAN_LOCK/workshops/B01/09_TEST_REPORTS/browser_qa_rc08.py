"""Reproducible, real UI touch path. Run server from package root before calling.
Requires Python Playwright and installed Chromium/WebKit. No route interception.
The internal witness remains outside the player UI. No fake screenshots.
"""
import json, tempfile, os, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=os.environ.get('B01_URL','http://127.0.0.1:8765/03_SOURCE_CODE/HOST_FIXTURE/')
REF=json.loads((ROOT/'09_TEST_REPORTS/BASELINE_DESIGN_LOGIC_VERIFICATION.json').read_text())
IDS=['ml10_01','ml10_02','ml10_03']
report={}
def actions(id):
 if id=='ml10_01':return [x for i,ch in enumerate(REF[id]['mapping']) for x in (f'channel-{ch}',f'receiver-{i}')]+[f'pulse-{r}' for r in REF[id]['sequence']]+['transmit']
 if id=='ml10_02':
  out=[]
  for (platform,load,src,dock),_ in REF[id]['enhanced_candidate']['witness']:
   out+=['empty'] if platform==-1 else [f'cargo-{i}' for i in range(4) if load&(1<<i)]+[f'platform-{platform}',f'dock-{dock}']
  return out
 cells=[r*5+c for r,c in REF[id]['witness'].values()]
 return [x for i,c in enumerate(cells) for x in (f'landmark-{i}',f'cell-{c}')]+['verify',f'cell-{cells[3]}']
def phase(page,wanted):
 page.wait_for_function(f'window.qaRead && qaRead().snapshot?.event === {json.dumps(wanted)}')
def tap(page,id):page.get_by_test_id(id).tap(timeout=4000)
def snap(page,id,engine,state):
 out=ROOT/'08_BROWSER_EVIDENCE'/id/engine;out.mkdir(parents=True,exist_ok=True)
 page.locator('.hero-pose').evaluate('(i)=>i.decode()')
 page.screenshot(path=str(out/f'{state}.png'),animations='disabled',full_page=False)
def run(engine,id):
 profile=tempfile.mkdtemp(prefix='b01-qa-');context=None
 def launch():
  kw=dict(user_data_dir=profile,headless=True,viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  if engine.name=='chromium' and Path('/usr/bin/chromium').exists():kw.update(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  return engine.launch_persistent_context(**kw)
 try:
  context=launch();page=context.pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(BASE+'#'+id,timeout=10000);phase(page,'START');snap(page,id,engine.name,'START')
  error={'ml10_01':'transmit','ml10_02':'empty','ml10_03':'verify'}[id];tap(page,error);phase(page,'ERROR');snap(page,id,engine.name,'ERROR');tap(page,'hint');phase(page,'HINT');snap(page,id,engine.name,'HINT');tap(page,'reset');phase(page,'START')
  steps=actions(id);tap(page,steps[0]);phase(page,'INTERACT');snap(page,id,engine.name,'INTERACT');partial=page.evaluate('qaRead().snapshot.state');context.close();context=launch();page=context.pages[0];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(BASE+'#'+id,timeout=10000);phase(page,'RESTORE');assert page.evaluate('qaRead().snapshot.state')==partial;snap(page,id,engine.name,'RESTORE');
  for a in steps[1:]:tap(page,a)
  phase(page,'SUCCESS');snap(page,id,engine.name,'SUCCESS');assert page.evaluate('qaRead().progress')==['pz_'+id];context.close();context=launch();page=context.pages[0];page.goto(BASE+'#'+id,timeout=10000);phase(page,'SUCCESS');assert page.evaluate('qaRead().progress')==['pz_'+id];page.locator('#close').tap();assert page.evaluate('qaRead().roots')==0
  return {'status':'PASS_TOUCH_PATH' if not errors else 'FAIL_PAGE_ERROR','errors':errors}
 except Exception as e:return {'status':'BLOCKED_OR_FAILED','error':str(e)}
 finally:
  if context:
   try:context.close()
   except Exception:pass
  shutil.rmtree(profile,ignore_errors=True)
with sync_playwright() as p:
 for engine in [p.chromium,p.webkit]:
  if engine.name=='webkit' and not Path(engine.executable_path).exists():report[engine.name]={'status':'BLOCKED','reason':'Executable missing'};continue
  report[engine.name]={id:run(engine,id) for id in IDS}
(ROOT/'09_TEST_REPORTS'/'RC08_BROWSER_QA_REPLAY_RESULTS.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2));sys.exit(0 if all(isinstance(v,dict) and all(isinstance(x,dict) and x.get('status')=='PASS_TOUCH_PATH' for x in v.values()) for v in report.values()) else 1)
