#!/usr/bin/env python3
"""R03B3-D2: remove only eight explicitly retired atlas files after strict scan.
Historical pinned index remains unchanged; original blobs recoverable by sourceCommit.
Run after candidate A/B/CD on a disposable checkout.
"""
import hashlib,json,re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PIN="01_HANDOFF/CARBON_I_PINNED_ASSET_INDEX_R01.json"
MANIFESTS={"GENERATION_MANIFEST.json","03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json"}
PATHS=[f"LEGACY_NEURO/watercolor/art/pack-puzzle-{family}-{i}.webp" for family in ("craft","worlds") for i in range(4)]
def main():
    pinned=json.loads((ROOT/PIN).read_text())
    records={x["id"]:x for x in pinned["records"]}
    tracked=subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split("\0")
    sources=[]
    for name in tracked:
        if not name or name in MANIFESTS or name==PIN or name.startswith(("09_QA/","09_PREVIEW_QA/")): continue
        p=ROOT/name
        if p.suffix.lower() not in {".js",".mjs",".cjs",".css",".html",".json",".ts",".tsx",".jsx",".svg"} or not p.is_file(): continue
        sources.append((name,p.read_bytes().decode("utf-8",errors="replace")))
    dynamic=[name for name,body in sources if re.search(r"pack-puzzle-(?!(?:craft|worlds)-[0-3](?!\d))",body)]
    if dynamic: raise RuntimeError(f"Dynamic atlas family references: {dynamic}")
    rows=[]
    for name in PATHS:
        p=ROOT/name
        data=p.read_bytes()
        rec=records[name]
        sha=hashlib.sha256(data).hexdigest()
        blob=subprocess.check_output(["git","hash-object",name],cwd=ROOT,text=True).strip()
        if rec["sha256"]!=sha or rec["gitBlob"]!=blob or rec["sourceCommit"]!=pinned["baseline"]:
            raise RuntimeError("Historical pin differs: "+name)
        refs=[n for n,body in sources if p.stem in body]
        if refs: raise RuntimeError(f"Unexpected active references {name}: {refs}")
        rows.append({"path":name,"bytes":len(data),"sha256":sha,"gitBlob":blob,"restoreCommit":rec["sourceCommit"]})
    for row in rows:
        subprocess.run(["git","rm","--",row["path"]],cwd=ROOT,check=True)
    report={"status":"CANDIDATE_REMOVED","removed":rows,"removedCount":len(rows),"removedBytes":sum(r["bytes"] for r in rows),"historicalIndex":PIN,"historicalIndexUnchanged":True,"scope":"eight exact retired atlas files only"}
    Path("/tmp/g3-r03b3-d2.json").write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2))
if __name__=="__main__": main()
