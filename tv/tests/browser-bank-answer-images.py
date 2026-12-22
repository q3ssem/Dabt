import os,functools,http.server,threading,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':320,'height':568},accept_downloads=True)
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  raw=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9kAAAAASUVORK5CYII=')
  def upload(i):
   pg.locator('#pb-option-image-'+str(i)).set_input_files({'name':'answer.png','mimeType':'image/png','buffer':raw})
   pg.locator('#pb-option-preview-'+str(i)+' img').wait_for()
   pg.wait_for_function("document.querySelector('#pb-save')&&!document.querySelector('#pb-save').disabled")
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html');pg.locator('#offline-personal-bank').click()
  pg.locator('#pb-new').click();pg.locator('#pb-text').fill('اختر الصورة الصحيحة')
  for i in range(4):
   assert pg.locator('#pb-pick-option-'+str(i)).is_visible()
   if i==0:
    # Force one browser object-URL failure; exercise FileReader fallback with a real file.
    pg.evaluate("""()=>{const original=URL.createObjectURL;URL.createObjectURL=function(file){URL.createObjectURL=original;throw Error('QA object URL unavailable')}}""")
   upload(i)
   pg.wait_for_function(f"document.querySelector('#pb-option-preview-{i} img').naturalWidth>0")
  # Invalid replacement must leave the existing valid image intact and release the save controls.
  prior=pg.locator('#pb-option-preview-0 img').get_attribute('src')
  pg.locator('#pb-option-image-0').set_input_files({'name':'bad.png','mimeType':'image/png','buffer':b'not an image'})
  pg.wait_for_function("!document.querySelector('#pb-save').disabled")
  assert pg.locator('#pb-option-preview-0 img').get_attribute('src')==prior
  assert 'غير مدعومة' in pg.locator('#pb-status').inner_text()
  pg.locator('#pb-correct-2').click();assert pg.locator('#pb-correct-2').get_attribute('aria-pressed')=='true';assert pg.locator('#pb-answer').input_value()=='2'
  pg.locator('#pb-cancel').click();pg.locator('#pb-menu').click();pg.locator('#pb-draft').click()
  assert pg.locator('.studio-option-preview img').count()==4
  pg.locator('#pb-editor-advanced > summary').click();pg.locator('#pb-preview').click()
  assert pg.locator('.studio-preview-answer img').count()==4
  pg.locator('#pb-test-2').click();assert pg.locator('#pb-test-result').inner_text()=='إجابة صحيحة'
  pg.locator('#pb-preview-back').click();pg.locator('#pb-save').click()
  assert pg.locator('[data-pb-id]').count()==1
  pg.locator('#pb-close').click();pg.reload(wait_until='domcontentloaded');pg.locator('#offline-personal-bank').click()
  pg.locator('[id^=pb-open-]').first.click()
  assert pg.locator('.studio-option-preview img').count()==4
  pg.locator('#pb-remove-option-1').click();assert pg.locator('#pb-option-preview-1 img').count()==0
  pg.locator('#pb-o1').fill('بديل نصي');pg.locator('#pb-save').click()
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('vote');pg.locator('#pb-text').fill('أي صورة تفضل؟')
  upload(0);upload(3)
  pg.locator('#pb-save').click()
  assert pg.locator('[data-pb-id]').count()==2
  pg.locator('#pb-menu').click() if not pg.locator('#pb-export-all').is_visible() else None
  with pg.expect_download() as dl:pg.locator('#pb-export-all').click()
  rows=json.loads(Path(dl.value.path()).read_text())['questions'];a,v=rows
  print('export summary',[(r['t'],r['a'],r['o'],[len(x) for x in r['oi']]) for r in rows])
  assert a['a']==2 and a['oi'][1]=='' and sum(bool(x) for x in a['oi'])==3,(a['a'],[len(x) for x in a['oi']])
  assert a['o'][1]=='بديل نصي' and len(a['o'])==4
  assert len(v['o'])==2 and v['oi'][0] and v['oi'][1] and not v['oi'][2] and not v['oi'][3]
  assert all('studio' not in q for q in rows)
  assert not errors,errors
  print('PASS option photos: upload all four, image-only answers, draft, preview, reload, removal, export, sparse vote alignment')
  b.close()
finally:server.shutdown();server.server_close()
