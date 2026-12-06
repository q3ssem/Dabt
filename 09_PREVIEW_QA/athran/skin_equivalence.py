"""QA only: the SACRED ALPHA board pieces on station 12 must not change behaviour. For each skinned station, tap the same
sequence of real buttons with the skin off (?skin=0) and on, and compare the engine snapshot after every tap.
Also checks: pictures never receive taps (elementFromPoint at each picture centre is the button), no button
under 44px, no failed requests, no page errors, observer released after exit."""
import json,os,sys
from playwright.sync_api import sync_playwright
B=os.environ.get('ATHRAN_BASE','http://127.0.0.1:8765')+'/ATHRAN/regenesis/index.html'
SEQ={'ml10_12':['button[aria-pressed]:not([data-cell])','button[data-cell="0"]','button[data-cell="1"]','button[data-cell="4"]','button[data-cell="12"]','button[data-cell="8"]']}
def run(pg,sid,q):
    # fresh document each run (WebKit can fail on reload after a hash change): clear storage, leave, load again
    pg.goto(f'{B}{q}');pg.evaluate('localStorage.clear()');pg.goto('about:blank');pg.goto(f'{B}{q}#station/{sid}');pg.wait_for_timeout(1100);out=[]
    for sel in SEQ[sid]:
        loc=pg.locator('#runtime '+sel).first;loc.scroll_into_view_if_needed();loc.tap();pg.wait_for_timeout(120)
        out.append(json.dumps(pg.evaluate('athranPreview.snapshot()?.state ?? athranPreview.snapshot()'),sort_keys=True))
    return out
ok=True;rows=[]
with sync_playwright() as p:
  for bn in sys.argv[1:] or ['chromium','webkit']:
    br=getattr(p,bn).launch()
    for vw,vh in [(375,667),(390,844),(430,932)]:
      ctx=br.new_context(viewport={'width':vw,'height':vh},has_touch=True);pg=ctx.new_page();E=[];F=[]
      pg.on('pageerror',lambda e:E.append(str(e)[:200]));pg.on('response',lambda r:F.append(r.url) if r.status>=400 else None)
      for sid in SEQ:
        E.clear();F.clear()
        off=run(pg,sid,'?skin=0');on=run(pg,sid,'')
        pics=pg.evaluate("document.querySelectorAll('img.gx-skin').length")
        steal=pg.evaluate("[...document.querySelectorAll('img.gx-skin')].filter(i=>{const r=i.getBoundingClientRect();if(!r.width)return false;const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&e.closest('button')!==i.closest('button')}).length")
        small=pg.evaluate("[...document.querySelectorAll('#runtime button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.width<44||r.height<44)}).length")
        pg.locator('#close').click();pg.wait_for_timeout(150)
        left=pg.evaluate("document.querySelectorAll('img.gx-skin').length")
        good=off==on and pics>0 and steal==0 and small==0 and not E and not F and left==0
        ok&=good;rows.append({'engine':bn,'viewport':f'{vw}x{vh}','station':sid,'same_states':off==on,'steps':len(on),'pictures':pics,'pictures_taking_taps':steal,'small_buttons':small,'errors':E[:],'failed':F[:],'pictures_after_exit':left,'pass':good})
      ctx.close()
    br.close()
print(json.dumps(rows,ensure_ascii=False)[:1500]);print('rows',len(rows),'pass',sum(r['pass'] for r in rows))
if len(sys.argv)>1 and sys.argv[-1].endswith('.json'):pass
open(os.environ.get('SKIN_OUT','/tmp/skin_equivalence.json'),'w').write(json.dumps(rows,ensure_ascii=False,indent=1))
sys.exit(0 if ok else 1)
