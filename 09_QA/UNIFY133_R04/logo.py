import sys,json,threading,functools,http.server
from playwright.sync_api import sync_playwright
ROOT,OUT,TAG=sys.argv[1:4]
class Hd(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
B=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
res={}
with sync_playwright() as p:
  for eng in ['chromium','webkit']:
    br=getattr(p,eng).launch(**({'args':['--no-sandbox']} if eng=='chromium' else {}))
    for route in ['#launch','#home','#library']:
      c=br.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=eng=='chromium',service_workers='block');pg=c.new_page();reqs=[]
      pg.on('request',lambda q:reqs.append(q.url.split('/')[-1]) if 'ROYAL' in q.url else None)
      pg.goto(B+route);pg.wait_for_timeout(2500)
      if route!='#library':
        el=pg.locator('.omega-splash img, .g5-hero-symbol').first
        if el.count():el.screenshot(path=f'{OUT}/logo_{TAG}_{eng}_{route[1:]}.png')
      res[f'{eng}{route}']=sorted(set(reqs));c.close()
    br.close()
print(json.dumps(res))
