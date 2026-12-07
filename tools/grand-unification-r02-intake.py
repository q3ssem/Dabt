#!/usr/bin/env python3
"""Fail-closed intake validation. Does not apply overlays or publish."""
import json,hashlib,sys,zipfile,stat
from pathlib import Path,PurePosixPath
root=Path(__file__).resolve().parents[1]
lock=json.loads((root/'MINDLAB_VI_GRAND_UNIFICATION/R02_SOURCE_LOCK.json').read_text())
reg=json.loads((root/'04_PUZZLES/PUZZLE_REGISTRY.json').read_text())['puzzles']
manifest=json.loads((root/'04_PUZZLES/PACKAGE_MANIFESTS.json').read_text())['packages']
rows=lock['rows'];pkgs=lock['packages']
assert len(reg)==len(rows)==len(manifest)==86
assert len({r['id'] for r in rows})==86
assert {(r['number'],r['id']) for r in rows}=={(p['historicalNumber'],p['id']) for p in reg}=={(p['number'],p['id']) for p in manifest}
shared=[r for r in rows if r['source']=='REFORGE']
assert len(shared)==14 and {r['number'] for r in shared}=={'003','004','005','026','027','028','030','032','042','053','055','056','058','062'}
assert len([r for r in rows if r['source']=='REBIRTH_R17'])==72
assert sum(p['stages'] for p in pkgs)==216
assert len({p['driveId'] for p in pkgs})==15
assert all(len(p['sha256'])==64 and p['bytes']>0 for p in pkgs)
byid={p['id']:p for p in reg}
for r in rows:
 p=byid[r['id']]
 for k in ('centralSaveKey','legacySaveKeys','stationBindings'):
  assert r[k]==p.get(k),(r['id'],k)
 assert r['visibility']==p['catalogVisibility']
 assert r['integration']=='NOT_APPLIED'
 if r['visibility']!='normal':
  assert r['policy']=='RESTRICTED_HIDDEN_QA'
print('PASS: 86 unique engine identities, 14 REFORGE, 72 REBIRTH, 216 stages, registry and save contracts unchanged')
if len(sys.argv)>1:
 folder=Path(sys.argv[1]);inventory=[]
 for p in pkgs:
  path=folder/p['name'];assert path.is_file(),path
  assert path.stat().st_size==p['bytes'],path
  with path.open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==p['sha256'],path
  with zipfile.ZipFile(path) as z:
   assert z.testzip() is None,path
   names=set()
   for i in z.infolist():
    name=i.filename;parts=PurePosixPath(name).parts
    assert not name.startswith('/') and '\\' not in name and '..' not in parts and not (parts and ':' in parts[0]),name
    assert name not in names,name;names.add(name)
    assert not stat.S_ISLNK(i.external_attr>>16),name
   inventory.append({'archive':p['name'],'entries':len(names),'paths':sorted(names),'expanded_bytes':sum(i.file_size for i in z.infolist())})
 Path('r02-intake-inventory.json').write_text(json.dumps(inventory,indent=2))
 print('PASS: all 15 archive hashes and ZIP integrity; entry inventory generated; not applied')
else:
 print('ARCHIVE_BYTES_NOT_CHECKED; native integration and browser tests not run')
