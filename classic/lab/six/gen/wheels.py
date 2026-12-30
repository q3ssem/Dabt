# where the wheels are in the side view of each car, as parts of its picture: x, y, radius of the tyre (x and r by width, y by height)
import json,cv2
import numpy as np
from PIL import Image,ImageDraw
S='/home/claude/r36/'
def side(sh,box):
    im=Image.open(S+sh+'.png').convert('RGBA').crop(box);m=np.array(im)[...,3]>60;x=np.where(m.any(0))[0];y=np.where(m.any(1))[0];return im.crop((x[0],y[0],x[-1]+1,y[-1]+1))
P={'4':('TAXI_CARS',(80,150,1120,860),(99,311,48),(484,311,48)),'0':('CROSS_CARS_A',(20,20,900,560),(134,233,56),(461,233,56)),'1':('CROSS_CARS_A',(940,20,1820,560),(138,291,58),(457,291,58)),'2':('CROSS_CARS_A',(1860,20,2740,560),(133,220,41),(485,220,41)),'3':('CROSS_CARS_B',(20,20,900,560),(120,314,57),(452,314,57)),'5':('CROSS_CARS_B',(940,20,1820,560),(117,257,55),(450,257,55))}
P={'new0':('CROSS_CAR_RED',(20,40,1140,800),(131,226,53),(454,226,53)),'new4':('TAXI_CAR',(20,40,1140,800),(100,307,50),(480,307,50))};O={};pics=[]
for k,(sh,box,*G) in P.items():
    i=side(sh,box);w,h=i.size;f=w/560;b=Image.new('RGB',i.size,'white');b.paste(i,(0,0),i);g=cv2.medianBlur(cv2.cvtColor(np.array(b),cv2.COLOR_RGB2GRAY),5);R=[]
    for x,y,r in G:
        x*=f;y*=f;r*=f;c=cv2.HoughCircles(g,cv2.HOUGH_GRADIENT,1,4,param1=120,param2=22,minRadius=int(r*.5),maxRadius=int(r*.8));c=[q for q in c[0] if np.hypot(q[0]-x,q[1]-y)<r*.18] if c is not None else []
        X,Y=(np.mean([q[0] for q in c[:3]]),np.mean([q[1] for q in c[:3]])) if c else (x,y);T=h-1.5-Y;R.append([round(float(X)/w,4),round(float(Y)/h,4),round(float(T)/w,4)]);print(k,len(c),R[-1])
    O[k]=R;d=ImageDraw.Draw(b)
    for x,y,r in R:
        for q in(1,.93):d.ellipse([(x-r*q)*w,y*h-r*q*w,(x+r*q)*w,y*h+r*q*w],outline='#00f',width=2)
        d.line([x*w-8,y*h,x*w+8,y*h],fill='#f0f',width=3)
    pics.append(b.resize((560,round(560*h/w))))
print(json.dumps(O,separators=(',',':')));o=Image.new('RGB',(1680,800),'#888');[o.paste(b,(560*(k%3),400*(k//3))) for k,b in enumerate(pics)];o.save('/tmp/w.png')
