"""لوحة حبر ملوّنة واحدة (R36-INK) إلى طبقات الريشة، بلا نسخة سوداء من الرسام.
python3 check/art/ink_split.py ملوّنة.png OUT_بلا_لاحقة بداية_س,ص(نسبة) [وجه…]   (الوجه: س,ص,نصف العرض,نصف الارتفاع على لوحة 1024×1536)"""
import sys,subprocess,pathlib,cv2,numpy as np
src,out,start=sys.argv[1:4];im=cv2.resize(cv2.imread(src),(1024,1536),interpolation=cv2.INTER_AREA);v=im.max(2).astype(np.float32)
bg=cv2.GaussianBlur(cv2.morphologyEx(cv2.GaussianBlur(v,(0,0),.8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23))),(0,0),7)
r=np.clip(v/np.maximum(bg,60),0,1);line=np.clip((.86-r)/.42,0,1);dark=np.clip((92-v)/60,0,1);ink=np.maximum(line,dark*.92)
b=236-ink*206;cv2.imwrite('/tmp/ink_color.png',im);cv2.imwrite('/tmp/ink_black.png',np.dstack([b]*3).astype(np.uint8))
subprocess.run([sys.executable,str(pathlib.Path(__file__).with_name('ink.py')),'/tmp/ink_black.png','/tmp/ink_color.png',out,start,*sys.argv[4:]],check=True)
