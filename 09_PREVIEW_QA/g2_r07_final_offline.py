import sys,json,time,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8796 if engine=='chromium' else 8797
base=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.6)
result={'engine':engine,'physicalDevice':False,'status':'FAIL'}
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True)
  page=ctx.new_page()
  page.on('dialog',lambda d:d.accept())
  page.goto(base+'03_APPLICATION/index.html#downloads')
  if engine=='chromium':ctx.new_cdp_session(page).send('Storage.overrideQuotaForOrigin',{'origin':base.rstrip('/'),'quotaSize':1024*1024*1024})
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  ask="""([type,group])=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error(type+' timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group},[c.port2])})"""
  call=lambda kind,group='full':page.evaluate(ask,[kind,group])
  panel=page.locator('[data-full-offline]')
  expect(panel).to_be_visible(timeout=20000)
  start=panel.get_by_role('button',name='تنزيل / استكمال التطبيق بالكامل')
  stop=panel.get_by_role('button',name='إيقاف بعد الدفعة الحالية')
  expect(start).to_be_enabled()
  start.click()
  expect(stop).to_be_enabled(timeout=20000)
  page.wait_for_function("Number(document.querySelector('[data-full-offline] [data-offline-progress]')?.getAttribute('aria-valuenow'))>=1",timeout=90000)
  stop.click()
  expect(start).to_be_enabled(timeout=90000)
  s=call('library-offline-status');assert 0<s['readyFiles']<s['totalFiles'],s
  result['pausedFiles']=s['readyFiles']; print(engine,'paused',s['readyFiles'],flush=True)
  page.reload();page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  s2=call('library-offline-status');assert s2['readyFiles']>=s['readyFiles'],s2
  start.click()
  page.wait_for_function("document.querySelector('[data-full-offline] [data-offline-progress]')?.getAttribute('aria-valuenow')==='100'",timeout=240000)
  s=call('library-offline-status');assert s['complete'] and s['readyFiles']==s['totalFiles'],s
  result['full']=s
  result['groups']={g:call('library-offline-status',g)['complete'] for g in ['library','seas','brain','athran']}
  assert all(result['groups'].values()),result
  print(engine,'download complete',s['readyFiles'],flush=True)
  server.terminate();server.wait();ctx.set_offline(True)
  entries=['index.html','03_APPLICATION/index.html']+[w['entry'] for w in json.load(open('03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json'))['worlds']]
  result['offlineEntries']=page.evaluate("""async paths=>{const out=[];for(const p of paths){try{const r=await fetch(new URL('../'+p,location.href));out.push([p,r.status,(await r.text()).length])}catch(e){out.push([p,0,0])}}return out}""",entries)
  assert all(x[1]==200 and x[2]>0 for x in result['offlineEntries']),result
  page.evaluate("location.hash='#puzzle/pz_tan'")
  expect(page.locator('.cr-stage-gate')).to_be_visible(timeout=20000)
  page.locator('.cr-stage-tile:not(:disabled)').first.tap()
  expect(page.locator('.puzzle-runtime .tray img').first).to_be_visible(timeout=15000)
  assert page.locator('.puzzle-runtime .tray img').first.evaluate("async e=>{await e.decode();return e.naturalWidth>0}")
  result['tangramOffline']=True
  result['status']='PASS';browser.close()
finally:
 if server.poll() is None:server.terminate();server.wait()
 Path('/tmp/g2final-offline-'+engine+'.json').write_text(json.dumps(result,ensure_ascii=False))
 print('R07_RESULT',json.dumps(result,ensure_ascii=False),flush=True)

