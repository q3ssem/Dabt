#!/usr/bin/env python3
"""R13.2 palace: build ten engine overlays from verified R13; no browser execution."""
import hashlib,json,pathlib,subprocess,sys,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
PILOT=ROOT/'legacy-rebirth/pilot'
DONOR='e00ab43408c765fd16a9354374837ea2f4ee00b8'
FIRST=[('033','view.mjs'),('034','view.mjs'),('035','view.mjs'),('036','authored-view.js'),('036','view.mjs'),('037','authored-view.js')]
SECOND=[["039","view.mjs"],["039","style.css"],["040","view.mjs"],["041","authored-view.js"],["041","driver.mjs"],["043","authored-view.js"],["043","driver.mjs"],["044","authored-view.js"],["044","driver.mjs"]]
OVERLAYS=[('r13-1',n,f) for n,f in FIRST]+[('r13-2',n,f) for n,f in SECOND]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def snapshot():return {p.relative_to(PILOT).as_posix():sha(p) for p in PILOT.rglob('*') if p.is_file()}
def main():
    out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
    subprocess.run([sys.executable,str(ROOT/'legacy-rebirth/prepare-batch50.py')],cwd=ROOT,check=True)
    before=snapshot();changes=[]
    for revision,number,name in OVERLAYS:
        rel='04_PUZZLES/dragonwar1/'+number+'/'+name
        dest=PILOT/rel
        original=subprocess.check_output(['git','show',DONOR+':'+rel],cwd=ROOT)
        assert dest.read_bytes()==original,rel
        overlay=ROOT/'legacy-rebirth/overlays'/revision/number/name
        dest.write_bytes(overlay.read_bytes())
        if dest.suffix in ('.js','.mjs'):subprocess.run(['node','--check',str(dest)],check=True)
        changes.append({'path':rel,'before':before[rel],'after':sha(dest)})
    after=snapshot()
    assert before.keys()==after.keys()
    assert {k for k in before if before[k]!=after[k]}=={x['path'] for x in changes}
    catalog=json.loads((PILOT/'catalog.json').read_text())
    assert len(catalog)==50 and len({x['id'] for x in catalog})==50
    subprocess.run(['node',str(ROOT/'tools/rebirth-r13-derive-witnesses.mjs'),str(PILOT),str(out/'qa-witnesses.json')],cwd=ROOT,check=True)
    routes=json.loads((out/'qa-witnesses.json').read_text())
    selected=['pz_parm','pz_pboss1','pz_pclock','pz_pcrypt','pz_pdragon','pz_pgarden','pz_phall','pz_pheart','pz_pjail','pz_plast']
    assert all(routes[x] for x in selected)
    # Standalone pilot, no outer legacy iframe; witnesses are kept outside runtime.
    archive=out/'palace-r13-2-pilot.zip'
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p in sorted(PILOT.rglob('*')):
            if p.is_file() and p.name!='batch50-evidence.json':z.write(p,p.relative_to(PILOT).as_posix())
    evidence={'status':'PASS_BUILD_MODEL_ONLY','donor':DONOR,'commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),'catalog_count':len(catalog),'before_files':len(before),'unchanged_files':len(before)-len(changes),'changed':changes,'model_routes':{x:len(routes[x]) for x in selected},'browser':'DEFERRED_BY_OWNER_NOT_RUN','physical_iphone':'NOT_RUN','native_integration':'NOT_RUN','pilot_sha256':sha(archive)}
    (out/'palace-r13-2-build-evidence.json').write_text(json.dumps(evidence,indent=2,ensure_ascii=False))
    print(json.dumps(evidence,ensure_ascii=False))
if __name__=='__main__':main()
