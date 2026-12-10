"""G2 R07: extended browser lifecycle stress; real Host, 200 cycles per engine."""
import sys,json,time,subprocess,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8900 if engine=='chromium' else 8901;base=f'http://127.0.0.1:{port}/'
out=Path('/tmp/g207-stress-'+engine+'.json')
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.4)
r={'engine':engine,'cycles':[],'memory':[],'errors':[]}
def save():out.write_text(json.dumps(r))
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch();ctx=b.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,reduced_motion='reduce');pg=ctx.new_page();pg.on('pageerror',lambda e:r['errors'].append(str(e)));pg.on('console',lambda m:r['errors'].append(m.text) if m.type=='error' and 'cleanup failed' in m.text else None)
  pg.goto(base+'03_APPLICATION/index.html#library');expect(pg.locator('#screen>.grid')).to_be_visible(timeout=30000)
  pg.evaluate("""async()=>{const {Host}=await import('/02_CORE/host.js');const o=Host.prototype.open;Host.prototype.open=function(...a){window.h=this;return o.apply(this,a)}}""")
  cdp=ctx.new_cdp_session(pg) if engine=='chromium' else None
  if cdp:cdp.send('Performance.enable')
  def sample():
   if not cdp:return
   cdp.send('HeapProfiler.collectGarbage');m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']};d=cdp.send('Memory.getDOMCounters')
   r['memory'].append({'cycles':len(r['cycles']),'heapBytes':m['JSHeapUsedSize'],'nodes':d['nodes'],'listeners':d['jsEventListeners']})
  sample();save()
  ids=['pz_pipe','pz_pvalve','pz_ice','pz_river','pz_laser','pz_tan','pz_binary','pz_rush']
  for i in range(200):
   pid=ids[i%len(ids)];t=time.monotonic()
   pg.evaluate("id=>location.hash='#puzzle/'+id",pid)
   if i%5==4:
    # deliberately leave during initial loading rather than require a successful mount
    pg.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>{location.hash='#library';r()}))")
   else:
    pg.wait_for_function("window.h?.diagnostics().mounted===true",timeout=18000)
    gate=pg.locator('.cr-stage-gate')
    if gate.count() and gate.is_visible():gate.locator('.cr-stage-tile:not(:disabled)').first.tap();expect(gate).to_be_hidden()
    pg.evaluate("location.hash='#library'")
   expect(pg.locator('.puzzle-runtime')).to_have_count(0,timeout=12000)
   pg.wait_for_function("window.h && !window.h.diagnostics().mounted && window.h.diagnostics().resources.total===0",timeout=12000)
   r['cycles'].append({'id':pid,'interrupted':i%5==4,'ms':round((time.monotonic()-t)*1000)})
   if (i+1)%25==0:sample();save();print(engine,len(r['cycles']),len(r['errors']),flush=True)
  assert not r['errors'],r['errors'];r['passed']=True;save();b.close()
finally:save();server.terminate();server.wait()
