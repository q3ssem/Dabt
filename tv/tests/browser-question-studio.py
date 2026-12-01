import os,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('dialog',lambda d:d.accept())
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html')
  pg.locator('#offline-personal-bank').click();pg.locator('#pb-account').click();pg.locator('#pb-name').fill('كاتب');pg.locator('#pb-name-save').click();expect(pg.locator('#pb-status')).to_have_text('تم حفظ الاسم');pg.locator('#pb-account').click()
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('الشمس نجم')
  pg.locator('#pb-editor-advanced > summary').click();pg.locator('#pb-edit-folder').fill('علوم');pg.locator('#pb-edit-pack').fill('الجمعة');pg.locator('#pb-edit-difficulty').select_option('easy')
  pg.locator('#pb-preview').click();pg.locator('#pb-test-0').click();assert 'صحيحة' in pg.locator('#pb-test-result').inner_text();pg.locator('#pb-preview-back').click()
  pg.locator('#pb-save').click();pg.locator('[id^=pb-row-menu-]').first.click();pg.locator('[id^=pb-fav-]').first.click();pg.locator('#pb-menu').click();pg.locator('#pb-mode').select_option('favorite');expect(pg.locator('[data-pb-id]')).to_have_count(1)
  pg.locator('#pb-pack').select_option('الجمعة')
  with pg.expect_download() as dl:pg.locator('#pb-export-pack').click()
  data=json.loads(Path(dl.value.path()).read_text());assert len(data['questions'])==1 and 'studio' not in data['questions'][0]
  pg.locator('[id^=pb-row-menu-]').first.click();pg.locator('[id^=pb-del-]').first.click();expect(pg.locator('[data-pb-id]')).to_have_count(0);pg.locator('#pb-mode').select_option('trash');pg.locator('#pb-pack').select_option('') if pg.locator('#pb-pack').input_value() else None
  pg.locator('[id^=pb-restore-]').first.click();expect(pg.locator('[data-pb-id]')).to_have_count(0);pg.locator('#pb-mode').select_option('all');expect(pg.locator('[data-pb-id]')).to_have_count(1)
  pg.locator('#pb-new').click();pg.locator('#pb-text').fill('مسودة الاختبار');pg.locator('#pb-cancel').click();pg.locator('#pb-menu').click() if not pg.locator('#pb-draft').is_visible() else None;pg.locator('#pb-draft').click();assert pg.locator('#pb-text').input_value()=='مسودة الاختبار';pg.locator('#pb-cancel').click()
  assert not errors,errors
  print(json.dumps({'studio':True,'favorite':True,'packExport':True,'preview':True,'trashRestore':True,'draft':True,'errors':errors}));b.close()
finally:server.shutdown();server.server_close()
