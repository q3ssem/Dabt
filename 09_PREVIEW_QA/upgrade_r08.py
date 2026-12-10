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
   page=ctx.new_page();errors=[];messages=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:messages.append({'type':m.type,'text':m.text[:500]}) if m.type in ('warning','error') else None)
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
    OLD_MARK=os.environ.get('UPGRADE_OLD_MARK','liquid-r07-0')
    assert any(OLD_MARK in n for n in old_names),old_names
    # Atomically switch the static site behind the SAME origin and scope.
    (root/'next').symlink_to(new,target_is_directory=True);os.replace(root/'next',root/'Dabt')
    page.evaluate("""()=>{window.__upgradeChanged=false;navigator.serviceWorker.addEventListener('controllerchange',()=>window.__upgradeChanged=true,{once:true})}""")
    page.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()}")
    # G1 policy: the new generation installs beside the old one and WAITS. It must never take over the
    # running window by itself (no forced activation, no cache deletion under the open page).
    # (G0 fix kept: poll from Python; an async predicate in wait_for_function returns at once.)
    waiting="""async()=>{const r=await navigator.serviceWorker.getRegistration();return !!(r&&r.waiting)}"""
    for _ in range(720):
     if page.evaluate(waiting):break
     page.wait_for_timeout(250)
    else:raise AssertionError('new generation not installed after 180 s')
    page.wait_for_timeout(1500)
    assert page.evaluate("window.__upgradeChanged")==False,'new generation took over a running window'
    assert any(OLD_MARK in n for n in page.evaluate("caches.keys()")),'old generation caches deleted under a running window'
    # Reopen = cold start, a safe point: the new code finishes the upgrade itself, then the window
    # runs entirely on the new generation.
    print('G1 step: reload after install',flush=True);page.reload(timeout=120000);print('G1 step: reloaded',flush=True)
    handshake="""()=>new Promise(resolve=>{
     const worker=navigator.serviceWorker.controller;
     if(!worker){resolve(null);return}
     const channel=new MessageChannel();
     const timer=setTimeout(()=>{channel.port1.close();resolve(null)},4000);
     channel.port1.onmessage=event=>{
      clearTimeout(timer);channel.port1.close();
      const reply=event.data;
      resolve(reply?.schemaVersion===1&&reply.client===reply.worker?reply.worker:null);
     };
     worker.postMessage({type:'generation-status'},[channel.port2]);
    })"""
    for _ in range(720):
     try:
      if page.evaluate(handshake):break
     except Exception:pass
     page.wait_for_timeout(250)
    else:
     dbg=page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();let h=null;try{const x=await fetch('../__mindlab_internal__/generation',{cache:'no-store'});h=x.status+' '+(await x.text()).slice(0,200)}catch(e){h=String(e)}return {h,ctl:!!navigator.serviceWorker.controller,active:r?.active?.state,wait:!!r?.waiting,inst:!!r?.installing,caches:await caches.keys(),overlay:!!document.querySelector('.cr-generation-overlay'),url:location.href,generation:window.mindlabGeneration?.status()}}""")
     raise AssertionError('window not bound to the new generation after 180 s '+json.dumps(dbg))
    GEN=page.evaluate(handshake)
    # Preserve R18B proof: a dependency that is both shell and package code
    # must still be pinned in the generation's verified cache.
    pinned=page.evaluate("""async gen=>{const n=(await caches.keys()).find(x=>x.includes(gen)&&x.endsWith('-verified'));if(!n)return null;const r=await (await caches.open(n)).match(new URL('02_CORE/tone.js',new URL('../',location.href)).href);if(!r?.ok)return null;const b=await r.arrayBuffer();return {bytes:b.byteLength,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')}}""",GEN)
    tone=next(f for p in json.loads((new/'04_PUZZLES/PACKAGE_MANIFESTS.json').read_text())['packages'] if p['id']=='pz_xloot' for f in p['code'] if f['path']=='02_CORE/tone.js')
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
    report={'old':os.environ.get('UPGRADE_OLD_SHA','4483686930c80893f79a7af5241aa07823ff5d6f'),'generation':GEN,'forcedActivation':False,'sameOrigin':True,'saveBytesPreserved':True,'settingsBytesPreserved':True,'restoredSelection':True,'offlineImagesDecoded':12,'pageErrors':errors,'physicalDevice':False}
    (out/'report.json').write_text(json.dumps(report,indent=2))
    print('R08_REAL_UPGRADE '+json.dumps(report),flush=True)
   except Exception:
    try:
     print('R08_UPGRADE_FAILURE '+json.dumps({'url':page.url,'console':messages[-20:],'errors':errors,'screen':page.locator('#screen').inner_text(timeout=3000)[:1200],'openFailures':page.evaluate("window.mindlabLiquidDiagnostics?.openFailures()??[]")},ensure_ascii=False),flush=True)
     page.screenshot(path=str(out/'upgrade-failure.png'))
    except Exception as diagnostic:print('upgrade diagnostic unavailable: '+str(diagnostic),flush=True)
    raise
   finally:ctx.close();browser.close()
 finally:server.shutdown();server.server_close()
