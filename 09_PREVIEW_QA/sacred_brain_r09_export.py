#!/usr/bin/env python3
"""Build a verified brain integration overlay from the existing checkout, never a new runtime."""
import hashlib,json,subprocess,zipfile,sys
from pathlib import Path
root=Path.cwd()
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
commit=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
manifest=json.loads((root/'03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json').read_bytes())
brain=next(x for x in manifest['worlds'] if x['id']=='brain')
members=brain['files']
assert len(members)==1270 and len({m['path'] for m in members})==1270
for m in members:
    p=Path(m['path']);assert not p.is_absolute() and '..' not in p.parts
    b=p.read_bytes()
    assert len(b)==m['bytes'] and sha(b)==m['sha256'],m['path']
runtime=json.loads(Path('03_APPLICATION/experience/runtime.json').read_bytes())
bindings=[g for g in runtime['games'] if g.get('policy') in ('classic-hooks','phoenix')]
refs=['GENERATION_MANIFEST.json','03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json','03_APPLICATION/experience/runtime.json','03_APPLICATION/experience/experience.mjs','09_PREVIEW_QA/SACRED_BRAIN_R01_ACCEPTANCE.md','09_PREVIEW_QA/SACRED_BRAIN_R01_REGISTER.csv','09_PREVIEW_QA/SACRED_BRAIN_R09_DELTA01.md','09_PREVIEW_QA/sacred_brain_r09_juggle_profile.py','.github/workflows/sacred-brain-r09-juggle-profile.yml','TITAN/tools/build-world-offline-manifest.mjs','TITAN/tools/build-generation.mjs','TITAN/tools/shipped-files.mjs']
meta={'commit':commit,'scope':'brain offline manifest overlay, not standalone application','members':len(members),'memberBytes':sum(m['bytes'] for m in members),'runtimeUnchanged':True,'cognitiveHold':['NG21','NG23'],'references':refs}
archive=out/'BRAIN56_R09_RUNTIME_OVERLAY.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
    for m in members:z.write(m['path'],'runtime/'+m['path'])
    for p in refs:z.write(p,'reference/'+p)
    z.writestr('BRAIN_MANIFEST.json',json.dumps(brain,ensure_ascii=False,indent=2))
    z.writestr('APPROVED_BRAIN_AUDIO_BINDINGS.json',json.dumps(bindings,ensure_ascii=False,indent=2))
    z.writestr('CHECKPOINT.json',json.dumps(meta,indent=2))
    z.writestr('INSTALL_README.txt','Use the exact Git commit in CHECKPOINT.json on an isolated central integration branch. runtime/ contains the 1270 verified brain manifest members including shared files. Do NOT overwrite shared CORE/application paths blindly. Match against central files and port changes selectively. reference/ is evidence and build tooling, not an overlay. Full shell/puzzles/other worlds remain in Git. Regenerate offline and generation manifests after merging. Preserve NG21/NG23 holds. No main or production.\n')
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
meta['archiveSHA256']=sha(archive.read_bytes());meta['archiveBytes']=archive.stat().st_size
(out/'OVERLAY_REPORT.json').write_text(json.dumps(meta,indent=2)+'\n')
print(json.dumps(meta))
