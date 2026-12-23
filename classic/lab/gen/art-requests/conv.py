# PNG التسليم -> WebP للعبة. الماسترات تبقى خارج اللعبة
import os,csv,sys,hashlib
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
L='/home/claude/dabt/classic/lab/'
def one(a):
    k,f=a;im=Image.open(f'/home/claude/work/dl/{k}/ART/{f}');o=f'{L}{k}/art/{f[:-4]}.webp'
    big=f.startswith(('bg_','cover_'));im.save(o,'WEBP',quality=82 if big else 88,alpha_quality=95,method=5)
    return k,f,im.size,hashlib.sha256(open(f'/home/claude/work/dl/{k}/ART/{f}','rb').read()).hexdigest(),os.path.getsize(o)
J=[]
for k in sys.argv[1:] or ['snakes','cube','box','twins']:
    os.makedirs(L+k+'/art',exist_ok=True);J+=[(k,f) for f in sorted(os.listdir(f'/home/claude/work/dl/{k}/ART'))]
R={}
with ThreadPoolExecutor(2) as p:
    for k,f,s,h,n in p.map(one,J):R.setdefault(k,[]).append((f,*s,h,n))
for k,r in R.items():
    with open(f'{L}{k}/art/SOURCE_INDEX_R01.csv','w',newline='') as o:w=csv.writer(o);w.writerow(['source_png','width_px','height_px','source_sha256','webp_bytes']);w.writerows(r)
    print(k,sum(x[4] for x in r)//1024,'KB', {x[0]:x[4]//1024 for x in r if x[4]>150000})
