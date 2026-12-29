# C04_B1: نصف الصورة الأيمن. الطرف الممزّق يعود إلى عرضه، والباب إلى يسار الكمّ كما في C04_B2، والنصف قطعة تُسحب.
# python3 check/art/r38/photo_half.py <الوارد> <الخارج> <مجلد show>
import sys,re,json;from pathlib import Path;import numpy as np,cv2;from PIL import Image,ImageFilter
sys.path.insert(0,str(Path(__file__).parents[1]));from pieces import pack
I,O,S=sys.argv[1:4];im=cv2.cvtColor(cv2.imread(f'{I}/C04_B1.png'),cv2.COLOR_BGR2RGB);J=845;R=.33
# 1. الباب والكمّ يتبادلان الموضع داخل الإطار
at=lambda x,y:[160+x/1.5,840+y/1.5]
Q=np.float32([at(1024,99),at(1478,86),at(1541,402),at(1024,419)]);w,h=460,220;D=np.float32([[0,0],[w,0],[w,h],[0,h]]);M=cv2.getPerspectiveTransform(Q,D)
f=cv2.warpPerspective(im,M,(w,h),flags=cv2.INTER_CUBIC);c=round(w*.648);g=np.concatenate([f[:,c:],f[:,:c]],1);d=w-c
for i in range(10):k=(i+.5)/10;x=d-5+i;g[:,x]=(g[:,x]*.7+cv2.GaussianBlur(g[:,d-14:d+14],(9,1),0)[:,9+i]*.3) # الوصلة ظل باب
b=cv2.warpPerspective(g,np.linalg.inv(M),(1400,2100),flags=cv2.INTER_CUBIC);m=np.zeros((2100,1400),np.uint8);cv2.fillConvexPoly(m,Q.astype(np.int32),255);m=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(5,5),0)[...,None]/255.
im=(im*(1-m)+b*m).astype(np.uint8)
# 2. قناع النصف: ورقه فاتح على خشب أغمق منه
T,B,L0,R0=868,1152,735,1226;z=im[T:B,L0:R0];gc=np.full(z.shape[:2],cv2.GC_PR_BGD,np.uint8);poly=np.array([[845,896],[1150,886],[1212,1112],[1195,1122],[845,1136],[760,1134]])-[L0,T];cv2.fillPoly(gc,[poly.astype(np.int32)],cv2.GC_FGD)
hsv=cv2.cvtColor(z,cv2.COLOR_RGB2HSV);lab=cv2.cvtColor(z,cv2.COLOR_RGB2LAB).astype(int);paper=(z[...,2].astype(int)>104)&(lab[...,0]>150);tear=np.zeros_like(paper);tear[:,:J-L0+4]=1
mask=((gc==cv2.GC_FGD)&~tear)|(paper&tear);edge=cv2.dilate((mask&~tear).astype(np.uint8),np.ones((13,13)))>0;mask|=paper&edge
mask=cv2.morphologyEx(mask.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((7,7)));n,lb,st,_=cv2.connectedComponentsWithStats(mask);mask=np.where(lb==1+st[1:,4].argmax(),255,0).astype(np.uint8)
ff=cv2.copyMakeBorder(mask,1,1,1,1,cv2.BORDER_CONSTANT,value=0);cv2.floodFill(ff,None,(0,0),128);mask=np.where(ff[1:-1,1:-1]==128,0,255).astype(np.uint8)
p=np.dstack([z,cv2.GaussianBlur(mask,(3,3),0)]);p=Image.fromarray(p);s=J-L0;q=round(s*R);half=Image.new('RGBA',(q+p.width-s,p.height));half.paste(p.crop((0,0,s,p.height)).resize((q,p.height),Image.LANCZOS),(0,0));half.paste(p.crop((s,0,p.width,p.height)),(q,0));X=J-q
# 3. الخشب تحته: من الطاولة نفسها أسفل منه
src=im[1160:1272,L0-10:R0+40].astype(float);n=-(-(B-T)//112);t=np.concatenate([src if i%2 else src[::-1] for i in range(n)])[:B-T];cm=cv2.GaussianBlur(t.mean(0)[None],(0,0),9)[0];a0,a1=im[T:B,L0-26:L0-10].reshape(-1,3).mean(0),im[T:B,R0+26:R0+46].reshape(-1,3).mean(0);u=np.linspace(0,1,t.shape[1])[:,None];t*=((a0*(1-u)+a1*u)/cm)[None]
f=np.zeros(t.shape[:2],np.float32);f[8:-8,12:-14]=1;f=cv2.GaussianBlur(f,(0,0),6)[...,None];y=im[T:B,L0-10:R0+40];bare=(y*(1-f)+np.clip(t,0,255)*f).astype(np.uint8);out=im.copy();out[T:B,L0-10:R0+40]=bare;empty=Image.fromarray(out)
al=half.split()[3];sh=Image.new('L',(1400,2100));sh.paste(al,(X+2,T+7));sh=sh.filter(ImageFilter.GaussianBlur(7)).point(lambda v:v*.62)
full=Image.composite(Image.new('RGB',(1400,2100),(26,12,6)),empty,sh);full.paste(half,(X,T),half);full.save(f'{O}/C04_B1.png')
# 4. القطعتان بلوحة عرضها 1240
k=1240/1400;V=lambda i,x,y:(i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS),round(x*k,1),round(y*k,1))
bx=(L0-12,T,R0+42,B);feather=Image.new('L',(bx[2]-bx[0],B-T));feather.paste(255,(8,6,feather.width-8,feather.height-6));e=empty.crop(bx).convert('RGBA');e.putalpha(feather.filter(ImageFilter.GaussianBlur(3)))
N={'empty':V(e,bx[0],T),'item':V(half,X,T)};a,_=pack([(n,v[0]) for n,v in N.items()],f'{S}/art/live/c04_b1.webp');P={n:[*a[n],N[n][1],N[n][2]] for n in N}
F=Path(S)/'pieces.mjs';u=F.read_text();u=re.sub(r'  c04_b1:.*\n','',u);line='  c04_b1: '+json.dumps({'p':P},separators=(',',':'))+'\n';u=u.rstrip().removesuffix('};').rstrip();F.write_text(u+('' if u.endswith(',') else ',')+'\n'+line+'};\n');print(line)
