# يحوّل رسوم التسليم الكاملة (PNG) إلى ملفات اللعبة: pieces.webp ومواضعها، والكبيرة منفصلة، وفهرس المصادر
# الاستعمال: python pack.py <مجلد فيه لغز/ART> <classic/lab> لغز...
import os,sys,json,csv,hashlib
import numpy as np
from PIL import Image
SRC,L=sys.argv[1:3]
def clean(k,n,im):
    if k=='manor' and n=='man_stand': # بقايا بيضاء بين الساقين
        a=np.array(im);h=a.shape[0];m=(a[...,:3].min(2)>205)&(np.arange(h)[:,None]>h*.62);a[m,3]=0;return Image.fromarray(a)
    if k=='manor' and n.startswith('house4'): # خط فاتح أفقي في عمق الهيكل
        a=np.array(im);y0,y1,x0,x1=1168,1190,60,1230;a[y0:y1,x0:x1]=a[y0-24:y1-24,x0:x1];return Image.fromarray(a)
    if k=='box' and n.startswith('dial_'): # بقايا سوداء خارج الحافة وخطوط شفافة عند الأرباع: قص دائري وملء من الجار
        a=np.array(im.convert('RGBA'));c=780;Y,X=np.mgrid[:1560,:1560];r=np.hypot(X-c+.5,Y-c+.5)
        for z in range(774,787):
            s=z-9 if z<c else z+9
            v=a[:,z,3]<250;a[v,z]=a[v,s];v=a[z,:,3]<250;a[z,v]=a[s,v]
        a[...,3]=np.minimum(a[...,3],np.clip((752.5-r)*255,0,255)).astype(np.uint8);return Image.fromarray(a)
    return im
for k in sys.argv[3:]:
    A=f'{SRC}/{k}/ART/';o=f'{L}/{k}/art/';os.makedirs(o,exist_ok=True);small=[];rows=[]
    for f in sorted(os.listdir(A)):
        n=f[:-4];im=Image.open(A+f);im.load();rows.append([f,*im.size,hashlib.sha256(open(A+f,'rb').read()).hexdigest()]);im=clean(k,n,im)
        if max(im.size)>820 or n=='icon':im.save(o+n+'.webp','WEBP',quality=88 if 'A' in im.mode else 68 if k=='seals' and n.startswith('bg_') else 82,alpha_quality=95,method=5)
        else:small.append((n,im))
    small.sort(key=lambda t:(-t[1].height,t[0]));W=2048;x=y=h=0;M={}
    for n,im in small:
        if x+im.width>W:x=0;y+=h+4;h=0
        M[n]=[x,y,im.width,im.height];x+=im.width+4;h=max(h,im.height)
    S=Image.new('RGBA',(W,y+h),(0,0,0,0))
    for n,im in small:S.paste(im.convert('RGBA'),M[n][:2])
    S.save(o+'pieces.webp','WEBP',quality=89,alpha_quality=96,method=6)
    open(o+'pieces.mjs','w',encoding='utf-8').write('// مواضع القطع داخل pieces.webp: [x, y, العرض، الارتفاع] بالبكسل. يُولّد آليًا\nexport default '+json.dumps(M,separators=(',',':'))+';\n')
    with open(o+'SOURCE_INDEX.csv','w',newline='') as g:w=csv.writer(g);w.writerow(['source_png','width_px','height_px','source_sha256']);w.writerows(rows)
    print(k,S.size,len(M),{f:os.path.getsize(o+f)//1024 for f in sorted(os.listdir(o)) if f.endswith('.webp')})
