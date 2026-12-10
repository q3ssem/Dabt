#!/usr/bin/env python3
"""R04C: repeated iframe lifecycle, timing, offline play, verified persistence.
Chromium heap metrics are diagnostic only; WebKit heap and physical iPhone memory unmeasured.
"""
import json,sys,time,subprocess,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8985 if engine=="chromium" else 8986
base=f"http://127.0.0.1:{port}/"
out=Path("/tmp/g3-r04c-"+engine+".json")
report={"engine":engine,"status":"FAIL","physicalDevice":False,"cycles":[],"heapSamples":[]}
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.6)
    with sync_playwright() as p:
        b=getattr(p,engine).launch()
        ctx=b.new_context(viewport={"width":430,"height":932},is_mobile=True,has_touch=True)
        pg=ctx.new_page();errors=[]
        pg.on("pageerror",lambda e:errors.append(str(e)))
        pg.goto(base+"03_APPLICATION/index.html#downloads")
        cdp=ctx.new_cdp_session(pg) if engine=="chromium" else None
        if cdp:
            cdp.send("Storage.overrideQuotaForOrigin",{"origin":base.rstrip("/"),"quotaSize":1024*1024*1024})
            cdp.send("Performance.enable")
        pg.wait_for_function("!!navigator.serviceWorker.controller",timeout=90000)
        ask="""type=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error(type+' timeout')),90000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group:'brain',mode:'safe'},[c.port2])})"""
        status=pg.evaluate(ask,"library-offline-status")
        for batch in range(150):
            if status.get("complete"):break
            before=status["readyFiles"]
            status=pg.evaluate(ask,"library-offline-batch")
            assert status["status"]=="ok" and status["readyFiles"]>before,status
        assert status["complete"] and status["readyFiles"]==status["totalFiles"],status
        report["brainCache"]=status
        pg.evaluate("""()=>localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},sentinel:'R04C',mute:true}))""")
        def saved():return pg.evaluate("localStorage.getItem('miran:v2')")
        def heap():
            if cdp:
                try:
                    cdp.send("HeapProfiler.collectGarbage")
                    return cdp.send("Runtime.getHeapUsage")
                except Exception:return None
            return None
        def cycle(id,offline=False):
            before=saved()
            t=time.monotonic()
            pg.goto(base+"NEUROGENESIS/classic-play.html?game="+id)
            expect(pg.locator("html")).to_have_attribute("data-classic-ready",id,timeout=22000)
            f=pg.frame_locator("#capsule")
            ready=round((time.monotonic()-t)*1000)
            assert pg.locator("#capsule").count()==1
            f.locator("#go").click()
            expect(f.locator("#stage .intro")).to_have_count(0,timeout=22000)
            f.locator("#quit").click()
            pg.wait_for_url("**/NEUROGENESIS/index.html#family-classic",timeout=10000)
            assert pg.locator("#capsule").count()==0 and saved()==before
            assert len(pg.frames)==1
            report["cycles"].append({"game":id,"offline":offline,"readyMs":ready,"saveUnchanged":True,"framesAfterClose":len(pg.frames)})
        for i in range(12):
            cycle(["dual","dx_balance","dx_search","dx_turn"][i%4])
            if i in (3,7,11):
                sample=heap()
                if sample:report["heapSamples"].append({"afterCycles":i+1,**sample})
        server.terminate();server.wait();ctx.set_offline(True)
        for id in ("dx_turn","dx_search","dual"):
            cycle(id,True)
        # Complete a real offline scored round using visible search stimuli.
        pg.goto(base+"NEUROGENESIS/classic-play.html?game=dx_search")
        expect(pg.locator("html")).to_have_attribute("data-classic-ready","dx_search",timeout=22000)
        f=pg.frame_locator("#capsule")
        f.locator("#go").click()
        for i in range(6):
            expect(f.locator(".dx-meta")).to_contain_text(f"{'٠١٢٣٤٥٦٧٨٩'[i+1]} من ٦",timeout=18000)
            target=f.locator(".dx-ask b").evaluate("(e)=>[e.textContent,e.style.color]")
            dots=f.locator(".dx-field button.dx-dot")
            matches=[j for j,v in enumerate(dots.evaluate_all("(a)=>a.map(e=>[e.textContent,e.style.color])")) if v==target]
            assert len(matches)==1
            dots.nth(matches[0]).click()
            nxt=f.locator(".dx-acts .primary")
            expect(nxt).to_be_visible(timeout=12000);nxt.click()
        expect(f.locator("#stage .res")).to_be_visible(timeout=12000)
        snapshot=saved()
        st=json.loads(snapshot)
        assert len(st["hist"])==1 and st["hist"][0]["g"]=="dx_search" and st["hist"][0]["pts"]==126
        f.locator("#quit").click()
        pg.wait_for_url("**/NEUROGENESIS/index.html#family-classic",timeout=10000)
        pg.reload()
        assert saved()==snapshot and len(pg.frames)==1
        assert not errors,errors
        report["offlineScored"]=True
        timings=sorted(r["readyMs"] for r in report["cycles"] if not r["offline"])
        report["onlineReadyMs"]={"median":statistics.median(timings),"max":max(timings)}
        report["status"]="PASS";b.close()
finally:
    if server.poll() is None:server.terminate();server.wait()
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print("R04C_RESULT",json.dumps(report,ensure_ascii=False),flush=True)
