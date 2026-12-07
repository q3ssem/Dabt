import sys,json,time,random,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
engine=sys.argv[1];out=Path('/tmp/crystal-stress')/engine;out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',8765),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:8765';app=origin+'/03_APPLICATION/index.html'
routes=json.loads(Path('03_APPLICATION/content/routes.json').read_text());public=[x for x in routes['puzzles'] if x['visibility']=='normal'];hidden=[x for x in routes['puzzles'] if x['visibility']!='normal']
results=[];errors=[];warnings=[]
def record(name,ok,detail=None):
 row={'name':name,'status':'PASS' if ok else 'FAIL','detail':detail};results.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
def check(name,fn):
 try:record(name,True,fn())
 except Exception as e:record(name,False,str(e)[:1200])
def attach(ctx):
 page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda e:warnings.append(e.text[:500]) if e.type=='error' else None);return page
def go(page,route,view=None):
 page.evaluate("(h)=>location.hash=h",route)
 page.wait_for_function("v=>document.querySelector('#screen')?.dataset.crPage===v",arg=view or route.split('/')[0],timeout=10000)
def home(page):
 go(page,'home');page.wait_for_function("!document.querySelector('.puzzle-runtime')",timeout=5000)
def screenshot(page,name):
 page.screenshot(path=str(out/(name+'.png')),scale='css',animations='disabled')
def geometry(page):
 return page.evaluate("""()=>{const n=document.querySelector('nav[aria-label="التنقل الرئيسي"]'),b=n?[...n.querySelectorAll(':scope>button')]:[];return {viewport:innerWidth,width:document.documentElement.scrollWidth,navRows:new Set(b.map(x=>Math.round(x.getBoundingClientRect().top))).size,navHeight:n?.getBoundingClientRect().height,buttons:b.map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height,overflow:x.scrollWidth>x.clientWidth+1}))}}""")
def mount(page,pid):
 go(page,'puzzle/'+pid,'puzzle')
 page.wait_for_function("""()=>{const host=document.querySelector('.puzzle-runtime');return !!host?.shadowRoot&&host.shadowRoot.children.length>1}""",timeout=16000)
 # Wait two animation frames and ensure the same route and one live host; this is mount smoke, not puzzle solving.
 page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
 assert page.evaluate("()=>document.querySelectorAll('.puzzle-runtime').length") == 1
 assert page.evaluate("()=>!document.querySelector('.runtime-mount')?.textContent.includes('تعذر فتح اللغز')")
