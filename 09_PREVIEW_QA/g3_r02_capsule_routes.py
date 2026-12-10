import sys,json,time,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8960 if engine=='chromium' else 8961;base=f'http://127.0.0.1:{port}/'
ids=json.loads(re.search(r'__ML_CLASSIC_IDS=Object\.freeze\((\[.*?\])\)',Path('NEUROGENESIS/classic-play.html').read_text())[1])+['tol']
if len(sys.argv)>2:ids=sys.argv[2:]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.4)
rows=[];out=Path('/tmp/g3r02-'+engine+'.json')
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch();ctx=b.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True);pg=ctx.new_page();pg.goto(base+'NEUROGENESIS/index.html')
  fixture=pg.evaluate("()=>{let s=JSON.stringify({hist:[],g:{},sentinel:'G3-R02'});localStorage.setItem('miran:v2',s);return s}")
  for id in ids:
   pg=ctx.new_page();errors=[];requests=set();pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('request',lambda req:requests.add(req.url) if req.resource_type=='script' else None)
   r={'id':id,'pass':False};t=time.monotonic()
   try:
    pg.goto(base+'NEUROGENESIS/classic-play.html?game='+id);expect(pg.locator('html')).to_have_attribute('data-classic-ready',id,timeout=22000)
    frame=pg.frame_locator('#capsule');expect(frame.locator('#go')).to_be_visible();assert frame.locator('nav.tabs').count()==0
    assert pg.locator('#capsule').count()==1 and pg.locator('#go').count()==0
    r['readyMs']=round((time.monotonic()-t)*1000);r['scripts']=len(requests)
    frame.locator('#quit').click();pg.wait_for_url('**/NEUROGENESIS/index.html#family-classic',timeout=10000)
    assert pg.locator('iframe#capsule').count()==0
    assert pg.evaluate("localStorage.getItem('miran:v2')")==fixture
    r['pass']=not errors;r['exact']=True
   except Exception as e:r['error']=str(e)[:300]
   r['errors']=errors;rows.append(r);out.write_text(json.dumps(rows));print(engine,r,flush=True);pg.close()
  b.close()
finally:server.terminate();server.wait()
