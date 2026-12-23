import cv2,numpy as np,sys
sys.path.insert(0,'/home/claude/work/cp'); import comp as M
BW,BH=map(int,sys.argv[1:3]); L=M.L+'gears/art/'; c=M.rd(M.P+'gears.png'); k=851/430
def clean(c):
    c=c.copy(); h,w=c.shape[:2]
    # زوايا الزخرفة السليمة تُعكس على ما غطاه محور
    a=c[290:440,640:800].copy(); c[290:440,851-800:851-640]=cv2.flip(a,1); b=c[1140:1300,640:800].copy(); c[1140:1300,851-800:851-640]=cv2.flip(b,1)
    m=np.zeros((h,w),np.uint8)
    for x,y,r in [(112,360,32),(188,408,34),(551,453,33),(155,505,33),(259,531,33),(651,565,33),(148,631,33),(460,628,33),(135,773,33),(699,769,33),(583,830,33),(178,1033,33),(400,1078,33),(126,1221,33),(303,416,79),(629,677,79),(621,937,79),(311,621,66),(331,840,66),(257,736,92),(457,838,92),(259,912,67),(285,1014,67),(250,1136,92),(379,1190,80),(441,1255,36),(410,1225,40)]:
        if y<440 and x<211 or y>1140 and x<211: continue
        cv2.circle(m,(x+1,y+4),r+9,255,-1)
    m[1268:]=0; m[:320]=0
    plate=(slice(330,1262),slice(75,776)); src=c[1034:1236,476:690]; hi=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY); hi=cv2.addWeighted(hi,1,cv2.GaussianBlur(hi,(0,0),14),-1,128); t=np.vstack([np.hstack([hi,cv2.flip(hi,1)]),np.hstack([cv2.flip(hi,0),cv2.flip(hi,-1)])]); t=np.tile(t,(5,3))[:h,:w]
    def fill(c,m,s,box):
        keep=np.zeros((h,w),np.uint8); keep[box[0]:box[1],box[2]:box[3]]=255; keep[cv2.dilate(m,np.ones((7,7),np.uint8))>0]=0; num=cv2.GaussianBlur(cv2.bitwise_and(c,c,mask=keep).astype(np.float32),(0,0),s); den=cv2.GaussianBlur(keep.astype(np.float32),(0,0),s)/255; lo=cv2.divide(num,cv2.merge([den+1e-3]*3)); lo=cv2.convertScaleAbs(lo); f=cv2.add(cv2.add(lo,cv2.merge([t]*3)),(-128,-128,-128,0)); a=cv2.merge([cv2.GaussianBlur(cv2.dilate(m,np.ones((7,7),np.uint8)),(0,0),3)]*3); return cv2.add(cv2.multiply(f,a,scale=1/255),cv2.multiply(c,255-a,scale=1/255))
    c[1264:1292,392:492]=c[1264:1292,500:600]; c=fill(c,m,34,(325,1262,78,772))
    # الرف: إطاره من شريطه السليم، وداخله من لونه
    e=c[1318:1572,478:540].copy(); 
    for x,f in ((536,1),(598,0),(660,1),(715,0)):
        s=cv2.flip(e,1) if f else e; n=min(62,768-x); c[1318:1346,x:x+n]=s[:28,:n]; c[1534:1572,x:x+n]=s[216:,:n]
    m=np.zeros((h,w),np.uint8)
    for x,y,r in((151,1444,66),(382,1445,90),(650,1445,112)): cv2.circle(m,(x+1,y+4),r+9,255,-1)
    m[:1346]=0; m[1534:]=0; c=fill(c,m,26,(1352,1528,66,784))
    for y in(436,760,1084):
        for a,b in((20,78),(774,828)): s=c[y-75:y-5,a:b].copy(); s2=c[y-75:y-5,a:b]; c[y-2:y+68,a:b]=s
    return c
d=clean(c)
def out(d,t):
    o=M.fit(d,3/k); H,W=2796,1860; cv=np.zeros((H,W,3),np.uint8); o=cv2.resize(o,(1290,2796)); cv[:,285:1575]=o; a=np.hstack([o[:,:33],cv2.flip(o[:,:33],1)]); b=np.hstack([cv2.flip(o[:,-33:],1),o[:,-33:]]); cv[:,:285]=cv2.flip(np.hstack([a]*5)[:,:285],1); cv[:,1575:]=np.hstack([b]*5)[:,:285]
    if t=='night': cv=cv2.addWeighted(M.night(cv,warm=[((95+215)*3,330*3,2300,.85),((95+390)*3,800*3,1000,.8)]),.86,cv,.14,0)
    s=cv.copy()
    for y in(92,255,418):
        for x in(11,430-17): cv2.rectangle(s,((95+x)*3,(128+y-14)*3),((95+x+6)*3,(128+y+14)*3),(14,20,34),-1,cv2.LINE_AA)
    cv2.imwrite(L+f'safe_{t}.webp',cv2.resize(s,(1240,1864),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
    x,y=(95+20)*3,128*3; r=cv[y:y+BH*3,x:x+BW*3]; a=np.zeros(r.shape[:2],np.uint8); q=15*3; cv2.rectangle(a,(q,0),(BW*3-q,BH*3),255,-1); cv2.rectangle(a,(0,q),(BW*3,BH*3-q),255,-1)
    for u in(q,BW*3-q):
        for v in(q,BH*3-q): cv2.circle(a,(u,v),q,255,-1,cv2.LINE_AA)
    cv2.imwrite(L+f'door_{t}.webp',np.dstack([r,a]),[cv2.IMWRITE_WEBP_QUALITY,84])
cv2.imwrite('/tmp/clean.png',d); out(d,'day'); out(d,'night')
