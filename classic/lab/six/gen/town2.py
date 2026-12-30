# A trial of the larger quarter, put together from the painter's houses, until he paints it whole.
import sys;sys.path.insert(0,'/home/claude/six/gen')
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
S='/home/claude/r36/'
src=Image.open(S+'TAXI_CITY_1_v2.png').convert('RGB');A=np.array(src).astype(float);H,W=A.shape[:2]
def paving(a,box,X,Y):
    x0,y0,x1,y1=box;m=N.median_filter(a,size=(7,7,1));r,g,b=m[...,0],m[...,1],m[...,2];ok=(r>120)&(r<238)&(r-g>26)&(r-g<62)&(g-b>4)&(g-b<44)&(r-b>38)&(r-b<96);bx=np.zeros((H,W),bool);bx[y0:y1,x0:x1]=True;ok=N.binary_opening(ok&bx,iterations=3);lab,_=N.label(ok)
    keep={lab[y,x] for x in X for y in range(y0+20,y1-20,40)}|{lab[y,x] for y in Y for x in range(x0+20,x1-20,40)};keep.discard(0);p=np.isin(lab,list(keep));p=N.binary_closing(np.pad(p,20),iterations=9)[20:-20,20:-20]&bx
    o=N.binary_opening(bx&~p,iterations=3);l,n=N.label(o);sz=N.sum(o,l,range(1,n+1));return np.isin(l,1+np.where(sz>3000)[0])
OBJ=paving(A,(316,766,1544,2243),[368,745,1117,1497],[812,1183,1519,1846,2188])
def piece(x0,y0,x1,y1,s):
    c=Image.fromarray(np.dstack([A[y0:y1,x0:x1],N.gaussian_filter(N.binary_erosion(OBJ[y0:y1,x0:x1],iterations=2).astype(float),1.2)*255]).clip(0,255).astype('uint8'),'RGBA');b=c.getchannel('A').point(lambda v:255*(v>90)).getbbox();c=c.crop(b);return c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
def ground(im,obj,box,X,Y,cut,half,tone=((250,207,170),(190,128,108))):
    a=np.array(im).astype(float);x0,y0,x1,y1=box;low=np.stack([N.gaussian_filter(a[...,k],22) for k in range(3)],-1);tex=np.clip(a/np.maximum(low,1),.72,1.22);k=2;R=Image.new('L',(W*k,H*k),0);d=ImageDraw.Draw(R);C=set(map(tuple,cut))
    seg=lambda p,q:d.rounded_rectangle([(min(p[0],q[0])-half)*k,(min(p[1],q[1])-half)*k,(max(p[0],q[0])+half)*k,(max(p[1],q[1])+half)*k],radius=34*k,fill=255)
    for j in range(len(Y)):
        for i in range(len(X)-1):
            if (i*2+1,j*2) not in C:seg((X[i],Y[j]),(X[i+1],Y[j]))
    for i in range(len(X)):
        for j in range(len(Y)-1):
            if (i*2,j*2+1) not in C:seg((X[i],Y[j]),(X[i],Y[j+1]))
    road=np.array(R.resize((W,H),Image.LANCZOS)).astype(float)/255;road=np.clip((N.gaussian_filter(road,3)-.3)/.4,0,1);di=N.distance_transform_edt(road>.5);do=N.distance_transform_edt(road<=.5);wob=N.gaussian_filter(np.random.default_rng(4).normal(size=(H,W)),9);wob/=wob.std()
    light,dark=(np.array(t,float) for t in tone);o=light*tex*(1-road[...,None])+dark*(1+(tex-1)*.75)*road[...,None];o*=(1+wob*.018)[...,None];kb=(do>0)&(do<=13);o[kb]=np.array([255,228,190.])*(1+(tex[kb]-1)*.5)
    ln=np.clip(1-np.abs(np.where(road>.5,di,-do+1)-1.5)/2.6,0,1)*.62+np.clip(1-np.abs(do-14)/2,0,1)*.34;o=o*(1-ln[...,None])+np.array([92,52,36.])*ln[...,None];o*=(1-.16*np.clip(1-di/18,0,1)*(road>.5))[...,None];sh=np.clip(N.gaussian_filter(N.shift(obj.astype(float),(9,7),order=0),8),0,1);o*=(1-.42*sh)[...,None]
    bx=np.zeros((H,W));bx[y0:y1,x0:x1]=1;bx=N.gaussian_filter(bx,3)[...,None];return Image.fromarray((np.array(im)*(1-bx)+o.clip(0,255)*bx).astype('uint8'))
def night(im,lights):
    i=np.array(im).astype(float)/255;l=i.mean(2,keepdims=True);o=(i*.72+l*.28)*np.array([.44,.47,.80])+np.array([.015,.02,.06]);y,x=np.mgrid[:H,:W];w=np.zeros((H,W))
    for X,Y,r in lights:w=np.maximum(w,np.exp(-(((x-X)/r)**2+((y-Y)/r)**2)))
    w=w[...,None]*.75;return Image.fromarray(((o*(1-w)+i*np.array([1.,.8,.56])*w).clip(0,1)*255).astype('uint8'))
X=[387,930,1473];Y=[840,1283,1726,2170];HALF=71;CUT=[(3,2),(2,5)];BOX=(296,752,1564,2258)
# clean paving under it all
im=src.copy();t=src.crop((280,560,1580,750));f=t.transpose(Image.FLIP_TOP_BOTTOM);y=752;k=0
while y<2258:im.paste((t if k%2 else f).crop((0,0,1300,min(190,2258-y))),(280,y));y+=190;k+=1
L=Image.new('RGBA',(W,H))
def put(p,cx,foot):L.alpha_composite(p,(round(cx-p.width/2),round(foot-p.height)))
dome=piece(385,800,705,1146,1.13);mash=piece(415,1220,692,1474,1.18);red=piece(822,1210,1082,1474,1.2);stair=piece(775,1550,1078,1802,1.2);blue=piece(415,1890,708,2141,1.2);tile=piece(1165,1890,1455,2141,1.2);foun=piece(1150,1222,1458,1572,1.26);gap=piece(1052,1895,1158,2136,1.2);gap=gap.resize((190,gap.height));mgap=piece(690,1225,830,1470,1.2)
c1,c2=658.5,1201.5;put(foun,c2,1372);put(dome,c1,1208);put(red,c1,1650);put(stair,c2,1650);put(gap,930,2088);put(blue,c1,2094);put(tile,c2,2094)
al=np.array(L.getchannel('A'))>120
g=ground(im,al,BOX,X,Y,CUT,HALF);g.paste(L,(0,0),L);g.save(S+'TAXI_BIG_1.png')
night(g,[(c1,1130,150),(c1,1570,150),(c2,1570,150),(c1,2015,150),(c2,2015,150),(661,350,170),(1287,350,170),(870,430,170)]).save(S+'TAXI_BIG_1_N.png')
g.crop((285,560,1575,2300)).save('/tmp/a.png')
