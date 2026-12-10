import json,sys,subprocess,time,os,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]; port=8792 if engine=='chromium' else 8793
base=f'http://127.0.0.1:{port}/'
out=Path('/tmp/r06-'+engine);out.mkdir(exist_ok=True)
ps=[p for p in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if p['active'] and p['visibility']=='normal']
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.8)
rows=[]
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True)
  page=ctx.new_page()
  page.goto(base+'03_APPLICATION/index.html#library')
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  ask="""type=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error(type+' timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group:'library'},[c.port2])})"""
  s=page.evaluate(ask,'library-offline-status')
  for i in range(300):
   if s.get('complete'):break
   prev=s.get('readyFiles',-1);s=page.evaluate(ask,'library-offline-batch')
   if s.get('readyFiles',-1)<=prev and not s.get('complete'):raise RuntimeError(str(s))
  print('DOWNLOAD',engine,s,flush=True)
  assert s.get('complete'),s
  server.terminate();server.wait();ctx.set_offline(True)
  for pkg in ps:
   row={'id':pkg['id'],'status':'FAIL'}
   try:
    page.evaluate("location.hash='#library'")
    expect(page.locator('.puzzle-runtime')).to_have_count(0,timeout=10000)
    page.evaluate("(id)=>location.hash='#puzzle/'+id",pkg['id'])
    expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1,timeout=15000)
    page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1",timeout=15000)
    lobby=page.locator('.cr-stage-gate')
    if lobby.count():
     expect(lobby).to_be_visible(timeout=10000)
     assert page.locator('.runtime-mount').evaluate("e=>getComputedStyle(e).opacity==='0'"),'lobby opacity'
     if pkg['id']=='pz_tan':page.screenshot(path=str(out/'tangram-lobby.png'))
     lobby.locator('.cr-stage-tile:not(:disabled)').first.tap(timeout=10000)
     expect(lobby).to_be_hidden()
    row.update(page.evaluate("""async()=>{const root=document.querySelector('.puzzle-runtime').shadowRoot; const imgs=[...root.querySelectorAll('img')].filter(e=>e.src);const urls=new Set(imgs.map(e=>e.src));for(const e of root.querySelectorAll('*')){for(const pseudo of [null,'::before','::after']){const s=getComputedStyle(e,pseudo).backgroundImage;for(const m of s.matchAll(/url\(["']?([^"')]+)["']?\)/g))urls.add(m[1])}}const bad=[];await Promise.all([...urls].map(async u=>{try{const i=new Image();i.src=u;await Promise.race([i.decode(),new Promise((_,r)=>setTimeout(()=>r(Error('timeout')),5000))]);if(!i.naturalWidth)throw Error('zero')}catch(e){bad.push(u)}}));return {images:urls.size,bad}}"""))
    row['status']='PASS' if not row['bad'] else 'FAIL'
    if row['status']=='FAIL' or pkg['id']=='pz_tan':page.screenshot(path=str(out/(pkg['id']+'.png')),timeout=10000)
   except Exception as e:row['error']=str(e)[:250]
   rows.append(row);(out/'results.json').write_text(json.dumps(rows,ensure_ascii=False))
   if len(rows)%10==0 or row['status']=='FAIL':print(engine,len(rows),row['id'],row['status'],row.get('error',row.get('bad',[])),flush=True)
  print('RESULT',engine,len(rows),sum(r['status']=='PASS' for r in rows),sum(r['status']=='FAIL' for r in rows),flush=True)
  browser.close()
finally:
 if server.poll() is None:server.terminate();server.wait()

