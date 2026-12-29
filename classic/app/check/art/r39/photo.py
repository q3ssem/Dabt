# صورة الفصل 11: تُقصّ من لوحة C11_B1-v2 وتُفرد مستطيلًا، ويُرفع عنها خط الضوء والأصابع. تسع قطع على خطوط تمزّقها.
# python3 check/art/r39/photo.py <الوارد>
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]+'/C11_B1-v2.png');W,H=960,720;Q=np.float32([[222,576],[1164,574],[1203,1326],[179,1326]]);M=cv2.getPerspectiveTransform(Q,np.float32([[0,0],[W,0],[W,H],[0,H]]));p=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_AREA)
f=p.astype(np.float32);x=np.arange(W)[None,:];hsv=cv2.cvtColor(p,cv2.COLOR_BGR2HSV)
# خط الضوء يصير شقًّا غامقًا في الجدار والأرض: البيت ينشق في الصورة نفسها
band=np.clip(1-np.abs(x-483)/62,0,1);band=np.broadcast_to(band,(H,W)).copy();band[266:612]=0;halo=band*np.clip((hsv[...,1].astype(np.float32)-150)/70,0,1)*np.clip((hsv[...,2].astype(np.float32)-60)/80,0,1);halo=cv2.GaussianBlur(halo.astype(np.float32),(0,0),5)
g=cv2.cvtColor(p,cv2.COLOR_BGR2GRAY).astype(np.float32);sep=np.dstack([g*.42,g*.62,g*.86])*.62+np.array([12,20,34],np.float32);k=np.clip(halo*1.5,0,1)[...,None];f=f*(1-k)+np.minimum(sep,np.array([52,74,104],np.float32))*k
core=((hsv[...,2]>222)&(hsv[...,1]>70)&(hsv[...,0]>8)&(hsv[...,0]<34)&(np.abs(x-483)<34)).astype(np.float32);core[:28]=core[695:]=core[266:453]=core[482:612]=0;core=cv2.GaussianBlur(cv2.dilate(core,np.ones((3,3))),(0,0),1.1)[...,None];f=f*(1-core)+np.array([14,20,30],np.float32)*core;p=np.clip(f,0,255).astype(np.uint8)
def patch(x0,y0,x1,y1,sx,sy,flip=0):
    global p;s=p[sy:sy+y1-y0,sx:sx+x1-x0].copy();s=s[:,::-1] if flip else s;m=np.zeros((H,W),np.float32);m[y0:y1,x0:x1]=1;m=cv2.GaussianBlur(m,(0,0),2.5)[...,None];t=p.copy();t[y0:y1,x0:x1]=s;p=(p*(1-m)+t*m).astype(np.uint8)
patch(24,150,94,226,94,150,1);patch(0,150,28,312,0,320);
poly=np.zeros((H,W),np.float32);cv2.fillPoly(poly,[np.int32([[23,172],[104,243],[104,322],[23,322]])],1);poly=cv2.GaussianBlur(poly,(0,0),1.1)[...,None];sh=cv2.warpAffine(p,np.float32([[1,0,-100],[0,1,-87.6]]),(W,H));p=(p*(1-poly)+sh*poly).astype(np.uint8)  # الكمّ يمتدّ على خطّه فوق الأصابع
patch(862,142,934,310,790,142,1);patch(930,142,960,312,930,322)
ROW,COL=(0,292,474,H),(0,302,660,W);cv2.imwrite('games/rift/parts/home/art/it_photo.webp',p,[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite('/tmp/t/ph0.png',p)
