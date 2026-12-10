#!/usr/bin/env python3
"""R04B real UI scored sessions, three additional mechanisms.
No use of hidden answers, finish/record or accelerated clocks.
"""
import json,sys,time,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8983 if engine=="chromium" else 8984
base=f"http://127.0.0.1:{port}/"
out=Path("/tmp/g3-r04b-"+engine+".json")
report={"engine":engine,"status":"FAIL","games":[],"physicalDevice":False}
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
digits=str.maketrans("٠١٢٣٤٥٦٧٨٩−","0123456789-")
def num(s):return int(s.strip().translate(digits))
def cargo(f):
    board=f.locator(".dx-board");big=board.locator(".dx-big")
    # Level one: initial count, two visible signed operations, then choice.
    total=num(big.inner_text())
    for i in range(2):
        expect(big).to_have_class(re.compile(r"dx-big (in|out)"),timeout=4500)
        current=big.inner_text()
        total+=num(current)
        if i==0:
            # The next operation may have identical text; observe scheduled stage by time,
            # not by requiring a text change. Read well inside its 1360ms display window.
            time.sleep(1.40)
    choices=board.locator("button.dx-tile")
    expect(choices.first).to_be_visible(timeout=5000)
    values=[num(x) for x in choices.all_inner_texts()]
    assert total in values,(total,values)
    choices.nth(values.index(total)).click()
def heading(f):
    board=f.locator(".dx-board")
    seq=board.locator(".dx-prog span").all_inner_texts()
    assert len(seq)==2,seq
    ans=sum(1 if "يمين" in x else -1 if "يسار" in x else 2 for x in seq)%4
    board.locator("button.dx-tile").nth(ans).click()
def memory(f):
    board=f.locator(".dx-board");lamps=board.locator("button.dx-lampb")
    # Observer installed before clicking Start; captures actual visible class transitions
    # even when Playwright polling backs off beyond a 420ms flash.
    expect(board.get_by_text("دورك: أعدها بالترتيب",exact=True)).to_be_visible(timeout=9000)
    seq=board.evaluate("""b=>window.__r04FlashLog.filter(x=>x.board===b).map(x=>x.index)""")
    assert len(seq)==3,(seq,"expected three observed visual flashes")
    for i in seq:lamps.nth(i).click()

try:
    time.sleep(.6)
    with sync_playwright() as p:
        b=getattr(p,engine).launch()
        ctx=b.new_context(viewport={"width":430,"height":932},is_mobile=True,has_touch=True)
        pg=ctx.new_page();errors=[]
        pg.on("pageerror",lambda e:errors.append(str(e)))
        pg.goto(base+"NEUROGENESIS/index.html#family-classic")
        pg.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},sentinel:'R04B',mute:true,discoveryPrefs:{rounds:6,speech:false}}))""")
        cases=[("dx_turn",heading),("dx_cargo",cargo),("dx_memory",memory)]
        if len(sys.argv)>2:cases=[x for x in cases if x[0] in sys.argv[2:]]
        assert cases
        for id,driver in cases:
            pg.goto(base+"NEUROGENESIS/classic-play.html?game="+id)
            expect(pg.locator("html")).to_have_attribute("data-classic-ready",id,timeout=22000)
            f=pg.frame_locator("#capsule")
            if id=="dx_memory":
                f.locator("html").evaluate("""()=>{
                  window.__r04FlashLog=[];
                  const o=new MutationObserver(records=>{
                    for(const r of records){
                      const e=r.target;
                      if(!(e instanceof Element)||!e.matches('button.dx-lampb'))continue;
                      const was=(r.oldValue||'').split(/\\s+/).includes('lit');
                      if(!was&&e.classList.contains('lit')){
                        const board=e.closest('.dx-board');
                        if(board&&e.isConnected)window.__r04FlashLog.push({board,index:[...e.parentElement.children].indexOf(e)});
                      }
                    }
                  });
                  o.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
                }""")
            f.locator("#go").click()
            for i in range(6):
                expect(f.locator(".dx-meta")).to_contain_text(f"{'٠١٢٣٤٥٦٧٨٩'[i+1]} من ٦",timeout=18000)
                expect(f.locator(".dx-board")).to_be_visible()
                driver(f)
                nxt=f.locator(".dx-acts .primary")
                expect(nxt).to_be_visible(timeout=12000)
                nxt.click()
            expect(f.locator("#stage .res")).to_be_visible(timeout=12000)
            saved=pg.evaluate("localStorage.getItem('miran:v2')")
            state=json.loads(saved)
            last=state["hist"][-1]
            assert last["g"]==id and last["pts"]==126 and last["idx"]==1000,(id,last)
            assert state["lv"][id]==2 and state["sentinel"]=="R04B",state
            assert len(state["hist"])==len(report["games"])+1,state
            f.locator("#quit").click()
            pg.wait_for_url("**/NEUROGENESIS/index.html#family-classic",timeout=10000)
            assert pg.locator("#capsule").count()==0
            pg.reload()
            assert pg.evaluate("localStorage.getItem('miran:v2')")==saved
            report["games"].append({"game":id,"tasks":6,"points":last["pts"],"level":2,"persisted":True})
            out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
            print("R04B",id,last,flush=True)
        assert not errors,errors
        report["status"]="PASS";b.close()
finally:
    server.terminate();server.wait()
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print("R04B_RESULT",json.dumps(report,ensure_ascii=False),flush=True)
