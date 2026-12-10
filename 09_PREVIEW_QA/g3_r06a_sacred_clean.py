#!/usr/bin/env python3
"""R06A: bounded legacy styles retirement and broken icon repair.
No automatic broad deletion; candidates must have exact pinned blobs and no external
literal or possible constructed loader references. All other paths are retained."""
import hashlib, json, re, subprocess
from pathlib import Path

ROOT=Path.cwd()
PIN={
 'LEGACY_NEURO/motion/adventure35.css':'8a0d7cf6926bdfec9b48fe2b222b41a38632b3cb',
 'LEGACY_NEURO/motion/expedition-art.css':'372f56b30565377bb7abb92f50dd85d6108d5271',
 'LEGACY_NEURO/motion/correction-art.css':'7a7920031379cfecc6d70e38f7d3e7a048a0563a',
 'LEGACY_NEURO/motion/pirate-painted.css':'ae3fc30540396d30a611115246ffc7e23f26a992',
 'LEGACY_NEURO/motion/sea-painted.css':'e4747c97bcbcd9ade982a85c00a6097f1fe9fd13',
 'LEGACY_NEURO/motion/wreck-painted.css':'6a4c75922ad53151e8640ee15206ec8732a4303d',
 'LEGACY_NEURO/motion/lab10.css':'3ddeb690258dfc263dc5b629437b0b21556b746b',
 'LEGACY_NEURO/motion/motion.css':'2c8783ee67f5ffb454d4cb6f415c82ddb2f7b003',
}
INDEX='LEGACY_NEURO/index.html'
INDEX_SHA='ab03e3d417e4a8b7ca3842a2480c9eba4ea8feb2'
ICON='03_APPLICATION/ui/app-icon.svg'
ICON_SHA='a69c414160fab8d92f96f50ff8ff1fe4c18bffc3'
MANIFESTS={'GENERATION_MANIFEST.json','03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json'}
def git(*args):
 return subprocess.check_output(['git',*args],text=True).strip()
def blob(p):
 return git('hash-object',p)
def tracked():
 return subprocess.check_output(['git','ls-files','-z']).decode().strip('\0').split('\0')
def sha(p):
 return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def source_file(p):
 return Path(p).suffix.lower() in {'.js','.mjs','.cjs','.ts','.tsx','.jsx','.html','.htm','.css','.json','.webmanifest','.svg'} and p not in MANIFESTS and not re.search(r'(^|/)(09_QA|09_PREVIEW_QA|\.github|11_MAINTENANCE|TITAN|node_modules)(/|$)',p)
def main():
 files=tracked()
 assert blob(INDEX)==INDEX_SHA and blob(ICON)==ICON_SHA
 for p,h in PIN.items():
  assert p in files and blob(p)==h,(p,'unexpected source')
 texts={p:Path(p).read_text(encoding='utf-8',errors='replace') for p in files if source_file(p)}
 # Group is narrowed to a fixed point: a retained stylesheet may reference another.
 remaining=set(PIN)
 blockers={}
 while True:
  blocked={}
  for p in sorted(remaining):
   leaf=Path(p).name
   exact=re.compile(r'(?<![\w.-])'+re.escape(leaf)+r'(?![\w.-])',re.I)
   hits=[q for q,t in texts.items() if q not in remaining and exact.search(t)]
   # Any runtime loader combining a motion path with a variable and CSS suffix is unsafe.
   dynamic=[q for q,t in texts.items() if q not in remaining and any(
    re.search(r'motion[/\\\\]',line,re.I) and re.search(r'\.css|stylesheet',line,re.I)
    and re.search(r'\$\{|\+|\.join\(|\.replace\(',line)
    for line in t.splitlines())]
   if hits or dynamic:blocked[p]={'literal':hits,'dynamic':dynamic}
  if not blocked:break
  blockers.update(blocked);remaining.difference_update(blocked)
 # Do not remove from package-pinned assets, any path in generated world manifest will
 # be rehashed by the original manifest tools. Verify no locked package pins a candidate.
 pkg=json.loads(Path('04_PUZZLES/PACKAGE_MANIFESTS.json').read_text())
 pins={f.get('path',f.get('url')) for x in pkg['packages'] for f in x.get('code',[])+x.get('assets',[])}
 for p in list(remaining):
  if p in pins:
   raise AssertionError(('package-pinned stylesheet',p))
 old=Path(INDEX).read_text()
 links=['<link rel="icon" href="icons/icon.svg" type="image/svg+xml">','<link rel="icon" href="icons/favicon-32.png" sizes="32x32" type="image/png">','<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">']
 for x in links:assert old.count(x)==1,x
 for p in ('LEGACY_NEURO/icons/icon.svg','LEGACY_NEURO/icons/favicon-32.png','LEGACY_NEURO/icons/apple-touch-icon.png'):
  assert not Path(p).exists(),p
 new=old.replace(links[0],' <link rel="icon" href="../03_APPLICATION/ui/app-icon.svg" type="image/svg+xml">'.lstrip()).replace(links[1]+'\n','').replace(links[2]+'\n','')
 assert len(new)<len(old)
 # Preserve all non-icon markup exactly.
 assert old.replace(links[0]+'\n','').replace(links[1]+'\n','').replace(links[2]+'\n','')==new.replace('<link rel="icon" href="../03_APPLICATION/ui/app-icon.svg" type="image/svg+xml">\n','')
 deleted=[{'path':p,'blob':PIN[p],'sha256':sha(p),'bytes':Path(p).stat().st_size} for p in sorted(remaining)]
 report={'candidate':'R06A','sourceHead':git('rev-parse','HEAD'),'scannedTextFiles':len(texts),'deleted':deleted,'blocked':blockers,'iconRepair':{'file':INDEX,'oldLinks':links,'newTarget':ICON},'reclaimableBytes':sum(x['bytes'] for x in deleted),'protected':'No JS engine, saves, modern games, children, or art files removed.'}
 Path('/tmp/g3-r06a-cleanup.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 Path(INDEX).write_text(new)
 if remaining:subprocess.run(['git','rm','--',*sorted(remaining)],check=True)
 print(json.dumps(report,ensure_ascii=False))
if __name__=='__main__':main()
