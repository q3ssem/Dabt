import os,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html')
  pg.wait_for_function("document.body.dataset.entry==='home'")
  out=root/'tests/results/remote-identity';out.mkdir(parents=True,exist_ok=True)
  for w,h in [(320,568),(375,667),(390,844),(430,932),(744,1000),(844,390)]:
   pg.set_viewport_size({'width':w,'height':h})
   tiles=[pg.locator('#offline-personal-bank').bounding_box(),pg.locator('#offline-question-history').bounding_box()]
   assert all(t for t in tiles),(w,h,tiles)
   assert abs(tiles[0]['width']-tiles[1]['width'])<=1 and abs(tiles[0]['height']-tiles[1]['height'])<=1,(w,h,tiles)
   assert all(t['x']>=0 and t['x']+t['width']<=w+1 for t in tiles),(w,h,tiles)
   if w<=430:assert abs(tiles[0]['width']-tiles[0]['height'])<=2,(w,h,tiles)
   assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(w,h,'overflow')
   for id in ['code','entry-pin','offline-personal-bank','offline-question-history']:
    box=pg.locator('#'+id).bounding_box();assert box['height']>=44,(id,box)
   if w==390:
    pg.screenshot(path=str(out/'home-390.png'),full_page=True)
    pg.locator('#offline-personal-bank').click();pg.locator('#pb-account').click();pg.locator('#pb-name').fill('اختبار الهوية');pg.locator('#pb-name-save').click();pg.locator('#pb-account').click()
    pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('اختبار التصميم');pg.locator('#pb-save').click()
    assert pg.locator('[data-pb-id]').count()==1
    pg.locator('#pb-select-mode').click();assert pg.locator('[data-pb-id]').bounding_box()['width']<=24
    pg.screenshot(path=str(out/'studio-390.png'),full_page=True);pg.locator('#pb-close').click()
  pg.locator('#offline-question-history').click();assert 'سجل أسئلتي' in pg.locator('#modal-title').inner_text();pg.locator('#history-close').click()
  assert not errors,errors
  print('PASS equal tiles, portrait square cards, 6 viewports, 44px controls, studio checkbox, navigation')
  b.close()
finally:server.shutdown();server.server_close()
