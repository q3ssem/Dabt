import sys,json,time,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8960 if engine=='chromium' else 8961;base=f'http://127.0.0.1:{port}/'
ids=json.loads(re.search(r'__ML_CLASSIC_IDS=Object\.freeze\((\[.*?\])\)',Path('NEUROGENESIS/classic-play.html').read_text())[1])
if len(sys.argv)>2:ids=sys.argv[2:]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.4)
rows=[];out=Path('/tmp/g3r03b2-'+engine+'.json')
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch();ctx=b.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True);pg=ctx.new_page();pg.goto(base+'NEUROGENESIS/index.html')
  fixture=pg.evaluate("()=>{let s=JSON.stringify({hist:[],g:{},sentinel:'G3-R02'});localStorage.setItem('miran:v2',s);return s}")
  # Inspect the actual initialized registry; do not expose hidden puzzle/child entries.
  init_errors=[];pg.on('pageerror',lambda e:init_errors.append(str(e)));pg.goto(base+'NEUROGENESIS/classic-play.html?game=dual');expect(pg.locator('html')).to_have_attribute('data-classic-ready','dual',timeout=22000)
  f=pg.frame_locator('#capsule');registry=f.locator('html').evaluate("()=>G.map(g=>({id:g.id,hidden:!!g.hidden,puz:!!g.puz,kid:!!g.kid}))")
  retired={'tol','pz_scale','pz_lights','pz_soko','pz_stroke','pz_laser','pz_lock','pz_ymap','pz_ybell'};assert not retired.intersection(x['id'] for x in registry),registry
  assert not any(x['puz'] for x in registry),registry
  assert sum(x['kid'] for x in registry)==26,registry
  assert not init_errors,init_errors
  extra=[x for x in registry if x['id'] not in ids and not x['hidden'] and not x['puz'] and not x['kid']];assert not extra,extra
  Path('/tmp/g3r03b2-registry-'+engine+'.json').write_text(json.dumps(registry))
  f.locator('#quit').click();pg.wait_for_url('**/NEUROGENESIS/index.html#family-classic');pg.close()
  for denied in sorted(retired)+['delay','pz_pipe','unknown']:
   pg=ctx.new_page();pg.goto(base+'NEUROGENESIS/classic-play.html?game='+denied);expect(pg.locator('#classic-loading h1')).to_have_text('هذه اللعبة غير متاحة.');assert pg.locator('iframe').count()==0;assert pg.evaluate("localStorage.getItem('miran:v2')")==fixture;pg.close()
   pg=ctx.new_page();pg.goto(base+'NEUROGENESIS/classic-capsule.html?game='+denied);expect(pg.locator('#classic-loading h1')).to_have_text('هذه اللعبة غير متاحة.');assert not pg.locator('#play').is_visible();assert pg.evaluate("localStorage.getItem('miran:v2')")==fixture;pg.close()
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
