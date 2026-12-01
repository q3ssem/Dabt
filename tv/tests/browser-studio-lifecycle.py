import os,functools,http.server,threading,time,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(bypass_csp=True,viewport={'width':390,'height':844})
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  c.add_init_script("""(()=>{const f=fetch.bind(window);const owner='qa-owner';localStorage.setItem('majlis:bank-session:v2',JSON.stringify({id:owner,token:'fake',refresh:'fake',expires:Date.now()+3600000}));window.__getCalls=0;window.__writeCalls=0;window.__fail=false;window.__hold=false;window.__release=null;window.fetch=async(url,o)=>{if(typeof url!=='string'||!url.startsWith('https://prylddivpvcsyfsqoifv.supabase.co/'))return f(url,o);let path=new URL(url).pathname;let row=JSON.parse(localStorage.getItem('qa-row')||'null');if(path.endsWith('/logout'))return new Response('{}');if(window.__fail)return new Response('{}',{status:401});if(path.endsWith('/majlis_encrypted_banks')){if(o.method==='GET'){window.__getCalls++;if(window.__hold)await new Promise(r=>window.__release=r);return new Response(JSON.stringify(row?[row]:[]))}window.__writeCalls++;let q=JSON.parse(o.body);if(!q.envelope||q.revision!==(row?row.revision+1:1))return new Response('[]',{status:409});row={revision:q.revision,envelope:q.envelope};localStorage.setItem('qa-row',JSON.stringify(row));return new Response(JSON.stringify([row]))}return new Response(JSON.stringify({access_token:'new',refresh_token:'new',expires_in:3600,user:{id:owner}}))}})()""")
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html');pg.locator('#offline-personal-bank').click()
  pg.locator('#pb-account').click();pg.locator('#pb-name').fill('كاتب');pg.locator('#pb-name-save').click();pg.locator('#pb-account').click()
  def sync():
   pg.locator('#pb-sync-quick').click();pg.locator('#pb-cloud-pass').fill('QA encrypted lifecycle phrase');pg.locator('#pb-cloud-confirm').fill('QA encrypted lifecycle phrase');pg.locator('#pb-cloud-submit').click()
  sync();pg.wait_for_function("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).secureRevision===1",timeout=30000)
  pg.locator('#pb-new').click();pg.locator('#pb-type').select_option('tf');pg.locator('#pb-text').fill('سؤال اختبار الاستئناف');pg.locator('#pb-save-next').click();pg.locator('#pb-cancel').click()
  sync();pg.wait_for_function("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).secureRevision===2",timeout=30000)
  pg.evaluate('window.__hold=true');sync();pg.wait_for_function('!!window.__release')
  pg.keyboard.press('Escape');assert not pg.locator('#modal').is_visible()
  pg.evaluate('window.__hold=false;window.__release()');pg.wait_for_timeout(2500)
  assert not pg.locator('#modal').is_visible(),'late response reopened modal'
  pg.locator('#offline-personal-bank').click();pg.evaluate('window.__fail=true');sync()
  pg.wait_for_function("document.querySelector('#pb-recovery')!==null")
  assert pg.locator('#pb-status').inner_text().startswith('انتهت الجلسة')
  assert pg.locator('[data-pb-id]').count()==0
  assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).questions.length")==1
  assert not errors,errors
  print('PASS save-next return sync, dismissed modal not reopened, expired session recovery, local data preserved')
  b.close()
finally:server.shutdown();server.server_close()
