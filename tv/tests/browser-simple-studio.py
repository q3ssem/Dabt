import os,functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(bypass_csp=True,viewport={'width':320,'height':568})
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html');pg.locator('#offline-personal-bank').click()
  assert pg.locator('#pb-new').is_visible()
  assert not pg.locator('#pb-name').is_visible() and not pg.locator('#pb-export-all').is_visible()
  pg.locator('#pb-new').click();assert not pg.locator('#pb-seconds').is_visible()
  pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('السؤال الأول')
  pg.locator('#pb-save-next').click();assert pg.locator('#pb-text').input_value()==''
  pg.locator('#pb-text').fill('السؤال الثاني');pg.locator('#pb-save').click()
  assert pg.locator('[data-pb-id]').count()==2,(pg.locator('#pb-status').inner_text(),errors)
  assert not pg.locator('[data-pb-id]').first.is_visible(),'selection checkbox visible outside selection mode'
  pg.locator('#pb-select-mode').click();pg.locator('[data-pb-id]').first.check();assert '1' in pg.locator('#pb-select-mode').inner_text()
  pg.locator('#pb-menu').click();assert pg.locator('#pb-export-all').is_visible()
  pg.locator('#pb-menu').click();assert not pg.locator('#pb-export-all').is_visible()
  pg.locator('#pb-select-mode').click();pg.locator('#pb-account').click();pg.locator('#pb-name').fill('كاتب')
  pg.locator('details.studio-recover').filter(has_text='طريقة التسجيل القديمة').locator('summary').click();pg.locator('#pb-create-recovery').click();assert pg.locator('#pb-new-code').is_visible()
  pg.locator('#pb-create-back').click();pg.locator('#pb-account').click() if not pg.locator('#pb-setup').is_visible() else None
  pg.locator('.studio-recover > summary').filter(has_text='دخول بالرمز الطويل').click();assert pg.locator('#pb-recovery').is_visible()
  # Folder flow in a fresh context, isolated from account and existing test data.
  f=b.new_context(bypass_csp=True,viewport={'width':320,'height':568})
  f.route('https://fonts.googleapis.com/**',lambda r:r.abort());f.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  q=f.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html')
  q.locator('#offline-personal-bank').click()
  q.locator('#pb-folder-new').click();q.locator('#pb-folder-name').fill('علوم')
  q.locator('#pb-folder-color-blue').click();q.locator('#pb-folder-icon-science').click();q.locator('#pb-folder-pin').check()
  q.locator('#pb-folder-confirm').click()
  assert q.locator('.studio-folder-tile').filter(has_text='علوم').get_attribute('data-color')=='blue'
  assert q.locator('[data-pb-id]').count()==0
  q.reload();q.locator('#offline-personal-bank').click()
  tile=q.locator('.studio-folder-tile').filter(has_text='علوم');assert tile.get_attribute('data-icon')=='science';assert 'مثبت' in tile.inner_text();tile.click()
  q.locator('#pb-new').click()
  q.locator('#pb-type').select_option('tf');q.locator('#pb-text').fill('هل تدور الأرض حول الشمس؟')
  q.locator('#pb-cancel').click()
  assert q.locator('#pb-draft').is_visible()
  q.reload();q.locator('#offline-personal-bank').click();q.locator('#pb-draft').click()
  assert q.locator('#pb-text').input_value()=='هل تدور الأرض حول الشمس؟'
  assert q.locator('#pb-edit-folder').input_value()=='علوم'
  q.locator('#pb-save').click()
  assert q.locator('.studio-folder-tile').filter(has_text='علوم').count()==1
  q.locator('#pb-folder-all').click();q.locator('#pb-new').click()
  q.locator('#pb-type').select_option('tf');q.locator('#pb-text').fill('السؤال خارج المجلد');q.locator('#pb-save').click()
  assert q.locator('[data-pb-id]').count()==2
  q.locator('.studio-folder-tile').filter(has_text='علوم').click()
  assert q.locator('[data-pb-id]').count()==1
  q.locator('#pb-folder-rename').click();q.locator('#pb-folder-name').fill('الفلك')
  q.locator('#pb-folder-confirm').click()
  assert q.locator('.studio-folder-tile').filter(has_text='الفلك').count()==1
  assert q.locator('.studio-folder-tile').filter(has_text='الفلك').get_attribute('data-color')=='blue'
  assert q.locator('.studio-folder-tile').filter(has_text='علوم').count()==0
  q.reload();q.locator('#offline-personal-bank').click()
  q.locator('.studio-folder-tile').filter(has_text='الفلك').click()
  assert q.locator('[data-pb-id]').count()==1
  q.locator('#pb-new').click();q.locator('#pb-type').select_option('tf');q.locator('#pb-text').fill('مسودة الفلك الأولى');q.locator('#pb-cancel').click()
  q.locator('#pb-folder-all').click();q.locator('#pb-new').click();q.locator('#pb-type').select_option('tf');q.locator('#pb-text').fill('مسودة عامة ثانية');q.locator('#pb-cancel').click()
  q.reload();q.locator('#offline-personal-bank').click();q.locator('#pb-draft').click()
  assert q.locator('.studio-draft-row').count()==2
  q.locator('.studio-draft-row').filter(has_text='مسودة الفلك الأولى').locator('button').first.click()
  assert q.locator('#pb-text').input_value()=='مسودة الفلك الأولى'
  assert q.locator('#pb-edit-folder').input_value()=='الفلك'
  q.locator('#pb-save').click();q.locator('#pb-draft').click()
  assert q.locator('#pb-text').input_value()=='مسودة عامة ثانية'
  q.locator('#pb-cancel').click()
  assert q.evaluate('document.documentElement.scrollWidth <= innerWidth')
  # Optional encrypted vault, actual browser WebCrypto on localhost.
  q.locator('#pb-cancel').click() if q.locator('#pb-cancel').is_visible() else None
  q.locator('#pb-menu').click();q.locator('#pb-security').click()
  phrase='عبارة خزنة اختبارية قوية 270'
  q.locator('#pb-vault-pass').fill(phrase);q.locator('#pb-vault-confirm').fill(phrase);q.locator('#pb-vault-ack').check()
  q.locator('#pb-vault-enable').click();q.locator('#modal').wait_for(state='hidden',timeout=30000)
  assert q.evaluate("localStorage.getItem('majlis:personal-bank:v1')===null")
  assert q.evaluate("!!localStorage.getItem('majlis:bank-vault:v1')")
  assert not q.evaluate("localStorage.getItem('majlis:bank-vault:v1').includes('مسودة عامة ثانية')")
  q.locator('#offline-personal-bank').click();q.locator('#pb-unlock-pass').fill('wrong passphrase 12345');q.locator('#pb-unlock-submit').click()
  q.wait_for_function("document.querySelector('#pb-unlock-status').textContent.includes('تعذر فتح')",timeout=30000)
  q.locator('#pb-unlock-pass').fill(phrase);q.locator('#pb-unlock-submit').click();q.locator('#pb-folder-all').wait_for(timeout=30000)
  assert q.locator('.studio-folder-tile').filter(has_text='الفلك').get_attribute('data-color')=='blue'
  q.locator('#pb-close-top').click();q.locator('#offline-personal-bank').click();q.locator('#pb-unlock-pass').wait_for()
  f.close()
  assert not errors,errors
  print('PASS simple studio, no account required, save-and-next, options, selection, account recovery UI')
  b.close()
finally:server.shutdown();server.server_close()
