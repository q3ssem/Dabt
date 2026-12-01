import os,json,functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort())
  c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(origin+'/remote/remote.html')
  pg.locator('#offline-personal-bank').click()
  pg.locator('#pb-account').click();pg.locator('#pb-name').fill('كاتب الاختبار')
  pg.locator('#pb-name-save').click();expect(pg.locator('#pb-status')).to_have_text('تم حفظ الاسم');pg.locator('#pb-account').click()
  pg.locator('#pb-new').click()
  pg.locator('#pb-text').fill('ما عاصمة السعودية؟')
  for i,v in enumerate(['الرياض','جدة','الدمام','مكة']):pg.locator('#pb-o'+str(i)).fill(v)
  pg.locator('#pb-answer').select_option('0')
  pg.locator('#pb-save').click()
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf')
  pg.locator('#pb-text').fill('الأرض تدور حول الشمس')
  pg.locator('#pb-save').click()
  expect(pg.locator('[data-pb-id]')).to_have_count(2)
  pg.locator('#pb-select-mode').click();pg.locator('[data-pb-id]').first.check();pg.locator('#pb-menu').click()
  with pg.expect_download() as dl:pg.locator('#pb-export').click()
  selected=json.loads(Path(dl.value.path()).read_text())
  assert len(selected['questions'])==1
  with pg.expect_download() as dl:pg.locator('#pb-export-all').click()
  assert len(json.loads(Path(dl.value.path()).read_text())['questions'])==2
  pg.locator('#pb-close').click()
  pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller",timeout=20000)
  server.shutdown();server.server_close()
  pg.reload(wait_until='domcontentloaded')
  pg.locator('#offline-personal-bank').click()
  expect(pg.locator('[data-pb-id]')).to_have_count(2)
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('سؤال بدون إنترنت');pg.locator('#pb-save').click()
  expect(pg.locator('[data-pb-id]')).to_have_count(3)
  pg.locator('#pb-close').click();pg.reload(wait_until='domcontentloaded')
  pg.locator('#offline-personal-bank').click()
  expect(pg.locator('[data-pb-id]')).to_have_count(3)
  assert not errors,errors
  print(json.dumps({'offlineOriginStopped':True,'withoutPairing':True,'persisted':3,'selectedExport':True,'allExport':True,'pageErrors':errors}))
  b.close()
finally:
 server.shutdown();server.server_close()
