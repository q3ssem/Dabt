# يركّب قطع التوسعة من رسم STATUES ART R01 المعتمد. الاستعمال: python3 compose.py مجلد_ART مجلد_MASTERS مجلد_الخرج
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,cv2,colorsys
import sys;A,M,O=[p.rstrip('/')+'/' for p in sys.argv[1:4]]
def fit(im,box):b=im.getbbox();return im.crop(b).resize(box,Image.LANCZOS)
def hue(im,h,sat=1,val=1):
    a=np.array(im);H=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV).astype(float);m=(H[...,0]>80)&(H[...,0]<115)&(H[...,1]>70);H[...,0][m]=h;H[...,1][m]=np.clip(H[...,1][m]*sat,0,255);H[...,2][m]=np.clip(H[...,2][m]*val,0,255);a[...,:3]=cv2.cvtColor(H.astype(np.uint8),cv2.COLOR_HSV2RGB);return Image.fromarray(a)
# نقش المربع: نقش المعيّن مُدارًا
for n in('engraving_','engraving_lit_'):
    d=Image.open(A+n+'diamond.png').convert('RGBA');q=fit(d,(560,560));r=q.rotate(45,Image.BICUBIC,expand=True);r=r.crop(r.getbbox())
    b=np.array(r)[...,3]>128;ys=np.where(b.mean(1)>.6)[0];xs=np.where(b.mean(0)>.6)[0];r=r.crop((xs[0],ys[0],xs[-1]+1,ys[-1]+1)).resize((132,132),Image.LANCZOS)
    if n=='engraving_':r=hue(r,40,1.0,.95)
    c=Image.new('RGBA',(180,180));c.paste(r,(24,24));c.save(O+n+'square.png')
sq=Image.open(O+'engraving_square.png');sq=sq.crop(sq.getbbox());dm=Image.open(A+'engraving_diamond.png').convert('RGBA');dm=dm.crop(dm.getbbox())
ref=np.array(Image.open(A+'statue_circle.png').convert('RGBA')).astype(float)
def tone(im):  # توحيد لون الحجر مع بقية التماثيل
    a=np.array(im).astype(float);m=a[...,3]>200;q=ref[...,3]>200;L=cv2.cvtColor((a[...,:3]).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(float);R=cv2.cvtColor(ref[...,:3].astype(np.uint8),cv2.COLOR_RGB2LAB).astype(float)
    for c in range(3):
        x,y=L[...,c][m],R[...,c][q];L[...,c]=(L[...,c]-np.median(x))*(1 if c else min(1.25,y.std()/x.std()))+np.median(y)
    a[...,:3]=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB);return Image.fromarray(a.astype(np.uint8))
# البنت: تمثال نصفي على قاعدة عالية من رسم الأيقونة
i=Image.open(M+'icon_native.png').convert('RGBA');a=np.array(i);h,w=a.shape[:2]
mask=Image.new('L',(w,h),0);ImageDraw.Draw(mask).polygon([(0,0),(640,0),(640,640),(622,700),(622,1000),(540,1097),(0,1097)],fill=255);a[...,3]=np.minimum(a[...,3],np.array(mask))
hole=np.zeros((h,w),np.uint8);cv2.circle(hole,(379,868),68,255,-1);k=np.zeros((h,w),np.uint8);cv2.circle(k,(379,868),150,255,-1)
rgb=cv2.inpaint(a[...,:3].copy(),hole,5,cv2.INPAINT_TELEA);a[...,:3]=rgb;t=tone(Image.fromarray(a));e=dm.resize((160,172),Image.LANCZOS);t.alpha_composite(e,(379-80,868-86));t=t.crop(t.getchannel('A').point(lambda v:255 if v>90 else 0).getbbox());print('girl',t.size)
s=Image.new('RGBA',(180,360));H=342;W=round(t.width*H/t.height*1.04);t=t.resize((W,H),Image.LANCZOS);s.alpha_composite(t,(90-W//2,348-H));s.save(O+'statue_diamond.png');print(W)
# التمثال الرابع: صاحبة الوشاح، نصفي بحجم البقية
v=Image.open(M+'statues_native.png').convert('RGBA').crop((977,8,1182,300));K=4
def curve(o):
    c=[(202-o*.4,150),(200-o,178-o*.3)]
    for q in np.linspace(0,1,40):c.append((200-o-q*(56-o*.6),178-o*.3+(50-o*.75)*np.sin(q*np.pi/2)**1.1))
    r=[(219-x,y) for x,y in c][::-1];return c+r
def poly(o,**kw):
    m=Image.new('L',(205*K,292*K),0);ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in [(0,0),(205,0)]+curve(o)],fill=255);return np.array(m.resize(v.size,Image.BOX)).astype(float)/255
