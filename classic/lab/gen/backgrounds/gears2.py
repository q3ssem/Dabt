# تركيب GEARS ART النهائي: تحويل إلى webp، وليل أعمق من لوحة النهار نفسها
import cv2,numpy as np,glob,os,sys
from PIL import Image
sys.path.insert(0,'/home/claude/work/cp'); import comp as M
A='/home/claude/work/dl3/G/ART/';O='/home/claude/dabt/classic/lab/gears/art/'
d=cv2.imread(A+'bg_day.png'); P=lambda x,y:((x+95)*3,(y+84)*3)
n=M.night(d,warm=[(*P(215,300),2300,.8),(*P(60,-20),700,.55),(*P(390,790),900,.8),(*P(40,800),900,.7)])
# سماء النافذة ليلًا: زرقة عميقة ونوافذ مضاءة
hsv=cv2.cvtColor(d,cv2.COLOR_BGR2HSV); w=np.zeros(d.shape[:2],np.uint8); x0,y0=int(365*3.3),int(50*3.3)
cv2.ellipse(w,(int(432*3.297),int(148*3.3)),(int(71*3.297),int(97*3.3)),0,180,360,255,-1); w=cv2.GaussianBlur(w,(0,0),2)
sky=cv2.bitwise_and(cv2.inRange(hsv,(90,25,110),(125,255,255))|cv2.inRange(hsv,(0,0,205),(180,45,255)),w); sky=cv2.GaussianBlur(cv2.morphologyEx(sky,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),(0,0),3)
g=cv2.cvtColor(d,cv2.COLOR_BGR2GRAY); s=cv2.merge([cv2.LUT(g,np.clip(np.arange(256)*.32+34,0,255).astype(np.uint8)),cv2.LUT(g,np.clip(np.arange(256)*.18+18,0,255).astype(np.uint8)),cv2.LUT(g,np.clip(np.arange(256)*.12+10,0,255).astype(np.uint8))])
a=cv2.merge([sky]*3); n=cv2.add(cv2.multiply(s,a,scale=1/255),cv2.multiply(n,255-a,scale=1/255))
for t,i in(('day',d),('night',n)): cv2.imwrite(O+f'bg_{t}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,80])
for f in sorted(glob.glob(A+'*.png')):
    k=os.path.basename(f)[:-4]
    if k.startswith('bg_'):continue
    Image.open(f).save(O+k+'.webp',quality=88 if os.path.getsize(f)>1e6 else 92,method=6)
for i in range(1,6): print(i,Image.open(A+f'treasure_{i}.png').getchannel('A').point(lambda v:255*(v>40)).getbbox())
print(sum(os.path.getsize(f) for f in glob.glob(O+'*.webp'))//1024,'KB')
