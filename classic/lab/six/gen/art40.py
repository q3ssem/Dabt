# the crossing in one painting (R40): two of its boards move to where a phone shows them whole; the night is TEMP, made of the day until the painter's own comes
import cv2,numpy as np
from PIL import Image
K=1860/1568;S='/home/claude/r36/'
im=np.array(Image.open('/home/claude/r40/CROSS_ART_1.png').convert('RGB'));src=im.copy()
d=lambda *a:[round(v*K) for v in a]
def board(x0,y0,x1,y1,w,h):# a board cut shorter in its middle, corners and screws whole
    b=src[y0:y1,x0:x1];H,W=b.shape[:2];w1=w//2;b=np.concatenate([b[:,:w1],b[:,W-(w-w1):]],1)
    h1=h//2;return np.concatenate([b[:h1],b[H-(h-h1):]],0)
def plaster(x0,y0,x1,y1,px,py):# wall in place of a board: a piece of the same wall, and its mirror, blended in
    x0-=14;y0-=14;x1+=16;y1+=18;w,h=x1-x0,y1-y0;t=src[py[0]:py[1],px[0]:px[1]].astype(np.float32);t-=cv2.GaussianBlur(t,(0,0),12)
    t=np.concatenate([t,t[:,::-1]]*9,1)[:,:w];t=np.concatenate([t,t[::-1]]*9,0)[:h]
    ring=lambda a,b:np.median(src[a,b].reshape(-1,3),0);u=ring(slice(y0-12,y0),slice(x0,x1));v=ring(slice(y1,y1+12),slice(x0,x1));k=np.linspace(0,1,h)[:,None,None];t=np.clip(t+u*(1-k)+v*k,0,255)
    m=np.zeros((h,w),np.float32);m[9:-9,9:-9]=1;m=cv2.GaussianBlur(m,(0,0),5)[...,None];im[y0:y1,x0:x1]=(im[y0:y1,x0:x1]*(1-m)+t*m).astype('uint8')
# upper right
x0,y0,x1,y1=d(1141,603,1398,722);B=board(x0,y0,x1,y1,192,y1-y0);plaster(x0,y0,x1,y1,d(1125,1420),d(556,598));im[y0:y1,1342:1342+192]=B
# lower left: up to the edge of the roof
x0,y0,x1,y1=d(177,1901,415,2008);B=board(x0,y0,x1,y1,216,112);plaster(x0,y0,x1,y1,d(1170,1235),d(726,782))
X,Y=274,1888;a=np.zeros(im.shape[:2],np.float32);a[Y+6:Y+124,X-6:X+220]=.45;a=cv2.GaussianBlur(a,(0,0),6)[...,None];im=(im*(1-a)+np.array([70,36,20])*a).astype('uint8');im[Y:Y+112,X:X+216]=B
P=24;im=np.pad(im,((0,0),(P,0),(0,0)),'reflect')[:,:1860] # the middle of the street to the middle of the screen
Image.fromarray(im).save(S+'CROSS_ART_D.png')
f=im.astype(np.float32)/255;L=f.mean(2,keepdims=True);n=(f*.72+L*.28)*np.array([.34,.37,.66])+np.array([.015,.02,.06]);g=np.zeros(im.shape[:2],np.float32)
for x,y,r,v in((205,650,60,1.),(385,880,150,.8),(350,415,42,.7),(465,425,42,.7),(1020,800,120,.75),(1200,430,45,.7),(1350,430,40,.5),(1180,1480,170,.75),(510,1960,85,.8),(215,1760,42,.7),(332,1770,40,.7),(1085,1855,48,.7),(1265,1850,48,.7),(1460,1620,60,.5)):
    yy,xx=np.mgrid[:im.shape[0],:im.shape[1]];g+=v*np.exp(-(((xx-(x*K+P))**2+(yy-y*K)**2)/(2*(r*K*.62)**2)))
g=np.clip(g,0,1)[...,None];w=np.clip(f*np.array([1.05,.84,.52])+np.array([.05,.02,0]),0,1);n=n*(1-g*.85)+w*g*.85
Image.fromarray((np.clip(n,0,1)*255).astype('uint8')).save(S+'CROSS_ART_D_N.png')
o=Image.new('RGB',(1300,1398));[o.paste(Image.open(S+q).crop((285,0,1575,2796)).resize((645,1398)),(655*i,0)) for i,q in enumerate(('CROSS_ART_D.png','CROSS_ART_D_N.png'))];o.save('/tmp/v.png')
