#!/usr/bin/env python3
"""R11: append 10 verified visible packages to R10, preserve every approved runtime file."""
from pathlib import Path
import json,hashlib,subprocess,runpy
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
batch=runpy.run_path(str(ROOT/"legacy-rebirth/prepare-batch20.py"))
OUT=batch["OUT"];base=batch["base"]
SNAPSHOT="ed036a03160fa4de2a6ad420f6180870824d66f9"
PICKS={
 "012":("pz_alight","المنارة الأخيرة"),
 "013":("pz_aarch","أرشيف الرحلات"),
 "017":("pz_arelic","أرشيف الآثار الأولى"),
 "018":("pz_aring","شجرة الأسماء"),
 "020":("pz_ashade","ساعة الظل"),
 "023":("pz_asong","أغاني الأعماق"),
 "025":("pz_avsong","الوادي يغني"),
 "038":("pz_peng","اختبار مهندس الساعات"),
 "056":("pz_stroke","بخط واحد"),
 "058":("pz_tan","تانغرام المربعات"),
}
# Display-only derivatives, preserving aspect ratios and atlas coordinates.
LIMITS={
 "012":{"leader.png":(240,300),"lens.png":(960,960),"metal-rim-r04.png":(1200,1200)},
 "013":{"leader.png":(240,300),"boat.png":(360,240),"ledger-page.png":(1080,1200)},
 "017":{"nuha_expressions.png":(480,480),"records.png":(900,900)},
 "018":{"rawaa.png":(420,420),"tree.png":(900,900),"wood-master-organic.png":(660,450),"wood-sample-organic.png":(600,360)},
 "020":{"painted-dial.png":(480,480),"painted-pillar.png":(240,240),"painted-sandstone.png":(1080,1080),"ward_full.png":(270,360)},
 "023":{"ward_full.png":(270,360),"whales.png":(1050,600)},
 "025":{"ward_full.png":(270,360),"valley-atlas.png":(900,360)},
 "038":{"dial.png":(300,300),"hand.png":(120,120),"leader.png":(270,360),"sky.webp":(480,480),"star.png":(120,120),"witness.png":(240,300),"workbench.webp":(900,450)},
 "056":{"rawaa_full.png":(270,360),"wax_copper.png":(210,210),"wax_seal.png":(210,210)},
 "058":{"ward_full.png":(270,360)}
}
def limit(n,name):
    if name in LIMITS.get(n,{}):return LIMITS[n][name]
    if n=="058" and name.startswith("ceramic_"):return (180,180)
    return None
def digest(b):return hashlib.sha256(b).hexdigest()
def verify_approved():
    release=json.loads(subprocess.check_output(["git","show",SNAPSHOT+":release-manifest.json"],cwd=ROOT))
    assert release["source"]=="21bd7b05a77740cfc3ca07cef55fe9f0e93c836b" and release["runtime_files"]==344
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
    view_changes=runpy.run_path(str(ROOT/"legacy-rebirth/stabilize-batch30.py"))["stabilize"](OUT)
    assert catalog[:20]==old_catalog and len(catalog)==30 and len({p["id"] for p in catalog})==30
    assert verify_approved()==approved_before
    (OUT/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding="utf-8")
    html=OUT/"index.html"
    html.write_text(html.read_text(encoding="utf-8").replace("اختبار عشرين لغزًا","اختبار ثلاثين لغزًا"),encoding="utf-8")
    for f in OUT.rglob("*"):
        if f.suffix in (".js",".mjs"):subprocess.run(["node","--check",str(f)],check=True)
    (OUT/"batch30-evidence.json").write_text(json.dumps({"source":base["DONOR"],"approved_snapshot":SNAPSHOT,"approved_runtime_files_verified":approved_before,"catalog_count":30,"new":evidence,"derived_view_changes":view_changes,"status":"BUILD_ONLY","physical_iphone":"NOT_RUN","ship_redesign":"DEFERRED","tide_redesign":"DEFERRED"},ensure_ascii=False,indent=2),encoding="utf-8")
    print("R11: 30 staged; approved R10 runtime files verified:",approved_before)
if __name__=="__main__":main()
