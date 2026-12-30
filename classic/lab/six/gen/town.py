# The ground of a painted quarter: one even paving, the streets laid on it with their kerbs, the houses and gardens left as the painter made them.
import sys,json
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as N
S='/home/claude/r36/'
def town(src,out,rect,X,Y,cut,half,patch=None,tone=((250,207,170),(190,128,108)),debug=None):
    im=Image.open(S+src+'.png').convert('RGB');a=np.array(im).astype(float);H,W=a.shape[:2];x0,y0,x1,y1=rect
    # paving: greyish rose stones, reached from the streets without crossing a dark outline
    m=N.median_filter(a,size=(7,7,1));r,g,b=m[...,0],m[...,1],m[...,2];ok=(r>120)&(r<238)&(r-g>26)&(r-g<62)&(g-b>4)&(g-b<44)&(r-b>38)&(r-b<96)
    box=np.zeros((H,W),bool);box[y0:y1,x0:x1]=True;ok&=box
    ok=N.binary_opening(ok,iterations=3);lab,_=N.label(ok);keep=set()
    for x in X:
        for y in range(y0+20,y1-20,40):keep.add(lab[y,x])
    for y in Y:
        for x in range(x0+20,x1-20,40):keep.add(lab[y,x])
    keep.discard(0);pav=np.isin(lab,list(keep));pav=N.binary_closing(np.pad(pav,20),iterations=9)[20:-20,20:-20]&box
    obj=N.binary_opening(box&~pav,iterations=3);l2,n=N.label(obj);sz=N.sum(obj,l2,range(1,n+1));obj=np.isin(l2,1+np.where(sz>3000)[0]);pav=box&~obj
    if patch: # a piece of garden carried over to close a street the map does not have
        (px,py,pw,ph),(tx,ty)=patch;P=obj[py:py+ph,px:px+pw].copy();T=pav[ty:ty+ph,tx:tx+pw];U=P&T
        a[ty:ty+ph,tx:tx+pw][U]=a[py:py+ph,px:px+pw][U];obj[ty:ty+ph,tx:tx+pw]|=U;pav=box&~obj
    if debug:Image.fromarray((np.where(pav[...,None],a*.25+np.array([255,0,255])*.75,a)).astype('uint8')).save(debug)
    # the stones without the patches of shade that lay on them
    w=pav.astype(float);low=np.stack([N.gaussian_filter(a[...,k]*w,22)/(N.gaussian_filter(w,22)+1e-3) for k in range(3)],-1);tex=np.clip(a/np.maximum(low,1),.72,1.22)
    # streets
    k=2;R=Image.new('L',(W*k,H*k),0);d=ImageDraw.Draw(R);C=set(map(tuple,cut));mid=lambda l,i:l[i//2] if i%2==0 else (l[i//2]+l[i//2+1])/2
    def seg(p,q,h):
        (xa,ya),(xb,yb)=p,q;d.rounded_rectangle([(min(xa,xb)-h)*k,(min(ya,yb)-h)*k,(max(xa,xb)+h)*k,(max(ya,yb)+h)*k],radius=26*k,fill=255)
    for yi in range(5):
        for xi in range(3):
            if (xi*2+1,yi*2) not in C:seg((X[xi],Y[yi]),(X[xi+1],Y[yi]),half)
    for xi in range(4):
        for yi in range(4):
            if (xi*2,yi*2+1) not in C:seg((X[xi],Y[yi]),(X[xi],Y[yi+1]),half)
    road=np.array(R.resize((W,H),Image.LANCZOS)).astype(float)/255;road=np.clip((N.gaussian_filter(road,3)-.3)/.4,0,1);rng=np.random.default_rng(4)
    dist_in=N.distance_transform_edt(road>.5);dist_out=N.distance_transform_edt(road<=.5)
    wob=N.gaussian_filter(rng.normal(size=(H,W)),9);wob/=wob.std();wash=1+wob*.018
    light,dark=(np.array(t,float) for t in tone);g0=light*tex;g1=dark*(1+(tex-1)*.75);o=g0*(1-road[...,None])+g1*road[...,None];o*=wash[...,None]
    kerb=((dist_out>0)&(dist_out<=11));o[kerb]=(np.array([255,228,190.])*(1+(tex[kerb]-1)*.5));line=np.clip(1-np.abs(np.where(road>.5,dist_in,-dist_out+1)-1.5)/2.6,0,1)*.62+np.clip(1-np.abs(dist_out-12)/2,0,1)*.34
    o=o*(1-line[...,None])+np.array([92,52,36.])*line[...,None];o*=(1-.16*np.clip(1-dist_in/16,0,1)*(road>.5))[...,None]
    # what stands on the ground darkens it close by
    f=obj.astype(float);sh=np.clip(N.gaussian_filter(N.shift(f,(7,6),order=0),7)*1.0,0,1);o*=(1-.42*sh)[...,None]
    e=N.gaussian_filter(pav.astype(float),1.1)[...,None];res=a*(1-e)+np.clip(o,0,255)*e
    # the ground outside goes on without a seam
    fade=np.zeros((H,W));fade[y0:y1,x0:x1]=1;fade=N.gaussian_filter(fade,5)[...,None]
    band=np.ones((H,W),bool);band[y0-10:y1+10,x0-10:x1+10]=False;res=np.where(band[...,None],a,res)
    Image.fromarray(np.clip(res,0,255).astype('uint8')).save(S+out+'.png')
if __name__=='__main__':
    town('TAXI_CITY_1_v2','TAXI_CITY_1_v3',(316,766,1544,2243),[368,745,1117,1497],[812,1183,1519,1846,2188],[[3,2],[2,3],[5,4],[4,7],[1,6]],41,patch=((1158,1440,290,126),(788,1112)),debug='/tmp/mask.png')
    i=Image.open(S+'TAXI_CITY_1_v3.png').crop((285,560,1575,2300));j=Image.open('/tmp/mask.png').convert('RGB').crop((285,560,1575,2300));o=Image.new('RGB',(2580,1740));o.paste(i,(0,0));o.paste(j,(1290,0));o.save('/tmp/a.jpg',quality=88)
