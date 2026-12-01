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

  # Front-door actions are visible before the bank is opened.
  expect(pg.locator('#entry-login')).to_be_visible();expect(pg.locator('#entry-create')).to_be_visible()
  expect(pg.locator('#pair-form')).to_be_visible();expect(pg.locator('#entry-desk')).not_to_be_visible()
  pg.locator('#entry-create').click();expect(pg.locator('#pb-named-user')).to_be_visible()
  pg.locator('#pb-named-user').fill('اختبار_المكتب');pg.locator('#pb-named-secret').fill('QA front door 123');pg.locator('#pb-named-confirm').fill('QA front door 123');pg.locator('#pb-named-submit').click()
  expect(pg.locator('#pb-desk-new')).to_be_visible(timeout=30000)
  pg.locator('#pb-desk-close').click();expect(pg.locator('#entry-desk')).to_be_visible()
  expect(pg.locator('#entry-auth')).not_to_be_visible()
  pg.locator('#entry-new').click();expect(pg.locator('#pb-text')).to_be_visible()
  pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('سؤال المكتب الأول');pg.locator('#pb-save').click()
  pg.locator('#pb-close-top').click();expect(pg.locator('#entry-question-count')).to_have_text('1')
  pg.locator('#entry-folders').click();expect(pg.locator('#pb-folders-host')).to_be_visible()
  pg.locator('#pb-folder-new').click();pg.locator('#pb-folder-name').fill('علوم');pg.locator('#pb-folder-confirm').click()
  pg.locator('#pb-close-top').click();expect(pg.locator('#entry-folder-count')).to_have_text('1')
  pg.locator('#entry-new').click();pg.locator('#pb-text').fill('مسودة محفوظة');pg.locator('#pb-cancel').click();pg.locator('#pb-close-top').click()
  expect(pg.locator('#entry-draft-count')).to_have_text('1');pg.locator('#entry-drafts').click();expect(pg.locator('#pb-draft-list')).to_be_visible()
  pg.locator('#pb-drafts-back').click();pg.locator('#pb-close-top').click()
  # Auto sync is explicitly opted in, never stores the cloud phrase.
  pg.locator('#entry-sync').click();pg.locator('#pb-cloud-pass').fill('QA encrypted front door phrase');pg.locator('#pb-cloud-confirm').fill('QA encrypted front door phrase')
  pg.locator('#pb-cloud-auto').check();pg.locator('#pb-cloud-submit').click()
  expect(pg.locator('#pb-sync-summary')).to_contain_text('آخر نسخة سحابية مؤكدة: 1',timeout=30000)
  def stored():
   return {v['name']:v['value'] for origin in c.storage_state()['origins'] if origin['origin']==f'http://127.0.0.1:{server.server_port}' for v in origin['localStorage']}
  assert json.loads(stored()['majlis:personal-bank:v1'])['secureRevision']==1
  assert json.loads(stored()['qa-named-cloud'])['revision']==1
  expect(pg.locator('#pb-sync-summary')).to_contain_text('المزامنة التلقائية')
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('سؤال المكتب الثاني');pg.locator('#pb-save').click()
  expect(pg.locator('#pb-sync-summary')).to_contain_text('آخر نسخة سحابية مؤكدة: 2',timeout=30000)
  assert json.loads(stored()['majlis:personal-bank:v1'])['secureRevision']==2
  assert json.loads(stored()['qa-named-cloud'])['revision']==2
  pg.locator('#pb-close-top').click();expect(pg.locator('#entry-question-count')).to_have_text('2')
  assert not any('QA encrypted front door phrase' in v or 'QA front door 123' in v for v in stored().values())
  pg.reload();expect(pg.locator('#entry-desk')).to_be_visible();expect(pg.locator('#entry-question-count')).to_have_text('2')
  pg.locator('#entry-manage').click();expect(pg.locator('#pb-logout')).to_be_visible()
  pg.on('dialog',lambda d:d.accept());pg.locator('#pb-logout').click();expect(pg.locator('[data-pb-id]')).to_have_count(0)
  pg.locator('#pb-close').click();expect(pg.locator('#entry-login')).to_be_visible();expect(pg.locator('#entry-desk')).not_to_be_visible()
  pg.locator('#entry-login').click();pg.locator('#pb-named-user').fill('اختبار_المكتب');pg.locator('#pb-named-secret').fill('QA front door 123');pg.locator('#pb-named-submit').click()
  expect(pg.locator('#pb-desk-new')).to_be_visible(timeout=30000);pg.locator('#pb-desk-close').click()
  expect(pg.locator('#entry-question-count')).to_have_text('2')
  for width in [320,390,430,744]:
   pg.set_viewport_size({'width':width,'height':844})
   assert pg.locator('html').evaluate('(element) => element.scrollWidth <= window.innerWidth'),width
  assert not errors,errors
  print('PASS front door account creation and login, direct desk routes, folder and draft counts, opt-in autosync, session restore, no secret persistence, guest pairing reachable')
  b.close()
finally:server.shutdown();server.server_close()
