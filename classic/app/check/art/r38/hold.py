# C02_B1 الزهرة وC06_B2 الدفتر: قطعة تتبع الإصبع، ويد خالية تحتها، وموضعها الأخير. تُقص من اللوحة المنشورة نفسها بلا رسم جديد.
# python3 check/art/r38/hold.py   (يكتب show/art/live وshow/pieces.mjs)
import re,json,sys;from pathlib import Path;import numpy as np,cv2;from PIL import Image
sys.path.insert(0,str(Path(__file__).parents[1]));from pieces import pack
S=Path(__file__).parents[3]/'games/rift/parts/show';rd=lambda n:np.array(Image.open(S/f'art/{n}.webp').convert('RGB'));SZ=(1860,1240)
def poly(*P,o=(0,0),k=1.):m=np.zeros(SZ,np.uint8);[cv2.fillPoly(m,[np.round((np.float32(p)/k+o)*16).astype(np.int32)],255,cv2.LINE_AA,4) for p in P];return m>127
D=lambda m,r:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2))>0
def biggest(m):n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));return l==1+s[1:,4].argmax()
def holes(m):f=np.pad(m.astype(np.uint8),1);cv2.floodFill(f,None,(0,0),2);return f[1:-1,1:-1]!=2
def soft(m,s=.8):return cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def fill(im,hole,src,r=6,unk=None):
    """يملأ الفراغ برقع من رسم مجاور يحدده src، من الحافة إلى الداخل"""
    im=im.astype(np.float32).copy();hole=hole.copy();unk=np.zeros(SZ,bool) if unk is None else unk&~hole;src=cv2.erode((src&~hole).astype(np.uint8),np.ones((2*r+1,)*2))>0;y,x=np.where(src);y0,y1,x0,x1=y.min()-r,y.max()+r+1,x.min()-r,x.max()+r+1;base=im[y0:y1,x0:x1].astype(np.float64);base2=(base**2).sum(2);wins=lambda A,m:cv2.filter2D(A,-1,m.astype(np.float64),anchor=(r,r),borderType=cv2.BORDER_CONSTANT);ok=src[y0+r:y1-r,x0+r:x1-r]
    while hole.any():
        bad=hole|unk;conf=cv2.boxFilter((~bad).astype(np.float32),-1,(2*r+1,)*2);edge=hole&D(~bad,1);edge=edge if edge.any() else hole&D(~hole,1);g=cv2.cvtColor(im.clip(0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32);e=np.hypot(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1));e[D(bad,1)]=0;pr=np.where(edge,conf*(1+cv2.boxFilter(e,-1,(2*r+1,)*2)/60),-1);cy,cx=np.unravel_index(pr.argmax(),pr.shape)
        P=im[cy-r:cy+r+1,cx-r:cx+r+1];h=hole[cy-r:cy+r+1,cx-r:cx+r+1];M=np.repeat((~(h|unk[cy-r:cy+r+1,cx-r:cx+r+1])).astype(np.float32)[...,None],3,2);M2=M[...,0];n=max(M2.sum(),1);R=wins(base2,M2)-2*sum(cv2.filter2D(base[...,c],-1,P[...,c]*M2,anchor=(r,r),borderType=cv2.BORDER_CONSTANT) for c in range(3));R=R[r:-r,r:-r];R=np.where(ok,R,np.inf);by,bx=np.unravel_index(R.argmin(),R.shape);Q=base[by:by+2*r+1,bx:bx+2*r+1];P[h]=Q[h];hole[cy-r:cy+r+1,cx-r:cx+r+1]=False
    return im
