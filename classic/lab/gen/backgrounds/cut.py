import cv2,numpy as np
im=cv2.imread('/home/claude/work/dl3/meet/PREVIEW/CHARACTER_SHEET_LAYAN_FADI.png');H,W=im.shape[:2]
bg=np.median(im[:60].reshape(-1,3),0);print(bg)
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);bl=cv2.cvtColor(np.uint8([[bg]]),cv2.COLOR_BGR2LAB)[0,0].astype(np.float32)
sm=cv2.bilateralFilter(im,7,28,5);d=np.sqrt(((cv2.cvtColor(sm,cv2.COLOR_BGR2LAB).astype(np.float32)-bl)**2*np.float32([.7,1.6,1.6])).sum(2))
sure=(d>26).astype(np.uint8)
def cut(box,name,h,bottom):
    x0,y0,x1,y1=box;D=d[y0:y1,x0:x1];m=sure[y0:y1,x0:x1].copy();h0,w0=m.shape
    k=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9)));
    if bottom: k[-3:,:]=np.maximum(k[-3:,:],0)
    ff=np.zeros((h0+2,w0+2),np.uint8);inv=(1-k).copy();
    n,l,st,_=cv2.connectedComponentsWithStats(inv);out=np.zeros_like(k)
    edge=set(np.unique(np.r_[l[0],l[:,0],l[:,-1]]+0));  # ما يتصل بأعلى الصورة وجانبيها ورق
    for q in range(1,n):
        if q in edge or (not bottom and q in set(np.unique(l[-1]))): out[l==q]=1
    fg=1-out;n,l,st,_=cv2.connectedComponentsWithStats(fg);big=max(range(1,n),key=lambda q:st[q,4]);keep=(l==big).astype(np.uint8)
    near=cv2.dilate(keep,np.ones((15,15),np.uint8));core=cv2.erode(keep,np.ones((5,5),np.uint8))
    a=np.clip((D-7)/30,0,1)*near;a=np.maximum(a,core.astype(np.float32));a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.6)
    C=im[y0:y1,x0:x1].astype(np.float32);F=np.clip((C-(1-a[...,None])*bg)/np.maximum(a[...,None],.12),0,255);F=np.where(a[...,None]>.98,C,F)
    o=np.dstack([F,a*255]).astype(np.uint8);ys,xs=np.where(a>.1);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite(f'/tmp/cut_{name}.png',o);print(name,o.shape)
cut((0,60,455,960),'layan',0,True);cut((670,40,1240,960),'fadi',0,True);cut((455,20,690,980),'lw',0,False);cut((1205,0,1500,980),'fw',0,False)
S=np.zeros((960,1700,3),np.uint8);S[:]=(60,40,30);x=10
for n in('layan','fadi','lw','fw'):
    o=cv2.imread(f'/tmp/cut_{n}.png',-1);a=o[...,3:]/255.;h,w=o.shape[:2];S[10:10+h,x:x+w]=(o[...,:3]*a+S[10:10+h,x:x+w]*(1-a)).astype(np.uint8);x+=w+15
cv2.imwrite('/tmp/cuts.png',S)
# ما بين خصل الشعر ورق أيضًا، وأسفل الصورة يذوب
from PIL import Image
O='/home/claude/dabt/classic/lab/meet/art/'
def refine(name,box,zone,fade):
    x0,y0,x1,y1=box;o=cv2.imread(f'/tmp/cut_{name}.png',-1).astype(np.float32);h,w=o.shape[:2]
    C=o[...,:3];lb=cv2.cvtColor(np.clip(C,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32);D=np.sqrt(((lb-bl)**2*np.float32([.7,1.6,1.6])).sum(2));Z=np.zeros((h,w),np.float32);Z[:zone]=1;dist=cv2.distanceTransform(np.pad((o[...,3]>120).astype(np.uint8),1),cv2.DIST_L2,5)[1:-1,1:-1]; Z*=(dist<(34 if fade else 9)); Z=cv2.GaussianBlur(Z,(0,0),2)
    p=np.clip((D-12)/46,0,1);a=o[...,3]/255;hole=cv2.GaussianBlur((D<30).astype(np.float32),(0,0),1.2);t=np.where(hole>.25,p,1.);na=a*(1-Z)+a*t*Z
    F=np.clip((C-(1-t[...,None])*bg)/np.maximum(t[...,None],.25),0,255);C=np.where((Z[...,None]>.5)&(hole[...,None]>.25),F,C)
    if fade: g=np.ones(h,np.float32);n=int(h*fade);g[-n:]=np.linspace(1,0,n)**1.2;na*=g[:,None]
    return np.dstack([C,na*255]).astype(np.uint8)
for n,b,z,f in(('layan',0,425,.2),('fadi',0,395,.2),('lw',0,135,0),('fw',0,110,0)):
    r=refine(n,(0,0,0,0),z,f);im=Image.fromarray(cv2.cvtColor(r,cv2.COLOR_BGRA2RGBA));
    if n in('lw','fw'): im=im.resize((round(im.width*232/im.height),232),Image.LANCZOS)
    k={'layan':'layan','fadi':'fadi','lw':'layan_stand','fw':'fadi_stand'}[n];im.save(O+k+'.webp',quality=90,method=6);print(k,im.size)
s=Image.open('/home/claude/work/dl3/meet/ART/scene_5.png').convert('RGB');s.save(O+'scene_5.webp',quality=84,method=6)
s.crop((0,95,1069,1164)).resize((990,990),Image.LANCZOS).save(O+'photo.webp',quality=86,method=6)
