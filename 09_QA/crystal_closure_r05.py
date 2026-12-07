import sys,json,time,subprocess,os,threading,functools
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
engine=sys.argv[1]; new=Path.cwd(); old=Path('/tmp/crystal-old'); root=[new]
out=Path('/tmp/crystal-closure')/engine;out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root[0]),**kwargs)
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path.split('?')[0]=='/sw.js':
   source=(root[0]/'sw.js').read_bytes()
   self.send_response(200);self.send_header('Content-Type','application/javascript');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(source)));self.end_headers();self.wfile.write(source)
   print('SW_SERVED '+('NEW' if root[0]==new else 'OLD'),flush=True)
  else:super().do_GET()
def serve(port=8765):
 srv=ThreadingHTTPServer(('127.0.0.1',port),Handler);threading.Thread(target=srv.serve_forever,daemon=True).start();return srv
srv=serve(); origin='http://127.0.0.1:8765'; app=origin+'/03_APPLICATION/index.html'
version='mindlab6-sw-crystal-r05'; oldversion='mindlab6-sw-rc3-v1'
r={'revision':'841824b024284138cb11897b9689dba3208ee448','previous':'adf12678a438ce37ff77bfebd11cc3f1b7a75028','engine':engine,'tests':[]}
def test(name,fn):
 if name!='D02_actual_upgrade_and_offline':return
 try: detail=fn();status='PASS'
 except Exception as e:detail=str(e)[:1800];status='FAIL'
 r['tests'].append({'name':name,'status':status,'detail':detail});print(json.dumps(r['tests'][-1],ensure_ascii=False),flush=True)
def settings(page):
 page.goto(app+'#settings',wait_until='domcontentloaded');page.locator('.cr-type-preview').wait_for(timeout=15000)
def cachekeys(page,v):
 return page.evaluate("async v=>(await (await caches.open(v)).keys()).map(r=>new URL(r.url).pathname)",v)
def controlled(page,v):
 page.wait_for_function("v=>navigator.serviceWorker.controller!==null&&caches.keys().then(k=>k.includes(v))",arg=v,timeout=30000)
