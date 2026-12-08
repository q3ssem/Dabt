"""QA — Sun & Moon (026, pz_binary) old single-stage save in a real browser: the old record is archived byte-for-byte
under a quarantine key on the first new write, never mapped to an arbitrary stage; progress starts at stage 1.
Usage: sunmoon_legacy_save.py <engine> <base>"""
import sys,json
from playwright.sync_api import sync_playwright
ENG,B=sys.argv[1],sys.argv[2].rstrip('/')
legacy=json.dumps({"schemaVersion":1,"id":"pz_binary","version":"dragonwar1-v15-calibration-1","state":{"schema":1,"state":{"grid":[0,-1]},"hints":0},"pendingCompletion":True},separators=(',',':'))
STAGE="""()=>{let v=null,label='';const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(e.tagName==='SELECT'&&e.dataset.mlStage)v=e.value;if(e.classList&&e.classList.contains('ml-stage-chip'))label=e.textContent});w(document.querySelector('.runtime-mount'));return [v,label]}"""
MOVE="""()=>{let done=null;const w=r=>r.querySelectorAll('*').forEach(e=>{if(done)return;if(e.shadowRoot)w(e.shadowRoot);
 if(e.matches&&e.matches('.cell,[data-cell],[data-i],[role=gridcell],.board button,.grid button')&&!e.disabled&&e.getBoundingClientRect().width>10){e.click();done=e.className||e.tagName}});w(document.querySelector('.runtime-mount'));return done}"""
with sync_playwright() as p:
  b=getattr(p,ENG).launch();pg=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3).new_page()
  E=[];pg.on('pageerror',lambda e:E.append(str(e)[:150]))
  pg.goto(B+'/03_APPLICATION/index.html#home');pg.wait_for_timeout(1200)
  pg.evaluate("v=>{localStorage.clear();localStorage.setItem('mindlab6:pz_binary',v)}",legacy)
  pg.goto(B+'/03_APPLICATION/index.html#puzzle/pz_binary');pg.wait_for_timeout(2500)
  st0=pg.evaluate(STAGE);opened=pg.evaluate("!/تعذر/.test(document.querySelector('.runtime-mount')?.innerText||'')")
  before={k:pg.evaluate("k=>localStorage.getItem(k)",k) for k in ['mindlab6:pz_binary']}
  moved=None
  for _ in range(3):
    moved=pg.evaluate(MOVE);pg.wait_for_timeout(500)
  pg.goto(B+'/03_APPLICATION/index.html#home');pg.wait_for_timeout(1000)
  keys=pg.evaluate("Object.keys(localStorage).filter(k=>k.includes('pz_binary'))")
  qk=[k for k in keys if ':quarantine:' in k]
  archived=pg.evaluate("k=>localStorage.getItem(k)",qk[0]) if qk else None
  cur=pg.evaluate("localStorage.getItem('mindlab6:pz_binary')")
  pg.goto(B+'/03_APPLICATION/index.html#puzzle/pz_binary');pg.wait_for_timeout(2500);st1=pg.evaluate(STAGE)
  r={'engine':ENG,'opened_with_old_save':opened,'stage_on_open':st0,'old_record_untouched_until_move':before['mindlab6:pz_binary']==legacy,'move':moved,
     'quarantine_keys':qk,'archived_exact':archived==legacy,'current_is_new_format':bool(cur) and '"schema":2' in cur and '"stageId":"pz_binary-01"' in cur,'stage_after_reload':st1,'errors':E}
  print(json.dumps(r,ensure_ascii=False))
  ok=r['current_is_new_format'] and r['opened_with_old_save'] and r['old_record_untouched_until_move'] and r['archived_exact'] and st0[0]==st1[0] and (st0[1].startswith('المرحلة 1 ') ) and not E
  print(ENG,'PASS' if ok else 'FAIL');b.close();sys.exit(0 if ok else 1)
