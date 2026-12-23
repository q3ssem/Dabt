# خلفيات بهوية كل لغز من الرسم اليدوي المعتمد: الأغلفة ومعاينات R01. لوحة 620×1100 نقطة بثلاثة أضعاف، وصفر اللعبة عند (95، 84)
import cv2, numpy as np, sys
L='/home/claude/dabt/classic/lab/'; P='/home/claude/work/cp/'; W,H=1860,3300
rd=lambda p:cv2.imread(p)[:,:,:3]
def fit(im,k): 
    o=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(o,(0,0),2.2); return cv2.addWeighted(o,1.45,b,-.45,0)
def mask(h,w,poly,f):
    m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.int32(poly)],255); return cv2.GaussianBlur(m,(0,0),f)
def lay(cv,im,x,y,m):
    """يضع im ومعه قناعه، وx وy بالبكسل على اللوحة"""
    x,y=int(round(x)),int(round(y)); h,w=im.shape[:2]; x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0:return
    s=im[y0-y:y1-y,x0-x:x1-x]; a=cv2.merge([m[y0-y:y1-y,x0-x:x1-x]]*3); d=cv2.UMat(cv[y0:y1,x0:x1]).get()
    cv[y0:y1,x0:x1]=cv2.add(cv2.multiply(s,a,scale=1/255),cv2.multiply(d,255-a,scale=1/255))
def chunk(cv,src,box,k,gx,gy,poly=None,f=24,flip=False):
    """box من الأصل بالبكسل، وk نقطة لكل بكسل، و(gx، gy) موضع زاويته بإحداثيات اللعبة. poly بنسب من الصندوق"""
    x0,y0,x1,y1=box; im=src[y0:y1,x0:x1]; 
    if flip: im=cv2.flip(im,1)
    im=fit(im,k*3); h,w=im.shape[:2]; m=mask(h,w,[(a*w,b*h) for a,b in poly],f) if poly else np.full((h,w),255,np.uint8); lay(cv,im,(gx+95)*3,(gy+84)*3,m)
