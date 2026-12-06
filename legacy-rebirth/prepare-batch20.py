#!/usr/bin/env python3
"""R10: append 10 verified visible packages to R09, preserve every approved runtime file."""
from pathlib import Path
import json,hashlib,subprocess,runpy
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
batch=runpy.run_path(str(ROOT/"legacy-rebirth/prepare-batch10.py"))
OUT=batch["OUT"];base=batch["base"]
SNAPSHOT="3ba00dcddba5b2d0ca97ed84bca73880445d7dbc"
PICKS={
 "001":("pz_tpath","خريطة القرصان"),
 "002":("pz_aheart","قلب أَثْرَان"),
 "008":("pz_aflow","مفترقات التيار"),
 "009":("pz_agiant","عادات العمالقة"),
 "010":("pz_aherd","عبور القطيع"),
 "011":("pz_alayer","طبقات الزمن"),
 "021":("pz_ashell","أغنية الأصداف"),
 "030":("pz_ice","الجليد المنزلق"),
 "055":("pz_soko","صناديق المخزن"),
 "077":("pz_ytide","صخور المدّ"),
}
# Provisional caps derived from actual stage/view sizing, never overwrite originals.
# 002 border-image has fixed source-pixel slices; keep that frame unchanged.
LIMITS={
 "001":{"island_map_continuous.jpg":(1200,1200),"coastal-lighthouse-r03.png":(150,210)},
 "002":{"land.webp":(360,360),"sea.webp":(360,360)},
 "008":{"leader.png":(192,256),"river-strip-ink-watercolor-r03.png":(1200,600),"tidal-bay.png":(900,600),"tidal-inlet.png":(480,480),"tidal-water.png":(1080,900)},
 "009":{"grass.png":(1080,1080),"leader.png":(270,300),"pond.png":(300,300),"wide-foot.png":(150,180)},
 "010":{"grass.png":(1128,1128),"giant.png":(240,240),"leader.png":(270,300)},
 "011":{"nuha_expressions.png":(420,420)},
 "021":{"shells-light.png":(600,420),"ward_full.png":(270,360)},
 "030":{"ice_lake_continuous.jpg":(1080,1080)},
 "055":{"ward_full.png":(240,300),"shibl.webp":(270,300)},
 "077":{"tidal_crossing_board.jpg":(1080,1260),"calm_beige_paper.jpg":(720,960),"rawaa_welcome.png":(270,360)}
}
def limit(n,name):
    if name in LIMITS.get(n,{}):return LIMITS[n][name]
    if n=="001":
        if name.startswith("nuha_"):return (192,256)
        return (300,300)
    if n=="002" and name.startswith("leader_"):return (192,256)
    if n=="011" and name.startswith("organic-layer-"):return (1200,240)
    if n=="011" and name.startswith("mineral-"):return (360,780)
    if n=="030":return (270,360)
    if n=="055":return (270,270)
    if n=="077":return (270,300)
    return None
def digest(b):return hashlib.sha256(b).hexdigest()
def verify_approved():
    release=json.loads(subprocess.check_output(["git","show",SNAPSHOT+":release-manifest.json"],cwd=ROOT))
    assert release["source"]=="66fadfb3226c665b879812aced499f1f85803fdd" and release["runtime_files"]==192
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
    view_changes=runpy.run_path(str(ROOT/"legacy-rebirth/stabilize-batch20.py"))["stabilize"](OUT)
    assert catalog[:10]==old_catalog and len(catalog)==20 and len({p["id"] for p in catalog})==20
    assert verify_approved()==approved_before
    (OUT/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding="utf-8")
    html=OUT/"index.html"
    html.write_text(html.read_text(encoding="utf-8").replace("اختبار عشرة ألغاز","اختبار عشرين لغزًا"),encoding="utf-8")
    for f in OUT.rglob("*"):
        if f.suffix in (".js",".mjs"):subprocess.run(["node","--check",str(f)],check=True)
    (OUT/"batch20-evidence.json").write_text(json.dumps({"source":base["DONOR"],"approved_snapshot":SNAPSHOT,"approved_runtime_files_verified":approved_before,"catalog_count":20,"new":evidence,"derived_view_changes":view_changes,"status":"BUILD_ONLY","physical_iphone":"NOT_RUN","ship_redesign":"DEFERRED"},ensure_ascii=False,indent=2),encoding="utf-8")
    print("R10: 20 staged; approved R09 runtime files verified:",approved_before)
if __name__=="__main__":main()
