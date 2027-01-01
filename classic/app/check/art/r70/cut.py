"""Cuts Gebti's R70 into what the games carry.   python3 check/art/r70/cut.py <folder of his pictures>"""
import json,sys;from pathlib import Path;from PIL import Image;import numpy as np
I=Path(sys.argv[1]);R=Path(__file__).resolve().parents[3];op=lambda n:Image.open(I/f'{n}.png')
def sheet(cells,cols,w,h,out,q=84):
    o=Image.new('RGBA',(cols*w,-(-len(cells)//cols)*h));[o.paste(c.resize((w,h),Image.LANCZOS),(i%cols*w,i//cols*h)) for i,c in enumerate(cells)];o.save(R/out,quality=q,method=6);print(out,o.size,(R/out).stat().st_size//1024)
def clean(im):  # nothing fainter than a breath, which would show as dust
    a=np.array(im.convert('RGBA'));a[a[...,3]<14]=0;return Image.fromarray(a)
grid=lambda im,c,r:[im.crop((x*im.width//c,y*im.height//r,(x+1)*im.width//c,(y+1)*im.height//r)) for y in range(r) for x in range(c)]
sheet([c for k in(1,2,3,4) for c in grid(clean(op(f'PEOPLE_{k}')),4,4)],8,128,128,'engines/life/1/folk.webp')
sheet(grid(clean(op('BIRDS')),4,4),4,104,104,'engines/life/1/birds.webp',88)
cars=[]
for c in grid(clean(op('CARS')),4,3):b=c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox();cars.append(c.crop(b))
sheet(cars,4,92,181,'games/cross/art/cars.webp',86)
ic=grid(clean(op('ICONS')),6,5);sheet(ic[:12]+ic[18:24]+ic[24:27],7,96,96,'games/cross/art/icons.webp');sheet(ic[12:18],6,96,96,'games/taxi/art/icons.webp')
k=grid(clean(op('KEYS')),4,3);size=Image.open(R/'engines/keys/1/bird.webp').size
for n,i in(('pause',0),('music',2),('nomusic',3),('map',5)):c=k[i];c=c.crop(c.getchannel('A').getbbox());c.resize(size,Image.LANCZOS).save(R/f'engines/keys/1/{n}.webp',quality=86,method=6)
# the boards: the street by night is brought to the grey of the other places, so that the cars stand out alike
X,Y=np.meshgrid(np.arange(1860),np.arange(2796));road=np.maximum(np.clip(np.minimum(X-741,1117-X)/5,0,1),np.clip(np.minimum(Y-1197,1525-Y)/5,0,1))[...,None]
for n in range(1,6):
    (R/f'games/cross/parts/r{n}/art').mkdir(parents=True,exist_ok=True)
    for d in('day','night'):
        a=np.asarray(op(f'RAM_{n}_{d}').convert('RGB')).astype(float)
        if d=='night':
            g=a.mean(-1,keepdims=True);m=g[200:1000,800:1060].mean();to=np.array([39,36,42.]);a=a*(1-road)+np.clip((g-m)*1.25+to,0,255)*road
        Image.fromarray(a.astype('uint8')).resize((1290,1939),Image.LANCZOS).save(R/f'games/cross/parts/r{n}/art/r{n}_{d}.webp',quality=82,method=6)
for d,s in(('day',''),('night','-n')):op(f'RAM_COVER_{d}').convert('RGB').resize((1056,800),Image.LANCZOS).save(R/f'games/cross/art/ramadan{s}.webp',quality=80,method=6)
D=clean(op('RAM_DECO'));L=[D.crop((x-116,96,x+116,328)) for x in(146,438,729,1021)];sheet(L,4,84,84,'games/cross/art/lanterns.webp',88)
L=grid(clean(op('LOADS')),3,2);L=[c.crop((46,46,466,466)) for c in L];sheet(L,6,144,144,'games/taxi/art/loads.webp',88)
# two crossings, and the postcards
road2=np.maximum(np.clip(np.minimum(X-741,1117-X)/5,0,1),np.maximum(np.clip(np.minimum(Y-616,944-Y)/5,0,1),np.clip(np.minimum(Y-1654,1982-Y)/5,0,1)))[...,None]
for n in(1,2):
    (R/f'games/cross/parts/t{n}/art').mkdir(parents=True,exist_ok=True)
    for d in('day','night'):
        a=np.asarray(op(f'TWO_{n}_{d}').convert('RGB')).astype(float)
        if d=='night':g=a.mean(-1,keepdims=True);m=g[1000:1600,800:1060].mean();a=a*(1-road2)+np.clip((g-m)*1.1+np.array([39,36,42.]),0,255)*road2
        Image.fromarray(a.astype('uint8')).resize((1290,1939),Image.LANCZOS).save(R/f'games/cross/parts/t{n}/art/t{n}_{d}.webp',quality=82,method=6)
for k,q in[(f'RAM_{n}',f'r{n}') for n in range(1,6)]+[('TWO_1','t1'),('TWO_2','t2')]:op(f'CARD_{k}').convert('RGB').resize((900,600),Image.LANCZOS).save(R/f'games/cross/parts/{q}/art/card.webp',quality=82,method=6)
