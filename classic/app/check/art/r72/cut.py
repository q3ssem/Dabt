"""Cuts Gebti's R72 into what the porter's book and the postal stamp carry.   python3 check/art/r72/cut.py <folder of his pictures>"""
import sys;from pathlib import Path;from PIL import Image;import numpy as np
I=Path(sys.argv[1]);R=Path(__file__).resolve().parents[3];op=lambda n:Image.open(I/f'{n}.png')
def clean(im):  # nothing fainter than a breath, which would show as dust
    a=np.array(im.convert('RGBA'));a[a[...,3]<16]=0;return Image.fromarray(a)
def save(im,to,w,q=86):p=R/to;p.parent.mkdir(parents=True,exist_ok=True);im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(p,quality=q,method=6);print(to,im.size,p.stat().st_size//1024)
P,S='games/porter','games/stamp'
for g,n in((P,'PORTER'),(S,'STAMP')):
    for d,s in(('day',''),('night','-n')):
        save(op(f'{n}_BG_{d}').convert('RGB'),f'{g}/art/bg{s}.webp',1400,82);c=op(f'{n}_COVER_{d}').convert('RGB');y=20 if g==P else 50;c.crop((0,y,2112,y+1031)).resize((1075,525),Image.LANCZOS).save(R/g/f'art/cover{s}.webp',quality=82,method=6);c.crop((396,50,1716,1050) if g==P else (436,76,1756,1076)).resize((528,400),Image.LANCZOS).save(R/g/f'scene{s}.webp',quality=86,method=6)
save(clean(op('PORTER_CARTS')),f'{P}/art/carts.webp',1680);save(clean(op('PORTER_CLOTH')),f'{P}/art/cloth.webp',1680);save(op('PORTER_TRAY').convert('RGB'),f'{P}/art/tray.webp',990);save(clean(op('PORTER_MAN')),f'{P}/art/man.webp',1500)
save(clean(op('PORTER_ROPE')).crop((0,0,1024,1024)),f'{P}/art/rope.webp',720)
# the letters, each to its own rim
L=clean(op('STAMP_LETTERS'));o=Image.new('RGBA',(1920,1845));[o.paste(L.crop((x*1024+32,y*768+76,x*1024+992,y*768+691)),(x*960,y*615)) for y in range(3) for x in range(2)];save(o,f'{S}/art/letters.webp',1800,84)
save(clean(op('STAMP_WAX')),f'{S}/art/wax.webp',800,88);save(clean(op('STAMP_HANDLE')),f'{S}/art/handle.webp',1110);save(clean(op('STAMP_HEAD')),f'{S}/art/head.webp',384)
arm=clean(op('STAMP_ARM'));save(arm,f'{S}/art/arm.webp',768)
# the near rim of the ring, which passes before the stem: all of the ring that lies under the lower edge of its hole
a=np.array(arm);Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]];dx=(X-852)/76;edge=153+np.where(abs(dx)<1,17*np.sqrt(np.clip(1-dx**2,0,1)),0);a[...,3]=np.where((X>766)&(Y>edge)&(Y<232),a[...,3],0);save(Image.fromarray(a).crop((740,90,964,234)),f'{S}/art/ring.webp',168,90)
