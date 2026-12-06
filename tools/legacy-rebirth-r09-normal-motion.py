"""R08 full-route replay through real UI. Witnesses never belong in deployed assets.
Tests 7 puzzles in 2 engines; adds no production behavior or win injection.
Image-node churn is tracked separately from legitimate guide/terminal changes.
"""
from pathlib import Path
import json,sys,time,statistics
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
W=json.loads((ROOT/"tools/rebirth-r08-qa-witnesses.json").read_text())
OUT=Path(sys.argv[1]);OUT.mkdir(parents=True,exist_ok=True)
URL=sys.argv[2]
PREFIX="mindlab:legacy-rebirth-pilot:r01:"
D="document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics()"
CASES=[
 ("pz_laser","الليزر والمرايا","laser"),
 ("pz_rush","مواقف السيارات","rush"),
 ("pz_aroot","ممرات راعي الجذور","roots"),
 ("pz_flow","توصيل المسارات","flow"),
 ("pz_pipe","الأنابيب","pipe"),
 ("pz_river","عبور النهر","river"),
 ("pz_yhold","السفينة الغارقة","ship")]
VERTICAL={1,2,3,4,5,8,10}
def diag(p):return p.evaluate(D)
def oldkeys(p):return p.evaluate("(prefix)=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith(prefix)))",PREFIX)
def progress(p):return p.evaluate("(prefix)=>JSON.parse(localStorage.getItem(prefix+'mindlab6:progress:pilot:v1')||'[]')",PREFIX)
def launch(p,title):
    p.locator('#rebirth-entry').click()
    f=p.frame_locator('#rebirth-overlay iframe')
    f.get_by_role('button',name=title,exact=True).click()
    p.wait_for_function(D+"?.host.mounted===true")
    p.wait_for_function(D+"?.preload.status==='ready'")
    return f
def instrument_dispatch(p):
    iframe=next(f for f in p.frames if '/legacy-rebirth/pilot/index.html' in f.url)
    iframe.evaluate("""async()=>{
      const w=window;
      const {Host}=await import(new URL('./02_CORE/host.js',document.baseURI).href);
      w.r09Dispatch=[];
      if(!Host.prototype.__r09Measured){
        const original=Host.prototype.dispatch;
        Host.prototype.dispatch=function(action){
          const t=w.performance.now();
          try{return original.call(this,action)}
          finally{w.r09Dispatch.push({type:action?.type,ms:w.performance.now()-t})}
        };
        Host.prototype.__r09Measured=true;
      }
    }""")
def observe(p):
    instrument_dispatch(p)
    p.evaluate("""()=>{
      const w=document.querySelector('#rebirth-overlay iframe').contentWindow;
      const r=w.document.querySelector('.puzzle-runtime').shadowRoot;
      w.r08={added:0,removed:0,srcChanges:0,addedElements:0};
      const count=n=>n.nodeType===1?Number(n.matches('img,svg image'))+n.querySelectorAll('img,svg image').length:0;
      w.r08Observer=new w.MutationObserver(records=>{for(const a of records){
        if(a.type==='attributes'){if(a.target.matches('img,svg image')&&a.oldValue!==a.target.getAttribute(a.attributeName))w.r08.srcChanges++;continue}
        for(const n of a.addedNodes){w.r08.added+=count(n);if(n.nodeType===1)w.r08.addedElements+=1+n.querySelectorAll('*').length}
        for(const n of a.removedNodes)w.r08.removed+=count(n);
      }});
      w.r08Observer.observe(r,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['src','href']});
    }""")
def stats(p):return p.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.r08")
def action(p,f,op):
    if op[0]=="key":
        _,i,n=op
        car=f.locator('[data-car="%d"]'%i)
        car.scroll_into_view_if_needed()
        box=car.bounding_box()
        board=f.locator('.puzzle-runtime #board')
        unit=board.evaluate("(e)=>e.clientWidth/7")
        x=box['x']+box['width']/2;y=box['y']+box['height']/2
        p.mouse.move(x,y);p.mouse.down()
        p.mouse.move(x+(0 if i in VERTICAL else n*unit),y+(n*unit if i in VERTICAL else 0),steps=5)
        p.mouse.up()
    else:
        f.locator(op[1]).filter(visible=True).first.tap(timeout=10000)
def operations(k):
    if k=="laser":return [("tap",'[data-mirror="%d"]'%i) for i in W[k]]
    if k=="rush":return [("key",i,n) for i,n in W[k]]
    if k=="roots":return [("tap",'[data-action="move:%s"]'%a) for a in W[k]]
    if k=="flow":return [("tap",'[data-action="cell:%d"]'%i) for path in W[k] for i in path]
    if k=="pipe":return [("tap",'[data-rotate="%d"]'%i) for i in W[k]]
    if k=="ship":return [("tap",'[data-cell="%d"]'%i) for i in W[k]]
    return [op for cargo in W[k] for op in ([("tap",'[data-act="select"][data-i="%d"]'%i) for i in cargo]+[("tap",'[data-act="sail"]')])]
