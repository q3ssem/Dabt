#!/usr/bin/env python3
"""R04A: genuine UI-driven scored rounds and capsule lifecycle.
No direct finish/record invocation, no game clock acceleration, no engine modification.
Representative coverage, not certification of all 40 games or physical memory usage.
"""
import itertools,json,sys,time,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]
port=8981 if engine=="chromium" else 8982
base=f"http://127.0.0.1:{port}/"
out=Path("/tmp/g3-r04a-"+engine+".json")
report={"engine":engine,"status":"FAIL","rounds":[],"cancelled":[],"physicalDevice":False}
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def local(pg):
    return pg.evaluate("localStorage.getItem('miran:v2')")
def state(pg):
    return json.loads(local(pg))
def arabic_number(text):
    return int(text.strip().translate(str.maketrans("٠١٢٣٤٥٦٧٨٩","0123456789")))
try:
    time.sleep(.6)
    with sync_playwright() as p:
        b=getattr(p,engine).launch()
        ctx=b.new_context(viewport={"width":430,"height":932},is_mobile=True,has_touch=True)
        pg=ctx.new_page()
        errors=[]
        pg.on("pageerror",lambda e:errors.append(str(e)))
        pg.goto(base+"NEUROGENESIS/index.html#family-classic")
        pg.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},sentinel:'R04A',mute:true}))""")
        def open_game(id):
            pg.goto(base+"NEUROGENESIS/classic-play.html?game="+id)
            expect(pg.locator("html")).to_have_attribute("data-classic-ready",id,timeout=22000)
            f=pg.frame_locator("#capsule")
            expect(f.locator("#go")).to_be_visible()
            assert pg.locator("#capsule").count()==1
            return f
        def close(f):
            f.locator("#quit").click()
            pg.wait_for_url("**/NEUROGENESIS/index.html#family-classic",timeout=10000)
            assert pg.locator("#capsule").count()==0
        def dual(f):
            previous=None
            hits=0
            for i in range(1,23):
                expect(f.locator("#tl")).to_have_text(f"{i}/22",timeout=18000)
                lit=f.locator("#bd .cell.lit")
                expect(lit).to_have_count(1,timeout=4000)
                current=tuple(lit.evaluate("(el)=>[[...el.parentElement.children].indexOf(el),el.textContent]"))
                if previous is not None:
                    if current[0]==previous[0]:
                        f.locator("#bp").click(timeout=1500)
                        hits+=1
                    if current[1]==previous[1]:
                        f.locator("#bl").click(timeout=1500)
                        hits+=1
                previous=current
            expect(f.locator("#stage .res")).to_be_visible(timeout=15000)
            return {"visibleMatches":hits,"expectedPoints":25*hits}
        def balance(f):
            tasks=0
            for k in range(6):
                expect(f.locator(".dx-meta")).to_contain_text(f"{'٠١٢٣٤٥٦٧٨٩'[k+1]} من ٦",timeout=18000)
                board=f.locator(".dx-board")
                weights=board.locator("button.dx-tile")
                target=arabic_number(board.locator("svg text:not(#dxSum)").first.text_content())
                nums=[arabic_number(v) for v in weights.all_inner_texts()]
                solution=next(c for n in range(1,len(nums)+1) for c in itertools.combinations(range(len(nums)),n) if sum(nums[i] for i in c)==target)
                for i in solution: weights.nth(i).click()
                nxt=f.locator(".dx-acts .primary")
                expect(nxt).to_be_visible(timeout=12000)
                nxt.click()
                tasks+=1
            expect(f.locator("#stage .res")).to_be_visible(timeout=12000)
            return {"tasks":tasks,"expectedPoints":126}
        def search(f):
            tasks=0
            for k in range(6):
                expect(f.locator(".dx-meta")).to_contain_text(f"{'٠١٢٣٤٥٦٧٨٩'[k+1]} من ٦",timeout=18000)
                target=f.locator(".dx-ask b").evaluate("(e)=>[e.textContent,e.style.color]")
                dots=f.locator(".dx-field button.dx-dot")
                choices=dots.evaluate_all("(a)=>a.map(e=>[e.textContent,e.style.color])")
                matches=[i for i,v in enumerate(choices) if v==target]
                assert len(matches)==1,(target,choices)
                dots.nth(matches[0]).click()
                nxt=f.locator(".dx-acts .primary")
                expect(nxt).to_be_visible(timeout=12000)
                nxt.click()
                tasks+=1
            expect(f.locator("#stage .res")).to_be_visible(timeout=12000)
            return {"tasks":tasks,"expectedPoints":126}
        for id,driver in [("dual",dual),("dx_balance",balance),("dx_search",search)]:
            f=open_game(id)
            old=state(pg)
            f.locator("#go").click()
            detail=driver(f)
            new=state(pg)
            assert len(new["hist"])==len(old["hist"])+1,(id,new)
            assert new["hist"][:-1]==old["hist"],id
            last=new["hist"][-1]
            assert last["g"]==id and last["pts"]==detail["expectedPoints"],(id,last,detail)
            assert new["best"][id]==last["pts"] and 0<=last["idx"]<=1000,(id,new)
            assert new["sentinel"]=="R04A"
            saved=local(pg)
            close(f)
            assert local(pg)==saved
            pg.reload()
            assert local(pg)==saved
            report["rounds"].append({"game":id,"record":last,**detail,"persistedAfterReload":True})
            out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
            print("R04 scored",id,last,flush=True)
        # Teardown of genuinely started rounds: no ghost results, no extra frame.
        for id in ["dual","dx_balance","dx_search"]*2:
            saved=local(pg)
            f=open_game(id)
            f.locator("#go").click()
            expect(f.locator("#stage .intro")).to_have_count(0,timeout=22000)
            close(f)
            pg.wait_for_timeout(800)
            assert local(pg)==saved,(id,"unexpected save after cancellation")
            report["cancelled"].append({"game":id,"saveUnchanged":True,"frameRemoved":True})
        assert not errors,errors
        report["status"]="PASS"
        b.close()
finally:
    server.terminate()
    server.wait()
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print("R04_RESULT",json.dumps(report,ensure_ascii=False),flush=True)
