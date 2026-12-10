#!/usr/bin/env python3
"""R04B2: solve visible bridge, grid and compass challenges using real UI.
No private answer state, direct finish calls or modified game clocks.
"""
import itertools,json,math,sys,time,subprocess,re
from collections import deque
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8987 if engine=="chromium" else 8988
base=f"http://127.0.0.1:{port}/"
out=Path("/tmp/g3-r04b2-"+engine+".json")
report={"engine":engine,"status":"FAIL","games":[],"physicalDevice":False}
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
digits=str.maketrans("٠١٢٣٤٥٦٧٨٩","0123456789")
def num(s):return int(s.strip().translate(digits))
def bridge(f):
    board=f.locator(".dx-board")
    lengths=[num(x.split()[-1]) for x in board.locator(".dx-gaplen").all_inner_texts()]
    free=board.locator("button.dx-plank.free")
    weights=[num(x) for x in free.all_inner_texts()]
    def solve(k,available):
        if k==len(lengths):return []
        for n in range(1,len(available)+1):
            for choice in itertools.combinations(available,n):
                if sum(weights[i] for i in choice)!=lengths[k]:continue
                rest=solve(k+1,[i for i in available if i not in choice])
                if rest is not None:return [choice]+rest
        return None
    sol=solve(0,list(range(len(weights))))
    assert sol is not None,(lengths,weights)
    for group in sol:
        for i in group:
            free.filter(has_text=re.compile(r"^"+str(weights[i]).translate(str.maketrans("0123456789","٠١٢٣٤٥٦٧٨٩"))+r"$")).first.click()
def route(f):
    board=f.locator(".dx-board");cells=board.locator("button.dx-cellb")
    classes=cells.evaluate_all("(a)=>a.map(e=>[e.className,e.textContent])")
    n=math.isqrt(len(classes));assert n*n==len(classes)
    start=next(i for i,(c,t) in enumerate(classes) if " me" in c)
    goal=next(i for i,(c,t) in enumerate(classes) if t=="★")
    walls={i for i,(c,t) in enumerate(classes) if " wall" in c}
    q=deque([(start,[])]);seen={start};path=None
    while q:
        x,steps=q.popleft()
        if x==goal:path=steps;break
        for y in (x-n,x+n,x-1,x+1):
            if 0<=y<n*n and y not in walls and y not in seen and abs(y%n-x%n)+abs(y//n-x//n)==1:
                seen.add(y);q.append((y,steps+[y]))
    assert path is not None
    for i in path:cells.nth(i).click()
def compass(f):
    points=0
    dirs=["شمالًا","شرقًا","جنوبًا","غربًا"]
    for round in range(1,7):
        expect(f.locator("#tl")).to_have_text(f"رحلة {round}/6",timeout=15000)
        expect(f.locator("#cgo")).to_be_visible()
        labels=f.locator(".cins span").all_inner_texts()
        route=[next(i for i,d in enumerate(dirs) if d in s) for s in labels]
        assert len(route)>=3
        f.locator("#cgo").click()
        for i,d in enumerate(route):
            head=0 if i==0 else route[i-1]
            if i>0:expect(f.locator(".cstep i.on")).to_have_count(i,timeout=5000)
            f.locator(f'button.ctrain[data-sd="{(d-head)%4}"]').click()
        expect(f.locator("#m")).to_have_text("وصلت إلى وجهتك!",timeout=5000)
        points+=len(route)*25+round*5
    expect(f.locator("#stage .res")).to_be_visible(timeout=12000)
    return points
try:
    time.sleep(.6)
    with sync_playwright() as p:
        b=getattr(p,engine).launch()
        ctx=b.new_context(viewport={"width":430,"height":932},is_mobile=True,has_touch=True)
        pg=ctx.new_page();errors=[]
        pg.on("pageerror",lambda e:errors.append(str(e)))
        pg.goto(base+"NEUROGENESIS/index.html#family-classic")
        pg.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},sentinel:'R04B2',mute:true,discoveryPrefs:{rounds:6,speech:false}}))""")
        for id,driver in [("dx_pack",bridge),("dx_route",route),("compass",compass)]:
            pg.goto(base+"NEUROGENESIS/classic-play.html?game="+id)
            expect(pg.locator("html")).to_have_attribute("data-classic-ready",id,timeout=22000)
            f=pg.frame_locator("#capsule")
            f.locator("#go").click()
            if id=="compass":expected=driver(f)
            else:
                for i in range(6):
                    expect(f.locator(".dx-meta")).to_contain_text(f"{'٠١٢٣٤٥٦٧٨٩'[i+1]} من ٦",timeout=18000)
                    expect(f.locator(".dx-board")).to_be_visible()
                    driver(f)
                    nxt=f.locator(".dx-acts .primary")
                    expect(nxt).to_be_visible(timeout=12000);nxt.click()
                expected=126
            expect(f.locator("#stage .res")).to_be_visible(timeout=12000)
            saved=pg.evaluate("localStorage.getItem('miran:v2')")
            st=json.loads(saved);last=st["hist"][-1]
            assert last["g"]==id and last["pts"]==expected,(id,last,expected)
            assert st["sentinel"]=="R04B2" and len(st["hist"])==len(report["games"])+1
            f.locator("#quit").click()
            pg.wait_for_url("**/NEUROGENESIS/index.html#family-classic",timeout=10000)
            pg.reload()
            assert pg.locator("#capsule").count()==0 and pg.evaluate("localStorage.getItem('miran:v2')")==saved
            report["games"].append({"game":id,"points":expected,"persisted":True,"tasks":6})
            out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
            print("R04B2",id,last,flush=True)
        assert not errors,errors
        report["status"]="PASS";b.close()
finally:
    server.terminate();server.wait()
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print("R04B2_RESULT",json.dumps(report,ensure_ascii=False),flush=True)
