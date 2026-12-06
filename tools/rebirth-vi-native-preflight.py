#!/usr/bin/env python3
"""Read-only source compatibility / disposable VI fixture. Never changes the reference branch."""
import argparse,hashlib,json,re,subprocess
from pathlib import Path,PurePosixPath
VI="d34358f579d930991b3c79f3aaf20757b2cd948c"
SNAP="45e40c06e3fe13d3f23fbc27ab8e661f10b9cc05"
DONOR="e00ab43408c765fd16a9354374837ea2f4ee00b8"
ROOT=Path(__file__).resolve().parents[1]
def git(*args):return subprocess.check_output(["git","-C",str(ROOT),*args])
def source(ref,path):return git("show",ref+":"+path)
def sha(b):return hashlib.sha256(b).hexdigest()
def safe(path):
    p=PurePosixPath(path)
    assert not p.is_absolute() and ".." not in p.parts and p.parts,path
    return p
def rows(pkg):return pkg["code"]+pkg["assets"]
def main():
    p=argparse.ArgumentParser();p.add_argument("fixture");p.add_argument("out");a=p.parse_args()
    fixture=Path(a.fixture).resolve();out=Path(a.out).resolve()
    assert fixture!=ROOT and ROOT not in fixture.parents
    assert subprocess.check_output(["git","-C",str(fixture),"rev-parse","HEAD"],text=True).strip()==VI
    assert not subprocess.check_output(["git","-C",str(fixture),"status","--porcelain"],text=True)
    catalog=json.loads(source(SNAP,"catalog.json"));release=json.loads(source(SNAP,"release-manifest.json"))
    assert len(catalog)==40 and release["runtime_files"]==684 and release["qa_witnesses_included"] is False
    manifest_path=fixture/"04_PUZZLES/PACKAGE_MANIFESTS.json"
    packages=json.loads(manifest_path.read_text());before=manifest_path.read_bytes()
    ledger=json.loads((fixture/"04_PUZZLES/PUZZLE_REGISTRY.json").read_text())
    routes=json.loads((fixture/"03_APPLICATION/content/routes.json").read_text())
    ids={x["id"] for x in catalog};by={x["id"]:x for x in packages["packages"]}
    visible={x["id"] for x in routes["puzzles"] if x["visibility"]=="normal"}
    assert len(ids)==40 and ids<=visible and ids<=set(ledger["active"])
    listed={r["file"]:r for r in release["files"]}
    owners={}
    for pkg in packages["packages"]:
        for r in rows(pkg):owners.setdefault(r["path"],set()).add(pkg["id"])
    required=set()
    for c in catalog:
        pkg=by[c["id"]]
        assert pkg["visibility"]=="normal" and pkg["entry"]==c["entry"] and pkg["version"]==c["version"],c["id"]
        required.update(r["path"] for r in rows(pkg))
    # Preserve core orchestration; only package dependency paths are eligible.
    changes=[];blockers=[]
    for name in sorted(required):
        row=listed[name];b=source(SNAP,name)
        assert len(b)==row["size"] and sha(b)==row["sha256"],name
        dest=fixture/safe(name);original=dest.read_bytes()
        if b==original:continue
        if not name.startswith("04_PUZZLES/dragonwar1/"):
            blockers.append({"path":name,"reason":"shared core dependency differs; no implicit core replacement"})
            continue
        dest.write_bytes(b)
        changes.append({"path":name,"old_sha256":sha(original),"new_sha256":sha(b),"bytes":len(b),"owners":sorted(owners[name]),"outside_selected":sorted(owners[name]-ids)})
    changed={x["path"]:x for x in changes}
    # New imports introduced by view-only stabilization require dependency-first ordering.
    # Same import forms as verified-import.js, only relative static or literal dynamic imports.
    spec=re.compile(r"""(?:\b(?:import|export)\s*[{*\w$][^'";]*?\bfrom\s*|\bimport\s*\(\s*|(?:^|[;\n}])\s*import\s*)(['"])([^'"\n]+)\1""",re.M)
    import posixpath
    affected=[]
    for pkg in packages["packages"]:
        if not any(r["path"] in changed for r in rows(pkg)):continue
        affected.append(pkg["id"])
        for r in rows(pkg):
            if r["path"] in changed:
                r["sha256"]=changed[r["path"]]["new_sha256"];r["bytes"]=changed[r["path"]]["bytes"]
        index={r["path"]:r for r in pkg["code"]}
        deps={}
        for path in index:
            data=(fixture/safe(path)).read_text()
            deps[path]=[]
            for _,s in spec.findall(data):
                if not s.startswith(("./","../")):
                    blockers.append({"package":pkg["id"],"path":path,"reason":"non-relative import: "+s});continue
                d=posixpath.normpath(posixpath.join(posixpath.dirname(path),s))
                if d not in index:
                    blockers.append({"package":pkg["id"],"path":path,"reason":"dependency outside manifest: "+d});continue
                deps[path].append(d)
        ordered=[];done=set();visiting=set()
        def visit(path):
            if path in done:return
            if path in visiting:raise ValueError("cycle: "+path)
            visiting.add(path)
            for d in deps[path]:visit(d)
            visiting.remove(path);done.add(path);ordered.append(index[path])
        try:
            for path in index:visit(path)
            pkg["code"]=ordered
        except ValueError as e:blockers.append({"package":pkg["id"],"reason":str(e)})
    manifest_path.write_text(json.dumps(packages,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    # Never touch native shell, route ledger, progression files or existing real storage.
    for name in ("index.html","03_APPLICATION/app.js","03_APPLICATION/content/routes.json","04_PUZZLES/PUZZLE_REGISTRY.json","02_CORE/host.js","02_CORE/registry.js","02_CORE/save.js","02_CORE/progress.js"):
        assert (fixture/name).read_bytes()==source(VI,name),name
    report={"status":"HOLD" if blockers else "STATIC_PASS","reference":VI,"snapshot":SNAP,"selected_ids":sorted(ids),"package_identity_count":40,"changed_paths":len(changes),"changes":changes,"affected_packages":sorted(affected),"outside_selected_packages":sorted(set(affected)-ids),"blockers":blockers,"original_manifest_sha256":sha(before),"fixture_manifest_sha256":sha(manifest_path.read_bytes()),"scope":"temporary CI fixture; no target ref edits, no publishing, no real save migration"}
    out.mkdir(parents=True,exist_ok=True)
    (out/"vi-compatibility.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in report.items() if k not in ("changes","selected_ids")},ensure_ascii=False))
    if blockers:raise SystemExit(1)
    (out/"selected-ids.json").write_text(json.dumps(sorted(ids)))
if __name__=="__main__":main()