b=np.array(v).astype(float);F,G=poly(0),poly(9)
rim=cv2.GaussianBlur(np.clip(F-G,0,1),(0,0),2.2)[...,None];b[...,:3]*=1-.42*rim
ln=Image.new('L',(205*K,292*K),0);d=ImageDraw.Draw(ln)
for o,wd in((1,10),):d.line([(x*K,y*K) for x,y in curve(o)[1:-1]],fill=255 if o==1 else 150,width=wd,joint='curve')
ln=np.array(ln.resize(v.size,Image.BOX)).astype(float)[...,None]/255;b[...,:3]=b[...,:3]*(1-ln)+np.array([92,58,30])*ln;b[...,3]=np.where(F>0,np.minimum(b[...,3],F*255),0);v=tone(Image.fromarray(b.astype(np.uint8)))
e=sq.resize((60,60),Image.LANCZOS);v.alpha_composite(e,(124-30,157-30));v=v.crop(v.getbbox());k=.85;v=v.resize((round(v.width*k),round(v.height*k)),Image.LANCZOS);print('veil',v.size)
c=np.array(Image.open(A+'statue_circle.png').convert('RGBA'));c[:196]=0;s=Image.new('RGBA',(180,270));s.alpha_composite(Image.fromarray(c));s.alpha_composite(v,(90-v.width//2+1,200-v.height));s.save(O+'statue_square.png')
# القاعة 6×10: حذف 20 نقطة من الأرضية تحت الإفريز، وإضافة صفين من بلاط القاعة نفسها
for n in('day','night'):
    a=np.array(Image.open(A+f'hall_{n}.png').convert('RGB')).astype(float)
    def join(p,q,f=6):  # وصل ناعم بتداخل f
        w=np.linspace(0,1,f)[:,None,None];return np.concatenate([p[:-f],p[-f:]*(1-w)+q[:f]*w,q[f:]])
    top=a[:226+8];rest=a[259:801+3];x=join(top,rest,8);y0=801-33;x=x[:y0+3]
    two=a[406-3:604+3].copy();two[:,214:809]=two[:,214:809][:,::-1]
    g=lambda q:q[:,214:809].mean((0,1));L0,L1=a[770:801,214:809].mean((0,1)),a[801:830,214:809].mean((0,1));T=two[:].copy()
    r=np.linspace(0,1,len(two))[:,None,None];T*=(L0/g(two))*(1-r)+(L1/g(two))*r
    for s in(slice(0,214),slice(809,1023)):  # الهامش الخارجي يؤخذ من أقرب أرضية
        q=a[801-3:999+3,s] ;T[:,s]=q[::-1]*(a[795:801,s].mean((0,1))/q[-6:].mean((0,1))*(1-r)+a[801:807,s].mean((0,1))/q[:6].mean((0,1))*r)
    x=join(x,T,6);x=join(x,a[801-3:],6);x=x[:1537];print(x.shape);Image.fromarray(np.clip(x,0,255).astype(np.uint8)).save(O+f'hall_{n}.png')
