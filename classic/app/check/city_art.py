"""The strips between the towns, the roads over them and the small picture of the whole city.   python3 check/city_art.py <folder of Gebti's R70> [pictures to look at]
The roads and the houses are his (ROADS, PLACES); the ground of the strips is put together from his towns until GAP is complete.
"""
import json,random,subprocess,sys
from pathlib import Path
import numpy as np;from scipy.spatial import cKDTree
from PIL import Image,ImageDraw,ImageFilter,ImageChops
ROOT=Path(__file__).resolve().parent.parent;T=ROOT/'games/taxi'
C=json.loads(subprocess.check_output(['node','-e','import("./city.js").then(c=>console.log(JSON.stringify({n:c.NAMES,links:c.links,P:c.default.P,E:[...c.default.E].filter(([k])=>+k.split(".")[0]<+k.split(".")[1]),town:c.default.town,width:c.default.width})))'],cwd=T))
COL,TW,GAP=2000,1440,560
TOWN={(n,d):None for n in range(6) for d in('day','night')}
def town(t,d):
    if not TOWN[t,d]:
        im=Image.new('RGB',(TW,7200))
        for h,c in enumerate('ab'):im.paste(Image.open(T/f'parts/{C["n"][t]}/art/{C["n"][t]}_{c}_{d}.webp').convert('RGB'),(0,h*3600))
        TOWN[t,d]=im
    return TOWN[t,d]
def blob(w,h,f):  # a soft-edged mask
    m=Image.new('L',(w,h),0);ImageDraw.Draw(m).ellipse([f,f,w-f,h-f],fill=255);return m.filter(ImageFilter.GaussianBlur(f*.6))
def put(im,src,x,y,m):  # across the seam of a strip that repeats
    for Y in(y,y-3600,y+3600):
        if -src.height<Y<3600:im.paste(src,(x,Y),m)
