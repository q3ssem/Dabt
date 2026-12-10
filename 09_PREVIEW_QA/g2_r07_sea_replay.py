"""G2 R07 sea solutions through actual Host and save, no direct state injection."""
import sys,json,time,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8920 if engine=='chromium' else 8921;base=f'http://127.0.0.1:{port}/'
url=base+'SEVEN_SEAS/07_LAB/seven-seas-host/index.html';plans=json.load(open('/tmp/g207-sea-plans.json'));rows=[];out=Path('/tmp/g207-sea-'+engine+'.json')
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.4)
try:
 with sync_playwright() as p:
  b=getattr(p,engine).launch();ctx=b.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,reduced_motion='reduce')
  pg=ctx.new_page();pg.goto(url);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('cleanup failed' in m.text or 'station open failed' in m.text) else None)
  pg.evaluate("""async()=>{const {Host}=await import('/02_CORE/host.js');const o=Host.prototype.open;Host.prototype.open=function(...a){window.h=this;return o.apply(this,a)}}""")
  def enter(sid):
   bt=pg.locator('[data-station="'+sid+'"]');bt.evaluate("e=>e.closest('details').open=true");bt.tap()
   pg.wait_for_function("window.h?.diagnostics().mounted===true",timeout=18000)
  def leave():
   pg.locator('#back').tap();expect(pg.locator('#catalog')).to_be_visible();assert pg.evaluate("!h.diagnostics().mounted&&h.diagnostics().resources.total===0")
  def act(actions):
   return pg.evaluate("""actions=>{for(const a of actions){let r=h.dispatch(a);if(r===false||r?.accepted===false)throw Error('rejected '+JSON.stringify(a)+' '+JSON.stringify(r))}return {state:JSON.stringify(h.snapshot()),status:h.status()}}""",actions)
  for sid,moves in plans.items():
   r={'id':sid,'pass':False};n=len(errors)
   try:
    enter(sid);part=act(moves[:1]);assert part['status']['save']=='ok',part['status'];leave();enter(sid)
    restored=pg.evaluate("({state:JSON.stringify(h.snapshot()),status:h.status()})");assert restored['status']['restore']=='ok' and restored['state']==part['state'],restored
    result=act(moves[1:]);assert result['status']['reward'] and result['status']['save']=='ok',result['status'];leave();enter(sid)
    assert pg.evaluate("h.status().restore==='ok'&&!h.status().reward")
    result=act([{'type':'reset'},*moves]);assert not result['status']['reward'] and result['status']['save']=='ok',result['status']
    # Check actual catalog progress marker after the second solve.
    leave();assert pg.locator('[data-station="'+sid+'"] .cr-sea-complete').count()==1
    r.update({'pass':len(errors)==n,'moves':len(moves),'restored':True,'noDuplicateReward':True})
   except Exception as e:
    r['error']=str(e)[:450]
    try:leave()
    except:pass
   r['errors']=errors[n:];rows.append(r);out.write_text(json.dumps(rows,ensure_ascii=False));print(engine,sid,r,flush=True)
  b.close()
finally:server.terminate();server.wait()
