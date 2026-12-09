"""SMART PRELOAD R03: real cache download; then cut the origin server entirely.
Tests route mounting, not solving every stage or installed iOS storage persistence."""
import functools,http.server,json,sys,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
engine=sys.argv[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
server.daemon_threads=True
thread=threading.Thread(target=server.serve_forever,daemon=True)
thread.start()
url=f'http://127.0.0.1:{server.server_port}/'
out=root/'preview-qa'/engine/'offline-worlds'
out.mkdir(parents=True,exist_ok=True)
report={'engine':engine,'network':'origin server stopped','physicalDevice':False,'downloads':{},'routes':[],'errors':[]}
stopped=False
def close_origin():
 global stopped
 if not stopped:
  server.shutdown();server.server_close();thread.join(timeout=5);stopped=True
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True)
  page=ctx.new_page()
  page.on('pageerror',lambda e:report['errors'].append(str(e)))
  report['consoleErrors']=[]
  page.on('console',lambda m:report['consoleErrors'].append(m.text[:500]) if m.type=='error' else None)
  report['failedRequests']=[]
  page.on('requestfailed',lambda r:report['failedRequests'].append({'url':r.url,'failure':r.failure}))
  page.goto(url+'03_APPLICATION/index.html#settings')
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=60000)
  def call(kind,group):
   return page.evaluate("""([type,group])=>new Promise((resolve,reject)=>{
    const c=new MessageChannel(),t=setTimeout(()=>reject(Error('world batch timeout')),90000);
    c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};
    navigator.serviceWorker.controller.postMessage({type,group},[c.port2]);
   })""",[kind,group])
  for group in ['seas','brain','athran']:
   s=call('library-offline-status',group)
   assert s['status']=='ok' and s['totalFiles']>0,(group,s)
   batch=0
   while not s['complete']:
    prev=s['readyFiles'];s=call('library-offline-batch',group);batch+=1
    assert s['status']=='ok' and s['readyFiles']>prev,(group,s)
    assert s['readyFiles']-prev<=24 and s['downloadedBytes']<=12*1024*1024,(group,s)
    assert batch<=200,(group,batch)
   report['downloads'][group]={**s,'batches':batch}
   print('WORLD_DOWNLOAD '+json.dumps({'group':group,**report['downloads'][group]}),flush=True)
  # Inspect actual cache response bodies: a shared digest has one body, every path
  # marker has zero bytes. The world test must still mount all original paths.
  report['physicalCache']=page.evaluate("""async()=>{
   const reg=await navigator.serviceWorker.getRegistration();if(!reg)throw Error('missing worker registration');const response=await fetch(new URL('__mindlab_internal__/generation',reg.scope),{cache:'no-store'});if(!response.ok)throw Error('generation handshake failed');const generation=await response.json();if(!/^[a-f0-9]{64}$/.test(generation.worker)||generation.client!==generation.worker)throw Error('audit window not bound to active generation');const name='mindlab6-sw-scope:'+encodeURIComponent(new URL(reg.scope).pathname)+':g1-gen-'+generation.worker+'-verified';if(!(await caches.keys()).includes(name))throw Error('active verified cache missing');
   const c=await caches.open(name),keys=await c.keys(),aliases=new Map();let logicalBytes=0,bodyBytes=0,aliasPaths=0;
   for(const req of keys){const hit=await c.match(req),alias=hit.headers.get('x-mindlab-media-key');if(!alias)continue;
    if((await hit.arrayBuffer()).byteLength!==0)throw Error('alias has body');
    const bytes=Number(alias.split(':')[1]);logicalBytes+=bytes;aliasPaths++;aliases.set(alias,bytes);
   }
   for(const [key,bytes] of aliases){const hit=await c.match(new URL('../__mindlab_internal__/media/'+key,location.href).href);
    if(!hit||(await hit.arrayBuffer()).byteLength!==bytes)throw Error('canonical body missing');bodyBytes+=bytes;
   }
   return {aliasPaths,canonicalPayloads:aliases.size,logicalBytes,bodyBytes,savedBytes:logicalBytes-bodyBytes};
  }""")
  assert report['physicalCache']['savedBytes']>0,report['physicalCache']
  print('PHYSICAL_CACHE '+json.dumps(report['physicalCache']),flush=True)
  # Real worker deletion and re-download: all other world memberships must survive.
  before=call('storage-overview','library')
  assert before['status']=='ok' and before['savedBytes']>0,before
  # Unconfirmed mutation must be rejected even with an in-scope client.
  refused=call('storage-remove-group','athran')
  assert refused['status']=='refused',refused
  other={g:call('library-offline-status',g)['readyFiles'] for g in ['seas','brain']}
  removed=page.evaluate("""()=>new Promise((resolve,reject)=>{
   const c=new MessageChannel(),t=setTimeout(()=>reject(Error('remove timeout')),90000);
   c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};
   navigator.serviceWorker.controller.postMessage({type:'storage-remove-group',group:'athran',confirmed:true},[c.port2]);
  })""")
  assert removed['status']=='ok' and removed['removedPaths']>0 and removed['removedBodies']>0,removed
  assert removed['overview']['physicalBytes']<before['physicalBytes'],removed
  for g,n in other.items():assert call('library-offline-status',g)['readyFiles']==n,g
  s=call('library-offline-status','athran')
  assert not s['complete'],s
  for i in range(200):
   if s['complete']:break
   prev=s['readyFiles'];s=call('library-offline-batch','athran')
   assert s['status']=='ok' and s['readyFiles']>prev,s
  assert s['complete'],s
  report['storageControl']={'removedPaths':removed['removedPaths'],'removedBodies':removed['removedBodies'],'verifiedBytesFreed':before['physicalBytes']-removed['overview']['physicalBytes'],'otherWorldsPreserved':True,'restored':True,'unconfirmedRefused':True}
  print('STORAGE_CONTROL '+json.dumps(report['storageControl']),flush=True)
  # No game in these worlds was opened before cutting the server connection.
  close_origin()
  report['worldFailures']={}
  try:
   page.goto(url+'SEVEN_SEAS/07_LAB/seven-seas-host/index.html')
   buttons=page.locator('[data-station]')
   expect(buttons).to_have_count(21,timeout=20000)
   ids=buttons.evaluate_all('els=>els.map(e=>e.dataset.station)')
   for sid in ids:
    b=page.locator('[data-station="'+sid+'"]');b.evaluate("e=>e.closest('details').open=true");b.tap()
    expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1,timeout=15000)
    report['routes'].append({'world':'seas','id':sid})
    page.locator('#back').tap();expect(page.locator('#runtime .puzzle-runtime')).to_have_count(0)
  except Exception as e:
   report['worldFailures']['seas']=str(e)
   print('WORLD_FAILURE seas '+str(e),flush=True)
  try:
   page.goto(url+'NEUROGENESIS/index.html')
   expect(page.locator('a.game:not(.classic)')).to_have_count(19)
   brain_links=page.locator('a.game:not(.classic)').evaluate_all('els=>els.map(e=>e.href)')
   for link in brain_links:
    page.goto(link);gid=link.split('game=')[1]
    expect(page.locator('#game')).to_have_value(gid)
    expect(page.locator('#round')).not_to_be_empty()
    report['routes'].append({'world':'brain','id':gid})
  except Exception as e:
   report['worldFailures']['brain']=str(e)
   print('WORLD_FAILURE brain '+str(e),flush=True)
  try:
   page.goto(url+'NEUROGENESIS/index.html')
   classic_links=page.locator('a.game.classic').evaluate_all('els=>els.map(e=>e.href)')
   assert classic_links,'no classic routes'
   for link in classic_links:
    page.goto(link);gid=link.split('game=')[1]
    assert '/NEUROGENESIS/classic-play.html?game=' in page.url
    expect(page.locator('#play')).to_be_visible(timeout=30000)
    expect(page.locator('html')).to_have_attribute('data-classic-ready',gid)
    expect(page.locator('#app>.shell')).to_be_hidden()
    page.wait_for_function("""()=>[...document.querySelectorAll('#play img')].filter(i=>i.getClientRects().length&&i.getAttribute('src')).every(i=>i.complete&&i.naturalWidth>0)""",timeout=15000)
    report['routes'].append({'world':'classic','id':gid})
  except Exception as e:
   report['worldFailures']['classic']=str(e)
   print('WORLD_FAILURE classic '+str(e),flush=True)
  try:
   page.goto(url+'ATHRAN/regenesis/index.html')
   stations=page.locator('[data-station]:not(:disabled)')
   expect(stations.first).to_be_visible(timeout=15000)
   ids=stations.evaluate_all('els=>els.map(e=>e.dataset.station)')
   assert len(ids)==23,ids
   assert 'ml10_25' not in ids,ids
   for sid in ids:
    try:
     page.locator('[data-station="'+sid+'"]').tap()
     expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1,timeout=15000)
     page.wait_for_function("""()=>{const r=document.querySelector('#runtime .puzzle-runtime');const roots=[r,r?.shadowRoot].filter(Boolean);return roots.flatMap(x=>[...x.querySelectorAll('img')]).filter(i=>i.getClientRects().length&&i.getAttribute('src')).every(i=>i.complete&&i.naturalWidth>0)}""",timeout=15000)
     page.locator('#close').tap()
     expect(page.locator('#list')).to_be_visible(timeout=15000)
     report['routes'].append({'world':'athran','id':sid})
    except Exception as e:
     report['worldFailures']['athran/'+sid]=str(e)
     print('WORLD_FAILURE athran/'+sid+' '+str(e),flush=True)
     page.goto(url+'ATHRAN/regenesis/index.html')
     expect(page.locator('#list')).to_be_visible(timeout=15000)
  except Exception as e:
   report['worldFailures']['athran']=str(e)
   print('WORLD_FAILURE athran '+str(e),flush=True)
  assert not report['worldFailures'],report['worldFailures']
  assert not report['errors'],report['errors']
  ctx.close();browser.close()
finally:
 close_origin()
 (out/'audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print('WORLD_OFFLINE_AUDIT '+json.dumps(report,ensure_ascii=False),flush=True)
