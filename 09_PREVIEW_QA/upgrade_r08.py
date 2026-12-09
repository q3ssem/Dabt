"""Upgrade the actual previously published tree to the current tree at the same URL.
All player records are created in a disposable browser context, never in the owner's device."""
import http.server,json,os,sys,tempfile,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]
old=Path(sys.argv[2]).resolve()
new=Path(__file__).resolve().parents[1]
out=new/'preview-qa'/engine/'upgrade-r08'
out.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as directory:
 root=Path(directory)
 (root/'Dabt').symlink_to(old,target_is_directory=True)
 class Handler(http.server.SimpleHTTPRequestHandler):
  def __init__(self,*a,**kw):super().__init__(*a,directory=directory,**kw)
  def end_headers(self):
   self.send_header('Cache-Control','no-store')
   super().end_headers()
  def do_GET(self):
   if 'If-Modified-Since' in self.headers:del self.headers['If-Modified-Since']
   super().do_GET()
  def log_message(self,*a):pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
 thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
 url=f'http://127.0.0.1:{server.server_port}/Dabt/'
 try:
  with sync_playwright() as p:
   browser=getattr(p,engine).launch()
   ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True)
   page=ctx.new_page();errors=[];messages=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:messages.append({'type':m.type,'text':m.text[:700]}) if m.type in ('warning','error') else None);page.on('requestfailed',lambda req:messages.append({'type':'requestfailed','url':req.url[:400],'text':req.failure}))
   try:
    page.goto(url)
    page.wait_for_function("!!navigator.serviceWorker.controller",timeout=60000)
    page.goto(url+'03_APPLICATION/index.html#settings')
    page.locator('input[name="performance-mode"][value="off"]').check()
    page.locator('input[name="effects"][value="false"]').check()
    page.evaluate("location.hash='#puzzle/pz_xloot'")
    bags=page.locator('.puzzle-runtime .bag')
    expect(bags).to_have_count(12,timeout=45000)
    bags.first.tap()
    expect(bags.first).to_have_class('bag captain')
    page.wait_for_function("!!localStorage.getItem('mindlab6:pz_xloot')")
    page.evaluate("location.hash='#library'")
    expect(page.locator('.puzzle-runtime')).to_have_count(0)
    before=page.evaluate("()=>Object.fromEntries(['mindlab6:pz_xloot','mindlab6:settings'].map(k=>[k,localStorage.getItem(k)]))")
    assert all(before.values()),before
    pre=page.evaluate("""()=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error('preload timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type:'smart-prefetch',ids:['pz_xloot']},[c.port2])})""")
    assert pre['status']=='ok' and pre['failed']==0,pre
    old_names=page.evaluate("caches.keys()")
    assert any('liquid-r07-0' in n and n.endswith('-verified') for n in old_names),old_names
    # Atomically switch the static site behind the SAME origin and scope.
    (root/'next').symlink_to(new,target_is_directory=True);os.replace(root/'next',root/'Dabt')
    page.evaluate("""()=>{window.__upgradeChanged=false;navigator.serviceWorker.addEventListener('controllerchange',()=>window.__upgradeChanged=true,{once:true})}""")
    page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()}")
    # G0 fix: wait_for_function treats an async predicate's Promise as truthy and returned at once, so the
    # page used to be reloaded while the new worker was still installing. Poll the real condition instead.
    ready="""async()=>window.__upgradeChanged && (await caches.keys()).some(n=>n.includes('liquid-r08-2')&&n.endsWith('-verified')) && !(await caches.keys()).some(n=>n.includes('liquid-r07-0'))"""
    for _ in range(720):
     if page.evaluate(ready):break
     page.wait_for_timeout(250)
    else:raise AssertionError('new generation not active after 180 s')
    # Verify the shell dependency is present in the new pinned cache, not merely in shell.
    pinned=page.evaluate("""async()=>{const keys=await caches.keys(),name=keys.find(n=>n.includes('liquid-r08-2')&&n.endsWith('-verified'));if(!name)return null;const c=await caches.open(name);const u=new URL('02_CORE/tone.js',new URL('../',location.href)).href;const response=await c.match(u);if(!response?.ok)return null;const body=await response.arrayBuffer();return {bytes:body.byteLength,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),x=>x.toString(16).padStart(2,'0')).join('')}}""")
    manifest=json.loads((new/'04_PUZZLES/PACKAGE_MANIFESTS.json').read_text())
    tone=next(f for p in manifest['packages'] if p['id']=='pz_xloot' for f in p['code'] if f['path']=='02_CORE/tone.js')
    assert pinned=={'bytes':tone['bytes'],'sha256':tone['sha256']},f'Pinned shell dependency not preserved: {pinned}'
    page.reload();expect(page.locator('#screen')).to_have_attribute('data-cr-page','library')
    after=page.evaluate("()=>Object.fromEntries(['mindlab6:pz_xloot','mindlab6:settings'].map(k=>[k,localStorage.getItem(k)]))")
    assert before==after,'Saved puzzle/settings bytes changed during upgrade'
    page.evaluate("location.hash='#puzzle/pz_xloot'")
    expect(page.locator('.puzzle-runtime .bag').first).to_have_class('bag captain',timeout=45000)
    page.wait_for_function("""()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;return r&&r.querySelectorAll('.sack').length===12&&[...r.querySelectorAll('.sack')].every(x=>x.complete&&x.naturalWidth>0)}""",timeout=45000)
    page.screenshot(path=str(out/'after-upgrade.png'))
    page.evaluate("location.hash='#library'")
    expect(page.locator('.puzzle-runtime')).to_have_count(0)
    ctx.set_offline(True)
    page.goto(url+'03_APPLICATION/index.html#puzzle/pz_xloot')
    expect(page.locator('.puzzle-runtime .bag').first).to_have_class('bag captain',timeout=60000)
    page.wait_for_function("""()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;return r&&r.querySelectorAll('.sack').length===12&&[...r.querySelectorAll('.sack')].every(x=>x.complete&&x.naturalWidth>0)}""",timeout=60000)
    page.screenshot(path=str(out/'after-upgrade-offline.png'))
    assert not errors,errors
    report={'old':'4483686930c80893f79a7af5241aa07823ff5d6f','controllerChanged':True,'sameOrigin':True,'saveBytesPreserved':True,'settingsBytesPreserved':True,'restoredSelection':True,'offlineImagesDecoded':12,'pageErrors':errors,'physicalDevice':False}
    (out/'report.json').write_text(json.dumps(report,indent=2))
    print('R08_REAL_UPGRADE '+json.dumps(report),flush=True)
   except Exception:
    try:
     print('R08_UPGRADE_FAILURE '+json.dumps({'url':page.url,'console':messages[-20:],'errors':errors,'screen':page.locator('#screen').inner_text(timeout=3000)[:1200],'openFailures':page.evaluate("window.mindlabLiquidDiagnostics?.openFailures()??[]"),'cacheDiagnostic':page.evaluate("""async()=>{const keys=await caches.keys();const names=keys.filter(n=>n.endsWith('-verified')&&n.includes('liquid-r08-2'));const report={online:navigator.onLine,keys,files:[]};for(const name of names){const c=await caches.open(name);for(const req of await c.keys()){if(!req.url.includes('/dragonwar1/071/')&&!req.url.endsWith('/dragonwar1/runtime.mjs')&&!req.url.endsWith('/02_CORE/tone.js'))continue;try{let res=await c.match(req);const key=res?.headers.get('x-mindlab-media-key');if(key)res=await c.match(new URL('../__mindlab_internal__/media/'+key,location.href).href);report.files.push({path:new URL(req.url).pathname,status:res?.status,bytes:res?(await res.arrayBuffer()).byteLength:null});}catch(e){report.files.push({path:new URL(req.url).pathname,error:String(e)})}}}return report}""")},ensure_ascii=False),flush=True)
     page.screenshot(path=str(out/'upgrade-failure.png'))
    except Exception as diagnostic:print('upgrade diagnostic unavailable: '+str(diagnostic),flush=True)
    raise
   finally:ctx.close();browser.close()
 finally:server.shutdown();server.server_close()
