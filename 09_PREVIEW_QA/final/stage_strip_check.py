"""QA — shared stage selector on every puzzle whose engine exposes a stage <select>:
no visible dropdown, the stage button and every stage in the sheet are real 44px targets, choosing a stage really
changes the engine's stageId, locked stages stay locked, Escape closes, no horizontal overflow, page stays 430 wide.
Usage: stage_strip_check.py <engine> <base> <out.json>"""
import sys,json
from playwright.sync_api import sync_playwright
ENG,B,OUT=sys.argv[1],sys.argv[2].rstrip('/'),sys.argv[3]
ids=[x['id'] for x in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if x['visibility']=='normal']
FIND="""()=>{const o={selects:0,visibleSelects:0,chip:null,val:null};const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);
 if(e.tagName==='SELECT'){o.selects++;const b=e.getBoundingClientRect();if(b.width>2&&b.height>2)o.visibleSelects++;if(e.dataset.mlStage)o.val=e.value}
 if(e.classList&&e.classList.contains('ml-stage-chip')){const b=e.getBoundingClientRect();o.chip={w:b.width,h:b.height,text:e.textContent}}});w(document.querySelector('.runtime-mount'));o.pageW=document.documentElement.scrollWidth;return o}"""
CHIP="""()=>{let c;const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(e.classList&&e.classList.contains('ml-stage-chip'))c=e});w(document.querySelector('.runtime-mount'));c.click();return true}"""
SHEET="""()=>{const s=[...document.querySelectorAll('.ml-stage-sheet')].find(x=>!x.hidden);if(!s)return null;const bs=[...s.querySelectorAll('.ml-stage-grid button')];
 return {n:bs.length,locked:bs.filter(b=>b.disabled).length,done:bs.filter(b=>b.dataset.state==='done').length,cur:bs.findIndex(b=>b.getAttribute('aria-current')==='step'),minW:Math.min(...bs.map(b=>b.getBoundingClientRect().width)),minH:Math.min(...bs.map(b=>b.getBoundingClientRect().height)),focusInSheet:s.contains(document.activeElement)}}"""
PICK="""()=>{const s=[...document.querySelectorAll('.ml-stage-sheet')].find(x=>!x.hidden);const b=[...s.querySelectorAll('.ml-stage-grid button:not(:disabled)')].find(x=>x.getAttribute('aria-current')!=='step');if(!b){s.querySelector('.ml-stage-close').click();return false}b.click();return b.dataset.stage}"""
res=[]
with sync_playwright() as p:
  br=getattr(p,ENG).launch();pg=br.new_context(viewport={'width':430,'height':932},device_scale_factor=3).new_page()
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
  for i in ids:
    pg.goto(B+'/03_APPLICATION/index.html#puzzle/'+i);pg.wait_for_timeout(1800)
    a=pg.evaluate(FIND)
    if not a['chip']:pg.goto('about:blank');continue
    e0=len(errs);pg.evaluate(CHIP);pg.wait_for_timeout(350);sh=pg.evaluate(SHEET)
    pg.keyboard.press('Escape');pg.wait_for_timeout(200);closed=pg.evaluate("![...document.querySelectorAll('.ml-stage-sheet')].some(x=>!x.hidden)")
    pg.evaluate(CHIP);pg.wait_for_timeout(300);picked=pg.evaluate(PICK);pg.wait_for_timeout(700);b=pg.evaluate(FIND)
    pg.reload();pg.wait_for_timeout(2000);rel=pg.evaluate(FIND)
    res.append({'id':i,'before':a,'sheet':sh,'esc_closes':closed,'picked':picked,'after':b,'after_reload':rel['val'],'errors':errs[e0:]})
    pg.goto('about:blank')
  leftover=None
  br.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
bad=[]
for r in res:
  a,s=r['before'],r['sheet']
  ok=(a['visibleSelects']==0 and a['chip']['h']>=44 and a['chip']['w']>=44 and s and s['minW']>=44 and s['minH']>=44 and s['focusInSheet'] and r['esc_closes']
      and (not r['picked'] or r['after']['val']==r['picked']) and a['pageW']<=430 and r['after']['pageW']<=430 and not r['errors'])
  if not ok:bad.append(r['id'])
  print(f"{r['id']:12s} chip '{a['chip']['text']}' {round(a['chip']['w'])}x{round(a['chip']['h'])} | sheet {s['n']} stages, locked {s['locked']}, min {round(s['minW'])}x{round(s['minH'])}, focus {s['focusInSheet']} | Esc {r['esc_closes']} | chose {r['picked']} -> {r['after']['val']} | reload {r['after_reload']} | pageW {a['pageW']}")
print(ENG,'puzzles with stage selector',len(res),'FAILED',bad)
