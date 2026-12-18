import sys,os,json
from PIL import Image
import numpy as np
src,dst=sys.argv[1],sys.argv[2];names=sys.argv[3:];out=[]
for n in names:
  a=Image.open(os.path.join(src,n));a.load()
  mode='RGBA' if a.mode in('RGBA','LA','P') else 'RGB'
  A=np.asarray(a.convert(mode))
  d=os.path.join(dst,n.rsplit('.',1)[0]+'.webp');os.makedirs(os.path.dirname(d),exist_ok=True)
  a.convert(mode).save(d,'WEBP',lossless=True,quality=100,method=6,exact=True)
  B=np.asarray(Image.open(d).convert(mode))
  same=A.shape==B.shape and bool((A==B).all())
  out.append({'file':n,'mode':mode,'size':a.size,'png':os.path.getsize(os.path.join(src,n)),'webp':os.path.getsize(d),'pixels_identical':same,'max_abs_diff':int(np.abs(A.astype(int)-B.astype(int)).max()) if A.shape==B.shape else None})
  print(json.dumps(out[-1]))
json.dump(out,open(os.path.join(dst,'WEBP_LOSSLESS_COMPARE.json'),'w'),indent=1)
print('PNG total',sum(o['png'] for o in out),'WEBP total',sum(o['webp'] for o in out),'all identical',all(o['pixels_identical'] for o in out))
