# يجمع لقطات المشي والقطع الصغيرة في meet/art/things.webp. python3 gen/things.py <مجلد فيه كل PNG>
import glob,os,sys,json
from PIL import Image
F={os.path.basename(f)[:-4]:f for d in sys.argv[1:] for f in glob.glob(d+'/**/*.png',recursive=True)};A=os.path.join(os.path.dirname(__file__),'../meet/art/')
walk=[f'{p}_{n}' for p in('layan','fadi') for n in['stand']+[f'walk{i}' for i in range(1,7)]+['push','reach']]
small=[n for n in F if n.startswith(('mem_','note_','tile_note','map_','gate_clock','clock_','door_','mirror','knob_','chest_')) or n in('disc','scale_beam','scale_pan','chair','table_long','timeline_bar')]
W=1656;x=y=h=0;M={};it=[]
for n in walk+sorted(small,key=lambda n:(-Image.open(F[n]).height,n)):
    i=Image.open(F[n]).convert('RGBA')
    if x+i.width>W:x=0;y+=h+4;h=0
    M[n]=[x,y,i.width,i.height];it.append((i,x,y));x+=i.width+4;h=max(h,i.height)
o=Image.new('RGBA',(W,y+h))
for i,a,b in it:o.paste(i,(a,b))
o.save(A+'things.webp',quality=90,method=6)
open(A+'things.mjs','w').write('// مواضع القطع داخل things.webp: لقطات المشي والأشياء. يولّده gen/things.py\nexport default '+json.dumps(M,separators=(',',':'))+';\n');print(o.size,len(M),os.path.getsize(A+'things.webp'))
