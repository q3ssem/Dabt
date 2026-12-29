import cv2,numpy as np,os,sys
from PIL import Image,ImageDraw
D='/home/claude/r40/in/';T=[]
for f in sorted(os.listdir(D)):
    if f=='C19_M1.png':continue
    a=cv2.imread(D+f)[:1700];s=cv2.GaussianBlur(a,(0,0),5);h=cv2.cvtColor(s,cv2.COLOR_BGR2LAB).astype(int);L,A,B=h[...,0],h[...,1]-128,h[...,2]-128
    m=((L>150)&(L<222)&(A>9)&(A<34)&(B>18)&(B<52)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((13,13)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15)))
    n,_,S,C=cv2.connectedComponentsWithStats(m);q=[]
    for i in range(1,n):
        x,y,w,hh,ar=S[i]
        if ar<3500 or ar/(w*hh)<.25:continue
        q.append((ar,x,y,w,hh))
    q=sorted(q,reverse=True)[:7]
    im=Image.open(D+f)
    for ar,x,y,w,hh in q:
        if y<90 and hh<200:continue
        r=max(w,hh)*1.25;r=max(r,230);cx,cy=x+w/2,y+hh/2;t=im.crop((int(cx-r/2),int(cy-r/2),int(cx+r/2),int(cy+r/2))).resize((330,330),Image.LANCZOS);ImageDraw.Draw(t).rectangle((0,0,110,16),fill=(0,0,0));ImageDraw.Draw(t).text((3,2),f[:-4],fill=(255,255,255));T.append(t)
print(len(T));N=48
for k in range(0,len(T),N):
    W=Image.new('RGB',(8*332,6*332))
    for i,t in enumerate(T[k:k+N]):W.paste(t,(i%8*332,i//8*332))
    W.save(f'/home/claude/r40/h{k//N}.jpg',quality=88)
