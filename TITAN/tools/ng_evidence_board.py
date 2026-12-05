"""Compress EVIDENCE screenshots to JPEG and build the 16-game comparison board."""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import os
ev=Path('NEUROGENESIS_FINAL/EVIDENCE')
for p in ev.rglob('*.png'):
    Image.open(p).convert('RGB').save(p.with_suffix('.jpg'),'JPEG',quality=72,optimize=True);os.remove(p)
G=['NG03','NG04','NG06','NG07','NG08','NG09','NG10','NG13','NG15','NG16','NG17','NG21','NG22','NG23','NG24','NG25']
cols=[('before-rc4','1-start','before RC4'),('after','1-start','after'),('after','2-play','play'),('after','3-result','result'),('webkit-375x667','2-play','WebKit 375')]
tw,th,hdr,lab=180,390,28,70
b=Image.new('RGB',(lab+tw*len(cols),hdr+th*len(G)),'white');d=ImageDraw.Draw(b)
try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
except Exception:f=None
for j,c in enumerate(cols):d.text((lab+j*tw+6,6),c[2],fill='black',font=f)
for i,g in enumerate(G):
    d.text((6,hdr+i*th+8),g,fill='black',font=f)
    for j,(folder,shot,_) in enumerate(cols):
        p=ev/folder/f'{g}-{shot}.jpg'
        if not p.exists():p=ev/folder/f'{g}-1-start.jpg'
        im=Image.open(p);im.thumbnail((tw-6,th-6));b.paste(im,(lab+j*tw+3,hdr+i*th+3))
b.save(ev/'COMPARISON_BOARD_16.jpg','JPEG',quality=70,optimize=True);print(b.size)
