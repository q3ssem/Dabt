"""G2 R04/R05/R06 targeted current-build browser stability audit."""
import sys,json,time,subprocess,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8890 if engine=='chromium' else 8891
base=f'http://127.0.0.1:{port}/';out=Path('/tmp/g246-'+engine+'.json')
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
  sea=base+'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'
  page.goto(sea);ids=page.locator('[data-station]').evaluate_all('els=>els.map(e=>e.dataset.station)');assert len(ids)==21
  def sea_cycle(id):
   if page.url!=sea or not page.locator('#catalog').is_visible():page.goto(sea)
   hook()
   for i in range(2):
    button=page.locator('[data-station="'+id+'"]');button.evaluate("e=>e.closest('details').open=true");button.tap();mounted()
    expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1)
    page.locator('#back').tap();expect(page.locator('#catalog')).to_be_visible();clean()
   return {'cycles':2}
  for id in ids:run('seas',id,lambda id=id:sea_cycle(id))
  ath=base+'ATHRAN/regenesis/index.html';page.goto(ath);ids=page.locator('[data-station]:not(:disabled)').evaluate_all('els=>els.map(e=>e.dataset.station)');assert len(ids)==23
  def ath_cycle(id):
   if page.url!=ath or not page.locator('#list').is_visible():page.goto(ath)
   hook()
   for i in range(2):
    page.locator('[data-station="'+id+'"]').tap();mounted();expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1)
    page.locator('#close').tap();expect(page.locator('#list')).to_be_visible();clean()
   return {'cycles':2}
  for id in ids:run('athran',id,lambda id=id:ath_cycle(id))
  menu=base+'NEUROGENESIS/index.html';page.goto(menu)
  links=page.locator('a.game:not(.classic)').evaluate_all('els=>els.map(e=>e.href)')
  classic=page.locator('a.game.classic').evaluate_all('els=>els.map(e=>e.href)')
  report['brainCount']=len(links);report['classicCount']=len(classic)
  def brain_cycle(link):
   page.goto(link);expect(page.locator('#round')).not_to_be_empty();gid=link.split('game=')[1]
   if page.locator('#round').get_attribute('data-phase')=='cover':page.locator('#round [data-action=cover-start]').click()
   for i in range(2):
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_timeout(60)
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))")
    page.wait_for_timeout(120)
    assert page.locator('#round').get_attribute('data-phase')!='cancelled'
   page.reload();expect(page.locator('#round')).not_to_be_empty()
   return {'visibilityCycles':2,'phase':page.locator('#round').get_attribute('data-phase')}
  for link in links:run('brain',link.split('game=')[1],lambda link=link:brain_cycle(link))
  def classic_cycle(link):
   gid=link.split('game=')[1];page.goto(link);expect(page.locator('html')).to_have_attribute('data-classic-ready',gid,timeout=15000)
   expect(page.locator('#play')).to_be_visible();expect(page.locator('#go')).to_be_visible()
   page.locator('#go').click();page.wait_for_timeout(150)
   page.locator('#quit').evaluate('e=>e.click()')
   page.wait_for_url('**/NEUROGENESIS/index.html#family-classic',timeout=12000)
   return {'started':True,'returned':True}
  for link in classic:run('classic',link.split('game=')[1],lambda link=link:classic_cycle(link))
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
