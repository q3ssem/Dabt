import os,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':320,'height':568})
  c.route('https://fonts.googleapis.com/**',lambda r:r.abort());c.route('https://fonts.gstatic.com/**',lambda r:r.abort())
  state={'enabled':False,'alias':'','show_presence':False,'questions':0,'folders':0}
  requests=[]
  def pulse(route):
   req=route.request;data=req.post_data_json or {};requests.append((req.url,data))
   if req.url.endswith('/majlis_pulse_update'):
    if data['p_action']=='enable':state.update(enabled=True,alias=data['p_alias'],show_presence=data['p_presence'],questions=data['p_questions'],folders=data['p_folders'])
    if data['p_action']=='disable':state.update(enabled=False,alias='',show_presence=False,questions=0,folders=0)
    route.fulfill(json=state);return
   on=state['enabled'] and state['show_presence'];n=int(state['enabled'])
   route.fulfill(json={'registered':4,'participants':n,'authors':n,'questions':state['questions'],'folders':state['folders'],'week':0,'active_today':int(on),'online':int(on),'writing':0,'online_members':[{'alias':state['alias'],'activity':'library'}] if on else [],'leaderboards':{'all':[{'alias':state['alias'],'count':state['questions']}] if n and state['questions'] else [],'week':[],'month':[]}})
  c.route('https://prylddivpvcsyfsqoifv.supabase.co/rest/v1/rpc/majlis_pulse_*',pulse)
  # A local fixture account, never contacts real Auth. No password or encryption phrase.
  c.add_init_script("""(()=>{localStorage.setItem('majlis:bank-session:v2',JSON.stringify({id:'qa-owner',token:'qa-token',refresh:'qa-refresh',expires:Date.now()+3600000,kind:'named'}));localStorage.setItem('majlis:personal-bank:v1',JSON.stringify({name:'Private name',owner:'qa-owner',revision:0,base:[],questions:[{id:'pb_11111111111111111111111111111111',t:'PRIVATE QUESTION',k:'mc',tf:true,o:['صح','خطأ'],a:0,s:20,studio:{folder:'Private folder',updatedAt:Date.now()}}],folders:[],drafts:[],secureRevision:0,secureDigest:''}))})()""")
  pg=c.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html');expect(pg.locator('#pulse-open')).to_be_visible()
  pg.locator('#pulse-open').click();expect(pg.locator('#pulse-board')).to_contain_text('الحسابات المسجلة')
  pg.locator('#pulse-settings').click();expect(pg.locator('#pb-pulse-save')).to_be_enabled()
  pg.locator('#pb-pulse-alias').fill('كاتب الاختبار');pg.locator('#pb-pulse-save').click();expect(pg.locator('#pb-pulse-status')).to_contain_text('وافق')
  pg.locator('#pb-pulse-consent').check();pg.locator('#pb-pulse-presence').check();pg.locator('#pb-pulse-save').click();expect(pg.locator('#pb-pulse-status')).to_contain_text('تم حفظ المشاركة')
  pg.locator('#pb-pulse-back').click();expect(pg.locator('#pulse-board')).to_contain_text('كاتب الاختبار');expect(pg.locator('#pulse-count')).to_have_text('1')
  pg.locator('[data-pulse-mode="week"]').click();expect(pg.locator('#pulse-board')).to_contain_text('لا توجد نتائج معلنة')
  pg.locator('#pulse-settings').click();expect(pg.locator('#pb-pulse-disable')).to_be_enabled();pg.locator('#pb-pulse-disable').click();expect(pg.locator('#pb-pulse-status')).to_contain_text('تم إلغاء المشاركة')
  pg.locator('#pb-pulse-back').click();expect(pg.locator('#pulse-count')).to_have_text('0');expect(pg.locator('#pulse-board')).not_to_contain_text('كاتب الاختبار')
  assert not any('PRIVATE QUESTION' in json.dumps(d) or 'Private folder' in json.dumps(d) or 'Private name' in json.dumps(d) for _,d in requests)
  assert not errors,errors
  print('PASS Pulse icon, opt-in, public board, hide/remove participation, metadata only')
  b.close()
finally:server.shutdown();server.server_close()
