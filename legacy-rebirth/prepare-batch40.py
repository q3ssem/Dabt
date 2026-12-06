#!/usr/bin/env python3
"""R12: append 10 verified visible packages to R11, preserve every approved runtime file."""
from pathlib import Path
import json,hashlib,subprocess,runpy
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
batch=runpy.run_path(str(ROOT/"legacy-rebirth/prepare-batch30.py"))
OUT=batch["OUT"];base=batch["base"]
SNAPSHOT="75b6ebe83294fd1acd580e0b9cc79e90d876ef54"
PICKS={
 "014":("pz_acity","المدينة الحية"),
 "015":("pz_acur","حيث تعود الأشياء"),
 "016":("pz_aecho","مصدر الصوت"),
 "022":("pz_asilent","الماء الصافي"),
 "024":("pz_aswarm","سرب البياض"),
 "026":("pz_binary","شمس وقمر"),
 "027":("pz_door","أبواب القصر"),
 "029":("pz_grid","شبكة المنطق"),
 "031":("pz_lights","أطفئ الأنوار"),
 "032":("pz_lock","القفل السري"),
}
LIMITS={
 "014":{"nuha_expressions.png":(480,480)},
 "015":{"rawaa_expressions.png":(480,480),"water.png":(912,966),"coast.png":(240,966)},
 "016":{"ward_expressions.png":(480,480),"floor.png":(1080,1080)},
 "022":{"lake.png":(1080,650),"events.png":(840,660)},
 "024":{"bird-tracks-r05.png":(312,156),"excavation-atlas.png":(480,320)},
 "026":{"celestial-atlas.png":(480,320),"wooden-frame-r05.png":(1080,1080)},
 "027":{"palace-guardian-r05.png":(444,222)},
 "029":{"journal-atlas.png":(480,480)},
 "031":{"keeper-atlas.png":(480,480)},
 "032":{"lock_4_closed.png":(900,660),"lock_4_open.png":(900,660)}
}
def limit(n,name):
    if name in LIMITS.get(n,{}):return LIMITS[n][name]
    if name in ("leader.png","ward_full.png"):return (270,360)
    if n=="014":return (270,270)
    if n=="015":return (210,210)
    if n=="016":return (150,150)
    if n=="027":return (330,420)
    if n in ("029","031") and name.startswith("sprite-"):return (210,210)
    return None
def digest(b):return hashlib.sha256(b).hexdigest()
def verify_approved():
    release=json.loads(subprocess.check_output(["git","show",SNAPSHOT+":release-manifest.json"],cwd=ROOT))
    assert release["source"]=="61bc1e66f7751540e00f58acff4ad1d70a1bd393" and release["runtime_files"]==504
    checked=0
    for row in release["files"]:
        # Only catalog and outer HTML may change when appending packages.
        if row["file"] in ("index.html","catalog.json"):continue
        p=OUT/base["safe_path"](row["file"])
        assert p.is_file() and digest(p.read_bytes())==row["sha256"],"approved runtime changed: "+row["file"]
        checked+=1
    return checked
def main():
    batch["main"]()
    approved_before=verify_approved()
    source=base["source"];safe=base["safe_path"]
    catalog=json.loads((OUT/"catalog.json").read_text())
    old_catalog=json.loads(json.dumps(catalog))
    selected=[x for x in json.loads(source("04_PUZZLES/PACKAGE_MANIFESTS.json"))["packages"] if x["number"] in PICKS]
    assert len(selected)==10
    evidence=[]
    for p in selected:
        n=p["number"];pid,title=PICKS[n];assert p["id"]==pid and p["visibility"]=="normal"
        files={}
        for row in p["code"]+p["assets"]:
            name=row["path"];b=source(name);assert len(b)==row["bytes"] and digest(b)==row["sha256"],name
            dest=OUT/safe(name)
            if dest.exists():
                assert dest.read_bytes()==b,"shared dependency differs: "+name
            else:
                dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
            files[name]=b
        images=[];changes=[];original_rgba=0
        for name,b in files.items():
            dest=OUT/safe(name)
            if dest.suffix.lower() not in {".png",".jpg",".jpeg",".webp"}:continue
            with Image.open(dest) as im:
                size=im.size;original_rgba+=size[0]*size[1]*4
                cap=limit(n,dest.name);after=size
                if cap and (size[0]>cap[0] or size[1]>cap[1]):
                    fmt=im.format;art=im.convert("RGB" if fmt=="JPEG" else "RGBA")
                    art.thumbnail(cap,Image.Resampling.LANCZOS)
                    opts={"quality":92} if fmt=="JPEG" else {"lossless":True,"method":4} if fmt=="WEBP" else {"optimize":True}
                    art.save(dest,format=fmt,**opts);after=art.size
                    changes.append({"path":name,"source_size":size,"display_size":after,"source_sha256":digest(b),"display_sha256":digest(dest.read_bytes()),"source_bytes":len(b),"display_bytes":dest.stat().st_size})
            images.append({"path":name,"width":after[0],"height":after[1]})
        estimate=sum(x["width"]*x["height"]*4 for x in images)
        assert estimate<=12*1024*1024,(pid,"decoded budget exceeded",estimate)
        catalog.append({"id":pid,"title":title,"entry":p["entry"],"version":p["version"],"images":images,"decoded_estimate_bytes":estimate})
        evidence.append({"id":pid,"number":n,"source_files_verified":len(files),"original_rgba_estimate":original_rgba,"display_rgba_estimate":estimate,"derivatives":changes,"view_status":"donor unchanged; motion certification pending"})
    view_changes=runpy.run_path(str(ROOT/"legacy-rebirth/stabilize-batch40.py"))["stabilize"](OUT)
    assert catalog[:30]==old_catalog and len(catalog)==40 and len({p["id"] for p in catalog})==40
    assert verify_approved()==approved_before
    (OUT/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding="utf-8")
    html=OUT/"index.html"
    html.write_text(html.read_text(encoding="utf-8").replace("اختبار ثلاثين لغزًا","اختبار أربعين لغزًا"),encoding="utf-8")
    for f in OUT.rglob("*"):
        if f.suffix in (".js",".mjs"):subprocess.run(["node","--check",str(f)],check=True)
    (OUT/"batch40-evidence.json").write_text(json.dumps({"source":base["DONOR"],"approved_snapshot":SNAPSHOT,"approved_runtime_files_verified":approved_before,"catalog_count":40,"new":evidence,"derived_view_changes":view_changes,"status":"BUILD_ONLY","physical_iphone":"NOT_RUN","ship_redesign":"DEFERRED","tide_redesign":"DEFERRED","audio_redesign":"DEFERRED"},ensure_ascii=False,indent=2),encoding="utf-8")
    print("R12: 40 staged; approved R11 runtime files verified:",approved_before)
if __name__=="__main__":main()
