"""Replay verified solution journals through production Host, stage gate and local save.
QA-only instrumentation; not a touch-by-touch UI solve or physical-device test."""
import json,sys,subprocess,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];retry=len(sys.argv)>2;port=(8882 if engine=='chromium' else 8883) if retry else (8880 if engine=='chromium' else 8881)
base=f'http://127.0.0.1:{port}/'
plans=json.load(open('/tmp/g2-r03-plans.json'));plans={k:v for k,v in plans.items() if not retry or k in sys.argv[2:]}
out=Path('/tmp/g2-r03-'+engine+('-retry-'+'-'.join(sys.argv[2:]) if retry else '')+'.json');rows=[]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.5)
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch();ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,reduced_motion='reduce' if retry else 'no-preference');page=ctx.new_page();page.set_default_timeout(12000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'cleanup failed' in m.text else None)
  page.goto(base+'03_APPLICATION/index.html#library');expect(page.locator('#screen>.grid')).to_be_visible(timeout=30000);page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  page.evaluate("""async()=>{const {Host}=await import('../02_CORE/host.js');const op=Host.prototype.open;window.g2={host:null};Host.prototype.open=async function(...args){window.g2.host=this;return op.apply(this,args)}}""")
  def enter(pid):
   page.evaluate("(id)=>location.hash='#puzzle/'+id",pid)
   page.wait_for_function("window.g2.host?.diagnostics().mounted===true && document.querySelector('.cr-stage-gate .cr-stage-tile')",timeout=20000)
  def leave():
   page.evaluate("location.hash='#library'");expect(page.locator('.puzzle-runtime')).to_have_count(0)
   state=page.evaluate("window.g2.host?.diagnostics()");assert state and not state['mounted'] and state['resources']['total']==0,state
  def choose(sid):
   tile=page.locator('.cr-stage-tile[data-stage-id='+json.dumps(sid)+']')
   expect(tile).to_be_enabled();tile.evaluate("e=>e.click()");expect(page.locator('.cr-stage-gate')).to_be_hidden()
  def play(stage,prior):
   return page.evaluate("""({stage,prior})=>{const h=window.g2.host,assert=(v,m)=>{if(!v)throw Error(m)};const act=a=>{const r=h.dispatch(a);assert(r!==false&&r?.accepted!==false,'rejected '+a.type);assert(h.status().save==='ok','save '+JSON.stringify(h.status()));};const before=h.stageInfo();assert(before.active===stage.stage,'wrong stage');assert(prior.every(k=>before.completed.includes(k)),'lost earlier proof');act(stage.actions[0]);act({type:'reset'});for(const a of stage.actions)act(a);const after=h.stageInfo();assert(after.completed.includes(stage.stage),'missing proof');assert(prior.every(k=>after.completed.includes(k)),'lost earlier proof');return {completed:after.completed.length,actions:stage.actions.length+2,all:after.all};}""",{'stage':stage,'prior':prior})
  for pid,stages in plans.items():
   row={'id':pid,'total':len(stages),'passed':0,'status':'FAIL','stages':[]};before=len(errors)
   try:
    enter(pid);initial=page.evaluate("window.g2.host.stageInfo()");assert len(initial['completed'])==0,initial
    prior=[]
    for i,stage in enumerate(stages):
     choose(stage['stage'])
     result=play(stage,prior);prior.append(stage['stage']);assert result['completed']==len(prior),result
     row['stages'].append({'id':stage['stage'],'actions':result['actions'],'completed':result['completed']});row['passed']+=1
     # Return via the real stage-lobby handler; reopen the runtime from durable local storage every 5 stages.
     if (i+1)%5==0 or i+1==len(stages):
      leave();enter(pid);state=page.evaluate("window.g2.host.stageInfo()");assert state['completed']==prior,(pid,state,prior)
     else:
      page.locator('.runtime-stages-back').evaluate("e=>e.click()");expect(page.locator('.cr-stage-gate')).to_be_visible()
    assert page.evaluate("window.g2.host.stageInfo().all")
    # Replay the final solved stage after reset using the original journal.
    choose(stages[-1]['stage'])
    replay=page.evaluate("""stage=>{const h=window.g2.host;h.dispatch({type:'reset'});for(const a of stage.actions)h.dispatch(a);return {all:h.stageInfo().all,save:h.status().save}}""",stages[-1])
    assert replay['all'] and replay['save']=='ok',replay
    leave();enter(pid);assert page.evaluate("window.g2.host.stageInfo().all");leave()
    row['replay']=True;row['status']='PASS' if len(errors)==before else 'FAIL'
   except Exception as e:
    row['error']=str(e)[:450]
    try:leave()
    except Exception:pass
   row['errors']=errors[before:];rows.append(row);out.write_text(json.dumps(rows,ensure_ascii=False))
   print('FAMILY',engine,pid,row['passed'],row['status'],row.get('error',''),row['errors'][:2],flush=True)
  print('RESULT',engine,json.dumps({'families':len(rows),'passedFamilies':sum(x['status']=='PASS' for x in rows),'stages':sum(x['passed'] for x in rows),'replay':sum(x.get('replay',False) for x in rows)}),flush=True);browser.close()
finally:server.terminate();server.wait()
