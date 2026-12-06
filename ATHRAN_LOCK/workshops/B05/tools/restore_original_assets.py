"""Restore exact historical blobs from an existing local Git checkout, no network needed.
Usage: python tools/restore_original_assets.py /path/to/Dabt
Never generates/crops art. Missing bytes remain unavailable. Requires Pillow for inspection.
"""
import argparse, subprocess, hashlib, json, io
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('repo',type=Path);args=p.parse_args()
manifest=root/'assets/character-manifest.json';data=json.loads(manifest.read_text())
report=[]
for a in data['assets']:
 path=root/(a.get('local') or a['expectedPath']); expected=a['gitBlob']; row={'character':a['character'],'kind':a['kind'],'pose':a.get('pose'),'gitBlob':expected}
 try:
  raw=path.read_bytes() if path.exists() else subprocess.check_output(['git','-C',str(args.repo),'cat-file','blob',expected],stderr=subprocess.DEVNULL)
  assert hashlib.sha1(f'blob {len(raw)}\0'.encode()+raw).hexdigest()==expected,'Git blob mismatch'
  with Image.open(io.BytesIO(raw)) as image:
   image.load(); alpha=image.convert('RGBA').getchannel('A').getextrema(); row.update(size=list(image.size),alpha=list(alpha),format=image.format)
   assert image.format=='WEBP','wrong format'; assert alpha[0]<255,'no transparency'
  if not path.exists():path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(raw)
  a.update(local=str(path.relative_to(root)),status='VERIFIED_EXACT_BYTES',sha256=hashlib.sha256(raw).hexdigest());row['status']='VERIFIED_EXACT_BYTES'
 except Exception as e:row.update(status='BLOCKED',reason=str(e));a['status']='BINARY_NOT_LOCAL' if not path.exists() else 'INVALID_LOCAL_BYTES'
 report.append(row)
manifest.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
(root/'evidence'/'ASSET_RECOVERY.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print(sum(x['status']=='VERIFIED_EXACT_BYTES' for x in report),'/',len(report),'verified')