def ctx_for(b,w=430,h=932,sw='block'):
 return b.new_context(viewport={'width':w,'height':h},device_scale_factor=3,has_touch=True,is_mobile=True,service_workers=sw)
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch()
  ctx=ctx_for(b);page=attach(ctx);page.goto(app+'#home');page.locator('.cr-hero').wait_for()
  for route in ['home','campaign','library','progress','settings','side','journal']:
   def screen(route=route):
    go(page,route);g=geometry(page);assert g['width']<=g['viewport']+1,g;assert g['navRows']==1,g;assert all(x['h']>=44 and x['w']>=44 and not x['overflow'] for x in g['buttons']),g;screenshot(page,route);return g
   check('screen_'+route,screen)
  def section_icons():
   go(page,'library');cards=page.locator('#screen>.grid>.cr-card');assert cards.count()==6
   paths=cards.evaluate_all("(a)=>a.map(x=>x.querySelector('svg path')?.getAttribute('d'))");assert len(set(paths))==6,paths
   assert page.locator('.cr-search-box>.cr-icon').count()==1
   search=page.locator('input[type=search]');search.fill('القفل');assert page.locator('.search-item').count()>0;search.fill('zzzzqqqq');assert page.locator('.search-item').count()==0;search.fill('')
   return {'distinct':len(set(paths))}
  check('V08_catalog_search',section_icons)
  def campaign_arrow():
   go(page,'campaign');assert page.locator('.cr-chapter-arrow path').first.get_attribute('d')=='M15 5 8 12l7 7'
   assert 'تنتظر اعتماد المحركات' not in page.locator('#screen').inner_text()
  check('V06_campaign',campaign_arrow)
  for item in hidden:
   def deny(item=item):
    home(page);page.evaluate("(id)=>location.hash='puzzle/'+id",item['id']);page.wait_for_timeout(80);assert page.locator('#screen').get_attribute('data-cr-page')=='home';assert page.locator('.puzzle-runtime').count()==0
   check('hidden_'+item['id'],deny)
  for item in public:
   def open_close(item=item):
    start=time.monotonic();mount(page,item['id']);ms=round((time.monotonic()-start)*1000)
    if item['id']=='pz_aring':screenshot(page,'aring_runtime')
    home(page);return {'mount_ms':ms,'closed':True}
   check('mount_'+item['id'],open_close)
   # reset to a known clean screen after a failed case as well
   try:home(page)
   except Exception:page.goto(app+'#home');page.locator('.cr-hero').wait_for()
  def rapid():
   ids=[x['id'] for x in public];seq=random.Random(20261207).choices(ids,k=80)
   for i,id in enumerate(seq):
    page.evaluate("(id)=>location.hash='puzzle/'+id",id)
    page.wait_for_timeout(25 if i%2 else 60)
    page.evaluate("()=>location.hash='home'")
    page.wait_for_timeout(25)
   home(page);page.wait_for_timeout(1000);assert page.locator('.puzzle-runtime').count()==0;assert page.locator('.cr-hero').is_visible();return {'switches':160}
  check('rapid_routes_160',rapid)
  if engine=='chromium':
   def resource():
    # Warm the same two modules; use JS primitives only, no locators/handles during cycle.
    cdp=ctx.new_cdp_session(page)
    js="""async ({ids,cycles})=>{const pause=ms=>new Promise(r=>setTimeout(r,ms));const until=async f=>{for(let i=0;i<800;i++){if(f())return;await pause(20)}throw Error('route timeout')};window.__refs??=[];for(let i=0;i<cycles;i++){for(const id of ids){location.hash='puzzle/'+id;await until(()=>document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1);await pause(80);window.__refs.push(new WeakRef(document.querySelector('.puzzle-runtime')));location.hash='home';await until(()=>document.querySelector('.cr-hero')&&!document.querySelector('.puzzle-runtime'))}}}"""
    args={'ids':['pz_rush','pz_aring'],'cycles':2};page.evaluate(js,args)
    def sample():
     for _ in range(3):cdp.send('HeapProfiler.collectGarbage');page.wait_for_timeout(150)
     d=cdp.send('Memory.getDOMCounters');d.update(cdp.send('Runtime.getHeapUsage'));d['alive']=page.evaluate("()=>window.__refs.filter(r=>r.deref()).length");return d
    baseline=sample();stages=[]
    for n in range(3):
     page.evaluate(js,{'ids':args['ids'],'cycles':16});stages.append(sample())
    print('RESOURCE '+json.dumps({'baseline':baseline,'stages':stages}),flush=True)
    assert stages[-1]['alive']==0,stages[-1];assert stages[-1]['nodes']<=baseline['nodes']+20 and stages[-1]['jsEventListeners']<=baseline['jsEventListeners']+10,stages[-1]
    return {'cycles':96,'baseline':baseline,'stages':stages}
   check('resource_warm_96',resource)
  ctx.close()
  for width,height in [(320,568),(430,932),(932,430)]:
   c=ctx_for(b,width,height);q=attach(c);q.goto(app+'#settings');q.locator('.cr-type-preview').wait_for()
   q.get_by_label('أكبر',exact=True).check()
   for route in ['settings','home','library','campaign','progress']:
    def layout(route=route):
     go(q,route);g=geometry(q);assert g['width']<=g['viewport']+1,g;assert g['navRows']==1,g;assert all(x['h']>=44 and x['w']>=44 and not x['overflow'] for x in g['buttons']),g
     if width==430:screenshot(q,route+'_large')
     return g
    check('large_'+str(width)+'_'+route,layout)
   c.close()
  c=ctx_for(b);q=attach(c)
  for name,path,selector in [('landing','/index.html','.tile'),('brain','/NEUROGENESIS/index.html','.game[data-game]'),('sea','/SEVEN_SEAS/07_LAB/seven-seas-host/index.html','#catalog details'),('athran','/ATHRAN/regenesis/index.html','#stations button')]:
   def world(name=name,path=path,selector=selector):
    q.goto(origin+path);q.locator(selector).first.wait_for();q.wait_for_timeout(150)
    assert q.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    if name=='brain':assert q.locator('.game[data-game]').count()==16 and q.locator('.game.research').count()==3;assert 'MINDLAB VI' in q.locator('header').inner_text()
    if name=='sea':assert q.locator('#catalog details').count()==7;assert q.locator('#catalog summary .cr-icon').count()==14;assert 'بحر البحر الأخير' not in q.locator('#catalog').inner_text()
    if name=='athran':assert not any(x in q.locator('#stations').inner_text() for x in ['ml10_','HOLD']);assert q.locator('#stations button:enabled').count()==23
    screenshot(q,name);return {'catalog_items':q.locator(selector).count()}
   check('world_'+name,world)
  c.close()
  # Fresh R06 worker installs all declared shell paths and supports actual offline navigation.
  c=ctx_for(b,sw='allow');q=attach(c)
  def offline():
   q.goto(app+'#home');q.locator('.cr-hero').wait_for()
   version='mindlab6-sw-crystal-r06';shell=json.loads(Path('sw.js').read_text().split('const SHELL=',1)[1].split(';',1)[0]);required={'/' if x=='./' else '/'+x[2:] for x in shell}
   q.wait_for_function("""async v=>navigator.serviceWorker.controller?.state==='activated'&&(await caches.keys()).includes(v)""",arg=version,timeout=35000)
   keys=q.evaluate("async v=>(await(await caches.open(v)).keys()).map(x=>new URL(x.url).pathname)",version);assert required<=set(keys),sorted(required-set(keys))
   server.shutdown();server.server_close();c.set_offline(True)
   try:q.goto(app+'?r06offline=1#settings',timeout=12000);q.locator('.cr-type-preview').wait_for(timeout=10000);return {'required':len(required),'offline':True}
   except Exception as e:
    if engine=='webkit' and 'WebKit encountered an internal error' in str(e):results.append({'name':'webkit_real_offline','status':'BLOCKED','detail':str(e)[:400]});return {'required':len(required),'offline':None}
    raise
  check('R06_service_worker_fresh_install',offline)
  c.close();b.close()
finally:
 (out/'results.json').write_text(json.dumps({'revision':'dccb8588ff9aea11837354f0c8daf279eadde666','engine':engine,'results':results,'pageerrors':errors,'console_errors':warnings},ensure_ascii=False,indent=2))
 server.shutdown();server.server_close()
print('SUMMARY '+json.dumps({'pass':sum(x['status']=='PASS' for x in results),'fail':sum(x['status']=='FAIL' for x in results),'blocked':sum(x['status']=='BLOCKED' for x in results),'pageerrors':errors[:20],'console_errors':warnings[:20]},ensure_ascii=False),flush=True)
sys.exit(1 if any(x['status']=='FAIL' for x in results) or errors else 0)
