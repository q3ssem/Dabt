"""G2 R04/R05/R06 targeted current-build browser stability audit."""
import sys,json,time,subprocess,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8890 if engine=='chromium' else 8891
base=f'http://127.0.0.1:{port}/';out=Path('/tmp/g246-stress-'+engine+'.json')
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.5)
report={'engine':engine,'seas':[],'athran':[],'brain':[],'classic':[],'stress':[]}
def save():out.write_text(json.dumps(report,ensure_ascii=False));print('PROGRESS',engine,{k:(len(v),sum(x.get('pass',False) for x in v)) for k,v in report.items() if isinstance(v,list) and k!='memory'},flush=True)
with sync_playwright() as p:
 try:
  b=getattr(p,engine).launch();ctx=b.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,reduced_motion='reduce')
  page=ctx.new_page();page.set_default_timeout(8000);errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('cleanup failed' in m.text or 'station open failed' in m.text) else None)
  page.on('dialog',lambda d:d.accept())
  def run(group,id,fn):
   n=len(errors);r={'id':id,'pass':False}
   try:r.update(fn() or {});r['pass']=len(errors)==n
   except Exception as e:r['error']=str(e)[:400]
   r['errors']=errors[n:];report[group].append(r)
   if not r['pass']:print('FAIL',engine,group,r,flush=True)
   save()
  def hook():
   page.evaluate("""async()=>{const {Host}=await import('/02_CORE/host.js');if(!window.qaHostHook){const orig=Host.prototype.open;Host.prototype.open=function(...args){window.qaHost=this;return orig.apply(this,args)};window.qaHostHook=true}}""")
  def diag():return page.evaluate("window.qaHost?.diagnostics()")
  def mounted():page.wait_for_function("window.qaHost?.diagnostics().mounted===true",timeout=15000)
  def clean():
   d=diag();assert d and not d['mounted'] and d['resources']['total']==0,d
  lib=base+'03_APPLICATION/index.html#library';page.goto(lib);hook()
  cdp=None
  if engine=='chromium':cdp=ctx.new_cdp_session(page);cdp.send('Performance.enable')
  def memory():
   if not cdp:return None
   cdp.send('HeapProfiler.collectGarbage');d=cdp.send('Memory.getDOMCounters');m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
   return {'heapBytes':m['JSHeapUsedSize'],'nodes':d['nodes'],'listeners':d['jsEventListeners']}
  report['memory']=[memory()]
  for i in range(40):
   id=['pz_pipe','pz_pvalve','pz_ice','pz_river'][i%4]
   def stress():
    t=time.monotonic();page.evaluate("(id)=>location.hash='#puzzle/'+id",id);mounted()
    gate=page.locator('.cr-stage-gate')
    if gate.count() and gate.is_visible():gate.locator('.cr-stage-tile:not(:disabled)').first.tap();expect(gate).to_be_hidden()
    page.evaluate("location.hash='#library'");expect(page.locator('.puzzle-runtime')).to_have_count(0);clean()
    return {'ms':round((time.monotonic()-t)*1000)}
   run('stress',id,stress)
   if (i+1)%10==0:report['memory'].append(memory());save()
  save();b.close()
 finally:server.terminate();server.wait()
