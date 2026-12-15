from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import json,sys
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}/03_APPLICATION/index.html'
out=Path('omega-evidence');out.mkdir(exist_ok=True)
errors=[]
with sync_playwright() as pw:
 browser=getattr(pw,sys.argv[1]).launch()
 for w,h in [(430,932),(390,844),(375,667)]:
  ctx=browser.new_context(viewport=dict(width=w,height=h),device_scale_factor=3,has_touch=True,is_mobile=True,reduced_motion='reduce' if w==375 else 'no-preference')
  page=ctx.new_page()
  page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   page.goto(base)
   portal=page.locator('[data-portal=journey]')
   portal.wait_for()
   page.evaluate('document.fonts.ready.then(()=>true)')
   page.wait_for_timeout(350)
   page.screenshot(path=out/f'home-{w}.png')
   dims=page.evaluate('[document.documentElement.scrollWidth,document.documentElement.scrollHeight]')
   print(w,dims,flush=True)
   if dims[0]>w+1 or dims[1]>h+1:errors.append(f'home overflow {w} {dims}')
   portal.tap()
   page.wait_for_function("document.querySelectorAll('.cr-puzzle-card').length===13")
   page.screenshot(path=out/f'banks-{w}.png',full_page=True)
   for id in ['pz_river','pz_rush','pz_laser']:
    page.locator('.cr-puzzle-card[data-warm-puzzle='+id+']').tap()
    page.locator('.cr-stage-tile:enabled').first.wait_for()
    assert page.locator('.cr-stage-tile').count()==20
    page.locator('.cr-stage-tile:enabled').first.tap()
    page.locator('.runtime-mount:visible').first.wait_for()
    assert not page.locator('.cr-open-recovery').count()
    if id=='pz_laser':
     page.locator('.mirror-tools summary').tap()
     alt=page.locator('button[data-turn-mirror]').first
     old=alt.get_attribute('aria-label')
     box=alt.bounding_box()
     assert min(box['height'],box['width'])>=44,box
     alt.tap()
     assert old!=alt.get_attribute('aria-label')
    page.go_back()
    page.locator('.cr-puzzle-card').first.wait_for()
   if w==430:
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    ctx.set_offline(True)
    fresh=ctx.new_page()
    fresh.goto(base+'#expeditions')
    fresh.wait_for_function("document.querySelectorAll('.cr-puzzle-card').length===13")
    print('offline catalog new page only',flush=True)
  except Exception as e:
   errors.append([w,str(e)])
   page.screenshot(path=out/f'error-{w}.png')
  finally:
   ctx.close()
   (out/'errors.json').write_text(json.dumps(errors))
 browser.close()
assert not errors,errors
