"""Restore exact historical files from an existing local Git repository, never resize or crop."""
import argparse, hashlib, json, pathlib, subprocess
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('repo',type=pathlib.Path);a=p.parse_args()
base=pathlib.Path(__file__).resolve().parent
registry=json.loads((base/'CHARACTER_SOURCE_REGISTRY.json').read_text());out=base/'characters';out.mkdir(exist_ok=True)
records=[]
for item in registry['assets']:
 if item['kind']=='portrait':continue
 commit=registry['commit']; path=item['source'].split('/blob/'+commit+'/',1)[1]
 b=subprocess.check_output(['git','-C',str(a.repo),'show',commit+':'+path]); got=hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
 if got!=item['gitBlob']:raise ValueError(f'blob mismatch: {path}')
 name=item['character']+'-'+item.get('pose','full')+'.webp'; dest=out/name
 if dest.exists() and dest.read_bytes()!=b:raise FileExistsError(dest)
 dest.write_bytes(b); records.append({'path':'characters/'+name,'gitBlob':got,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)})
(base/'imported-binary-verification.json').write_text(json.dumps(records,indent=2))
# Build the runtime pose registry only after verifying all original bytes and decoding images.
poses={}
for rec in records:
    path=base/rec['path']; im=Image.open(path);im.load()
    if im.mode!='RGBA' or im.getchannel('A').getextrema()[0]!=0:raise ValueError('Expected transparent original: '+str(path))
    stem=path.stem;character,pose=stem.split('-',1)
    if pose!='full':poses[character+':'+pose]=path.name
lines=['// Auto-generated after exact Git blob and alpha validation.','export const verifiedPosePaths=Object.freeze({']
for key,name in sorted(poses.items()):lines.append('  '+json.dumps(key)+':new URL('+json.dumps('../../05_SEPARATED_ASSETS/characters/'+name)+',import.meta.url).href,')
lines.append('});')
(base.parent/'03_SOURCE_CODE/lab/verified-poses.mjs').write_text('\n'.join(lines)+'\n')
print(f'{len(records)} exact assets restored; {len(poses)} poses mapped; visual inspection still required')
