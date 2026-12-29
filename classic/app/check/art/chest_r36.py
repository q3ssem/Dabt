"""m1a: الصندوق أكبر 35٪ ويدا فادي تدفعانه من خلفه (طلب المالك 2026-12-29). python3 check/art/chest_r36.py <مجلد ملفات جبتي> <مجلد الأصول>
يكتب الأصل الجديد m1a.png في مجلد الأصول، والأداة m1a_item.png بمقاسها الجديد، ولوحة اللعبة."""
import sys,pathlib;import numpy as np;from PIL import Image,ImageFilter
D,O=map(pathlib.Path,sys.argv[1:3]);e=Image.open(D/'m1a_empty.png').convert('RGBA');it=Image.open(D/'m1a_item-b01.png' if (D/'m1a_item-b01.png').exists() else D/'m1a_item.png')
if not (D/'m1a_item-b01.png').exists():it.save(D/'m1a_item-b01.png')
if not (D/'m1a_face-b01.png').exists():Image.open(D/'m1a_face.png').save(D/'m1a_face-b01.png')
b=it.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox();c=it.crop(b);k=1.35;c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS);x,y=round(992-c.width/2),1522-c.height
n=Image.new('RGBA',e.size,(0,0,0,0));n.paste(c,(x,y));n.save(D/'m1a_item.png')
s=Image.new('L',e.size,0);from PIL import ImageDraw;ImageDraw.Draw(s).ellipse((x-20,1470,x+c.width+30,1548),fill=150);s=s.filter(ImageFilter.GaussianBlur(16))
m=e.copy();m.paste((18,8,6,255),(0,0),s);m.alpha_composite(n);m=m.convert('RGB')
f=np.asarray(Image.open(D/'m1a_face-b01.png').convert('RGB'));old=np.asarray(Image.open(O/'m1a-b01.png' if (O/'m1a-b01.png').exists() else O/'m1a.png').convert('RGB'))
if not (O/'m1a-b01.png').exists():Image.fromarray(old).save(O/'m1a-b01.png')
d=(np.abs(f.astype(int)-old).max(2)>0)[...,None];g=np.where(d,f,np.asarray(m));Image.fromarray(g.astype(np.uint8)).save(D/'m1a_face.png');m.save(O/'m1a.png')
A=pathlib.Path(__file__).parent.parent.parent/'games/rift/parts/show/art';m.resize((1240,1864),Image.LANCZOS).save(A/'m1a.webp',quality=80,method=5)
