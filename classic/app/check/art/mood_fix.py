"""يصلح ثلاثة وجوه من M01 حتى تصل نسخ جبتي: m3b_x1 وm3b_x2 وm4a_x2. python3 check/art/mood_fix.py <مجلد M01> <مجلد الأصول> <مجلد الاستعمال>"""
import sys,os,cv2,numpy as np
D,S,U=sys.argv[1:4];R=lambda p:cv2.imread(p)
def soft(shape,polys,s=3):
    m=np.zeros(shape[:2],np.uint8)
    for p in polys:cv2.fillPoly(m,[np.int32(p)],255)
    return cv2.GaussianBlur(m,(0,0),s)[...,None]/255.
def wipe(im,lines,w=13):
    """يمحو خطًا: يملؤه من الجلد حوله ثم يعيد حبيبات الورق"""
    m=np.zeros(im.shape[:2],np.uint8)
    for l in lines:cv2.polylines(m,[np.int32(l)],False,255,w)
    q=cv2.inpaint(im,m,7,cv2.INPAINT_TELEA);g=im.astype(np.float32)-cv2.GaussianBlur(im,(0,0),4);h=np.roll(g,(-70,-85),(0,1));a=cv2.GaussianBlur(m,(0,0),2)[...,None]/255.;return np.uint8(np.clip(im*(1-a)+(q+np.clip(h,-9,9)*.8)*a,0,255))
def brow(im,boxes):
    """بقايا الحاجب القديم فوق الحد: كل ما هو أغمق من جلد الجبين حوله"""
    for x0,y0,x1,y1 in boxes:
        c=im[y0:y1,x0:x1];g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(int);b=np.median(g[g>120]);m=np.zeros(im.shape[:2],np.uint8);m[y0:y1,x0:x1]=cv2.dilate((g<b-9).astype(np.uint8)*255,np.ones((5,5),np.uint8));q=cv2.inpaint(im,m,6,cv2.INPAINT_TELEA);a=cv2.GaussianBlur(m,(0,0),1.5)[...,None]/255.;im=np.uint8(im*(1-a)+q*a)
    return im
def back(im,o,polys,s=2.2):a=soft(im.shape,polys,s);return np.uint8(im*(1-a)+o*a)
o=R(S+'/m3b.png');CHEEK=[(757,842),(753,862),(749,878),(743,893),(743,910),(800,910),(800,842)];HAIR=[[(500,585),(588,585),(572,612),(550,638),(500,638)],[(760,585),(830,585),(830,690),(778,690),(764,640)]]
if not os.path.exists(D+'/m3b_x2-v2.png'):
    x=R(D+'/m3b_x2.png');x=brow(x,[(596,585,757,612),(1020,538,1190,566)]);x=back(x,o,HAIR+[CHEEK]);x=brow(x,[(576,603,602,619),(1006,546,1030,566)]);x=back(x,o,[[(688,762),(746,748),(800,748),(800,850),(764,850),(764,834),(688,834)]],3)
    x=wipe(x,[[(757,838),(751,858),(743,877),(733,893)]],15);x=back(x,o,[[(762,834),(800,834),(800,910),(748,910),(752,890),(757,870),(761,850)]],1.5);cv2.imwrite(U+'/m3b_x2.png',x)
if not os.path.exists(D+'/m3b_x1-v2.png'):
    x=R(D+'/m3b_x1.png');x=back(x,o,HAIR+[CHEEK]);x=wipe(x,[[(751,748),(767,757)]],7);cv2.imwrite(U+'/m3b_x1.png',x)
if not os.path.exists(D+'/m4a_x2-v2.png'):
    o=R(S+'/m4a.png');x=R(D+'/m4a_x2.png');x=wipe(x,[[(647,866),(639,886),(629,902),(621,913)]],8);x=back(x,o,[[(649,857),(670,857),(670,950),(598,950),(612,922),(628,902),(640,889),(644,872)]],1.5);cv2.imwrite(U+'/m4a_x2.png',x)
