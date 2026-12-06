#!/usr/bin/env python3
"""R13: append 10 verified visible packages to R12, preserve every approved runtime file."""
from pathlib import Path
import json,hashlib,subprocess,runpy
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
batch=runpy.run_path(str(ROOT/"legacy-rebirth/prepare-batch40.py"))
OUT=batch["OUT"];base=batch["base"]
SNAPSHOT="45e40c06e3fe13d3f23fbc27ab8e661f10b9cc05"
PICKS={
 "033":("pz_parm","تركيب الأدوات"),
 "034":("pz_pboss1","اختبار حارس البوابة"),
 "035":("pz_pclock","برج الساعات"),
 "036":("pz_pcrypt","النقش المخفي"),
 "037":("pz_pdragon","لغة التنانين"),
 "039":("pz_pgarden","قنوات الحديقة"),
 "040":("pz_phall","قاعة الملوك السبعة"),
 "041":("pz_pheart","القلب الأخير"),
 "043":("pz_pjail","شهادات السجناء"),
 "044":("pz_plast","تحدي السجين الأخير"),
}
LIMITS={
 "033":{"ceramic-astra2.png":(720,480),"calm_beige_paper.jpg":(900,900)},
 "034":{"portal-astra2.png":(1080,900)},
 "035":{"tower-astra2.png":(1080,900),"clock_1.png":(300,300),"clock_2.png":(300,300),"clock_3.png":(300,300)},
 "039":{"fountain.png":(240,240)},
 "040":{"thrones-v15.png":(1260,420),"thrones.png":(1260,420)},
 "041":{"beam_reference.png":(1080,180),"fulcrum.png":(240,360)}
}
def limit(n,name):
    if name in LIMITS.get(n,{}):return LIMITS[n][name]
    if name.endswith("_full.png") or name in ("leader.png","hero.png","hero.webp","rawaa.webp"):return (270,360)
    if n=="037" and name.startswith("dragon_"):return (360,360)
    if n=="043" and name.startswith("event"):return (270,270)
    if n in ("033","034","035","036","037","039","040","041","043","044"):return (240,300)
    return None
def digest(b):return hashlib.sha256(b).hexdigest()
def verify_approved():
    release=json.loads(subprocess.check_output(["git","show",SNAPSHOT+":release-manifest.json"],cwd=ROOT))
    assert release["source"]=="71111e9e8a971513a98545b80d7f218826640f69" and release["runtime_files"]==684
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
    assert catalog[:40]==old_catalog and len(catalog)==50 and len({p["id"] for p in catalog})==50
    assert verify_approved()==approved_before
    (OUT/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding="utf-8")
    html=OUT/"index.html"
    html.write_text(html.read_text(encoding="utf-8").replace("اختبار أربعين لغزًا","اختبار خمسين لغزًا"),encoding="utf-8")
    for f in OUT.rglob("*"):
        if f.suffix in (".js",".mjs"):subprocess.run(["node","--check",str(f)],check=True)
    (OUT/"batch50-evidence.json").write_text(json.dumps({"source":base["DONOR"],"approved_snapshot":SNAPSHOT,"approved_runtime_files_verified":approved_before,"catalog_count":50,"new":evidence,"status":"BUILD_ONLY","physical_iphone":"NOT_RUN","ship_redesign":"DEFERRED","tide_redesign":"DEFERRED","audio_redesign":"DEFERRED"},ensure_ascii=False,indent=2),encoding="utf-8")
    print("R13: 50 staged; approved R12 runtime files verified:",approved_before)
if __name__=="__main__":main()