def ship_geometry(p,op):
    target=int(op[1].split('"')[1])
    return p.evaluate("""i=>{
      const r=document.querySelector('#rebirth-overlay iframe').contentWindow.document.querySelector('.puzzle-runtime').shadowRoot;
      const a=r.querySelector('.board > .player'),b=r.querySelector('[data-cell="'+i+'"]');
      if(!a||!b)return false;
      const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
      return Math.abs((x.left+x.width/2)-(y.left+y.width/2))<3 && Math.abs((x.top+x.height/2)-(y.top+y.height/2))<3;
    }""",target)
results=[]
with sync_playwright() as pw:
 for engine in ("chromium","webkit"):
    browser=getattr(pw,engine).launch()
    for gid,title,k in CASES:
        ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='no-preference')
        ctx.add_init_script("if(window===window.top && !localStorage.getItem('dabt:mode'))localStorage.setItem('dabt:mode','main')")
        page=ctx.new_page(); errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        row={'id':gid,'browser':engine,'width':430,'actions':0,'planned':len(operations(k))}
        try:
            page.goto(URL,wait_until='domcontentloaded')
            page.locator('#rebirth-entry').wait_for(state='visible')
            old=oldkeys(page);f=launch(page,title)
            assert gid not in progress(page)
            assert diag(page)['preload']['estimatedBytes']<=12*1024*1024
            observe(page)
            timings=[];internal=[];regular=[];total=operations(k)
            for index,op in enumerate(total):
                before=diag(page)['snapshot'];m0=stats(page)
                page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.r09Dispatch=[]")
                t=time.perf_counter()
                action(page,f,op)
                after=diag(page)
                timings.append((time.perf_counter()-t)*1000)
                assert before!=after['snapshot'],(gid,index,'rejected/no state change',op)
                assert after['status']['save']=='ok',(gid,index,'save')
                row['actions']+=1
                dispatch=page.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.r09Dispatch")
                assert len(dispatch)==1,(gid,index,'expected exactly one dispatch',dispatch)
                internal.append(dispatch[0]['ms'])
                if k=='river' and 'data-act="sail"' in op[1]:
                    page.wait_for_function("document.querySelector('#rebirth-overlay iframe').contentWindow.document.querySelector('.puzzle-runtime').shadowRoot.querySelector('.river')?.getAttribute('aria-busy')!=='true'",timeout=5000)
                if k=="ship":assert ship_geometry(page,op),(gid,index,'player not centered in chosen cell')
                m1=stats(page)
                if index<len(total)-1:regular.append({key:m1[key]-m0[key] for key in m0})
                if index==len(total)//2:
                    # Mid-run close/reopen proves recovery of a nontrivial partial state.
                    page.locator('#rebirth-close').click()
                    assert oldkeys(page)==old
                    f=launch(page,title)
                    assert diag(page)['snapshot']==after['snapshot'],(gid,'mid-restore')
                    observe(page)
            assert progress(page).count(gid)==1,(gid,'not solved exactly once')
            solved=diag(page)['snapshot']
            page.screenshot(path=str(OUT/(engine+'-'+gid+'-full-solved.png')))
            page.locator('#rebirth-close').click()
            assert oldkeys(page)==old
            f=launch(page,title)
            assert diag(page)['snapshot']==solved and progress(page).count(gid)==1
            f.locator('body > header > #close').click()
            released=diag(page)
            assert released['host']['resources']['total']==0 and released['preload']['retained']==0
            page.locator('#rebirth-close').click()
            assert oldkeys(page)==old and not errors
            row.update({'status':'PASS','reward_once':True,'mid_restore':True,'final_restore':True,'old_storage_unchanged':True,'regular_motion':{key:sum(x[key] for x in regular) for key in ('added','removed','srcChanges','addedElements')},'dispatch_samples_ms':internal,'dispatch_median_ms':round(statistics.median(internal),3),'dispatch_p95_ms':round(sorted(internal)[min(len(internal)-1,int(len(internal)*.95))],3),'dispatch_max_ms':round(max(internal),3),'automation_roundtrip_median_ms':round(statistics.median(timings),2),'automation_roundtrip_p95_ms':round(sorted(timings)[min(len(timings)-1,int(len(timings)*.95))],2)})
        except Exception as ex:
            row['status']='FAIL';row['error']=str(ex)
            try:page.screenshot(path=str(OUT/(engine+'-'+gid+'-full-failed.png')))
            except Exception:pass
        finally:
            row['page_errors']=errors
            results.append(row);ctx.close()
            (OUT/'r09-normal-motion-results.json').write_text(json.dumps({'cases':results,'scope':'UI taps and real pointer drag for parking; normal motion; full route; no direct win calls','timing_note':'Dispatch timings measured inside Host.dispatch, excluding physical touch and paint. Automation round-trip separately.','iphone':'NOT_RUN'},ensure_ascii=False,indent=2))
    browser.close()
assert len(results)==14 and all(r['status']=='PASS' for r in results),[(r['browser'],r['id'],r.get('error')) for r in results if r['status']!='PASS']
print('R09 normal-motion gate 14/14')