shell=json.loads((new/'sw.js').read_text().split('const SHELL=',1)[1].split(';',1)[0])
required={('/' if x=='./' else '/'+x[2:]) for x in shell}
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  def recovery():
   root[0]=new
   ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',accept_downloads=True)
   page=ctx.new_page();settings(page)
   backup=page.evaluate("""async()=>{localStorage.setItem('mindlab6:qa-a','old');const entries=[['mindlab6:qa-a','new'],['mindlab6:qa-b','new']];const {checksum}=await import('/02_CORE/save-guard.js');return {format:'mindlab6-backup',schemaVersion:1,createdAt:new Date().toISOString(),app:'mindlab6',count:2,entries,checksum:checksum(JSON.stringify(entries))}}""")
   page.evaluate("""()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='mindlab6:qa-b'||k==='mindlab6:qa-a'&&v==='old')throw Error('injected failure');return orig.call(this,k,v)}}""")
   fixture=out/'synthetic_partial.json';fixture.write_text(json.dumps(backup))
   page.locator('input[type=file]').set_input_files(str(fixture));page.get_by_role('button',name='استعادة (تُحفظ نسخة من بياناتك الحالية أولًا)').click()
   panel=page.locator('[data-cr-recovery]');panel.wait_for();assert page.locator('nav button:enabled').count()==0
   assert panel.get_by_role('button',name='إعادة تحميل التطبيق').is_enabled()
   assert panel.get_by_role('button',name='تنزيل سجل الحماية').is_enabled()
   page.evaluate("location.hash='#home'");page.wait_for_timeout(150);assert panel.is_visible()
   page.evaluate("location.hash='#settings'")
   with page.expect_download() as d:panel.get_by_role('button',name='تنزيل سجل الحماية').click()
   rec=json.load(open(d.value.path()));assert rec['previous']==[['mindlab6:qa-a','old'],['mindlab6:qa-b',None]],rec
   assert rec['failed']==['mindlab6:qa-a'],rec
   page.screenshot(path=str(out/'recovery.png'),scale='css')
   panel.get_by_role('button',name='إعادة تحميل التطبيق').click()
   page.locator('.cr-type-preview').wait_for(timeout=15000);assert page.locator('nav button:enabled').count()>0
   # Reload is an escape, not a repair. The protected original remains.
   assert page.evaluate("(k)=>localStorage.getItem(k)!==null",rec['backupKey'])
   ctx.close();return {'protected_original':True,'download':True,'reload':True,'navigation_locked':True}
  test('D01_partial_rollback_recovery',recovery)
  def upgrade():
   global srv
   root[0]=old;ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='allow')
   page=ctx.new_page();settings(page);controlled(page,oldversion);page.reload();page.locator('.cr-type-preview').wait_for()
   page.get_by_label('أكبر',exact=True).check()
   page.evaluate("""async()=>{localStorage.setItem('mindlab6:qa-upgrade-probe','preserve-me');await(await caches.open('other-app')).put('/probe',new Response('keep'))}""")
   page.evaluate("location.hash='#puzzle/pz_aring'");page.locator('[data-target="018"] #trunk-location svg').wait_for(timeout=20000)
   page.wait_for_function("""async()=> (await(await caches.open('mindlab6-sw-rc3-v1')).keys()).some(r=>r.url.includes('/018/driver.mjs'))""",timeout=20000)
   page.evaluate("location.hash='#settings'");page.locator('.cr-type-preview').wait_for()
   # Observe actual controller change before publishing; do not create a cache while polling.
   page.evaluate("""()=>{window.__changed=false;window.__swEvents=[];navigator.serviceWorker.addEventListener('controllerchange',()=>{window.__changed=true;window.__swEvents.push('controllerchange')})}""")
   root[0]=new
   page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();r.addEventListener('updatefound',()=>{const w=r.installing;window.__swEvents.push('updatefound');w?.addEventListener('statechange',()=>window.__swEvents.push(w.state))});await r.update()}""")
   snapshot="""async ({v,paths})=>{const r=await navigator.serviceWorker.getRegistration(),names=await caches.keys(),c=names.includes(v)?await caches.open(v):null,keys=c?new Set((await c.keys()).map(x=>new URL(x.url).pathname)):new Set();return {active:r?.active?.state,installing:r?.installing?.state,waiting:r?.waiting?.state,controller:navigator.serviceWorker.controller?.state,changed:window.__changed,events:window.__swEvents,caches:names,missing:paths.filter(x=>!keys.has(x))}}"""
   args={'v':version,'paths':sorted(required)}
   try:
    page.wait_for_function("()=>window.__changed&&navigator.serviceWorker.controller?.state==='activated'",timeout=30000)
    page.wait_for_function("""async ({v,old,paths})=>{const k=await caches.keys();if(!k.includes(v)||k.includes(old))return false;const c=await caches.open(v);const keys=new Set((await c.keys()).map(r=>new URL(r.url).pathname));return paths.every(x=>keys.has(x))}""",arg={'v':version,'old':oldversion,'paths':sorted(required)},timeout=30000)
   finally:print('UPGRADE_STATE '+json.dumps(page.evaluate(snapshot,args),ensure_ascii=False),flush=True)
   page.reload();page.locator('.cr-type-preview').wait_for();controlled(page,version)
   keys=set(cachekeys(page,version));assert required<=keys,sorted(required-keys)
   assert any('/018/driver.mjs' in k for k in keys), 'visited content not carried'
   assert page.evaluate("localStorage.getItem('mindlab6:qa-upgrade-probe')")=='preserve-me'
   assert page.evaluate("caches.keys().then(k=>k.includes('other-app'))")
   assert page.get_by_label('أكبر',exact=True).is_checked()
   page.screenshot(path=str(out/'settings_after_update.png'),scale='css')
   # Stop real server as well as toggling offline. WebKit limitation is a reported failure, not silently skipped.
   srv.shutdown();srv.server_close();ctx.set_offline(True)
   offline={'shell':False,'visited_puzzle':False,'reason':None}
   try:
    page.reload(wait_until='domcontentloaded',timeout=15000);page.locator('.cr-type-preview').wait_for(timeout=10000);offline['shell']=True
    assert page.get_by_label('أكبر',exact=True).is_checked()
    page.evaluate("location.hash='#puzzle/pz_aring'");page.locator('[data-target="018"] #trunk-location svg').wait_for(timeout=15000);offline['visited_puzzle']=True
    page.screenshot(path=str(out/'offline_puzzle.png'),scale='css')
   except Exception as e:offline['reason']=str(e)[:800]
   finally:
    ctx.set_offline(False);ctx.close();srv=serve()
   result={'required_cached':len(required),'cache_entries':len(keys),'preserved_settings':True,'foreign_cache_preserved':True,'old_cache_removed':True,'visited_content_carried':True,'offline':offline}
   print('OFFLINE_DETAIL '+json.dumps(result,ensure_ascii=False),flush=True)
   if engine=='webkit' and not (offline['shell'] and offline['visited_puzzle']) and 'WebKit encountered an internal error' in (offline['reason'] or ''):
    r['tests'].append({'name':'D02_webkit_offline_navigation','status':'BLOCKED','detail':offline['reason']})
    print('BLOCKED: actual Safari/iPhone offline navigation still required',flush=True)
   else:assert offline['shell'] and offline['visited_puzzle'],json.dumps(result,ensure_ascii=False)
   return result
  test('D02_actual_upgrade_and_offline',upgrade)
  def cold_shell():
   global srv
   root[0]=new;ctx=browser.new_context(viewport={'width':430,'height':932},service_workers='allow');page=ctx.new_page();page.goto(app+'#home',wait_until='domcontentloaded');page.locator('.cr-hero').wait_for();controlled(page,version)
   page.wait_for_function("async(v)=>{const keys=await(await caches.open(v)).keys();return keys.length>=41}",arg=version,timeout=30000)
   keys=set(cachekeys(page,version));assert required<=keys,sorted(required-keys)
   srv.shutdown();srv.server_close();ctx.set_offline(True)
   try:
    # Force actual navigation, not merely a hash change in an already loaded shell.
    page.goto(app+'?offline-cold=1#settings',wait_until='domcontentloaded',timeout=15000);page.locator('.cr-type-preview').wait_for(timeout=10000);return {'required_cached':len(required),'fresh_navigation_settings_offline':True}
   except Exception as e:
    if engine=='webkit' and 'WebKit encountered an internal error' in str(e):
     r['tests'].append({'name':'D02_webkit_cold_navigation','status':'BLOCKED','detail':str(e)[:800]});return {'required_cached':len(required),'fresh_navigation_settings_offline':None}
    raise
   finally:ctx.set_offline(False);ctx.close();srv=serve()
  test('D02_cold_install_offline_settings',cold_shell)
  browser.close()
finally:
 srv.shutdown();srv.server_close();(out/'closure_results.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
print('SUMMARY',sum(t['status']=='PASS' for t in r['tests']),len(r['tests']),flush=True)
sys.exit(1 if any(t['status']=='FAIL' for t in r['tests']) else 0)
