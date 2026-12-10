#!/usr/bin/env python3
"""R03B3 candidate A: remove empty retired registries and stop loading dead river tuning.
Default is a read-only audit. --apply changes only a disposable checkout.
No manifests, saves, child runners, art or deployment configuration are edited.
"""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CORE = ROOT / "LEGACY_NEURO/engine-core.js"
CAPSULE = ROOT / "NEUROGENESIS/classic-capsule.html"
RIVER = ROOT / "LEGACY_NEURO/upgrade/river-difficulty.js"

def replace_once(source, pattern, replacement, label):
    result, count = re.subn(pattern, replacement, source, flags=re.M)
    if count != 1:
        raise RuntimeError(f"{label}: expected one exact match, got {count}")
    return result

def digest(data):
    return hashlib.sha256(data).hexdigest()

def plan():
    core = CORE.read_bytes().decode("utf-8")
    capsule = CAPSULE.read_bytes().decode("utf-8")
    # Match the exact empty blocks left in R03B2. A nonempty registry fails closed.
    core2 = replace_once(core,
        r"^const PZ_GAMES=\[\s*\];\r?\nPZ_GAMES\.forEach\(g=>\{Object\.assign\(g,\{cat:'log',puz:1,hidden:1,noIndex:1,nocd:1,norm:m=>m\}\);G\.push\(g\);GM\[g\.id\]=g\}\);\r?\n",
        "", "PZ_GAMES")
    core2 = replace_once(core2,
        r"^const PZ_NEW=\[\s*\];\r?\nPZ_NEW\.forEach\(g=>\{Object\.assign\(g,\{cat:'log',puz:1,hidden:1,noIndex:1,nocd:1,norm:m=>m\}\);G\.push\(g\);GM\[g\.id\]=g\}\);\r?\nPZ_TYPES\.splice\(PZ_TYPES\.length,0,\.\.\.PZ_NEW\.map\(g=>g\.id\)\);\r?\n",
        "", "PZ_NEW")
    # Do not remove rvMake, the old file, or the original legacy entrypoint yet.
    # Only the modern direct classic capsule no longer loads the tuning wrapper.
    if not RIVER.is_file():
        raise RuntimeError("river tuning file missing")
    capsule2 = replace_once(capsule,
        r'^<script src="upgrade/river-difficulty\.js"></script>\r?\n',
        "", "direct classic river tuning import")
    # Check all tracked runtime source for outside consumers of the removed bindings.
    tracked = subprocess.check_output(["git","ls-files","-z"], cwd=ROOT).decode("utf-8").split("\0")
    for name in tracked:
        if not name or name.startswith(("09_QA/","09_PREVIEW_QA/")):
            continue
        path = ROOT / name
        if path.suffix.lower() not in {".js",".mjs",".cjs",".html",".ts",".tsx",".jsx"}:
            continue
        data = core2 if path == CORE else capsule2 if path == CAPSULE else path.read_bytes().decode("utf-8", errors="replace")
        if re.search(r"\b(?:PZ_GAMES|PZ_NEW)\b", data):
            raise RuntimeError(f"remaining consumer of removed registry: {name}")
    # Retain the 40 allowlisted entries verbatim.
    pattern = r"__ML_CLASSIC_IDS=Object\.freeze\((\[.*?\])\)"
    original_ids = json.loads(re.search(pattern, capsule)[1])
    assert len(original_ids) == 40 and len(set(original_ids)) == 40
    assert original_ids == json.loads(re.search(pattern, capsule2)[1])
    for symbol in ("pzPlay", "pzMax", "pzLv", "pzState"):
        assert re.search(r"\b"+symbol+r"\b", core2)
    return [(CORE,core.encode(),core2.encode()),(CAPSULE,capsule.encode(),capsule2.encode())]

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply",action="store_true")
    args = parser.parse_args()
    changes = plan()
    report = {"mode":"candidate" if args.apply else "audit",
              "runtimeAcceptance":False,"offlineAcceptance":False,
              "files":[{"path":str(p.relative_to(ROOT)), "beforeBytes":len(old),
                        "afterBytes":len(new),"beforeSHA256":digest(old),
                        "afterSHA256":digest(new)} for p,old,new in changes]}
    print(json.dumps(report,indent=2),flush=True)
    if args.apply:
        for path,old,new in changes:
            if path.read_bytes()!=old:
                raise RuntimeError(f"concurrent source change: {path}")
        for path,old,new in changes:
            path.write_bytes(new)
        subprocess.run(["node","--check",str(CORE)],check=True)
        subprocess.run(["git","diff","--check"],cwd=ROOT,check=True)
        # The candidate is deliberately not deployable until offline manifests are regenerated.
        print("Candidate applied locally; not release-certified.",flush=True)

if __name__ == "__main__":
    main()
