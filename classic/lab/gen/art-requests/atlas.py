# يجمع القطع الصغيرة في صورة واحدة لكل لغز: طلب واحد بدل العشرات
import os,sys,json
from PIL import Image
L='/home/claude/dabt/classic/lab/';D='/home/claude/work/dl/'
SKIP={'box':{'block_1','block_2'}}
for k in sys.argv[1:]:
    A=f'{D}{k}/ART/';o=f'{L}{k}/art/';small=[];big=[]
    for f in sorted(os.listdir(A)):
        n=f[:-4]
        if n in SKIP.get(k,()) or n=='icon':continue
        im=Image.open(A+f);(big if max(im.size)>800 else small).append((n,im))
    small.sort(key=lambda t:(-t[1].height,t[0]));W=2048;x=y=h=0;M={}
    for n,im in small:
        if x+im.width>W:x=0;y+=h+4;h=0
        M[n]=[x,y,im.width,im.height];x+=im.width+4;h=max(h,im.height)
    S=Image.new('RGBA',(W,y+h),(0,0,0,0))
    for n,im in small:S.paste(im.convert('RGBA'),M[n][:2])
    S.save(o+'pieces.webp','WEBP',quality=89,alpha_quality=96,method=6)
    open(o+'pieces.mjs','w').write('// مواضع القطع داخل pieces.webp: [x, y, العرض، الارتفاع] بالبكسل. يُولّد آليًا\nexport default '+json.dumps(M,separators=(',',':'))+';\n')
    print(k,S.size,os.path.getsize(o+'pieces.webp')//1024,'KB، منفصلة:',[n for n,_ in big],len(M))
