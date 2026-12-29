# الشخصيتان الصغيرتان بملامح حزينة هادئة (ملاحظة المالك 2026-12-29: ملامحهما سعيدة وقت اللعب). من meet/art/figs.webp إلى home/art/figs_calm.webp بالترتيب نفسه.
# الرأس واحد في كل الحركات ومنقول فقط، فيُقاس نقله عن «stand» ثم يُطبّق التعديل نفسه: حاجب يعلو من الداخل، وفم مستوٍ يميل طرفاه إلى أسفل.
import re,json,cv2,numpy as np
from PIL import Image
P='games/rift/parts/';m={k:json.loads(v) for k,v in re.findall(r'"([LF]\d_\w+)":(\[[^\]]*\])',open(P+'meet/art/figs.mjs').read())};A=np.array(Image.open(P+'meet/art/figs.webp').convert('RGBA'));O=A.copy();Z=8
S=['stand','reach','push']+[f'walk{i}' for i in range(1,7)]
def poly(im,pts,col,w):  # خط أملس بسماكة متغيرة، بمقياس Z
    pts=np.float32(pts);T=np.linspace(0,1,60);n=len(pts)-1;from math import comb
    C=sum(comb(n,i)*(T**i*(1-T)**(n-i))[:,None]*pts[i] for i in range(n+1));Wd=np.interp(T,np.linspace(0,1,len(w)),w)
    for (x,y),r in zip(C,Wd):cv2.circle(im,(int(x*Z*16),int(y*Z*16)),int(r/2*Z*16),col,-1,cv2.LINE_AA,4)
def fill(im,pts,col):cv2.fillPoly(im,[np.int32(np.float32(pts)*Z*16)],col,cv2.LINE_AA,4)
E={ # المواضع بإحداثيات قصّة الرأس (55،25) في stand
'F2':dict(eye=(36,22,64,46),skin=(250,170,102),brow=[(36.5,24.5),(54.8,24.5),(54.8,28.6),(44,29.4),(37,32.8)],far=[(59.3,24.3),(64.6,24.3),(65.4,29.2),(59.3,29.2)],line=(60,33,28)),
'L5':dict(eye=(42,24,62,44),skin=(253,177,110),brow=[(45.2,26),(58.6,26),(58.6,31),(50,31),(45.6,31.2)],far=[(63,26),(70,26),(70,31.2),(63,31.2)],line=(74,34,18))}
for who,e in E.items():
    fr={s:A[m[f'{who}_{s}'][1]:m[f'{who}_{s}'][1]+276,m[f'{who}_{s}'][0]:m[f'{who}_{s}'][0]+210] for s in S};x0,y0,x1,y1=e['eye'];up=lambda a:cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC)
    T=up(fr['stand'][25+y0:25+y1,55+x0:55+x1,:3])
    for s in S:
        R=cv2.matchTemplate(up(fr[s][10:110,30:180,:3]),T,cv2.TM_CCOEFF_NORMED);_,v,_,(mx,my)=cv2.minMaxLoc(R);dx=mx/4+30-55-x0;dy=my/4+10-25-y0;print(who,s,round(v,3),dx,dy)
        x,y=m[f'{who}_{s}'][:2];bx,by=int(np.floor(55+dx)),int(np.floor(25+dy));fx,fy=55+dx-bx,25+dy-by;c=A[y+by:y+by+76,x+bx:x+bx+90].copy();al=c[...,3:];k=cv2.resize(c[...,:3],None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC);sh=lambda L:[(a+fx,b+fy) for a,b in L]
        fill(k,sh(e['brow']),e['skin']);fill(k,sh(e['far']),e['skin'])
        if who=='F2':
            poly(k,sh([(37.6,31.6),(44,27.2),(53.4,23.4)]),e['line'],[1.3,2.6,3]);poly(k,sh([(60.6,23.4),(63,24.6),(65.6,27.2)]),e['line'],[2.6,2.4,1.8])
            poly(k,sh([(38.6,33.4),(45,30.2),(51.6,30.2)]),(214,134,76),[.5,.8,.6])
            b=(101,65,56);fill(k,sh([(45.5,50.5),(65.2,50.5),(65,61.5),(58,63.5),(51,62.5),(46.5,58)]),b);poly(k,sh([(46.8,54.4),(54,49.4),(65,51.4)]),(88,56,46),[1.8,3.4,2.4])
            poly(k,sh([(53,57),(57.5,55.6),(63,57)]),(232,150,92),[1.6,2.8,1.8]);poly(k,sh([(50.4,56.4),(57,51.9),(64.4,55.6)]),e['line'],[1,1.25,1])
        else:
            poly(k,sh([(44.2,32),(50,28.2),(57.2,24.8)]),e['line'],[1.2,2.3,2.5]);poly(k,sh([(64,25.2),(66.5,26),(70,28.8)]),e['line'],[2.4,2.2,1.6])
            fill(k,sh([(53.5,50),(67.4,50),(67.2,56.6),(53.5,56.6)]),e['skin']);poly(k,sh([(56.2,55.6),(61,51.2),(66.4,54.8)]),(172,84,50),[.9,1.35,.9]);poly(k,sh([(59,57.4),(61.6,57.8),(64,57.2)]),(228,146,92),[.5,.9,.5])
        d=cv2.resize(k,(90,76),interpolation=cv2.INTER_AREA);mask=(np.abs(d.astype(int)-cv2.resize(cv2.resize(c[...,:3],None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC),(90,76),interpolation=cv2.INTER_AREA).astype(int)).max(2)>3);o=c.copy();o[mask,:3]=d[mask];O[y+by:y+by+76,x+bx:x+bx+90]=o
Image.fromarray(O).save(P+'home/art/figs_calm.webp',quality=90,method=6)
