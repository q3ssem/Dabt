#!/usr/bin/env python3
"""Release preflight: reject incomplete R11 results; no deployment side effects."""
import argparse,json,sys
from pathlib import Path
IDS={"pz_alight","pz_aarch","pz_arelic","pz_aring","pz_ashade","pz_asong","pz_avsong","pz_peng","pz_stroke","pz_tan"}
BROWSERS={"chromium","webkit"}
EXPECTED={(i,b) for i in IDS for b in BROWSERS}
def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))
def check(build,smoke,full):
    failures=[]
    def require(ok,msg):
        if not ok:failures.append(msg)
    require(build.get("approved_snapshot")=="ed036a03160fa4de2a6ad420f6180870824d66f9","wrong R10 snapshot")
    require(build.get("approved_runtime_files_verified")==342,"R10 runtime file verification incomplete")
    require(build.get("catalog_count")==30,"catalog must contain 30 engines")
    new=build.get("new",[])
    require(len(new)==10 and {r["id"] for r in new}==IDS,"new package set mismatch")
    for r in new:require(0<r["display_rgba_estimate"]<=12*1024*1024,r["id"]+": image memory budget")
    for label,doc in (("smoke",smoke),("full",full)):
        rows=doc.get("cases",[])
        require(len(rows)==20 and {(r["id"],r["browser"]) for r in rows}==EXPECTED,label+": incomplete/duplicate browser cases")
        for r in rows:
            name=label+":"+r["browser"]+":"+r["id"]
            require(not r.get("page_errors"),name+": JavaScript errors")
            require(r.get("functional" if label=="smoke" else "status")=="PASS",name+": functional failure")
            motion=r.get("motion" if label=="smoke" else "regular_motion",{})
            for k in ("added","removed"):
                require(motion.get(k)==0,name+": image "+k+"="+str(motion.get(k)))
            if label=="smoke":
                require(r.get("first_action_audio") is True,name+": first action audio missing")
                if r["id"] in ("pz_asong","pz_avsong"):
                    require(r.get("melody_audio_started") is True and r.get("melody_highlight_and_completion") is True,name+": authored melody playback not proven")
            if label=="full":
                require(r.get("actions")==r.get("planned") and r.get("actions",0)>0,name+": incomplete route")
                for k in ("reward_once","mid_restore","final_restore","old_storage_unchanged","first_action_audio"):
                    require(r.get(k) is True,name+": "+k+" not proven")
                require(motion.get("srcChanges")==0,name+": nonterminal image source churn")
                samples=r.get("dispatch_samples_ms",[])
                require(bool(samples) and 0<=r.get("dispatch_p95_ms",999)<=100,name+": internal dispatch P95 above budget or missing")
    return failures
def main():
    p=argparse.ArgumentParser()
    p.add_argument("build");p.add_argument("smoke");p.add_argument("full");p.add_argument("--output",required=True)
    a=p.parse_args();failures=check(read(a.build),read(a.smoke),read(a.full))
    report={"status":"PASS" if not failures else "HOLD","failures":failures,"scope":"automated evidence gate only; source identity of artifacts must be checked against CI commit by reviewer","remaining":["visual geometry and comparison","canvas paint/flicker on actual iPhone","physical audio audibility","owner approval","native legacy integration"]}
    Path(a.output).write_text(json.dumps(report,indent=2,ensure_ascii=False))
    print(json.dumps(report,indent=2,ensure_ascii=False))
    sys.exit(bool(failures))
if __name__=="__main__":main()