def rgba(im,a):return np.dstack([im.clip(0,255),a*255.]).astype(np.uint8)
def crop(p,pad=2):y,x=np.where(p[...,3]>2);a,b,c,d=max(0,y.min()-pad),y.max()+pad+1,max(0,x.min()-pad),x.max()+pad+1;return Image.fromarray(p[a:b,c:d]),c,a
def over(a,p):k=p[...,3:]/255.;return a*(1-k)+p[...,:3]*k
def move(p,dx,dy,rot=0,c=(0,0)):M=cv2.getRotationMatrix2D(c,rot,1);M[:,2]+=(dx,dy);q=p.astype(np.float32);q[...,:3]*=q[...,3:]/255;q=cv2.warpAffine(q,M,SZ[::-1],flags=cv2.INTER_CUBIC);q[...,:3]/=np.maximum(q[...,3:],1)/255;return q.clip(0,255)
def save(n,N):
    a,_=pack([(k,v[0]) for k,v in N.items()],S/f'art/live/{n}.webp');P={k:[*map(int,a[k]),int(v[1]),round(float(v[2])*1864/1860,1)] for k,v in N.items()};F=S/'pieces.mjs';u=re.sub(rf'  {n}:.*\n','',F.read_text()).rstrip().removesuffix('};').rstrip().rstrip(',');F.write_text(u+('' if u.endswith('{') else ',')+f'\n  {n}: '+json.dumps({'p':P},separators=(',',':'))+'\n};\n')
def flower(dx=742,dy=45,cut=797):
    im=rd('c02_b1');f=im.astype(int);o,k=(130,540),2.82;R,G,B=f[...,0],f[...,1],f[...,2]
    head=poly([(35,240),(95,170),(215,70),(330,55),(450,90),(560,85),(690,150),(720,380),(710,445),(555,505),(470,505),(280,535),(205,500),(205,398),(80,365),(35,330)],o=o,k=k);green=poly([(105,505),(380,440),(430,440),(745,455),(745,480),(480,680),(445,682),(385,682),(120,540)],o=o,k=k)
    pet=head&(R+G+B>470)&(G>150);gr=green&(G>B+34)&(R<215)&(G>R*.8)&(G>70);m=cv2.morphologyEx((pet|gr).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));n,l,st,_=cv2.connectedComponentsWithStats(m);m=holes(np.isin(l,1+np.where(st[1:,4]>150)[0]));low=poly([(439,955),(469,955),(540,1392),(508,1396)],o=o,k=k)
    leaf=poly([(114,508),(150,500),(270,520),(350,570),(384,620),(384,415),(440,415),(436,600),(500,545),(580,490),(740,448),(765,470),(700,530),(620,605),(500,665),(446,700),(385,695),(330,672),(230,625),(150,566),(114,530)],o=o,k=k)&(B<R-4)&~pet
    leaf=cv2.morphologyEx(leaf.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));leaf=cv2.GaussianBlur(cv2.morphologyEx(leaf,cv2.MORPH_CLOSE,np.ones((3,3))).astype(np.float32),(0,0),1.1)>.5;n,l,st,_=cv2.connectedComponentsWithStats(leaf.astype(np.uint8));leaf=np.isin(l,1+np.where(st[1:,4]>120)[0]);petal=holes(cv2.morphologyEx(pet.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7)))>0);petal=biggest(D(petal,1));m=petal|leaf;up,lo=D(petal,1)|leaf,low;hand=poly([(150,870),(222,738),(330,688),(420,674),(462,676),(470,770),(520,830),(520,935),(490,950),(440,985),(430,1180),(200,1180)],o=o,k=k);up&=~hand
    # الساق خلف الأصابع: من الساق الظاهرة تحتها
    A=np.float32([[450,1010],[517,1340],[483,1010]]);T=np.float32([[404,672],[452,1012],[437,672]]);q=rgba(f,soft(lo,.6));g=cv2.warpAffine(q.astype(np.float32),cv2.getAffineTransform(np.float32(A/k+o),np.float32(T/k+o)),SZ[::-1],flags=cv2.INTER_CUBIC).clip(0,255);g[:round(540+668/k)]=0;g[round(540+1014/k):]=0
    item=rgba(f,np.maximum(soft(up,.6),soft(lo,.6)));a=item[...,3:]/255.;c=np.maximum(item[...,3:],g[...,3:]);item=np.dstack([item[...,:3]*a+g[...,:3]*(1-a),c]).astype(np.uint8)
    # تحتها: الكتف أولًا، ثم الباب من الباب والشال من الشال
    hole=(D(m,5)|D(low,7)&(np.arange(1860)[:,None]<974)|D(low,4))&~hand;sh=[(205,424),(330,385),(470,345),(600,295),(660,262)];cloth=poly([(0,680),(60,520),(120,470)]+sh+[(790,185),(790,1435),(0,1435)],o=o,k=k);out=f.astype(np.float32);C=np.round((np.float32(sh)/k+o)*8).astype(np.int32)
    door=np.zeros(SZ,bool);door[600:742,20:300]=1;door[500:640,60:260]=1;door&=~D(cv2.GaussianBlur(f.sum(2).astype(np.float32),(0,0),2)<205,4)&~D(cloth,9)&~D(m,7);sew=np.zeros(SZ,bool);sew[600:1130,60:440]=1;sew&=cloth&~D(m,7)&~D(low,6)&~D(hand,6)&~poly([(0,560),(130,480),(190,440),(190,700),(0,700)],o=o,k=k);plain=sew.copy();plain[850:]=0;plain[:,390:]=0
    Yv=np.arange(1860)[:,None];cream=(R>150)&(R>B+25);clean=sew&~D(cream,4)&(Yv<960)&~D(cv2.GaussianBlur(f.sum(2).astype(np.float32),(0,0),3)<195,3)
    out=fill(out,hole&~cloth,door,unk=hole);out=fill(out,hole&cloth&(Yv<972),clean,unk=hole);
    ys,xs=np.where(D(low,4)&~hand&(Yv>=966))
    for x in range(xs.max(),xs.min()-1,-1):t=ys[(xs==x)&(ys<1000)];out[t,x]=out[t+10,x+20]
    for x in range(xs.min(),xs.max()+1):t=ys[(xs==x)&(ys>=1000)];out[t,x]=out[t-10,x-20]
    line=np.zeros(SZ,np.uint8);cv2.polylines(line,[C],False,255,4,cv2.LINE_AA,3);glow=np.zeros(SZ,np.uint8);cv2.polylines(glow,[C-[0,24]],False,255,4,cv2.LINE_AA,3);zone=soft(hole,1.5)[...,None]
    for l,cc,w in((glow,(214,160,84),.75),(line,(34,26,30),.9)):t=cv2.GaussianBlur(l,(0,0),.8)[...,None]/255.*zone*w;out=out*(1-t)+np.float32(cc)*t
    gap=poly([(385,690),(462,690),(470,775),(380,775)],o=o,k=k)&((G>B+30)&(R<170)|(R<120));gap=D(gap,1);z=cv2.inpaint(out.clip(0,255).astype(np.uint8),gap.astype(np.uint8),3,cv2.INPAINT_TELEA);out=np.where(gap[...,None],z*.86,out)
    ch=soft(D(hole|gap,3),1.6);empty=rgba(out,ch);e=move(item,dx,dy).astype(np.uint8);yy,xx=np.mgrid[:1860,:1240];mouth=838+4*np.sqrt(np.clip(1-((xx-1016)/108)**2,0,1));e[...,3]=(e[...,3]*np.clip(mouth-yy+.5,0,1)).astype(np.uint8);dark=np.clip((yy-812)/30,0,1)[...,None]*.45;e[...,:3]=(e[...,:3]*(1-dark)).astype(np.uint8)
    save('c02_b1',{'empty':crop(empty),'item':crop(item),'end':crop(e)});return im,empty,item,e
