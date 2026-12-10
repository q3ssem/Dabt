#!/usr/bin/env python3
"""R04D: eliminate exactly 17 empty retired registries and their provably no-op consumers.
Fails closed on new references. Historical story state and shared child helpers remain.
"""
import json,re,subprocess,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
FILE="LEGACY_NEURO/engine-core.js"
NAMES="PZ_NEW2 PZ_X PZ_Y PZ_Z PZ_Z2 PZ_Z3 PZ_P PZ_P2 PZ_P3 PZ_P4 PZ_P5 PZ_A1 PZ_A2 PZ_A3 PZ_A4 PZ_A5 PZ_W".split()
namepat=r"\b(?:"+"|".join(NAMES)+r")\b"
pattern=re.compile(namepat)
def main():
    p=ROOT/FILE;old=p.read_bytes();s=old.decode("utf-8")
    for n in NAMES:
        s,count=re.subn(r"(?m)^const "+n+r"=\[\s*\];\r?\n","",s)
        assert count==1,(n,"registry not empty or ambiguous",count)
    for n in NAMES:
        s,count=re.subn(r"(?m)^"+n+r"\.forEach\(g=>\{Object\.assign\(g,\{(?:cat:'log',)?puz:1,hidden:1,noIndex:1,nocd:1,norm:m=>m\}\);G\.push\(g\);GM\[g\.id\]=g(?:;PZ_Z\.push\(g\))?\}\);\r?\n","",s)
        assert count==1,(n,"unexpected registration body",count)
    a="PZ_TYPES.splice(PZ_TYPES.length,0,...PZ_NEW2.map(g=>g.id));"
    assert s.count(a)==1;s=s.replace(a+"\n","",1)
    a=", ...PZ_Z.map(g=>g.id)".replace(" ","")
    assert s.count(a)==1;s=s.replace(a,"",1)
    for n in [n for n in NAMES if n.startswith(("PZ_P","PZ_A")) or n=="PZ_W"]:
        s,count=re.subn(r"(?m)^Object\.assign\(ART_FN,Object\.fromEntries\("+n+r"\.map\([^\n]*\)\)\);\r?\n","",s)
        assert count==1,(n,"unexpected art consumer",count)
    assert not pattern.search(s),"remaining engine references"
    files=subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split("\0")
    external=[]
    for name in files:
        if name==FILE or name.startswith(("09_QA/","09_PREVIEW_QA/")):continue
        q=ROOT/name
        if q.suffix.lower() not in {".js",".mjs",".cjs",".html",".ts",".tsx",".jsx"} or not q.is_file():continue
        m=pattern.search(q.read_text(encoding="utf-8",errors="replace"))
        if m:external.append([name,m.group()])
    assert not external,external
    for shared in ["pzPlay","pzLv","pzMax","pzState","RID_CH","carSVG","stGuardian"]:
        assert re.search(r"\b"+shared+r"\b",s)
    p.write_bytes(s.encode("utf-8"))
    subprocess.run(["node","--check",str(p)],check=True)
    report={"registriesRemoved":NAMES,"count":len(NAMES),"bytesRemoved":len(old)-p.stat().st_size,"beforeSHA256":hashlib.sha256(old).hexdigest(),"afterSHA256":hashlib.sha256(p.read_bytes()).hexdigest(),"externalReferences":external,"scope":"empty registries and no-op consumers only"}
    Path("/tmp/g3-r04d.json").write_text(json.dumps(report,indent=2))
    print("R04D_RESULT",json.dumps(report),flush=True)
if __name__=="__main__":main()
