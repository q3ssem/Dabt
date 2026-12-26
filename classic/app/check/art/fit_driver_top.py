# the classic car of the watchful driver from above: the turquoise car of the parking game with a cream roof, a rack and its luggage
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np
G='/tmp/ws20/classic/app/games/';P=G+'parking/art/car_';c=Image.open(P+'classic_turquoise_rounded_2u.webp').convert('RGBA');u=Image.open(P+'utility_blue_pickup_2u.webp').convert('RGBA');S=4
top=[(43+i*(94/24),128-9*(1-((i-12)/12)**2)) for i in range(25)];bot=[(133-i*(86/24),202+4*(1-((i-12)/12)**2)*0) for i in range(25)]
m=Image.new('L',(180*S,360*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in [*top,(137,150),(136,180),*bot,(44,180),(43,150)]],fill=255);m=m.resize((180,360),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
a=np.asarray(c).astype(float);h=a[...,:3];lum=h.mean(-1);tex=lum-np.asarray(Image.fromarray(lum.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(4))).astype(float)
yy,xx=np.mgrid[0:360,0:180];edge=np.clip((abs(xx-90)-26)/22,0,1)**2*44+np.clip((yy-188)/18,0,1)*22
cream=np.stack([244-edge,226-edge*1.05,190-edge*1.1],-1)+tex[...,None]*.7
q=np.asarray(m)[...,None]/255;a[...,:3]=np.clip(h*(1-q)+cream*q,0,255);c=Image.fromarray(a.astype('uint8'),'RGBA')
L=Image.new('RGBA',(180*S,360*S));d=ImageDraw.Draw(L)
for x in(57,123):d.rounded_rectangle([(x-2)*S,130*S,(x+2)*S,198*S],8,fill=(196,190,178,255),outline=(60,40,28,255),width=4)
for y in(137,152,167,182):d.rounded_rectangle([54*S,(y-2)*S,126*S,(y+2)*S],6,fill=(168,104,56,255),outline=(60,34,20,255),width=4)
def case(x,y,w,h,col):
    d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+h)*S],4*S,fill=col,outline=(54,28,18,255),width=6);d.rounded_rectangle([(x+2.5)*S,(y+2.5)*S,(x+w-2.5)*S,(y+h-2.5)*S],2*S,outline=(255,226,180,70),width=4)
    for k in(.25,.75):d.rectangle([(x+w*k-2)*S,y*S,(x+w*k+2)*S,(y+h)*S],fill=(98,56,30,255),outline=(54,28,18,255),width=3)
    d.rounded_rectangle([(x+w/2-6)*S,(y+h/2-1.6)*S,(x+w/2+6)*S,(y+h/2+1.6)*S],6,fill=(214,168,84,255),outline=(54,28,18,255),width=3)
case(63,132,54,27,(172,64,44,255));case(63,162,29,32,(190,132,72,255));L=L.resize((180,360),Image.LANCZOS)
n=np.random.default_rng(3).normal(0,7,(360,180,1));q=np.asarray(L).astype(float);q[...,:3]=np.clip(q[...,:3]+n,0,255);L=Image.fromarray(q.astype('uint8'),'RGBA')
sh=Image.new('RGBA',(180,360),(30,16,10,0));sh.putalpha(L.getchannel('A').filter(ImageFilter.GaussianBlur(3)).point(lambda v:int(v*.5)));c.alpha_composite(sh,(2,3));c.alpha_composite(L)
b=u.crop((94,248,146,310));bm=Image.new('L',(208,248),0);ImageDraw.Draw(bm).ellipse([16,8,196,220],fill=255);b.putalpha(ImageChops.multiply(b.getchannel('A'),bm.resize((52,62),Image.LANCZOS)));c.alpha_composite(b.resize((29,35),Image.LANCZOS),(91,161))
c.save('/tmp/th/car_top.png');A=G+'driver/art/'
import os,shutil
keep={'line','plate','post','road','dust_1','dust_2','dust_3','edge_1','edge_2','edge_3','edge_4','bush_1','bush_2','bush_3','rock_1','rock_2','rock_3'}
bg=Image.open(A+'bg.webp').convert('RGB')
for f in os.listdir(A):
    if f[:-5] not in keep:os.remove(A+f)
c.save(A+'car.webp',quality=92,method=6);bg.crop((380,705,1010,1430)).save(A+'sand.webp',quality=82,method=6)
shutil.copy(G+'mmap/art/palm.webp',A+'palm.webp')
for i in range(1,7):shutil.copy(G+f'nav/art/block_{i}.webp',A)
W=Image.new('RGB',(1100,1000),(110,98,86));W.paste(c.resize((360,720),Image.LANCZOS),(0,0),c.resize((360,720),Image.LANCZOS));W.paste(bg.crop((370,430,1050,1430)),(400,0));W.save('/tmp/th/ct.jpg')
