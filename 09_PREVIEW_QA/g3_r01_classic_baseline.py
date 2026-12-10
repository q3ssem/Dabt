"""G3 R01 direct-player baseline. Audit only, no player state mutation except synthetic fixture."""
import sys,json,time,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8950 if engine=='chromium' else 8951;base=f'http://127.0.0.1:{port}/'
ids=json.loads(re.search(r'__ML_CLASSIC_IDS=Object\.freeze\((\[.*?\])\)',Path('NEUROGENESIS/classic-play.html').read_text())[1])
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.4)
out=Path('/tmp/g3-r01-'+engine+'.json');rows=[]
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch();ctx=b.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True);pg=ctx.new_page();pg.goto(base+'NEUROGENESIS/index.html');assert pg.locator('a.game.classic').count()==40
  # Preserve an exact synthetic record across entry/quit without playing a scored round.
  pg.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],g:{},sentinel:'G3-R01'}))""")
  fixture=pg.evaluate("localStorage.getItem('miran:v2')")
  for id in ids+['tol','delay']:
   pg=ctx.new_page();errors=[];requests=set()
   pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('request',lambda req:requests.add(req.url) if req.resource_type=='script' else None)
   r={'id':id,'ready':False};t=time.monotonic()
   try:
    pg.goto(base+'NEUROGENESIS/classic-play.html?game='+id)
    if id in ids:
     expect(pg.locator('html')).to_have_attribute('data-classic-ready',id,timeout=12000)
     expect(pg.locator('#go')).to_be_visible();assert not pg.locator('.shell').is_visible() and not pg.locator('nav.tabs').is_visible()
     r['ready']=True;r['readyMs']=round((time.monotonic()-t)*1000);r['scriptRequests']=len(requests);r['iframeCount']=pg.locator('iframe').count()
     pg.locator('#quit').click();pg.wait_for_url('**/NEUROGENESIS/index.html#family-classic')
    else:
     expect(pg.locator('#classic-loading h1')).to_have_text('هذه اللعبة غير متاحة.')
     r['expectedBlocked']=id=='delay'
    r['recordExact']=pg.evaluate("localStorage.getItem('miran:v2')")==fixture
   except Exception as e:r['error']=str(e)[:300]
   r['errors']=list(errors);pg.close()
   rows.append(r);out.write_text(json.dumps(rows,ensure_ascii=False));print(engine,id,r,flush=True)
  b.close()
finally:server.terminate();server.wait()