def book(dx=428,dy=38,rot=-9):
    im=rd('c06_b2');f=im.astype(int);k=3.76;o=(430-799/k,500);oF=(840-1673/k,540)
    cover=poly([(1086,190),(1096,170),(1110,162),(1440,162),(1458,170),(1465,190),(1468,709),(1089,709)],o=o,k=k);base=poly([(1130,703),(1490,703),(1504,712),(1502,762),(1490,774),(1130,774)],o=o,k=k);rib=poly([(1392,765),(1469,765),(1471,1040),(1432,985),(1394,1040)],o=o,k=k)
    hand=poly([(780,660),(900,690),(990,660),(1050,636),(1130,638),(1262,652),(1280,672),(1278,702),(1255,716),(1130,712),(1122,722),(1150,738),(1230,748),(1385,744),(1402,756),(1398,776),(1300,810),(1200,842),(1100,840),(1020,830),(860,860),(780,860)],o=o,k=k)
    q=f.astype(np.float32).copy();X=lambda v:round(v/k+o[0]);Y=lambda v:round(v/k+500)
    # ما تخفيه الأصابع من الغلاف والورق: من الجانب الظاهر معكوسًا
    a,b,c,d=Y(600),Y(706),X(1088),X(1296);w=d-c;r=X(1468);mir=f[a:b,r-w:r][:,::-1];h=(D(hand,5))[a:b,c:d,None];q[a:b,c:d]=np.where(h,mir,q[a:b,c:d]);a,b=Y(700),Y(776);c,d=X(1128),X(1408);s=f[a:b,X(1410):X(1462)];n=-(-(d-c)//s.shape[1]);t=np.concatenate([s if i%2 else s[:,::-1] for i in range(n)],1)[:,:d-c];q[a:b,c:d]=t;q[a:b,c:c+2]=(38,20,12)
    m=cover|base|rib;item=rgba(q,soft(m,.6))
    hole=(D(m,4)|D(cover,8)&(np.arange(1860)[:,None]<700))&~hand;out=f.astype(np.float32);g=out.copy()
    for y in range(Y(150),Y(1052)):g[y]=out[y-205] if y<738 else out[y+48]
    w=np.zeros(SZ,np.float32);w[320:900,450:618]=1;w[D(hole|hand,5)]=0;w[(f[...,0]>225)|(f.sum(2)>560)]=0;w[700:,:520]=0;blur=lambda A:cv2.GaussianBlur(A,(0,0),34);L=blur(f.astype(np.float32)*w[...,None])/np.maximum(blur(w),1e-4)[...,None]
    for y in range(Y(150),Y(1052)):g[y]*=(L[y]/np.maximum(L[y-205] if y<738 else L[y+48],1)).clip(.6,1.6)
    seam=soft(D(hole,1),1.2)[...,None]*(~hand)[...,None];out=out*(1-seam)+g*seam
    top=np.zeros(SZ,np.uint8);cv2.polylines(top,[np.round((np.float32([(1262,652),(1280,672),(1278,702),(1255,716),(1130,712),(1122,724),(1150,740),(1230,749),(1385,745),(1402,757)])/k+o)*8).astype(np.int32)],False,255,2,cv2.LINE_AA,3);t=cv2.GaussianBlur(top,(0,0),.6)[...,None]/255.*.85;out=out*(1-t)+np.float32((38,20,12))*t
    empty=rgba(out,soft(D(hole,3),1.4))
    # عند فادي: الدفتر على صدره تحت كفه
    front=poly([(1978,238),(1992,230),(2015,248),(2045,310),(2062,395),(2085,402),(2150,372),(2215,300),(2262,250),(2290,258),(2288,290),(2295,300),(2345,258),(2380,268),(2378,298),(2402,300),(2410,330),(2395,390),(2390,430),(2310,530),(2210,610),(2165,680),(2168,760),(2150,850),(2100,870),(1700,870),(1700,560),(1985,600),(2008,560),(2028,520),(1990,410),(1990,320)],o=oF,k=k)
    c=(X(1275),Y(440));e=move(item,dx,dy,rot,c);e[...,3]*=1-soft(front,.7);e=e.astype(np.uint8);shade=np.zeros(SZ,np.float32)
    save('c06_b2',{'empty':crop(empty),'item':crop(item),'end':crop(e)});return im,empty,item,e
if __name__=='__main__':
    for n,fn,b in(('flower',flower,[(0,480,460,1140),(790,480,1200,1140)]),('book',book,[(400,460,760,860),(800,460,1160,860)])):
        im,empty,item,e=fn();v=over(im.astype(float),empty);gy=np.full(im.shape,150.);A=[im,v,over(v,e),over(gy,item)];Z=[np.hstack([a[y0:y1,x0:x1] for a in A]) for x0,y0,x1,y1 in b];Image.fromarray(np.hstack([Z[0]]).clip(0,255).astype(np.uint8)).resize((Z[0].shape[1]*3//2,Z[0].shape[0]*3//2),3).save(f'/tmp/t/cut/{n}.png');Image.fromarray(np.hstack([Z[1]]).clip(0,255).astype(np.uint8)).save(f'/tmp/t/cut/{n}_to.png')
