#!/usr/bin/env python3
"""Candidate C-D: isolate old CSS and conservatively audit retired watercolor atlases.
No shared/child/classic artwork, historical saves or modern puzzle files are deleted.
Run only in isolated CI checkout after A and B.
"""
import json,re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
CAP=ROOT/"NEUROGENESIS/classic-capsule.html"
OLD=ROOT/"LEGACY_NEURO/watercolor/art"
def main():
    s=CAP.read_bytes()
    tag=b'<link rel="stylesheet" href="treasure/style.css">'
    if s.count(tag)!=1: raise RuntimeError("Unexpected capsule CSS anchor")
    CAP.write_bytes(s.replace(tag,b"",1))
    # Exact retired atlas families only, never generic world/object/child assets.
    candidates=sorted(p for p in OLD.glob("pack-puzzle-*.webp") if re.fullmatch(r"pack-puzzle-(?:craft|worlds)-[0-3]\.webp",p.name))
    paths=subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split("\0")
    sources=[]
    for name in paths:
        if not name or name.startswith(("09_QA/","09_PREVIEW_QA/")) or name in ("GENERATION_MANIFEST.json","03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json"): continue
        p=ROOT/name
        if p.suffix.lower() not in {".js",".mjs",".cjs",".css",".html",".json",".ts",".tsx",".jsx",".svg"} or not p.is_file(): continue
        sources.append((name,p.read_bytes().decode("utf-8",errors="replace")))
    # Generic prefix construction blocks the entire family; literal references block each file.
    prefix=re.compile(r"pack-puzzle-(?!(?:craft|worlds)-[0-3](?!\d))")
    dynamic=[name for name,body in sources if prefix.search(body)]
    rows=[]
    for p in candidates:
        refs=[name for name,body in sources if p.stem in body]
        rows.append({"path":str(p.relative_to(ROOT)),"bytes":p.stat().st_size,"literalRefs":refs,"dynamicFamilyRefs":dynamic,"status":"HOLD_REFERENCED" if refs or dynamic else "ORPHAN_CANDIDATE"})
    # A static zero is insufficient to prove no dynamic consumer. Retain physical files
    # for now and report evidence. Only the direct capsule stylesheet import is removed.
    out={"cssDetached":"treasure/style.css","assetCandidates":rows,"physicallyDeleted":0,
         "reason":"asset deletion requires dynamic dependency and runtime coverage; original legacy entry is still shipped"}
    Path("/tmp/g3-r03b3-cd-audit.json").write_text(json.dumps(out,indent=2))
    print(json.dumps(out,indent=2))
if __name__=="__main__":main()
