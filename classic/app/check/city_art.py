"""The strips between the towns, the roads over them and the small picture of the whole city.   python3 check/city_art.py
Until Gebti's GAP, ROADS and PLACES (R70) arrive they are put together from pieces of his own towns; then only `ground` and `house` change."""
import json,random,subprocess,sys
from pathlib import Path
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
def texture(kind,d,w,h):
    if kind=='tar':src=town(0,d).crop((1375,700,1410,1000)).rotate(90,expand=True)
    else:src=town(2,d).crop((780,2950,880,3080)) if kind=='dirt' else town(3,d).crop((640,7005-60,800,7040-60))
    im=Image.new('RGB',(w,h));rnd=random.Random(5);im.paste(src.resize((1,1)).resize((w,h)),(0,0))
    for _ in range(int(w*h/(src.width*src.height)*7)):
        p=src if rnd.random()<.5 else src.transpose(Image.FLIP_LEFT_RIGHT);p=p if rnd.random()<.5 else p.transpose(Image.FLIP_TOP_BOTTOM);im.paste(p,(rnd.randrange(-20,w),rnd.randrange(-20,h)),blob(p.width,p.height,max(3,min(p.size)//7)))
    return im
def stroke(size,lines,w,o,flare=()):
    m=Image.new('L',(size[0]*2,size[1]*2),0);g=ImageDraw.Draw(m)
    for l in lines:
        q=[((x-o[0])*2,(y-o[1])*2) for x,y in l];g.line(q,fill=255,width=int(w*2),joint='curve')
        for x,y in q:g.ellipse([x-w,y-w,x+w,y+w],fill=255)
    return m.resize(size,Image.LANCZOS)
def house(kind,d):
    """a shop on its own piece of pavement, 300 wide"""
    a=town(0,d);im=a.crop((690,4010,850,4150)).resize((300,262));p=Image.new('RGB',(300,300));p.paste(im,(0,38));p.paste(im,(0,-120));im=p;box={'bread':(516,3700,696,3944),'fruit':(718,3710,910,3944),'flowers':(940,3712,1112,3944),'chairs':(785,3600,1100,3702),'gas':(1160,3854,1250,3994)}[kind];s=a.crop(box)
    if kind=='gas':
        s=s.rotate(90,expand=True).resize((236,150));im.paste(s,(32,52))
        g=ImageDraw.Draw(im);k=1 if d=='day' else .5;c=lambda *v:tuple(int(x*k) for x in v)
        for x in(70,196):g.rounded_rectangle([x,216,x+34,258],7,fill=c(206,58,42),outline=c(42,26,18),width=4);g.rectangle([x+8,224,x+26,234],fill=c(244,232,206))
    else:
        k=min(236/s.width,236/s.height);s=s.resize((int(s.width*k),int(s.height*k)));im.paste(s,((300-s.width)//2,(300-s.height)//2))
    m=Image.new('L',(300,300),0);ImageDraw.Draw(m).rounded_rectangle([12,12,288,288],34,fill=255);return im,m.filter(ImageFilter.GaussianBlur(2))
ROAD={0:'tar',1:'dirt',2:'dirt',3:'wood',4:'tar'};KERB={'tar':((196,190,184),(58,48,44)),'dirt':((205,170,118),(104,68,36)),'wood':((205,170,118),(84,58,42))}
E={k:l for k,l in C['E']}
def link(i,d):
    o=C['links'][i];ids=[o['A'],o['M'],o['B']]+([o['S']] if 'S' in o else []);edge=lambda a,b:E.get(f'{min(a,b)}.{max(a,b)}');lines=[edge(o['A'],o['M']),edge(o['M'],o['B'])]+([edge(o['M'],o['S'])] if 'S' in o else [])
    pts=[p for l in lines for p in l];x0,x1=int(min(p[0] for p in pts)-20),int(max(p[0] for p in pts)+20);y0,y1=int(min(p[1] for p in pts)-130),int(max(p[1] for p in pts)+130)
    at=None
    if 'S' in o:sx,sy=C['P'][o['S']];my=C['P'][o['M']][1];at=(sx,my+(600 if sy>my else -600));y0,y1=min(y0,int(at[1]-160)),max(y1,int(at[1]+160))
    size=(x1-x0,y1-y0);kind=ROAD[o['k']];k=1 if d=='day' else .46;tone=lambda c:tuple(int(v*k*(1 if j<2 or k==1 else 1.35)) for j,v in enumerate(c));kerb,ink=map(tone,KERB[kind]);im=Image.new('RGBA',size,(0,0,0,0));W=134
    if at:b,m=house(o['kind'],d);b=b.convert('RGBA');b.putalpha(m);im.alpha_composite(b,(int(at[0]-150-x0),int(at[1]-150-y0)))
    # the streets of the towns where this road meets them: nothing of the kerb lies on them
    old=stroke(size,[l for key,l in C['E'] if all(C['town'][int(v)]>=0 for v in key.split('.')) and any(C['town'][int(key.split('.')[0])]==t for t in(o['k'],o['k']+1))],C['width'][o['A']]-6,(x0,y0))
    def paint(w,fill):
        m=stroke(size,lines,w,(x0,y0))
        for n in('A','B') if i!=4 else'A':  # the mouth opens where the road meets a street
            X,Y=C['P'][o[n]];s=1 if n=='A' else -1;f=Image.new('L',size,0);ImageDraw.Draw(f).polygon([(X-x0,Y-y0-w*.5-62),(X-x0,Y-y0+w*.5+62),(X-x0+s*88,Y-y0+w*.5),(X-x0+s*128,Y-y0+w*.5),(X-x0+s*128,Y-y0-w*.5),(X-x0+s*88,Y-y0-w*.5)],fill=255);m=ImageChops.lighter(m,f.filter(ImageFilter.GaussianBlur(3)))
        r=fill.convert('RGBA');r.putalpha(m);im.alpha_composite(r)
    flat=lambda c:Image.new('RGB',size,c)
    paint(W+50,flat(ink));paint(W+44,flat(kerb));paint(W+6,flat(ink));paint(W,texture(kind,d,*size))
    g=ImageDraw.Draw(im)
    if kind=='tar':
        for l in lines:
            run=0
            for (a,b),(c,e) in zip(l,l[1:]):
                n=max(1,int(((c-a)**2+(e-b)**2)**.5))
                for j in range(n):
                    if (run+j)%70<38 and run+j>110:x,y=a+(c-a)*j/n-x0,b+(e-b)*j/n-y0;g.ellipse([x-2.6,y-2.6,x+2.6,y+2.6],fill=tone((240,236,228))+(255,))
                run+=n
    a=im.getchannel('A');im.putalpha(ImageChops.subtract(a,old));return im,(x0,y0)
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
        if len(sys.argv)>1:big.resize((2860,1800)).save(f'{sys.argv[1]}_{d}.jpg',quality=88);big.crop((900,1400,4700,4000)).resize((1900,1300)).save(f'{sys.argv[1]}_{d}_z.jpg',quality=88)
    (T/'links.js').write_text('// where the picture of each road between the towns lies: strip, number, x, y, width, height. Written by check/city_art.py\nexport default '+json.dumps(sorted(meta,key=lambda q:q[1]),separators=(',',':'))+';\n')
