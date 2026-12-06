"""QA only — bytes transferred when opening each world cold (Chromium CDP, cache disabled) and storage used
after a short session with the service worker. Usage: net_probe.py <base> <out.json>"""
import json,sys
from playwright.sync_api import sync_playwright
BASE,OUT=sys.argv[1].rstrip('/'),sys.argv[2]
PAGES=[('hub','/index.html'),('library','/03_APPLICATION/index.html#library'),('puzzle pz_yhold','/03_APPLICATION/index.html#puzzle/pz_yhold'),('puzzle pz_pipe','/03_APPLICATION/index.html#puzzle/pz_pipe'),
 ('seven seas','/SEVEN_SEAS/07_LAB/seven-seas-host/index.html'),('brain games','/NEUROGENESIS/index.html'),('athran map','/ATHRAN/regenesis/index.html'),('athran ml10_20','/ATHRAN/regenesis/index.html#station/ml10_20')]
res={'base':BASE,'cold_open':[],'session':{}}
with sync_playwright() as p:
  b=p.chromium.launch()
  for name,path in PAGES:
    ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block');pg=ctx.new_page();cdp=ctx.new_cdp_session(pg)
    cdp.send('Network.enable');cdp.send('Network.setCacheDisabled',{'cacheDisabled':True});tot={'bytes':0,'requests':0,'by_type':{}}
    def fin(e,t=tot):t['bytes']+=e.get('encodedDataLength',0);t['requests']+=1
    cdp.on('Network.loadingFinished',fin)
    pg.goto(BASE+path);pg.wait_for_timeout(3000)
    res['cold_open'].append({'screen':name,'path':path,'transfer_bytes':tot['bytes'],'transfer_MB':round(tot['bytes']/1048576,2),'requests':tot['requests']});print(res['cold_open'][-1],flush=True);ctx.close()
  ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page()
  for path in ['/index.html','/03_APPLICATION/index.html#library','/03_APPLICATION/index.html#puzzle/pz_yhold','/NEUROGENESIS/index.html','/ATHRAN/regenesis/index.html#station/ml10_20']:
    pg.goto(BASE+path);pg.wait_for_timeout(2500)
  res['session']=pg.evaluate("""async()=>{const e=await navigator.storage.estimate();let n=0,bytes=0;for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys()){n++;const x=await c.match(r);bytes+=(await x.clone().arrayBuffer()).byteLength}}
   let ls=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);ls+=(k.length+(localStorage.getItem(k)||'').length)*2}
   return {storage_estimate_usage:e.usage,cache_entries:n,cache_bytes:bytes,cache_names:await caches.keys(),localStorage_bytes:ls,sw:!!navigator.serviceWorker.controller}}""")
  print(res['session']);b.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
