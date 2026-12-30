# يركّب ما وصل من R41: python3 check/art/r41/install.py <مجلد الوارد>. أشرطة 1200×260 وغلاف 1000×488
import sys;from pathlib import Path;from PIL import Image
I=Path(sys.argv[1]);O=Path(__file__).parents[3]/'core/art'
for f in sorted(I.glob('*.png')):
    k,t=f.stem.removesuffix('-v2').rsplit('-',1);z=(1000,488) if k=='cover' else (1200,260);i=Image.open(f)
    if f.stem+'-v2' in {q.stem for q in I.glob('*.png')}:continue
    if i.mode!='RGB' or abs(i.width/i.height-z[0]/z[1])>.03:print('راجع',f.name,i.size,i.mode)
    o=O/f"{'cover' if k=='cover' else 'world-'+k}{'-n' if t=='night' else ''}.webp";i.convert('RGB').resize(z,Image.LANCZOS).save(o,quality=80,method=6);print(o.name,i.size,o.stat().st_size//1024,'ك.ب')
