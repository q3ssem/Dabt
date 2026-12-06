"""QA only: solves the production views (13, 14, 16, 23, 24 and MINDLAB VI 20, 21, 22) by tapping their real buttons (no injected events)."""
import json,sys,pathlib
from playwright.sync_api import sync_playwright
HERE=pathlib.Path(__file__).parent;WIT=json.loads((HERE/'witnesses.local.json').read_text())
import os
U=os.environ.get('ATHRAN_BASE','http://127.0.0.1:8765')+'/ATHRAN/regenesis/index.html'
def taps(sid,a):
    t=a['type']
    if t=='take':return [f"take-{a['i']}-{a['n']}"]
    if t=='toggle':return [f"toggle-{a['x']}-{a['y']}-{a['z']}"]
    if t in('slot','warehouse'):return [f"cargo-{a['cargo']}",f"{t}-{a['value']}"]
    if t=='document':return [f"doc-{a['value']}"]
    if t=='place':return ['erase' if a['fragment'] is None else f"fragment-{a['fragment']}",f"tower-{a['tower']}-{a['slot']}"]
    if t in('collar','bridge'):return [f"{t}-{a['index']}"]
    # MINDLAB VI B07 production views: 20 stamps are dragged onto slots; 22 cups are dragged onto basins
    if t=='assign':return [('drag',f"token-{a['token']}",f"slot-{a['slot']}")] if a['slot']>=0 else [f"token-{a['token']}",'remove']
    if t in('mark','path'):return [f"cell-{a['cell']}"]
    if t in('confirm','unconfirm','clearPath','undo'):return [t]
    if t=='pour':return [f"source-{a['source']}",('drag',f"cup-{a['cup']}",f"tank-{a['tank']}")]
    if t=='brace':return [f"brace-{a['index']}-{a['position']}"]
    raise ValueError(a)
rows=[];ok=True
with sync_playwright() as p:
  for bn in sys.argv[1:] or ['chromium','webkit']:
    br=getattr(p,bn).launch()
    for vw,vh in [(375,667),(390,844),(430,932)]:
      ctx=br.new_context(viewport={'width':vw,'height':vh},has_touch=True);pg=ctx.new_page();E=[];F=[]
      pg.on('pageerror',lambda e:E.append(str(e)[:200]));pg.on('response',lambda r:F.append(r.url) if r.status>=400 else None)
      for sid in ['ml10_13','ml10_14','ml10_16','ml10_23','ml10_24','ml10_20','ml10_21','ml10_22']:
        E.clear();F.clear();pg.goto(U+'#station/'+sid);pg.wait_for_timeout(900)
        small=pg.evaluate("[...document.querySelectorAll('#runtime button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&(r.width<44||r.height<44)}).length")
        for a in WIT[sid]:
          for tid in taps(sid,a):
            if isinstance(tid,tuple):
              src=pg.locator(f'#runtime [data-testid="{tid[1]}"]').first;dst=pg.locator(f'#runtime [data-testid="{tid[2]}"]').first
              src.scroll_into_view_if_needed();src.drag_to(dst);continue
            loc=pg.locator(f'#runtime [data-testid="{tid}"]').first;loc.scroll_into_view_if_needed();loc.tap()
        pg.wait_for_timeout(200)
        r=pg.evaluate("({s:athranPreview.status(),p:athranPreview.progress(),solved:document.querySelector('.gx-board')?.dataset.solved,over:document.documentElement.scrollWidth>innerWidth})")
        row=dict(browser=bn,vp=vw,station=sid,solved=r['solved']=='true',reward=r['s']['reward'],recorded=('pz_'+sid) in r['p'],small_targets=small,over=r['over'],errors=list(E),failed=list(F))
        row['pass']=row['solved'] and row['reward'] and row['recorded'] and not small and not row['over'] and not E and not F
        ok&=row['pass'];rows.append(row)
        if vw==390:pg.screenshot(path=str(HERE/f'evidence_solved_{sid}_{bn}.png'),full_page=True)
      ctx.close()
    br.close()
(HERE/'REAL_TAP_RESULTS.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
print('rows',len(rows),'pass',sum(r['pass'] for r in rows))
for r in rows:
  if not r['pass']:print(r)
sys.exit(0 if ok else 1)
