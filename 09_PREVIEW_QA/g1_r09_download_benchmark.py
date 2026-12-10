import sys,time,subprocess,json
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];version=sys.argv[2];root='/tmp/r09-baseline' if version=='R08' else '/vercel/Dabt';port={'chromium':8810,'webkit':8811}[engine]+(0 if version=='R08' else 2)
base=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True)
  page=ctx.new_page();page.goto(base+'03_APPLICATION/index.html#downloads')
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  ask="""([type,mode])=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error(type+' timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group:'full',mode},[c.port2])})"""
  call=lambda kind,mode:page.evaluate(ask,[kind,mode])
  s=call('library-offline-status','safe');assert s['status']=='ok';start=s['readyFiles'];t=time.monotonic();batches=0;maxdelta=0
  while not s['complete']:
   prior=s['readyFiles'];s=call('library-offline-batch','fast');batches+=1;maxdelta=max(maxdelta,s['readyFiles']-prior)
   assert s['status']=='ok' and s['readyFiles']>prior,(version,engine,s)
   if batches==1:
    page.reload();page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    s2=call('library-offline-status','safe');assert s2['readyFiles']>=s['readyFiles'];s=s2
   if not s['complete']:time.sleep(.1)
   if batches%20==0:print('progress',engine,version,batches,s['readyFiles'],flush=True)
  elapsed=time.monotonic()-t;assert s['readyFiles']==3314 and s['remainingStorageBytes']==0,s
  server.terminate();server.wait();ctx.set_offline(True)
  page.reload();page.wait_for_function('!!navigator.serviceWorker.controller',timeout=30000)
  assert call('library-offline-status','safe')['complete']
  print('RESULT',json.dumps({'engine':engine,'version':version,'seconds':round(elapsed,2),'batches':batches,'initial':start,'maxBatch':maxdelta,'files':s['readyFiles'],'bytes':s['readyBytes'],'offlineResume':True}),flush=True)
  browser.close()
finally:
 if server.poll() is None:server.terminate();server.wait()
