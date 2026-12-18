import sys,os,json
from PIL import Image
import numpy as np
out=[]
for d in sys.argv[1:]:
  for f in sorted(os.listdir(d)):
    if not f.endswith(('.webp','.png')):continue
    im=Image.open(os.path.join(d,f));has_a=im.mode in('RGBA','LA') or 'transparency' in im.info
    a=np.asarray(im.convert('RGBA')).astype(int);A=a[...,3];rgb=a[...,:3]
    H,W=A.shape;b=np.concatenate([A[0],A[-1],A[:,0],A[:,-1]])
    border_opaque=float((b>200).mean())
    # halo: semi-transparent or opaque near-white pixels adjacent to transparency
    edge=(A>20)&(A<255)
    trans=A<10
    nb=np.zeros_like(trans);nb[1:]|=trans[:-1];nb[:-1]|=trans[1:];nb[:,1:]|=trans[:,:-1];nb[:,:-1]|=trans[:,1:]
    rim=(A>20)&nb
    white=(rgb.min(axis=2)>225)
    halo=float((rim&white).sum()/max(1,rim.sum()))
    out.append({'dir':os.path.basename(d.rstrip('/')),'file':f,'mode':im.mode,'size':im.size,'alpha':has_a,'border_opaque':round(border_opaque,3),'transparent_pct':round(float(trans.mean()),3),'rim_white_ratio':round(halo,3)})
json.dump(out,open('/home/claude/evidence/grid/iconscan.json','w'),indent=1)
bad=[o for o in out if o['border_opaque']>0.2 or o['transparent_pct']<0.05]
halo=[o for o in out if o['rim_white_ratio']>0.15 and o not in bad]
print('total',len(out),'opaque/boxed',len(bad),'white-rim',len(halo))
for o in bad[:20]:print('BOX',o['dir'],o['file'],o['mode'],o['border_opaque'],o['transparent_pct'])
for o in sorted(halo,key=lambda o:-o['rim_white_ratio'])[:20]:print('HALO',o['dir'],o['file'],o['rim_white_ratio'])
