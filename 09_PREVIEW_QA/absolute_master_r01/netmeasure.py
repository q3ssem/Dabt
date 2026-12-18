import http.server,threading,functools,sys,json
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
root,route,out=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{s.server_port}/'
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,service_workers='block')
  pg=ctx.new_page();cdp=ctx.new_cdp_session(pg);cdp.send('Network.enable');cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
  rec={};urls={}
  cdp.on('Network.responseReceived',lambda e:urls.__setitem__(e['requestId'],e['response']['url']))
  cdp.on('Network.loadingFinished',lambda e:rec.__setitem__(e['requestId'],e['encodedDataLength']))
  pg.goto(base+'03_APPLICATION/index.html');pg.wait_for_timeout(2500)
  shell=sum(rec.values());rec.clear()
  pg.goto(base+route);pg.wait_for_timeout(4000)
  if pg.locator('.cr-stage-tile').count():pg.locator('.cr-stage-tile').first.click();pg.wait_for_timeout(3000)
  items=sorted(((urls.get(k,'?').replace(base,''),v) for k,v in rec.items()),key=lambda x:-x[1])
  tot=sum(v for _,v in items)
  pg.screenshot(path=out+'.png')
  json.dump({'shell_bytes':shell,'puzzle_bytes':tot,'top':items[:25]},open(out+'.json','w'),ensure_ascii=False,indent=1)
  print('shell',shell,'puzzle',tot,'requests',len(items))
  for u,v in items[:8]:print(v,u)
