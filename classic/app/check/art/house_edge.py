"""حافة الغرفة المرسومة بالحبر، ووجها ليان وفادي من INK_M04. python3 check/art/house_edge.py INK_M04.png"""
import sys,random,math,pathlib;import numpy as np,cv2;from PIL import Image,ImageDraw,ImageFilter
O=pathlib.Path(__file__).parent.parent.parent/'games/rift/parts/home/art';O.mkdir(parents=True,exist_ok=True);random.seed(7)
W,H=900,1350;K=2 # الغرفة 430×645 نقطة، والحافة تزيد 10 نقاط من كل جهة، وكل نقطة بكسلان
P=20;im=Image.new('RGBA',(W*K,H*K),(0,0,0,0));d=ImageDraw.Draw(im);PAPER=(240,229,204)
# ورق كريمي خارج حد متعرج
N=240;out=[]
def ring(m,j):
    pts=[];per=2*(W-2*m)+2*(H-2*m)
    for i in range(N):
        s=per*i/N;w,h=W-2*m,H-2*m;q=j*(random.random()-.5)*2
        if s<w:pts.append((m+s,m+q))
        elif s<w+h:pts.append((W-m+q,m+s-w))
        elif s<2*w+h:pts.append((W-m-(s-w-h),H-m+q))
        else:pts.append((m+q,H-m-(s-2*w-h)))
    return [(x*K,y*K) for x,y in pts]
mask=Image.new('L',im.size,255);ImageDraw.Draw(mask).polygon(ring(P+9,7),fill=0);mask=mask.filter(ImageFilter.GaussianBlur(3));im.paste(PAPER+(255,),(0,0),mask)
# تهشير مائل على الحد، أكثفه عند الزوايا
st=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(st)
def stroke(x,y,L,a,w,al):
    n=6;p=[]
    for i in range(n+1):t=i/n-.5;p.append(((x+math.cos(a)*L*t+random.random()*.8)*K,(y+math.sin(a)*L*t+random.random()*.8)*K))
    d.line(p,fill=(38,26,20,al),width=max(1,round(w*K)),joint='curve')
for _ in range(5200):
    e=random.random()*(2*W+2*H);r=abs(random.gauss(0,15))
    if e<W:x,y=e,P+4+r
    elif e<W+H:x,y=W-P-4-r,e-W
    elif e<2*W+H:x,y=e-W-H,H-P-4-r
    else:x,y=P+4+r,e-2*W-H
    c=min(math.hypot(x-a,y-b) for a in(0,W) for b in(0,H));k=1+max(0,1-c/260)*1.2
    if random.random()<.5*k:stroke(x,y,random.uniform(16,34),-.95+random.gauss(0,.07),random.uniform(.7,1.5),random.randint(90,190))
im.alpha_composite(st);im=im.resize((W,H),Image.LANCZOS);im.save(O/'edge.webp',quality=80,method=6,alpha_quality=85)
# الوجهان
A=Image.open(sys.argv[1]).convert('RGB')
def face(n,b,flip=0):
    c=A.crop(b);w=460;c=c.resize((w,round(c.height*w/c.width)),Image.LANCZOS);h=c.height;m=Image.new('L',(w*2,h*2),0);q=ImageDraw.Draw(m);q.rounded_rectangle((34,34,w*2-34,h*2),40,fill=255)
    for _ in range(900):
        e=random.random()*(2*h+w)*2;x,y=(30,e) if e<h*2 else (e-h*2,30) if e<h*2+w*2 else (w*2-30,e-h*2-w*2);L=random.uniform(24,60);a=-.95;q.line((x-math.cos(a)*L/2,y-math.sin(a)*L/2,x+math.cos(a)*L/2,y+math.sin(a)*L/2),fill=255 if random.random()<.55 else 0,width=random.randint(2,5))
    m=m.resize((w,h),Image.LANCZOS);c.putalpha(m);c.save(O/f'{n}.webp',quality=84,method=6,alpha_quality=85)
S=A.width/1024;B=lambda *v:tuple(round(x*S) for x in v)
face('face_l',B(0,300,478,960));face('face_f',B(546,290,1024,950))
def disc(n,b):
    c=A.crop(b).resize((176,176),Image.LANCZOS);m=Image.new('L',(704,704),0);ImageDraw.Draw(m).ellipse((8,8,696,696),fill=255);c.putalpha(m.resize((176,176),Image.LANCZOS));c.save(O/f'{n}.webp',quality=86,method=6)
disc('disc_l',B(170,385,480,695));disc('disc_f',B(545,372,861,688))
print([(p.name,p.stat().st_size//1024) for p in O.glob('*.webp')])
