import os,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':390,'height':844})
  c.add_init_script("""(()=>{const owner='qa-upgrade-owner',code='0123456789abcdef0123456789abcdef',K='majlis:bank-session:v2';if(!localStorage.getItem(K))localStorage.setItem(K,JSON.stringify({id:owner,token:'qa-access',refresh:'qa-refresh',expires:Date.now()+3600000,kind:'legacy'}));const f=fetch.bind(window);let upgraded=false,alias='',secret='';window.__upgradeCalls=0;window.fetch=async(url,o={})=>{if(typeof url!=='string'||!url.startsWith('https://prylddivpvcsyfsqoifv.supabase.co/'))return f(url,o);const path=new URL(url).pathname,v=o.body?JSON.parse(o.body):{},reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});if(path.endsWith('/majlis-upgrade-account')){window.__upgradeCalls++;if(v.code!==code)return reply({},403);upgraded=true;alias=await MajlisNamedAccount.alias(v.username);secret=v.password;return reply({upgraded:true,owner})}if(path.endsWith('/token')){if(!upgraded||v.email!==alias||v.password!==secret)return reply({},400);return reply({access_token:'qa-new',refresh_token:'qa-new-refresh',expires_in:3600,user:{id:owner,email:alias}})}if(path.endsWith('/majlis_encrypted_banks'))return reply([]);if(path.endsWith('/logout'))return reply({});return reply({},404)}})()""")
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html');pg.locator('#offline-personal-bank').click()
  pg.locator('#pb-account').click();pg.locator('#pb-upgrade-account').click()
  pg.locator('#pb-upgrade-code').fill('0123456789abcdef0123456789abcdef');pg.locator('#pb-upgrade-user').fill('qa_upgrade');pg.locator('#pb-upgrade-secret').fill('QA test sample 123');pg.locator('#pb-upgrade-confirm').fill('QA test sample 123')
  pg.locator('#pb-upgrade-submit').click();expect(pg.locator('#pb-status')).to_contain_text('أكد حفظ');assert pg.evaluate('window.__upgradeCalls')==0
  pg.locator('#pb-upgrade-ack').check();pg.locator('#pb-upgrade-submit').click();expect(pg.locator('#pb-status')).to_contain_text('تمت ترقية الحساب نفسه')
  assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:bank-session:v2')).id")=='qa-upgrade-owner'
  assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:bank-session:v2')).kind")=='named'
  if not pg.locator('#pb-named-change').is_visible():pg.locator('#pb-account').click()
  expect(pg.locator('#pb-named-change')).to_be_visible();assert pg.locator('#pb-upgrade-account').count()==0
  assert not pg.evaluate("Object.keys(localStorage).some(k=>localStorage.getItem(k).includes('QA test sample 123'))")
  assert not errors,errors
  print('PASS explicit upgrade confirmation, same owner, changed login mode, no raw password persistence')
  b.close()
finally:server.shutdown();server.server_close()
