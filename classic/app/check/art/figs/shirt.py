# فادي بقميصه الكريمي ووشاحه، للفصول 19–21 داخل البيت. الجسم من F1 (سترة قصيرة تُلوّن قميصًا)، والرأس والوشاح من F2. إلى home/art/figs_shirt.webp وfigs_shirt.mjs
# F3_ مبتسم، وF3c_ هادئ، وF3h_ وF3hc_ يحمل بقبضتيه. القبضتان في مكانهما من figs_hold (HAND لـF1h)
import re,json,cv2,numpy as np
from PIL import Image
P='games/rift/parts/';rd=lambda f:{k:json.loads(v) for k,v in re.findall(r'"([LF]\d\w*_\w+)":(\[\d+,\d+,\d+,\d+\])',open(P+f).read().replace(', ',','))};img=lambda f:np.array(Image.open(P+f).convert('RGBA'))
Y,F,H=rd('meet/art/figs_y.mjs'),rd('meet/art/figs.mjs'),rd('home/art/figs_hold.mjs');AY,AF,AC,AH=img('meet/art/figs_y.webp'),img('meet/art/figs.webp'),img('home/art/figs_calm.webp'),img('home/art/figs_hold.webp')
get=lambda A,m,n:A[m[n][1]:m[n][1]+276,m[n][0]:m[n][0]+210].copy()
def over(d,s):
    a=s[...,3:].astype(np.float32)/255;b=d[...,3:].astype(np.float32)/255;o=a+b*(1-a);c=np.where(o>0,(s[...,:3]*a+d[...,:3]*b*(1-a))/np.maximum(o,1e-4),0);return np.dstack([c,o*255]).round().clip(0,255).astype(np.uint8)
def shift(f,dx,dy):q=f.astype(np.float32);q[...,:3]*=q[...,3:]/255;q=cv2.warpAffine(q,np.float32([[1,0,dx],[0,1,dy]]),(210,276),flags=cv2.INTER_LINEAR);a=q[...,3:];q[...,:3]=np.where(a>0,q[...,:3]*255/np.maximum(a,1),0);return q.clip(0,255).astype(np.uint8)
yy,xx=np.mgrid[0:276,0:210]
def shirt(f):
    c=f[...,:3].astype(np.float32);L=c@np.float32([.3,.59,.11]);r,g,b=c[...,0],c[...,1],c[...,2]
    k=((L>88)&(L<150)&(r-b>45)&(r-b<100)&(r-g>28)&(r-g<68)&(cv2.blur(g-b,(5,5))>20)&(yy>84)&(yy<198)&(f[...,3]>60)).astype(np.uint8)
    n,lab,S,_=cv2.connectedComponentsWithStats(k);k=np.isin(lab,[i for i in range(1,n) if S[i,4]>60]).astype(np.uint8)
    soft=cv2.GaussianBlur(cv2.dilate(k,np.ones((3,3)))*255.,(0,0),.7)/255*(L>70)*(r-b>25);soft=np.maximum(soft*(L<175),k)[...,None]
    t=np.clip((L-60)/(110-60),0,1.25)[...,None];new=np.float32([96,62,44])*(1-np.minimum(t,1))+np.float32([246,229,196])*np.minimum(t,1)+(t-np.minimum(t,1))*24
    o=f.copy();o[...,:3]=(c*(1-soft)+new.clip(0,255)*soft).round();return o
def top(A,n):
    f=get(A,F,n);c=f[...,:3].astype(int);r,g,b=c[...,0],c[...,1],c[...,2];red=((r-g>70)&(r>150)&(b<100)&(yy>84)&(yy<200)&(g<115)).astype(np.uint8);n_,lab,S,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(red,cv2.MORPH_CLOSE,np.ones((5,5))));k=cv2.morphologyEx(np.isin(lab,[i for i in range(1,n_) if S[i,4]>60 and S[i,0]>52 and S[i,0]+S[i,2]<150]).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)));sc=cv2.dilate(k,np.ones((3,3)),iterations=1)
    y0=np.where(k.any(1))[0][0];head=((yy<y0+3)&(xx<137)).astype(np.uint8);m=np.maximum(sc,head);m=cv2.GaussianBlur(m*255.,(0,0),.6)/255;f[...,3]=(f[...,3]*m).round();return f
def at(a,b):  # نقل رأس b إلى مكان رأس a
    ga,gb=a[8:84,20:180,:3],b[4:88,14:186,:3];T=ga[8:60,:];best=cv2.matchTemplate(b[0:96,10:190,:3],a[14:72,46:130,:3],cv2.TM_CCOEFF_NORMED);_,v,_,(x,y)=cv2.minMaxLoc(best);return 46-(x+10),14-y,v
OUT={};S9=['stand','reach','push']+[f'walk{i}' for i in range(1,7)]
def make(body,src,A,tag):
    b=shirt(body);t=top(A,'F2_'+src);dx,dy,v=at(body,get(AF,F,'F2_'+src));e=b.copy();e[(yy<80)]=0;return over(e,shift(t,dx,dy)),v
for tag,A in (('',AF),('c',AC)):
    for s in S9:OUT[f'F3{tag}_{s}'],v=make(get(AY,Y,'F1_'+s),s,A,s);tag or print(s,round(v,2))
    for i in range(1,7):OUT[f'F3h{tag}_walk{i}'],_=make(get(AH,H,f'F1h_walk{i}'),'push',A,'')
    OUT[f'F3h{tag}_stand'],_=make(get(AH,H,'F1h_stand'),'push',A,'')
N=8;names=list(OUT);S=np.zeros((276*-(-len(names)//N),210*N,4),np.uint8);M={}
for i,n in enumerate(names):x,y=i%N*210,i//N*276;S[y:y+276,x:x+210]=OUT[n];M[n]=[x,y,210,276]
Image.fromarray(S).save(P+'home/art/figs_shirt.webp',quality=90,method=6);open(P+'home/art/figs_shirt.mjs','w').write('// ينشئه check/art/figs/shirt.py: فادي بقميصه ووشاحه\nexport default '+json.dumps(M,separators=(',',':'))+';\n')
B=Image.new('RGB',(S.shape[1],S.shape[0]),(120,150,170));Q=Image.fromarray(S);B.paste(Q,(0,0),Q);B.save('/tmp/t/shirt.png');print(B.size)
