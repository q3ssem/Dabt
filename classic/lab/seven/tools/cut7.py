import json,sys,os,re
import numpy as np,cv2
from PIL import Image
A='/home/claude/art7/';S='/home/claude/seven/beta/';B=json.load(open(A+'boxes.json'))
def box(k,i):
    x,y,w,h=B[k][i];im=Image.open(A+k+'.png');return im.crop((x-2,y-2,x+w+2,y+h+2))
def tile(k,i,px):
    im=np.array(Image.open(A+k+'.png').convert('RGB'));y,x=divmod(i,2);t=im[y*1024+8:y*1024+1016,x*1024+8:x*1024+1016].astype(np.float32);n=1008;m=128;s=n-m
    w=np.linspace(0,1,m)[None,:,None]; t2=t[:,:s].copy();t2[:,:m]=t[:,:m]*w+t[:,s:]*(1-w);w=w.transpose(1,0,2);t3=t2[:s].copy();t3[:m]=t2[:m]*w+t2[s:]*(1-w)
    lo=cv2.GaussianBlur(np.tile(t3,(3,3,1)),(0,0),110)[s:2*s,s:2*s];t3=np.clip(t3-(lo-lo.mean((0,1)))*.8,0,255)
    return Image.fromarray(cv2.resize(t3.astype(np.uint8),(px,px),interpolation=cv2.INTER_AREA)).convert('RGBA')
def pack(game,P,q=86):
    # P: name -> (image, width in units); three dots a unit
    O={}
    for n,(im,w) in P.items():
        if w:k=min(1,w*3/im.width);im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
        O[n]=im
    W=max(2048,max(i.width for i in O.values())+4);x=y=r=2;M={}
    r=0
    for n in sorted(O,key=lambda n:-O[n].height):
        i=O[n]
        if x+i.width+4>W:x=2;y+=r+4;r=0
        M[n]=[x,y,i.width,i.height];x+=i.width+4;r=max(r,i.height)
    sh=Image.new('RGBA',(W,y+r+4))
    for n,(a,b,_,_) in M.items():sh.paste(O[n],(a,b))
    d=S+game+'/art/';os.makedirs(d,exist_ok=True);sh.save(d+'pieces.webp',quality=q,alpha_quality=95,method=5)
    G=game.upper()
    for t in('DAY','NIGHT'):Image.open(A+f'{G}_BG_{t}.png').convert('RGB').resize((1290,2796),Image.LANCZOS).save(d+f'bg_{t.lower()}.webp',quality=82,method=5)
    open(S+game+'/pieces.js','w').write('export default '+json.dumps(M,separators=(',',':'))+'\n')
    print(game,sh.size,{f:os.path.getsize(d+f)//1024 for f in os.listdir(d)})
def taxi():
    P={}
    for i in range(5):
        P[f'p{i}']=(box('TAXI_PEOPLE',i),32);P[f's{i}']=(box('TAXI_PEOPLE',5+i),36);P[f'h{i}']=(box('TAXI_HOUSES',i),76);P[f'o{i}']=(box('TAXI_HOUSES',5+i),76)
    for i in range(8):P[f'b{i}']=(box('TAXI_BLOCKS',i),84)
    b=B['TAXI_PARTS'];name={}
    for j,(x,y,w,h) in enumerate(b):
        n='dash' if w>2000 else 'taxi' if x<300 and y<700 else 'lampon' if x<400 else 'stop' if 1000<x<1100 else 'seat' if 1100<x<1200 else 'wall' if w>600 else 'lamp';P[n]=(box('TAXI_PARTS',j),{'dash':406,'taxi':84,'lampon':20,'lamp':20,'stop':84,'seat':40,'wall':84}[n])
    P['road']=(tile('TAXI_TILES',1,512),0);P['stone']=(tile('TAXI_TILES',3,512),0);pack('taxi',P)
def gates():
    P={'spring_b':(box('GATES_ITEMS_1',0),76),'spring_a':(box('GATES_ITEMS_1',1),76),'home_b':(box('GATES_ITEMS_1',2),70),'home_a':(box('GATES_ITEMS_1',3),70),'plank':(box('GATES_ITEMS_1',5),76),'catch':(box('GATES_ITEMS_1',6),24),'cap':(box('GATES_ITEMS_1',7),46)}
    for i in range(6):P[f'yard{i}']=(box('GATES_ITEMS_2',i),84)
    x=Image.open(A+'GATES_PARTS.png');P['tray']=(x.crop((138,172,2417,543)),406);P['channel']=(x.crop((58,1038,583,1263)),100);P['node']=(x.crop((744,906,1196,1379)),64);P['swirl']=(x.crop((2015,900,2480,1375)),56)
    P['water_b']=(tile('GATES_TILES',0,384),0);P['water_a']=(tile('GATES_TILES',1,384),0);P['mud']=(tile('GATES_TILES',2,384),0);pack('gates',P)
def thread():
    P={'cell'+c:(box('THREAD_CELLS',i),50) for i,c in enumerate('ABCDEF')};b=B['THREAD_PARTS']
    P.update(endl=(box('THREAD_PARTS',0),46),endr=(box('THREAD_PARTS',1),46),mark=(box('THREAD_PARTS',2),26),limit=(box('THREAD_PARTS',3),30),slot=(box('THREAD_PARTS',4),46),over=(box('THREAD_PARTS',5),46));pack('thread',P)
def curtains():
    P={}
    for k,c in enumerate(('RED','YELLOW','TEAL','PURPLE','GREEN')):
        for j,b in enumerate(B['CURTAINS_'+c]):
            n='l' if b[2]<600 else 's' if b[2]<800 else 'w';P[f'{n}{k}']=(box('CURTAINS_'+c,j),{'l':130,'s':150,'w':165}[n])
    for j,b in enumerate(B['CURTAINS_PARTS']):
        x,y,w,h=b;n=('nail' if x<800 else 'done') if y>700 else 'copper' if x<300 else 'wood' if x<1200 else 'hole';P[n]=(box('CURTAINS_PARTS',j),{'nail':26,'done':34}.get(n,40))
    pack('curtains',P)
def farms():
    P={f't{i}':(box('FARMS_TREES',i),84) for i in range(8)}
    for j,n,w in((0,'well',70),(1,'pond',96),(3,'fh',72),(4,'fv',14)):P[n]=(box('FARMS_PARTS',j),w)
    P['frame']=(Image.open(A+'FARMS_FRAME.png'),427.5)
    for i,n in enumerate(('soil0','soil1','grass','bloom')):P[n]=(tile('FARMS_TILES',i,384),0)
    pack('farms',P)
def press():
    P={}
    for i in range(9):P[f's{i}']=(box('PRESS_STAMPS',i),44);P[f'i{i}']=(box('PRESS_PRINTS',i),50)
    P['tray']=(box('PRESS_PARTS',0),126);P['lid']=(box('PRESS_PARTS',2),50);pack('press',P)
def cross():
    P={}
    for i in range(8):P[f'n{i}']=(box('CROSS_NODES',i),86)
    for i in range(6):P[f'c{i}']=(box('CROSS_CARS',i),34)
    for i,(n,w) in enumerate((('bar',50),('closed',30),('card',104),('cardon',104),('strip',372),('frame',84),('star',46))):P[n]=(box('CROSS_PARTS',i),w)
    P['road']=(Image.open(A+'CROSS_ROAD.png').crop((0,10,2560,390)),236);pack('cross',P)
for g in sys.argv[1:]:globals()[g]()