# clean ground, x y w h in a town, and single trees with their radius
SAND=(1,[(40,6800,520,380),(620,6800,520,380),(860,6800,520,380)])
TREE={'port':[(0,595,4073,60),(0,1200,4103,58)],'leaf':[(2,160,2460,112),(2,275,2945,125),(2,432,2860,118),(2,900,2540,100),(2,375,3440,100),(2,1240,2838,112),(2,1305,3210,120)],'pine':[(3,1345,7050,120),(3,310,7065,110),(3,985,7060,105)],'palm':[(5,75,250,70),(5,75,250,62)]}
def tree(d,t,x,y,r):
    w=r*2;im=town(t,d).crop((x-r,y-r,x+r,y+r));return im,blob(w,w,max(5,r//11))
def ground(k,d):
    rnd=random.Random(70+k);im=Image.new('RGB',(GAP,3600))
    if k in(0,1):
        s=town(1,d).crop((20,6790,20+GAP,7150));ys=range(0,3600,360)
        for j,y in enumerate(ys):im.paste(s.transpose(Image.FLIP_LEFT_RIGHT) if j%2 else s,(0,y))
        # the joints of the slabs run on; a few loose patches hide that the ground repeats
        for _ in range(26):
            x0=rnd.randrange(20,1100);p=town(1,d).crop((x0,6820,x0+260,7040));put(im,p,rnd.randrange(-60,360),rnd.randrange(0,3600),blob(260,220,34))
        kinds,n=('port' if k==0 else 'leaf',20)
    elif k==4:
        s=town(0,d).crop((690,4010,1050,4150));
        for y in range(0,3600,125):
            for x in range(0,GAP,330):im.paste(s,(x,y))
        for _ in range(70):
            p=town(0,d).crop((700,4012,960,4150));put(im,p,rnd.randrange(-80,420),rnd.randrange(0,3600),blob(260,138,28))
        kinds,n='palm',30
    else:
        a=town(2,d);im.paste(a.resize((1,1),box=(1010,3110,1140,3260)).resize((GAP,3600)),(0,0))
        for _ in range(1500):
            x,y,w,h=rnd.choice([(465,2985,150,150),(465,3020,150,140),(1010,3110,130,150)]);p=a.crop((x,y,x+w,y+h));
            if rnd.random()<.5:p=p.transpose(Image.FLIP_LEFT_RIGHT)
            put(im,p,rnd.randrange(-80,GAP),rnd.randrange(0,3600),blob(w,h,24))
        kinds,n=('leaf' if k==2 else 'pine'),34
    # trees, away from the roads (600, 1800, 3000) and from the two quiet places (1200, 2400)
    done=[]
    for _ in range(4000):
        if len(done)>=n:break
        t,x,y,r=rnd.choice(TREE[kinds]+(TREE['leaf'] if kinds=='pine' else []));X,Y=rnd.randrange(r-30,GAP-r+30),rnd.randrange(0,3600)
        if min(abs(Y-h) for h in(600,1800,3000))<r+112 or any(abs(Y-h)<230+r*.6 and abs(X-280)<170+r for h in(1200,2400)) or any((X-a)**2+min(abs(Y-b),3600-abs(Y-b))**2<(r+c)**2*.92 for a,b,c in done):continue
        done.append((X,Y,r));i,m=tree(d,t,x,y,r);put(im,i,X-r,Y-r,m)
    return im
def stroke(size,lines,w,o,flare=()):
    m=Image.new('L',(size[0]*2,size[1]*2),0);g=ImageDraw.Draw(m)
    for l in lines:
        q=[((x-o[0])*2,(y-o[1])*2) for x,y in l];g.line(q,fill=255,width=int(w*2),joint='curve')
        for x,y in q:g.ellipse([x-w,y-w,x+w,y+w],fill=255)
    return m.resize(size,Image.LANCZOS)
ART=Path(sys.argv[1]);_=lambda n:Image.open(ART/f'{n}.png').convert('RGBA')
SPOT={'gas':0,'farmgas':1,'bread':2,'flowers':3,'fruit':4,'chairs':5};HOUSE=330
def house(kind,d,k,turned):
    """a station or a shop, its front to the road; in the country the station is of wood"""
    n=SPOT['farmgas' if kind=='gas' and k in(1,2,3) else kind];im=_(f'PLACES_{d}');c=im.width//3;im=im.crop((n%3*im.width//3,n//3*im.height//2,(n%3+1)*im.width//3,(n//3+1)*im.height//2));b=im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();im=im.crop(b);q=HOUSE/max(im.size);im=im.resize((int(im.width*q),int(im.height*q)),Image.LANCZOS)
    return im.rotate(180) if turned else im
ROAD={0:'tar',1:'dirt',2:'dirt',3:'dirt',4:'tar'};E={k:l for k,l in C['E']}
# his straight roads: the strip from its left end, its middle line, and the colour that it takes so as to meet the streets of the towns
STRIP={'tar':(80,239,900),'dirt':(1067,239,900)};TONE={('tar',0):(0,(1385,800,1400,900)),('tar',4):(0,(1385,800,1400,900)),('dirt',1):(2,(760,2960,860,3060)),('dirt',2):(2,(760,2960,860,3060)),('dirt',3):(3,(640,6950,800,6990))}
def strip(kind,k,d):
    x,y,w=STRIP[kind];a=np.asarray(_('ROADS').crop((x+6,y-102,x+w-6,y+102))).astype(float);rgb=a[...,:3];t,b=TONE[kind,k];to=np.asarray(town(t,d).crop(b)).reshape(-1,3).mean(0);mid=slice(102-58,102-8);m=rgb[mid].reshape(-1,3).mean(0)
    road=np.abs(np.arange(204)-102)<66;o=rgb.copy();o[road]=np.clip(rgb[road]-m+to,0,255)
    if d=='night':o[~road]=o[~road]*np.array([.5,.48,.66])
    elif kind=='tar':g=o[~road].mean(-1,keepdims=True);o[~road]=np.clip(g+(o[~road]-g)*.45+6,0,255)
    return o,a[...,3]
def link(i,d):
    o=C['links'][i];k=o['k'];edge=lambda a,b:E.get(f'{min(a,b)}.{max(a,b)}');P=C['P'];main=[tuple(p) for p in edge(o['A'],o['M'])]+[tuple(p) for p in edge(o['M'],o['B'])][1:];lines=[main]
    if 'S' in o:lines.append([tuple(P[o['M']]),tuple(P[o['S']])])
    main=[p for n,p in enumerate(main) if not n or np.hypot(p[0]-main[n-1][0],p[1]-main[n-1][1])>.5]
    if main[0][0]>main[-1][0]:main.reverse()
    pts=[p for l in lines for p in l];x0,x1=int(min(p[0] for p in pts)-20),int(max(p[0] for p in pts)+20);y0,y1=int(min(p[1] for p in pts)-170),int(max(p[1] for p in pts)+170);at=None
    if 'S' in o:sx,sy=P[o['S']];my=P[o['M']][1];up=sy<my;at=(sx,my+(-600 if up else 600));y0,y1=min(y0,int(at[1]-HOUSE/2-4)),max(y1,int(at[1]+HOUSE/2+4))
    W,H=x1-x0,y1-y0;im=Image.new('RGBA',(W,H),(0,0,0,0))
    if at:b=house(o['kind'],d,k,not up);im.alpha_composite(b,(int(at[0]-b.width/2-x0),int(at[1]-b.height/2-y0)))
    tex,ta=strip(ROAD[k],k,d);Y,X=np.mgrid[0:H,0:W];grid=np.stack([X.ravel()+x0,Y.ravel()+y0],1);rgb=np.zeros((H*W,3));al=np.zeros(H*W);tar=np.zeros(H*W,bool)
    for n,l in enumerate(reversed(lines)):  # the short lane first, the through road over it
        q=[np.array(l[0],float)]
        for a,b in zip(l,l[1:]):
            a,b=np.array(a,float),np.array(b,float);L=int(max(1,np.hypot(*(b-a))));q+=[a+(b-a)*(j+1)/L for j in range(L)]
        q=np.array(q);q=q[np.r_[True,np.hypot(*(np.diff(q,axis=0).T))>.2]];T=np.gradient(q,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;dist,ix=cKDTree(q).query(grid,distance_upper_bound=190);ok=np.isfinite(dist);ix=np.where(ok,ix,0);v=grid-q[ix];across=T[ix,0]*v[:,1]-T[ix,1]*v[:,0];ahead=(T[ix]*v).sum(1);s=ix.astype(float)
        wide=np.zeros(H*W)
        if l is main:  # its mouths open where it meets a street
            for e in(s,len(q)-1-s):t=np.clip(1-e/150,0,1);wide=np.maximum(wide,t*t*(3-2*t)*58)
        r=np.abs(across);r2=np.where(r<66,r*66/(66+wide),np.where(r<66+wide,65.,r-wide));end=((ahead>1)&(ix==len(q)-1))|((ahead<-1)&(ix==0))
        u=(ix%int(tex.shape[1]//84*84)).astype(int);w=np.clip(102+np.sign(across)*r2,0,203).astype(int);keep=ok&(r2<101)&~end;road=keep&(r2<66);plain=(r2<7)&((s<(130 if l is not main else 96))|((l is main)&(s>len(q)-97)));w=np.where(plain,102+14,w);c=tex[w,u]
        if l is not main:  # its end is round
            e=(ahead>=0)&(ix==len(q)-1)&ok&(dist<101);w2=np.clip(102+dist,0,203).astype(int);w2=np.where(dist<8,116,w2);c=np.where(e[:,None],tex[w2,u],c);keep|=e;road|=e&(dist<66)
        put=keep&(road|~tar);rgb[put]=c[put];al[put]=255;tar|=road
    r=Image.fromarray(np.dstack([rgb.reshape(H,W,3),al.reshape(H,W)]).clip(0,255).astype('uint8'),'RGBA');a=r.getchannel('A').filter(ImageFilter.GaussianBlur(.8));r.putalpha(a)
    # nothing of the kerb lies on the streets of the towns; the road itself ends in the middle of theirs
    old=stroke((W,H),[l for key,l in C['E'] if all(C['town'][int(v)] in(k,k+1) for v in key.split('.'))],C['width'][o['A']]-8,(x0,y0));r.putalpha(ImageChops.subtract(r.getchannel('A'),old));im.alpha_composite(r);return im,(x0,y0)
if __name__=='__main__':
    meta=[];n=sum(1 for _ in C['links'])
    for d in('day','night'):
        big=Image.new('RGB',(6*COL-GAP,7200));over=[]
        for k in range(5):
            p=T/f'parts/gap{k+1}/art';p.mkdir(parents=True,exist_ok=True);im=ground(k,d);im.save(p/f'gap_{d}.webp',quality=82,method=6);big.paste(im,(k*COL+TW,0));big.paste(im,(k*COL+TW,3600))
            for i,o in enumerate(C['links']):
                if o['k']!=k:continue
                l,(x,y)=link(i,d);l.save(p/f'l{i}_{d}.webp',quality=84,method=6);over.append((l,x,y))
                if d=='day':meta.append([k,i,x,y,l.width,l.height])
        for t in range(6):big.paste(town(t,d),(t*COL,0))
        for l,x,y in over:big.paste(l,(x,y),l)
        s=big.resize((1430,900),Image.LANCZOS);s.save(T/f'art/city_{d}.webp',quality=80,method=6)
        if len(sys.argv)>2:big.resize((2860,1800)).save(f'{sys.argv[2]}_{d}.jpg',quality=88);big.crop((900,1400,4700,4000)).resize((1900,1300)).save(f'{sys.argv[2]}_{d}_z.jpg',quality=88)
    (T/'links.js').write_text('// where the picture of each road between the towns lies: strip, number, x, y, width, height. Written by check/city_art.py\nexport default '+json.dumps(sorted(meta,key=lambda q:q[1]),separators=(',',':'))+';\n')
