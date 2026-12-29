"""لوحات القصة الحية (R36): يقص ما تغيّر بين الأصل ونسخ جبتي، ويجمعه في صورة واحدة لكل لوحة.
python3 check/art/live.py <مجلد ملفات جبتي> <مجلد الأصول PNG> [m1a m6b …]
الناتج: games/rift/parts/show/art/live/<id>.webp، ومواضعها في games/rift/parts/show/pieces.mjs"""
import sys,json,re,os,pathlib;import numpy as np;from PIL import Image,ImageFilter
R=pathlib.Path(__file__).parent;SHOW=R.parent.parent/'games/rift/parts/show';BOX=json.load(open(R/'r36.json'));D,O=map(pathlib.Path,sys.argv[1:3]);K=2/3
old={};f=SHOW/'pieces.mjs'
if f.exists():
    for m in re.finditer(r"^  (\w+): (\{.*\}),?$",f.read_text(),re.M):old[m[1]]=json.loads(m[2])
ids=sys.argv[3:] or sorted({p.name.split('_')[0] for p in D.glob('*_face.png')})
def newest(n):
    v=sorted(D.glob(n+'.png'))+sorted(D.glob(n+'-v*.png'),key=lambda p:int(re.search(r'-v(\d+)',p.name)[1]));return v[-1] if v else None
def cut(rgb,b,soft=6):
    """قصاصة بحافة ناعمة، والبكسلات عند الحافة مطابقة للأصل فلا يظهر الحد"""
    x0,y0,x1,y1=b;w,h=x1-x0,y1-y0;a=np.minimum(np.minimum(np.arange(w)[None]+1,w-np.arange(w)[None]),np.minimum(np.arange(h)[:,None]+1,h-np.arange(h)[:,None]));a=np.clip(a/soft,0,1)*255
    return Image.fromarray(np.dstack([rgb[y0:y1,x0:x1],a.astype(np.uint8)]),'RGBA')
def skin(rgb,d,b):
    """قصاصة وجه: ما تغيّر وحده، بحافة ناعمة، فلا تغطي الرمشة حاجبًا تغيّر تعبيره"""
    x0,y0,x1,y1=b;m=Image.fromarray((d[y0:y1,x0:x1]*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.5));return Image.fromarray(np.dstack([rgb[y0:y1,x0:x1],np.asarray(m)]),'RGBA')
def small(im):
    a=np.asarray(im).astype(np.float32);p=a.copy();p[...,:3]*=a[...,3:]/255;s=(max(1,round(im.width*K)),max(1,round(im.height*K)));q=np.dstack([np.asarray(Image.fromarray(p[...,c]).resize(s,Image.LANCZOS)) for c in range(4)]);al=np.clip(q[...,3:],0,255);q[...,:3]=np.where(al>1,q[...,:3]*255/np.maximum(al,1),0);return Image.fromarray(np.dstack([np.clip(q[...,:3],0,255),al]).astype(np.uint8),'RGBA')
def bound(d,b,pad=8):
    x0,y0,x1,y1=[max(0,int(v)) for v in b];ys,xs=np.nonzero(d[y0:y1,x0:x1])
    return None if not len(xs) else (max(0,x0+xs.min()-pad),max(0,y0+ys.min()-pad),min(d.shape[1],x0+xs.max()+pad+1),min(d.shape[0],y0+ys.max()+pad+1))
for i in ids:
    c=BOX[i];src=O/(i+'.png');base=np.asarray(Image.open(src).convert('RGB'));P=[]
    def diff(n):
        im=np.asarray(Image.open(n).convert('RGB'));assert im.shape==base.shape,(n,im.shape);return im,np.abs(im.astype(int)-base).max(2)>0
    n=newest(i+'_face');im,d=diff(n)
    for w,v in c['face'].items():
        e,m=v['eyes'],v['mouth'];mid=(e[3]+m[1])/2 if m else e[3]+30
        if v['eyesDo']=='c':
            b=bound(d,(e[0]-60,e[1]-50,e[2]+60,mid))
            if b:P.append(('e'+w,skin(im,d,b),b))
        if m:
            b=bound(d,(m[0]-50,mid,m[2]+50,m[3]+50))
            if b:P.append(('m'+w,skin(im,d,b),b))
    for x in ('x1','x2'):
        n=newest(f'{i}_{x}')
        if not n:continue
        im,d=diff(n);C={w:((v['eyes'][0]+v['eyes'][2])/2) for w,v in c['face'].items()};mid=sum(C.values())/len(C)
        for w in C:
            lo,hi=(0,base.shape[1]) if len(C)<2 else (0,mid) if C[w]<mid else (mid,base.shape[1]);b=bound(d,(lo,0,hi,base.shape[0]))
            if b:P.append((x+w,skin(im,d,b),b))
    for s in c['act']:
        n=newest(f'{i}_{s}')
        if not n:print('ناقص',i,s);continue
        if s=='item':
            q=Image.open(n);b=q.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();P.append((s,q.crop(b),b));continue
        im,d=diff(n)
        for z,x in enumerate(c['act'][s]):
            b=bound(d,(x[0]-110,x[1]-110,x[2]+110,x[3]+110))
            if b:P.append((s+(str(z) if z else ''),cut(im,b),b))
    # رصّ القطع في صفوف
    Q=sorted(((n,small(q),b) for n,q,b in P),key=lambda t:-t[1].height);W=max(720,max(q.width for _,q,_ in Q)+2);x=y=h=0;at={}
    for n,q,b in Q:
        if x+q.width+2>W:x=0;y+=h;h=0
        at[n]=(x,y);x+=q.width+2;h=max(h,q.height+2)
    S=Image.new('RGBA',(W,y+h),(0,0,0,0));old[i]={'p':{}}
    for n,q,b in Q:S.paste(q,at[n]);old[i]['p'][n]=[*at[n],q.width,q.height,round(b[0]*K,1),round(b[1]*K,1)]
    shut=[w for w,v in c['face'].items() if v['mouthDo'] in 'sr'];shut and old[i].update(shut=''.join(shut))
    (SHOW/'art/live').mkdir(exist_ok=True);g=SHOW/f'art/live/{i}.webp';S.save(g,quality=84,method=6,alpha_quality=90);print(i,S.size,round(g.stat().st_size/1024),'KB',list(old[i]['p']))
f.write_text('// ينشئه check/art/live.py. لكل قطعة: موضعها في الصورة المجمعة وقياسها، ثم موضعها في لوحة عرضها 1240\nexport const PIECES = {\n'+',\n'.join(f'  {k}: {json.dumps(v,separators=(",",":"))}' for k,v in sorted(old.items()))+'\n};\n')
