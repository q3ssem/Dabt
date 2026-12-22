# صقل GEARS ART R01 للعرض. يقرأ الماسترات والقطع ولا يعدّلها. الاستعمال: python3 -I polish.py مجلد_ART مجلد_MASTERS مجلد_الخرج
import sys,os,numpy as np,cv2
from PIL import Image,ImageDraw
from scipy import ndimage as nd
A,M,O=[p.rstrip('/')+'/' for p in sys.argv[1:4]]
sv=lambda a,n:Image.fromarray(np.uint8(np.clip(a,0,255))).save(O+n+'.png')
# 1) الجدار: تسجيل المصمم نفسه، بدقة الأصل 1023×1538، وبلا الشريط الفاتح
src=np.asarray(Image.open(M+'safe_native.png').convert('RGB'),np.float32);W,H=1023,1538
X,Y=np.meshgrid((np.arange(W)+.5)/W*620,(np.arange(H)+.5)/H*932)
mY=np.interp(Y,[0,114,128,220,383,546,638,652,657,773,932],[8,171,211,364,632,901,1052,1083,1090,1300,1529]);fX=np.interp(X,[0,101,115,505,519,620],[6,148,194,826,875,1016]);sX=np.interp(X,[0,109,511,620],[6,153,870,1016]);pX=6+X/620*1010
f=np.clip((Y-95)/19,0,1)*np.clip((657-Y)/5,0,1);s=np.clip((Y-652)/5,0,1)*np.clip((793-Y)/20,0,1);mX=pX*(1-f-s)+fX*f+sX*s
base=cv2.remap(src,mX.astype(np.float32),mY.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
g=(np.clip(base,0,255)/255)**.74*255;light=1.10-.20*np.hypot((X-310)/420,(Y-150)/900)[...,None]
sv(g*light*np.array([1.05,1.02,.97]),'safe_day');sv(base*np.array([.69,.78,.95])*(1.06-.16*np.hypot((X-310)/420,(Y-200)/900)[...,None])+np.array([2,4,7]),'safe_night')
# 2) الباب: حافة الحجر الحقيقية، بلا بقايا خلفية الشفافية
d=np.asarray(Image.open(M+'door_native.png').convert('RGB').resize((1092,1428),Image.LANCZOS),np.float32);m=Image.new('L',(4368,5712),0);ImageDraw.Draw(m).rounded_rectangle((12,12,4355,5699),radius=236,fill=255);al=np.asarray(m.resize((1092,1428),Image.BOX),np.float32)
for n,k,b in(('door_day',np.array([1.20,1.18,1.16]),np.array([-16,-15,-15])),('door_night',np.array([.68,.78,.91]),np.array([1,3,6]))):sv(np.dstack([d*k+b,al]),n)
t=np.dstack([d,al]);z=(t[...,3]>20)&(d.min(2)>185)&(d.max(2)-d.min(2)<12);c=np.zeros_like(z);c[:70,:70]=c[:70,-70:]=c[-70:,:70]=c[-70:,-70:]=1;print('light residue left in corners',int((z&c).sum()))
# 3) المعادن: حافة مشطوفة وعمق في الفتحات، بلا مساس بالحدود
def metal(n,sat=1.12,con=1.12):
    a=np.asarray(Image.open(A+n+'.png').convert('RGBA'),np.float32).copy();rgb,al=a[...,:3],a[...,3];ins=al>127;dt=cv2.distanceTransform(ins.astype(np.uint8),cv2.DIST_L2,5)
    L=rgb.mean(2);med=np.median(L[ins]);rgb=(rgb-med)*con+med;gm=rgb.mean(2,keepdims=True);rgb=gm+(rgb-gm)*sat
    k=np.interp(dt,[0,1.5,4.5,6.5,9.5,13],[.40,.50,.98,1.17,1.10,1.0]);rgb*=k[...,None]
    h,w=al.shape;yy,xx=np.mgrid[:h,:w];R=np.hypot(xx-w/2+.5,yy-h/2+.5)
    if n.startswith('gear_') and 'crank' not in n: # فتحات الأذرع: مظللة من الداخل كأنها غائرة
        b=cv2.GaussianBlur(L,(0,0),2.2);q=(b<med*.74)&(R>w*.12)&(R<w*.36);q=nd.binary_opening(q,iterations=2);l,c=nd.label(q);keep=np.zeros_like(q)
        for i in range(1,c+1):
            if (l==i).sum()>w*w*.006:keep|=l==i
        e=cv2.distanceTransform(keep.astype(np.uint8),cv2.DIST_L2,5);o=cv2.distanceTransform((~keep).astype(np.uint8),cv2.DIST_L2,5);rgb*=np.where(keep,np.interp(e,[0,3,10],[.30,.42,.66]),np.interp(o,[0,1.5,4,7],[.70,1.0,1.16,1.0]))[...,None];print(n,'windows',nd.label(keep)[1])
    sv(np.dstack([rgb,al]),n)
for n in('gear_small','gear_medium','gear_large','gear_crank','lock_on'):metal(n)
metal('lock_off',1,1.35);[metal('bolted_'+q,1.15,1.15) for q in('small','medium','large')];[metal(q,1,1.15) for q in('plate_small','plate_medium','plate_large','bolt','handle')]
