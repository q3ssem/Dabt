import os,functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':390,'height':844})
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  # Mock Auth/REST only; exercise actual UI, localStorage and normal browser JS.
  c.add_init_script("""(()=>{const f=window.fetch.bind(window);window.__bankCalls=[];window.fetch=async function(url,o){if(typeof url!=='string'||!url.startsWith('https://prylddivpvcsyfsqoifv.supabase.co/'))return f(url,o);let path=new URL(url).pathname;window.__bankCalls.push(path);let row=JSON.parse(localStorage.getItem('qa-cloud-row')||'null'),v={};if(path.endsWith('majlis-register-account'))v={created:true};else if(path.endsWith('/token'))v={access_token:'mock-access',refresh_token:'mock-refresh',expires_in:3600,user:{id:'mock-owner'}};else if(path.endsWith('/majlis_encrypted_banks')){if(o.method==='GET')v=row?[row]:[];else{let q=JSON.parse(o.body);if(!q.envelope||q.revision!==(row?row.revision+1:1))return new Response('[]',{status:409});row={revision:q.revision,envelope:q.envelope};localStorage.setItem('qa-cloud-row',JSON.stringify(row));v=[row]}}return new Response(JSON.stringify(v),{status:200,headers:{'Content-Type':'application/json'}})}})()""")
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  url=f'http://127.0.0.1:{server.server_port}/remote/remote.html'
  pg.goto(url);pg.locator('#offline-personal-bank').click();pg.locator('#pb-account').click();pg.locator('#pb-name').fill('كاتب');pg.locator('#pb-name-save').click();pg.locator('#pb-account').click()
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('سؤال محلي');pg.locator('#pb-save').click()
  pg.locator('#pb-account').click();pg.locator('details.studio-recover').filter(has_text='طريقة التسجيل القديمة').locator('summary').click();pg.locator('#pb-create-recovery').click()
  code=pg.locator('#pb-new-code').input_value();assert len(code.replace('-',''))==32
  pg.locator('#pb-create-confirm').click();assert 'حفظ' in pg.locator('#pb-status').inner_text()
  pg.locator('#pb-saved-code').check();pg.locator('#pb-create-confirm').click()
  pg.locator('#pb-sync-quick').wait_for(state='visible');pg.locator('#pb-sync-quick').click()
  pg.locator('#pb-cloud-pass').fill('QA encrypted cloud phrase 270');pg.locator('#pb-cloud-confirm').fill('QA encrypted cloud phrase 270');pg.locator('#pb-cloud-submit').click()
  pg.wait_for_function("JSON.parse(localStorage.getItem('qa-cloud-row')||'null')?.envelope?.alg==='AES-256-GCM'",timeout=30000)
  pg.wait_for_function("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).secureRevision===1",timeout=30000)
  assert not pg.evaluate("localStorage.getItem('qa-cloud-row').includes('سؤال')")
  assert not pg.evaluate("(code)=>Object.keys(localStorage).some(k=>localStorage.getItem(k).toLowerCase().includes(code.replace(/-/g,'').toLowerCase()))",code)
  pg.reload(wait_until='domcontentloaded');pg.locator('#offline-personal-bank').click();pg.locator('#pb-sync').wait_for(state='attached')
  assert pg.locator('[data-pb-id]').count()==1
  pg.wait_for_function("!document.querySelector('#pb-status').textContent.includes('جارٍ التنفيذ')");pg.locator('#pb-account').click();pg.on('dialog',lambda d:d.accept());pg.locator('#pb-logout').click();pg.locator('#pb-recovery').wait_for(state='attached')
  assert pg.locator('[data-pb-id]').count()==0
  assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).questions.length") == 1
  pg.locator('#pb-account').click() if not pg.locator('#pb-setup').is_visible() else None;pg.locator('.studio-recover > summary').filter(has_text='دخول بالرمز الطويل').click()
  pg.locator('#pb-recovery').fill(code);pg.locator('#pb-recover').click();pg.locator('#pb-sync').wait_for(state='attached')
  assert not errors,errors
  print('PASS recovery creation confirmation, encrypted cloud sync (mock), remembered session, local preservation and recovery')
  b.close()
finally:server.shutdown();server.server_close()
