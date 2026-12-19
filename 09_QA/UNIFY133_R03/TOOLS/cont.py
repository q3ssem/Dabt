import sys,json,threading,functools,http.server
from playwright.sync_api import sync_playwright
ROOT,OUT,B,W,H=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
class Hd(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
r={'browser':B,'w':W}
with sync_playwright() as p:
  br=p.chromium.launch(args=['--no-sandbox']) if B=='chromium' else p.webkit.launch()
  c=br.new_context(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=B=='chromium',has_touch=True,service_workers='block');pg=c.new_page()
  pg.goto(BASE+'#puzzle/pz_rush');pg.wait_for_timeout(2200)
  t=pg.locator('.cr-stage-gate .cr-stage-tile:not([disabled])')
  if t.count() and t.first.is_visible():t.first.tap();pg.wait_for_timeout(1200)
  pg.wait_for_timeout(800);e=pg.locator('.puzzle-runtime').locator('.car[data-car="0"]').first;e.focus();e.press('ArrowRight');pg.wait_for_timeout(500)
  save=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_rush')")
  pg.goto(BASE+'#library');pg.wait_for_timeout(2000)
  # library may start on another tab: search for the card
  btn=pg.locator('[data-continue="pz_rush"]')
  if not btn.count():
    for tab in pg.locator('[data-library-group], .ml-lib-tabs button').all():
      tab.tap();pg.wait_for_timeout(500)
      if btn.count():break
  btn.first.scroll_into_view_if_needed();pg.wait_for_timeout(300)
  r['continue_text']=btn.first.inner_text();r['fits']=pg.evaluate("()=>{const b=document.querySelector('[data-continue=\"pz_rush\"]');return b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1}")
  btn.first.screenshot(path=f'{OUT}/continue_{B}_{W}.png')
  btn.first.tap();pg.wait_for_timeout(2500)
  t=pg.locator('.cr-stage-gate [data-resume=true]')
  if t.count() and t.first.is_visible():t.first.tap();pg.wait_for_timeout(1200)
  r['hash']=pg.evaluate('location.hash');r['mounted']=pg.locator('.puzzle-runtime').count()>0
  r['save_kept']=pg.evaluate("()=>localStorage.getItem('mindlab6:pz_rush')")==save
  pg.screenshot(path=f'{OUT}/continue_resumed_{B}_{W}.jpg',type='jpeg',quality=60)
  br.close()
print(json.dumps(r,ensure_ascii=False))
