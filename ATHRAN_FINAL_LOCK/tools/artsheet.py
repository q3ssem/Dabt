import json,hashlib,pathlib,sys
from PIL import Image,ImageDraw,ImageFont
import numpy as np
E=pathlib.Path('extract');P=pathlib.Path('phx4/x');out=pathlib.Path(sys.argv[1])
items=[('A-01 ml10_13 scale_piece',next(P.rglob('ml10_13/scale_piece.png'))),('A-02 ml10_13 icon',next(P.rglob('ml10_13/icon.png'))),('A-03 ml10_23 board_bg',next(P.rglob('ml10_23/board_bg.png'))),
 ('A-04 ml10_07 resource_ruler R02',E/'SACRED_ALPHA_B03_R01/NEEDS_REFINEMENT/new/ml10_07/ml10_07_resource_ruler_R02.png'),('A-05 ml10_11 channel R02',E/'SACRED_ALPHA_B04_R01/NEEDS_REFINEMENT/new/ml10_11/ml10_11_channel_R02.png'),
 ('A-06 ml10_19 icon R01',E/'SACRED_ALPHA_B06_R01/NEEDS_REFINEMENT/new/ml10_19/ml10_19_icon_R01.png'),('A-06 ml10_20 icon R01',E/'SACRED_ALPHA_B07_R01/NEEDS_REFINEMENT/new/ml10_20/ml10_20_icon_R01.png'),
 ('A-06 ml10_21 icon R02',E/'SACRED_ALPHA_B07_R01/NEEDS_REFINEMENT/new/ml10_21/ml10_21_icon_R02.png'),('A-06 ml10_22 icon R02',E/'SACRED_ALPHA_B07_R01/NEEDS_REFINEMENT/new/ml10_22/ml10_22_icon_R02.png')]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18);rows=[];tiles=[]
for name,p in items:
  im=Image.open(p);a=np.asarray(im.convert('RGBA'))[...,3]
  rows.append({'item':name,'file':str(p),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'size':im.size,'mode':im.mode,'has_alpha':im.mode in('RGBA','LA'),'transparent_px_pct':round(float((a<16).mean()*100),1)})
  t=im.convert('RGBA');t.thumbnail((360,360));bg=Image.new('RGBA',(380,420),(210,210,210,255));bg.alpha_composite(t,(10,10));d=ImageDraw.Draw(bg);d.text((10,375),name,fill=(0,0,0,255),font=F);d.text((10,397),f'{im.size[0]}x{im.size[1]} {im.mode}',fill=(0,0,0,255),font=F);tiles.append(bg)
sheet=Image.new('RGB',(380*3,420*3),'white')
for i,t in enumerate(tiles):sheet.paste(t.convert('RGB'),((i%3)*380,(i//3)*420))
sheet.save(out/'ART_VERDICT_ASSETS.jpg',quality=82);json.dump(rows,open(out/'ART_VERDICT_TECH.json','w'),indent=1);print(json.dumps(rows,indent=0)[:2500])
