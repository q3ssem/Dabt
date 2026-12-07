import sys,json,time,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
engine,build=sys.argv[1:3];out=Path('/tmp/crystal-clean-evidence')/engine;out.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen([sys.executable,'09_PREVIEW_QA/rewrite_server.py',build,'8765'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
origin='http://127.0.0.1:8765';app=origin+'/03_APPLICATION/index.html';errors=[];results=[]
def check(name,fn):
 try: row={'name':name,'status':'PASS','detail':fn()}
 except Exception as e:row={'name':name,'status':'FAIL','detail':str(e)[:1200]}
 results.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
def ctx_for(b,w=430,h=932,sw='block'):
 c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers=sw)
 q=c.new_page();q.on('pageerror',lambda e:errors.append(str(e)));return c,q
def go(q,r):
 q.evaluate("(h)=>location.hash=h",r);q.wait_for_function("v=>document.querySelector('#screen')?.dataset.crPage===v",arg=r.split('/')[0],timeout=15000)
def shot(q,n):q.screenshot(path=str(out/(n+'.png')),scale='css',animations='disabled')
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch()
  c,q=ctx_for(b);q.goto(app+'#home');q.locator('.cr-hero').wait_for()
  def tree():
   go(q,'puzzle/pz_aring');host=q.locator('.puzzle-runtime[data-target="018"]');hero=host.locator('.intro>.hero');earlier=host.locator('#earlier');later=host.locator('#later');slider=host.locator('#move')
   later.locator('svg path').wait_for(timeout=15000)
   assert hero.count()==1 and not hero.is_visible()
   assert earlier.locator('path').get_attribute('d')=='M9 5 16 12 9 19'
   assert later.locator('path').get_attribute('d')=='M15 5 8 12l7 7'
   assert earlier.get_attribute('aria-label')=='حلقة أسبق' and later.get_attribute('aria-label')=='حلقة أحدث'
   start=int(slider.input_value());assert start==0
   assert earlier.is_disabled()
   later.click();assert int(slider.input_value())==start+1
   earlier.click();assert int(slider.input_value())==start
   later.click();later.click();assert int(slider.input_value())==start+2
   host.locator('[data-sample="1"]').click();assert host.locator('[data-sample="1"]').get_attribute('aria-pressed')=='true'
   host.locator('[data-sample="0"]').click();assert int(slider.input_value())==start+2
   shot(q,'tree_final');go(q,'home');assert q.locator('.puzzle-runtime').count()==0
   go(q,'puzzle/pz_aring');q.locator('.puzzle-runtime #later svg').wait_for(timeout=15000);assert not q.locator('.puzzle-runtime .intro>.hero').is_visible()
   go(q,'home');return {'portrait_hidden':True,'arrow_directions_verified':True,'earlier_later_actions':True,'sample_switch':True,'remount':True}
  check('V05_tree_visual_and_controls',tree)
  for r in ['home','campaign','library','progress','settings','side','journal']:
   def screen(r=r):
    go(q,r);g=q.evaluate("""()=>{const bs=[...document.querySelectorAll('nav>button')];return {width:innerWidth,scroll:document.documentElement.scrollWidth,rows:new Set(bs.map(x=>Math.round(x.getBoundingClientRect().top))).size,buttons:bs.map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height}))}}""");assert g['scroll']<=g['width']+1 and g['rows']==1 and all(x['w']>=44 and x['h']>=44 for x in g['buttons']),g;shot(q,r);return g
   check('screen_'+r,screen)
  c.close()
  for w,h in [(320,568),(430,932),(932,430)]:
   c,q=ctx_for(b,w,h);q.goto(app+'#settings');q.locator('.cr-type-preview').wait_for();q.get_by_label('أكبر',exact=True).check()
   def large():
    g=q.evaluate("""()=>{const bs=[...document.querySelectorAll('nav>button')];return {width:innerWidth,scroll:document.documentElement.scrollWidth,rows:new Set(bs.map(x=>Math.round(x.getBoundingClientRect().top))).size,buttons:bs.map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height,overflow:x.scrollWidth>x.clientWidth+1}))}}""")
    assert g['scroll']<=g['width']+1 and g['rows']==1 and all(x['w']>=44 and x['h']>=44 and not x['overflow'] for x in g['buttons']),g
    shot(q,'settings_large_'+str(w));return g
   check('large_'+str(w),large);c.close()
  c,q=ctx_for(b)
  for name,path,sel in [('landing','/index.html','.tile'),('brain','/NEUROGENESIS/index.html','.game[data-game]'),('sea','/SEVEN_SEAS/07_LAB/seven-seas-host/index.html','#catalog details'),('athran','/ATHRAN/regenesis/index.html','#stations button')]:
   def world(name=name,path=path,sel=sel):
    q.goto(origin+path);q.locator(sel).first.wait_for();assert q.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    if name=='brain':assert q.locator('.game[data-game]').count()==16 and q.locator('.game img').count()==0
    shot(q,name);return {'items':q.locator(sel).count()}
   check('world_'+name,world)
  c.close()
  c,q=ctx_for(b,sw='allow')
  def cache():
   q.goto(app+'#home');q.locator('.cr-hero').wait_for()
   version='mindlab6-sw-crystal-r06-1';shell=json.loads((Path(build)/'sw.js').read_text().split('const SHELL=',1)[1].split(';',1)[0]);paths=['/' if x=='./' else '/'+x[2:] for x in shell]
   q.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=30000)
   q.wait_for_function("""async ({v,paths})=>{if(!(await caches.keys()).includes(v))return false;const c=await caches.open(v);const a=new Set((await c.keys()).map(r=>new URL(r.url).pathname));return paths.every(p=>a.has(p))}""",arg={'v':version,'paths':paths},timeout=30000)
   return {'required':len(paths),'all_cached':True}
  check('build_cache',cache);c.close();b.close()
finally:
 server.terminate();server.wait();(out/'results.json').write_text(json.dumps({'revision':'4ec0505d80eb7d8649ad1278da808d1ad0863218','engine':engine,'results':results,'pageerrors':errors},ensure_ascii=False,indent=2))
print('SUMMARY '+json.dumps({'pass':sum(x['status']=='PASS' for x in results),'fail':sum(x['status']=='FAIL' for x in results),'errors':errors}),flush=True)
sys.exit(1 if errors or any(x['status']=='FAIL' for x in results) else 0)
