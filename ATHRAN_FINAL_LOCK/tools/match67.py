import json,hashlib,pathlib,sys
from PIL import Image
import numpy as np
M=json.load(open('/home/claude/handover/MINDLAB6_SACRED_POLISH_III_CENTRAL_HANDOVER_R01/FINAL_ASSET_MATRIX.json'))
ext=pathlib.Path('/home/claude/extract');repo=pathlib.Path('/home/claude/lock8')
rt=[p for p in repo.rglob('*') if p.suffix.lower() in('.png','.webp','.jpg','.jpeg') and '.git' not in p.parts and 'node_modules' not in p.parts and '06_EVIDENCE' not in p.parts and '09_PREVIEW_QA' not in p.parts and 'ATHRAN_SOURCE' not in p.parts and 'NEUROGENESIS' not in str(p) and 'NG' not in p.name]
def sig(p):
    im=Image.open(p).convert('RGBA');a=np.asarray(im.resize((32,32))).astype(float);al=a[...,3:]/255;return (a[...,:3]*al+255*(1-al)).ravel()
R=[]
for p in rt:
    try:R.append((p,hashlib.sha256(p.read_bytes()).hexdigest(),sig(p)))
    except Exception:pass
out=[]
for x in M['assets']:
    if x['runtime_integration']!='DELIVERED_NOT_INTEGRATED':continue
    f=x['accepted_files'][0];src=list(ext.glob('SACRED_ALPHA_*/**/'+f['file']))
    if not src:out.append({'asset_id':x['asset_id'],'source':None});continue
    s=src[0];sh=hashlib.sha256(s.read_bytes()).hexdigest();sg=sig(s)
    best=sorted(((float(np.abs(sg-r[2]).mean()),str(r[0].relative_to(repo)),r[1]==sh) for r in R))[:2]
    out.append({'asset_id':x['asset_id'],'station':x['station'],'role':x['role'],'function':x['function'],'source':str(s.relative_to(ext)),'sha256':sh,'sha_matches_manifest':sh==f['sha256'],'size':[f['width'],f['height']],'mode':f['mode'],'nearest_runtime':best})
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
for o in out:print(o['asset_id'],o.get('sha_matches_manifest'),[(round(b[0],1),b[1].split('/')[-1],b[2]) for b in o.get('nearest_runtime',[])][:1])
