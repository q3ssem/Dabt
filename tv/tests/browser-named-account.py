import os,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(bypass_csp=True,viewport={'width':390,'height':844})
  # Mock only the network service. Keep mock credentials in Python, not browser storage.
  auth_state={'email':'','secret':''}
  def auth_fixture(source, next_state=None):
   if next_state is not None:auth_state.update(next_state)
   return dict(auth_state)
  c.expose_binding('__qaNamedAuth',auth_fixture)
  c.add_init_script("""(()=>{const f=fetch.bind(window);let owner='qa-named-owner';window.__namedRequests=0;window.fetch=async(url,o={})=>{if(typeof url!=='string'||!url.startsWith('https://prylddivpvcsyfsqoifv.supabase.co/'))return f(url,o);const {email,secret}=await window.__qaNamedAuth(),path=new URL(url).pathname,data=o.body?JSON.parse(o.body):{},reply=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json'}});if(path.endsWith('/majlis-register-name')){window.__namedRequests++;if(email)return reply({},409);await window.__qaNamedAuth({email:await MajlisNamedAccount.alias(data.username),secret:data.password});return reply({created:true},201)}if(path.endsWith('/token')){if(data.email!==email||data.password!==secret)return reply({},400);return reply({access_token:'qa-access',refresh_token:'qa-refresh',expires_in:3600,user:{id:owner,email}})}if(path.endsWith('/user')&&o.method==='PUT'){if(data.current_password!==secret)return reply({},400);await window.__qaNamedAuth({secret:data.password});return reply({id:owner,email})}if(path.endsWith('/logout'))return reply({});let row=JSON.parse(localStorage.getItem('qa-named-cloud')||'null');if(path.endsWith('/majlis_encrypted_banks')){if(o.method==='GET')return reply(row?[row]:[]);if(!data.envelope||data.revision!==(row?row.revision+1:1))return reply([],409);row={revision:data.revision,envelope:data.envelope};localStorage.setItem('qa-named-cloud',JSON.stringify(row));return reply([row])}return reply({},404)}})()""")
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html')
  pg.locator('#offline-personal-bank').click();expect(pg.locator('#pb-sync-summary')).to_have_attribute('data-state','local');pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('سؤال محفوظ قبل الحساب');pg.locator('#pb-save').click()
  pg.locator('#pb-account').click();pg.locator('#pb-named-create').click()
  pg.locator('#pb-named-user').fill('علي_١٢٣');pg.locator('#pb-named-secret').fill('QA example 123');pg.locator('#pb-named-confirm').fill('different 123')
  pg.locator('#pb-named-submit').click();expect(pg.locator('#pb-status')).to_contain_text('غير متطابقتين');assert pg.evaluate('window.__namedRequests')==0
  pg.locator('#pb-named-confirm').fill('QA example 123');pg.locator('#pb-named-submit').click()
  pg.locator('#pb-sync-quick').wait_for(state='visible');pg.locator('#pb-sync-quick').click()
  pg.locator('#pb-cloud-pass').fill('QA encrypted cloud phrase 270');pg.locator('#pb-cloud-confirm').fill('QA encrypted cloud phrase 270');pg.locator('#pb-cloud-remember').check();pg.locator('#pb-cloud-submit').click()
  pg.wait_for_function("JSON.parse(localStorage.getItem('qa-named-cloud')||'null')?.envelope?.alg==='AES-256-GCM'",timeout=30000)
  pg.wait_for_function("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).secureRevision===1",timeout=30000)
  assert not pg.evaluate("localStorage.getItem('qa-named-cloud').includes('سؤال')")
  expect(pg.locator('#pb-sync-summary')).to_contain_text('آخر نسخة سحابية مؤكدة: 1');assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:bank-session:v2')).kind")== 'named'
  assert not pg.evaluate("Object.keys(localStorage).some(k=>localStorage.getItem(k).includes('QA example 123')||localStorage.getItem(k).includes('QA encrypted cloud phrase 270'))")
  pg.locator('#pb-sync-quick').click();expect(pg.locator('#pb-status')).to_contain_text('تم تأكيد النسخة المشفرة',timeout=30000)
  assert pg.evaluate("JSON.parse(localStorage.getItem('qa-named-cloud')).revision")==1
  pg.locator('#pb-cloud-forget').click();pg.locator('#pb-sync-quick').click();expect(pg.locator('#pb-cloud-pass')).to_be_visible();pg.locator('#pb-cloud-back').click()
  pg.locator('#pb-account').click();pg.locator('#pb-named-change').click();pg.locator('#pb-named-user').fill('علي_١٢٣');pg.locator('#pb-named-secret').fill('QA example 123');pg.locator('#pb-named-next').fill('QA changed 456');pg.locator('#pb-named-confirm').fill('QA changed 456');pg.locator('#pb-named-submit').click()
  expect(pg.locator('#pb-status')).to_contain_text('تم تغيير كلمة السر')
  if not pg.locator('#pb-logout').is_visible():pg.locator('#pb-account').click()
  pg.on('dialog',lambda d:d.accept());pg.locator('#pb-logout').click();expect(pg.locator('[data-pb-id]')).to_have_count(0)
  assert pg.evaluate("localStorage.getItem('majlis:bank-session:v2')===null")
  assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).questions.length") == 1
  pg.reload();pg.locator('#offline-personal-bank').click();expect(pg.locator('[data-pb-id]')).to_have_count(0)
  if not pg.locator('#pb-named-login').is_visible():pg.locator('#pb-account').click()
  pg.locator('#pb-named-login').click();pg.locator('#pb-named-user').fill('علي_١٢٣');pg.locator('#pb-named-secret').fill('QA example 123');pg.locator('#pb-named-submit').click()
  expect(pg.locator('#pb-status')).to_contain_text('غير صحيحة')
  pg.locator('#pb-named-secret').fill('QA changed 456');pg.locator('#pb-named-submit').click()
  expect(pg.locator('[data-pb-id]')).to_have_count(1)
  # Simulate a fresh device by discarding only the test's local bank/session; mock cloud remains.
  if not pg.locator('#pb-logout').is_visible():pg.locator('#pb-account').click()
  pg.locator('#pb-logout').click();expect(pg.locator('[data-pb-id]')).to_have_count(0)
  pg.evaluate("localStorage.removeItem('majlis:personal-bank:v1')");pg.reload();pg.locator('#offline-personal-bank').click();pg.locator('#pb-account').click();pg.locator('#pb-named-login').click()
  pg.locator('#pb-named-user').fill('علي_١٢٣');pg.locator('#pb-named-secret').fill('QA changed 456');pg.locator('#pb-named-submit').click();pg.locator('#pb-sync-quick').wait_for(state='visible');pg.locator('#pb-sync-quick').click()
  pg.locator('#pb-cloud-pass').fill('QA encrypted cloud phrase 270');pg.locator('#pb-cloud-confirm').fill('QA encrypted cloud phrase 270');pg.locator('#pb-cloud-submit').click();expect(pg.locator('[data-pb-id]')).to_have_count(1,timeout=30000)
  expect(pg.locator('#pb-status')).to_contain_text('تم استعادة النسخة المشفرة');assert not errors,errors
  print('PASS named registration validation, Arabic name, local bank retained, encrypted cloud write mock, password change, old password rejection and recovery by name')
  b.close()
finally:server.shutdown();server.server_close()
