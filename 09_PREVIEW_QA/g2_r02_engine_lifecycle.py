"""G2-R02 actual public library lifecycle audit; first accessible stage only."""
import json,sys,subprocess,time
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8870 if engine=='chromium' else 8871
base=f'http://127.0.0.1:{port}/'
out=Path('/tmp/g2-r02-'+engine+'.json')
ids=[x['id'] for x in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if x['active'] and x['visibility']=='normal']
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.5)
rows=[]
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch();ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True);page=ctx.new_page();page.set_default_timeout(8000)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'cleanup failed' in m.text else None)
  page.goto(base+'03_APPLICATION/index.html#library');expect(page.locator('#screen>.grid')).to_be_visible(timeout=30000)
  page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  page.evaluate("""async()=>{const {Host}=await import('../02_CORE/host.js');const op=Host.prototype.open,cl=Host.prototype.close;window.g2={host:null,closed:[],opened:[]};Host.prototype.open=async function(...args){window.g2.host=this;const result=await op.apply(this,args);window.g2.opened.push([args[0],result]);return result};Host.prototype.close=function(...args){try{return cl.apply(this,args)}finally{window.g2.closed.push(this.diagnostics())}}}""")
  def enter(pid):
   page.evaluate("(id)=>location.hash='#puzzle/'+id",pid)
   page.wait_for_function("window.g2.host?.diagnostics().mounted===true && document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1",timeout=12000)
   lobby=page.locator('.cr-stage-gate')
   if lobby.count() and lobby.is_visible():
    lobby.locator('.cr-stage-tile:not(:disabled)').first.tap();expect(lobby).to_be_hidden()
   return page.evaluate("window.g2.host.diagnostics().resources.total")
  def leave():
   page.evaluate("location.hash='#library'");expect(page.locator('.puzzle-runtime')).to_have_count(0)
   state=page.evaluate("window.g2.host?.diagnostics()");assert state and not state['mounted'] and state['resources']['total']==0,state
  for pid in ids:
   row={'id':pid,'status':'FAIL'};before=len(errors)
   try:
    page.evaluate("location.hash='#library'");expect(page.locator('.puzzle-runtime')).to_have_count(0)
    row['firstResources']=enter(pid)
    # One bounded touch on a visible gameplay control, never a navigation or hint control.
    point=page.evaluate("""()=>{const root=document.querySelector('.puzzle-runtime')?.shadowRoot;if(!root)return null;for(const e of root.querySelectorAll('button:not([disabled]),[data-cell],[data-i],.tile,.cell,[role=button]')){const r=e.getBoundingClientRect(),t=(e.innerText||'').trim();if(r.width<12||r.height<12||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||/خروج|رجوع|تلميح|إعادة|restart|reset|hint|back/i.test(t+' '+e.id))continue;const hit=root.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(hit&&(e===hit||e.contains(hit)))return [r.x+r.width/2,r.y+r.height/2]}return null}""")
    if point:page.touchscreen.tap(*point);row['touch']=True
    else:row['touch']=False
    leave();row['reopenedResources']=enter(pid);leave()
    row['cycles']=2;row['clean']=True
    row['errors']=errors[before:]
    row['status']='PASS' if not row['errors'] else 'FAIL'
   except Exception as e:
    row['error']=str(e)[:350];row['errors']=errors[before:]
    try:leave()
    except Exception:pass
   rows.append(row);out.write_text(json.dumps(rows,ensure_ascii=False))
   if len(rows)%10==0 or row['status']!='PASS':print('PROGRESS',engine,len(rows),row if row['status']!='PASS' else sum(x['status']=='PASS' for x in rows),flush=True)
  print('RESULT',engine,json.dumps({'total':len(rows),'pass':sum(x['status']=='PASS' for x in rows),'touch':sum(x.get('touch',False) for x in rows),'failures':[x['id'] for x in rows if x['status']!='PASS']}),flush=True);browser.close()
finally:
 server.terminate();server.wait()