def night(im,sky=None,warm=None):
    """ليل من رسم النهار: تعتيم وزرقة، وضوء دافئ في موضعه"""
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); lut=lambda a,b:np.clip(np.arange(256)*a+b,0,255).astype(np.uint8)
    o=cv2.merge([cv2.LUT(cv2.addWeighted(im[:,:,0],.55,g,.45,0),lut(.50,20)),cv2.LUT(cv2.addWeighted(im[:,:,1],.6,g,.4,0),lut(.34,8)),cv2.LUT(cv2.addWeighted(im[:,:,2],.65,g,.35,0),lut(.30,6))])
    for x,y,r,a in warm or []:
        X,Y,Rr=int(x),int(y),int(r); s=np.zeros((im.shape[0]//4,im.shape[1]//4),np.uint8); cv2.circle(s,(X//4,Y//4),max(1,Rr//10),255,-1); s=cv2.GaussianBlur(s,(0,0),Rr/9); s=cv2.normalize(s,None,0,255*a,cv2.NORM_MINMAX); s=cv2.resize(s,(im.shape[1],im.shape[0])); w=cv2.merge([cv2.LUT(im[:,:,0],lut(.42,0)),cv2.LUT(im[:,:,1],lut(.68,0)),cv2.LUT(im[:,:,2],lut(.95,0))]); m=cv2.merge([s]*3).astype(np.uint8); o=cv2.add(cv2.multiply(w,m,scale=1/255),cv2.multiply(o,255-m,scale=1/255))
    return o
def save(cv,n,q=80): cv2.imwrite(n,cv,[cv2.IMWRITE_WEBP_QUALITY,q])
def tone(gray,bgr): # نسيج رمادي متوسطه 128 يأخذ لونًا أو تدرجًا
    return cv2.multiply(cv2.merge([gray]*3),bgr,scale=1/150)

def box(t):
    c=rd(L+f'box/art/cover_{t}.webp'); con=rd(P+'box.png'); u=1.5 # وحدة الغلاف 860
    pl=cv2.cvtColor(con[130:350,60:800],cv2.COLOR_BGR2GRAY); pl=cv2.resize(pl,(1480,440)); tile=np.vstack([np.hstack([pl,cv2.flip(pl,1)]),np.hstack([cv2.flip(pl,0),cv2.flip(pl,-1)])]); lo=cv2.GaussianBlur(tile,(0,0),60); hi=cv2.addWeighted(tile,1,lo,-1,150); hi=np.tile(hi,(4,1))[:H,:W]
    l,r=((128,172,218),(62,92,140)) if t=='day' else ((34,74,140),(44,26,22)); gx=np.linspace(0,1,W,dtype=np.float32)**.8; row=np.stack([l[i]+(r[i]-l[i])*gx for i in range(3)],1).astype(np.uint8); cv=tone(hi,np.repeat(row[None],H,0))
    d=fit(c[645:890,0:1290],1.442); d2=np.vstack([d,cv2.flip(d,0),d,cv2.flip(d,0),d]); y=(84+520)*3; h=min(H-y,d2.shape[0]); m=np.full((h,W),255,np.uint8); m[:90]=np.linspace(0,255,90)[:,None]; lay(cv,d2[:h],0,y,m)
    k=.95/u
    chunk(cv,c,(0,0,345,300),k*1.05,-2,-8,[(-.1,-.1),(.95,-.1),(.88,.5),(.9,.86),(-.1,.86)],30)
    chunk(cv,c,(985,0,1290,235),k*1.05,232,-8,[(.1,-.1),(1.1,-.1),(1.1,.88),(.36,.88),(.1,.5)],38)
    chunk(cv,c,(0,295,348,575),k,-2,612,[(-.1,.06),(.86,.1),(.9,.5),(.93,.9),(-.1,.93)],24)
    chunk(cv,c,(1118,215,1290,450),k*1.05,322,628,[(.12,.12),(1.1,-.1),(1.1,.95),(.35,.95),(.1,.5)],22)
    # هامش الشاشات العريضة من انعكاس الحافة
    cv[:,:285]=cv2.flip(cv[:,285:570],1); cv[:,1575:]=cv2.flip(cv[:,1290:1575],1)
    cv[:252-24]=cv2.flip(cv[228:456],0)[:228] if t else cv[:228]
    return cv
def ring(src,k,y0,cv,top,bot,side):
    """يضع معاينة كاملة فوق الخلفية ويفرّغ وسطها: top وbot وside هوامش باقية منها بإحداثياتها"""
    im=fit(src,k*3); h,w=im.shape[:2]; m=np.full((h,w),255,np.uint8); a,b,c=int(top*k*3),int(bot*k*3),int(side*k*3); m[a:h-b,c:w-c]=0; m=cv2.GaussianBlur(m,(0,0),16); lay(cv,im,95*3,(y0+84)*3,m)
def edges(cv,l=285,r=1575): # هامش الشاشات العريضة من انعكاس الحافة
    cv[:,:l]=cv2.flip(cv[:,l:2*l],1); n=W-r; cv[:,r:]=cv2.flip(cv[:,r-n:r],1); return cv
def base(k,t):
    import subprocess; b=subprocess.run(['git','-C','/home/claude/dabt','show',f'3d94bc7:classic/lab/{k}/art/bg_{t}.webp'],capture_output=True).stdout; return cv2.imdecode(np.frombuffer(b,np.uint8),1)
def twins(t):
    cv=base('twins',t); c=rd(L+f'twins/art/cover_{t}.webp'); k=.5/1.5
    # القبوان فوق الغرفتين، ودرج الساحة تحتهما
    chunk(cv,c,(0,0,1290,420),k,0,-6,[(-.1,-.1),(1.1,-.1),(1.1,.97),(-.1,.97)],14)
    chunk(cv,c,(0,560,1290,900),k,0,668,[(-.1,.1),(1.1,.1),(1.1,.95),(-.1,.95)],20)
    d=fit(c[700:900],k*3); d=np.vstack([cv2.flip(d,0),d,cv2.flip(d,0)]); m=np.full(d.shape[:2],255,np.uint8); m[:60]=np.linspace(0,255,60)[:,None]; lay(cv,d,285,(84+668+100)*3,m)
    # فوق القبوين: سماء الشاشات الأطول
    s=fit(c[0:252],k*3); lay(cv,cv2.flip(s,0),285,(84-6)*3-s.shape[0],np.full(s.shape[:2],255,np.uint8)); return edges(cv)
def meet(t): # خلفية لكل مكان في القصة: البيتان، والمختبر، والحديقة
    A=[cv2.IMWRITE_WEBP_QUALITY,78]; o=L+'meet/art/'
    for n in('twins','box'): cv2.imwrite(o+{'twins':'bg','box':'bg_lab'}[n]+f'_{t}.webp',cv2.resize(cv2.imread(L+f'{n}/art/bg_{t}.webp'),(1240,2200),interpolation=cv2.INTER_AREA),A)
    cv=manor(t); h=rd(P+'manor2.png'); h=h if t=='day' else night(h)
    for q in(0,1): chunk(cv,h,(740,520,851,1300) if q else (0,430,111,1210),.58,368 if q else -2,150,[(.12,.04),(1.1,.04),(1.1,.96),(.12,.96)] if q else [(-.1,.04),(.88,.04),(.88,.96),(-.1,.96)],22)
    g=cv2.resize(cv2.imread(L+f'manor/art/ground_{t}.webp',-1),None,fx=1.17,fy=1.17,interpolation=cv2.INTER_CUBIC); a=g[...,3].copy(); a[:70]=(a[:70]*np.linspace(0,1,70)[:,None]).astype(np.uint8); lay(cv,g[...,:3],W/2-g.shape[1]/2,(84+606)*3,a); cv2.imwrite(o+f'bg_garden_{t}.webp',cv2.resize(edges(cv),(1240,2200),interpolation=cv2.INTER_AREA),A)
def manor(t):
    cv=base('manor',t); c=rd(L+f'manor/art/cover_{t}.webp'); k=.84/1.5; y=-14
    s=fit(c[0:120,900:1290],1300/390); s=cv2.resize(s,(1300,560)); lay(cv,s,285,(84+y)*3,np.full(s.shape[:2],255,np.uint8)); up=cv2.flip(s,0); lay(cv,up,285,(84+y)*3-560,np.full(s.shape[:2],255,np.uint8))
    chunk(cv,c,(0,0,430,560),k,0,y,[(-.1,-.1),(.86,-.1),(.84,.1),(.78,.24),(.6,.42),(.46,.9),(-.1,.9)],40)
    chunk(cv,c,(938,0,1290,330),k,234,y,[(.12,-.1),(1.1,-.1),(1.1,.86),(.2,.86),(.1,.55)],40)
    chunk(cv,c,(1085,0,1290,560),k,316,y,[(.25,.1),(1.1,.1),(1.1,.9),(.3,.9)],30)
    return edges(cv)
def ground(t):
    import subprocess; b=subprocess.run(['git','-C','/home/claude/dabt','show',f'3d94bc7:classic/lab/manor/art/ground_{t}.webp'],capture_output=True).stdout; g=cv2.imdecode(np.frombuffer(b,np.uint8),-1); A=g[...,3].copy(); global W,H; keep=(W,H); W,H=g.shape[1],g.shape[0]; cv=g[...,:3].copy(); c=rd(L+f'manor/art/cover_{t}.webp'); q=1/1.17 # المشهد مكبر 1.17
    def put(box,k,x,y,poly,f): # x وy بنقاط الشاشة من أسفل البيت، والصفر يسار الشاشة
        x0,y0,x1,y1=box; im=fit(c[y0:y1,x0:x1],k*q*3); h,w=im.shape[:2]; lay(cv,im,((x-215)*q+310)*3,y*q*3,mask(h,w,[(a*w,b*h) for a,b in poly],f))
    put((0,430,330,660),.62,-16,6,[(.0,.1),(.72,.12),(.86,.5),(.98,.72),(.9,.93),(-.1,.95)],16)
    put((1050,430,1290,665),.72,262,4,[(.12,.1),(1.1,-.1),(1.1,.93),(.3,.9),(.04,.55)],16)
    put((0,700,275,900),.6,-4,150,[(-.1,.12),(.3,.05),(.75,.3),(.9,.9),(.9,1.1),(-.1,1.1)],14)
    put((1040,700,1290,900),.6,284,150,[(1.1,.05),(.62,.05),(.25,.3),(.05,.9),(.05,1.1),(1.1,1.1)],14)
    cv=edges(cv,378,1482); W,H=keep; cv2.imwrite(L+f'manor/art/ground_{t}.webp',np.dstack([cv,A]),[cv2.IMWRITE_WEBP_QUALITY,80])
if __name__=='__main__':
    for n in sys.argv[1:]:
        for t in('day','night'): globals()[n](t) if n in('ground','meet') else save(globals()[n](t),L+f'{n}/art/bg_{t}.webp')
