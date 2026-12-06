"""R07 browser gate for 7 additional engines. No production saves or win injections."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);url=sys.argv[2]
cases=[
 ("pz_laser","الليزر والمرايا",'[data-mirror="0"]'),
 ("pz_rush","مواقف السيارات",None),
 ("pz_aroot","ممرات راعي الجذور",'[data-action="move:w"]'),
 ("pz_flow","توصيل المسارات",'[data-action="cell:0"]'),
 ("pz_pipe","الأنابيب",'[data-rotate="0"]'),
 ("pz_river","عبور النهر",'[data-act="select"][data-i="0"]'),
 ("pz_yhold","السفينة الغارقة",'[data-cell="29"]')
]
prefix="mindlab:legacy-rebirth-pilot:r01:"
diag="document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics()"
def snapshot(pg):return pg.evaluate(diag)
def keys(pg):return pg.evaluate("(p)=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith(p)))",prefix)
def rush_move(frame,state):
    cars=state["cars"]
    for i,(y,x,length,vertical,*_) in enumerate(cars):
        occupied={(c[0]+k*c[3],c[1]+k*(1-c[3])) for j,c in enumerate(cars) if j!=i for k in range(c[2])}
        for n,k in [(-1,-1),(1,length)]:
            yy=y+k*vertical;xx=x+k*(1-vertical)
            if 0<=yy<6 and 0<=xx<6 and (yy,xx) not in occupied:
                key=("ArrowDown" if n>0 else "ArrowUp") if vertical else ("ArrowRight" if n>0 else "ArrowLeft")
                frame.locator('[data-car="%d"]'%i).press(key)
                return
    raise AssertionError("no legal one-cell move")
def open_case(pg,title):
    pg.locator('#rebirth-entry').click()
    f=pg.frame_locator('#rebirth-overlay iframe')
    f.get_by_role('button',name=title,exact=True).click()
    pg.wait_for_function(diag+"?.host.mounted===true")
    pg.wait_for_function(diag+"?.preload.status==='ready'")
    return f
def observe(pg):
    pg.evaluate("""()=>{
      const w=document.querySelector('#rebirth-overlay iframe').contentWindow;
      const r=w.document.querySelector('.puzzle-runtime').shadowRoot;
      w.r07={added:0,removed:0,srcChanges:0,addedElements:0};
      const count=n=>n.nodeType===1?Number(n.matches('img,svg image'))+n.querySelectorAll('img,svg image').length:0;
      w.r07Observer=new w.MutationObserver(records=>{for(const a of records){
        if(a.type==='attributes'){if(a.target.matches('img,svg image'))w.r07.srcChanges++;continue}
        for(const n of a.addedNodes){w.r07.added+=count(n);if(n.nodeType===1)w.r07.addedElements+=1+n.querySelectorAll('*').length}
        for(const n of a.removedNodes)w.r07.removed+=count(n);
      }});
      w.r07Observer.observe(r,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href']});
    }""")
results=[]
with sync_playwright() as p:
 for name in ('chromium','webkit'):
  b=getattr(p,name).launch()
  for gid,title,selector in cases:
   row={'browser':name,'id':gid,'width':430}
   ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block')
   ctx.add_init_script("if(window===window.top && !localStorage.getItem('dabt:mode'))localStorage.setItem('dabt:mode','main')")
   pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
   try:
    pg.goto(url,wait_until='domcontentloaded')
    pg.locator('#rebirth-entry').wait_for(state='visible')
    old=keys(pg);f=open_case(pg,title)
    start=snapshot(pg)
    assert start['preload']['estimatedBytes']<=12*1024*1024 and start['preload']['count']>0
    row['preload']=start['preload']
    pg.screenshot(path=str(out/(name+'-'+gid+'-initial.png')))
    observe(pg)
    if selector:f.locator(selector).first.click()
    else:rush_move(f,start['snapshot'])
    pg.wait_for_function("(before)=>JSON.stringify(document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().snapshot)!==before",arg=json.dumps(start['snapshot'],ensure_ascii=False,separators=(',',':')))
    changed=snapshot(pg)
    assert changed['snapshot']!=start['snapshot'] and changed['status']['save']=='ok'
    row['motion']=pg.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.r07")
    pg.screenshot(path=str(out/(name+'-'+gid+'-changed.png')))
    pg.locator('#rebirth-close').click()
    assert keys(pg)==old and pg.locator('#rebirth-overlay iframe').count()==0
    f=open_case(pg,title)
    assert snapshot(pg)['snapshot']==changed['snapshot']
    f.locator('#close').click()
    released=snapshot(pg)
    assert released['host']['resources']['total']==0 and released['preload']['retained']==0
    pg.locator('#rebirth-close').click()
    row['functional']='PASS'
    row['motion_gate']='REVIEW' if row['motion']['added'] or row['motion']['removed'] else 'NO_IMAGE_NODE_CHURN_IN_ONE_ACTION'
   except Exception as e:
    row['functional']='FAIL';row['error']=str(e)
    try:pg.screenshot(path=str(out/(name+'-'+gid+'-failure.png')))
    except Exception:pass
   finally:
    row['page_errors']=errors
    results.append(row);ctx.close()
    (out/'batch10-browser-results.json').write_text(json.dumps({'cases':results,'scope':'one valid action per additional engine; not full solution or 50-move certification','iphone':'NOT_RUN'},ensure_ascii=False,indent=2))
  b.close()
assert len(results)==14 and all(x['functional']=='PASS' for x in results),[(r['id'],r['browser'],r.get('error')) for r in results if r['functional']!='PASS']
print("R07 functional smoke: 14/14. Image churn is diagnostic, not approved for expansion.")
