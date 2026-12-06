"""Recover the unchanged source bytes exported from the owner's project transport documents."""
import argparse,base64,hashlib,io,json
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('transports',nargs=3,type=Path);a=p.parse_args()
base=Path(__file__).resolve().parent;reg=json.loads((base/'CHARACTER_SOURCE_REGISTRY.json').read_text());records=[];paths={}
expected={x['character']+'-'+x.get('pose','full')+'.webp':x for x in reg['assets'] if x['kind']!='portrait'}
for f in a.transports:
 data=json.loads(f.read_text(encoding='utf-8-sig'));assert data['ref']==reg['commit']
 for item in data['assets']:
  name=item['name'];assert name in expected and name not in paths
  rec=expected[name];b=base64.b64decode(item['base64'],validate=True);sha=hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest();assert sha==item['sha']==rec['gitBlob']
  im=Image.open(io.BytesIO(b));im.load();assert im.format=='WEBP' and im.mode=='RGBA' and im.getchannel('A').getextrema()[0]==0
  dest=base/'characters'/name;assert not dest.exists() or dest.read_bytes()==b;dest.write_bytes(b);paths[name]=True
  rec.update(status='LOCAL_BYTES_VERIFIED',local='05_SEPARATED_ASSETS/characters/'+name,sha256=hashlib.sha256(b).hexdigest(),dimensions=list(im.size))
  records.append({'path':'characters/'+name,'gitBlob':sha,'sha256':rec['sha256'],'dimensions':list(im.size),'alphaExtrema':list(im.getchannel('A').getextrema()),'bytes':len(b),'source':rec['source']})
assert set(paths)==set(expected) and len(records)==18
(base/'imported-binary-verification.json').write_text(json.dumps(records,indent=2,ensure_ascii=False));(base/'CHARACTER_SOURCE_REGISTRY.json').write_text(json.dumps(reg,indent=2,ensure_ascii=False))
lines=['// Verified exact historical Git blob bytes, see imported-binary-verification.json.','export const verifiedPosePaths=Object.freeze({']
for name in sorted(paths):
 c,pose=name.removesuffix('.webp').split('-');
 if pose!='full':lines.append('  '+json.dumps(c+':'+pose)+':new URL('+json.dumps('../../05_SEPARATED_ASSETS/characters/'+name)+',import.meta.url).href,')
lines.append('});');(base.parent/'03_SOURCE_CODE/lab/verified-poses.mjs').write_text('\n'.join(lines)+'\n')
print(len(records),'verified original images,',sum(r['bytes'] for r in records),'bytes; 15 original poses registered')
