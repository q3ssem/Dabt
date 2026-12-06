"""QA only: plays every playable Athran station to completion in the unified preview host."""
import json,sys,pathlib
from playwright.sync_api import sync_playwright
HERE=pathlib.Path(__file__).parent;WIT=json.loads((HERE/'witnesses.local.json').read_text())
EV={'B05':'b05:action','B08':'b08:action','B01':'b01:action','B02':'b02-action','B04':'b04-action','B06':'b06:action','B07':'b07-action'}
BATCH={**{f'ml10_{n:02d}':b for b,r in [('B01',(1,4)),('B02',(4,7)),('B03',(7,10)),('B04',(10,13)),('B06',(17,20)),('B07',(20,23)),('B05',(13,15)),('B05',(16,17)),('B08',(23,25))] for n in range(*r)}}
import os
URL=os.environ.get('ATHRAN_BASE','http://127.0.0.1:8765')+'/ATHRAN/regenesis/index.html'
FIRE="""([ev,a])=>{const rt=document.querySelector('#runtime');if(!ev)return athranPreview.dispatch(a).accepted;
 rt.firstElementChild.dispatchEvent(new CustomEvent(ev,{bubbles:true,detail:a}));return null}"""
# presentation fields (event/phase/pose/message) legitimately read RESTORE after reopening; the game state must match
STATE="(()=>{const s=athranPreview.snapshot();if(s&&typeof s==='object'&&'state' in s)return JSON.stringify(s.state);const c={...s};for(const k of ['event','message','phase','pose','character'])delete c[k];return JSON.stringify(c)})()"
rows=[];ok=True
with sync_playwright() as p:
 for bn in sys.argv[1:] or ['chromium','webkit']:
  br=getattr(p,bn).launch()
  for vw,vh in [(375,667),(390,844),(430,932)]:
   ctx=br.new_context(viewport={'width':vw,'height':vh});pg=ctx.new_page();errs=[];fails=[]
   pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.on('response',lambda r:fails.append(r.url) if r.status>=400 else None)
   for sid,moves in WIT.items():
    errs.clear();fails.clear();ev=EV.get(BATCH[sid])
    pg.goto(URL+'#station/'+sid);pg.wait_for_timeout(700)
    pg.evaluate(FIRE,[ev,moves[0]]);partial=pg.evaluate(STATE);save1=pg.evaluate("athranPreview.status().save")
    pg.goto(URL);pg.wait_for_timeout(300);pg.goto(URL+'#station/'+sid);pg.wait_for_timeout(700)
    st=pg.evaluate("athranPreview.status()");restored=pg.evaluate(STATE)
    for a in moves[1:]:pg.evaluate(FIRE,[ev,a])
    pg.wait_for_timeout(150)
    fin=pg.evaluate("({s:athranPreview.status(),p:athranPreview.progress()})")
    pg.goto(URL);pg.wait_for_timeout(300);pg.goto(URL+'#station/'+sid);pg.wait_for_timeout(700)
    for a in moves:pg.evaluate(FIRE,[ev,a])
    again=pg.evaluate("({s:athranPreview.status(),p:athranPreview.progress()})")
    over=pg.evaluate("document.documentElement.scrollWidth>innerWidth")
    pid=[x for x in fin['p'] if x.endswith(sid[-2:])]
    r=dict(browser=bn,vp=vw,station=sid,save=save1,restore=st['restore'],restored_same=restored==partial,reward=fin['s']['reward'],recorded=len(pid)==1,
      reopen_reward=again['s']['reward'],no_dup=len(again['p'])==len(fin['p']),errors=list(errs),failed=list(fails),overflow=over)
    r['pass']=r['save']=='ok' and r['restore']=='ok' and r['restored_same'] and r['reward'] and r['recorded'] and not r['reopen_reward'] and r['no_dup'] and not errs and not fails and not over
    ok&=r['pass'];rows.append(r)
   n=sum(1 for x in fin['p'] if 'ml10_25' in x);rows.append(dict(browser=bn,vp=vw,station='ml10_25',recorded_count=n,gate_disabled=pg.goto(URL) and pg.locator('[data-station=ml10_25]').is_disabled(),pass_=n==0))
   pg.screenshot(path=str(HERE/f'evidence_list_{bn}_{vw}.png'));ctx.close()
  br.close()
(HERE/'FULL_SOLVE_RESULTS.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
bad=[r for r in rows if r.get('pass') is False]
print('rows',len(rows),'fail',len(bad));[print(' ',{k:v for k,v in r.items() if k not in('errors','failed') or v}) for r in bad[:12]]
sys.exit(0 if ok else 1)
