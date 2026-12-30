import os,json,shutil,colorsys
import numpy as np
from PIL import Image
S='/home/claude/r36/';O='/home/claude/six/beta/'
def op(n):
    p=S+n+'_v2.png';return Image.open(p if os.path.exists(p) else S+n+'.png')
sheets={}
def crop(n,r):
    if n not in sheets:
        i=op(n).convert('RGBA')
        a=np.array(i);al=a[...,3];al[al<26]=0;a[...,3]=al;i=Image.fromarray(a);sheets[n]=i   # the haze round the pieces goes
    # the painter's places may differ by a few points from the old ones: the piece itself says where it ends
    x,y,w,h=r
    if n!='PEOPLE':
        X=max(0,x-12);Y=max(0,y-12);a=np.array(sheets[n].crop((X,Y,x+w+12,y+h+12)))[...,3]>60
        c=np.where(a.any(0))[0];q=np.where(a.any(1))[0];x,y,w,h=X+int(c[0]),Y+int(q[0]),int(c[-1]-c[0]+1),int(q[-1]-q[0]+1)
    return sheets[n].crop((x,y,x+w,y+h))
def hue(im,H,sat=1,val=1):
    a=np.array(im).astype(float)/255;r,g,b=a[...,0],a[...,1],a[...,2];mx=a[...,:3].max(2);mn=a[...,:3].min(2);d=mx-mn;blue=(b==mx)&(d>.12)&(b>r*1.12)
    s=np.where(mx>0,d/np.maximum(mx,1e-6),0)*sat;v=np.clip(mx*val,0,1);s=np.clip(s,0,1);h6=H*6;i=int(h6)%6;f=h6-int(h6);p=v*(1-s);q=v*(1-f*s);t=v*(1-(1-f)*s);c=[(v,t,p),(q,v,p),(p,v,t),(p,q,v),(t,p,v),(v,p,q)][i]
    for k in range(3):a[...,k]=np.where(blue,c[k],a[...,k])
    return Image.fromarray((a*255).round().astype('uint8'),'RGBA')
def wall(i):return i.crop((34,0,i.width-34,i.height)) # TEMP: the flat strip at both ends of a wall
def ink(i): # TEMP: a full red flower out of the thin ring
    from scipy import ndimage as N
    a=np.array(i);m=N.binary_fill_holes(N.binary_closing(np.pad(a[...,3]>90,4),iterations=3))[4:-4,4:-4];H,W=m.shape;y,x=np.mgrid[:H,:W]
    d=np.hypot(x-W/2,y-H/2)/(W/2);t=np.arctan2(y-H/2,x-W/2);gap=np.abs(((t-np.pi/2)/(np.pi/3)+.5)%1-0)*1.;g=np.minimum(gap,1-gap)*np.pi/3*d*W/2
    al=N.gaussian_filter((m&(d>.23)&(g>5)).astype(float),1.6);n=N.gaussian_filter(np.random.default_rng(3).normal(size=(H,W)),1.4)*24;o=np.zeros((H,W,4))
    for k,v in enumerate((205,48,38)):o[...,k]=np.clip(v+n+(1-d)*10,0,255)
    o[...,3]=al*245;return Image.fromarray(o.astype('uint8'),'RGBA')
ONLY=__import__('sys').argv[1:]
def make(id,P,bgs):
    if ONLY and id not in ONLY:return
    A=O+id+'/art/';shutil.rmtree(O+id+'/art',ignore_errors=True);os.makedirs(A)
    items=[]
    for n,(sheet,r,w,*f) in P.items():
        i=crop(sheet,r)
        if f:i=f[0](i)
        W=round(w*3);H=round(i.height*W/i.width);items.append((n,i.resize((W,H),Image.LANCZOS)))
    items.sort(key=lambda t:-t[1].height);x=y=h=0;M={};W=1500
    for n,i in items:
        if x+i.width>W:x=0;y+=h+4;h=0
        M[n]=[x,y,i.width,i.height];x+=i.width+4;h=max(h,i.height)
    sheet=Image.new('RGBA',(W,y+h))
    for n,i in items:sheet.paste(i,tuple(M[n][:2]))
    sheet.save(A+'pieces.webp',quality=84,method=5)
    open(O+id+'/pieces.js','w').write('export default '+json.dumps(M)+';\n')
    for name,src in bgs.items():
        i=op(src).convert('RGB').crop((285,0,1575,2796));i.save(A+name+'.webp',quality=64 if id=='cross' else 78,method=6)
    c=op('COVER_'+id.upper()).convert('RGB').resize((1056,800),Image.LANCZOS);c.save(A+'cover.webp',quality=80)
    op('COVER_'+id.upper()+'_N').convert('RGB').resize((1056,800),Image.LANCZOS).save(A+'cover-n.webp',quality=80)
    os.makedirs('/home/claude/six/pic',exist_ok=True)
    for q,s in(('',''),('-n','-n')):Image.open(A+f'cover{s}.webp').resize((720,545),Image.LANCZOS).save(f'/home/claude/six/pic/{id}{q}.webp',quality=80)
    d=O+id+'/sfx';shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    for f in ('dull','hit','scrape','click'):shutil.copy('/home/claude/seven/beta/cross/sfx/'+f+'.mp3',d)
    if id=='taxi':shutil.copy('/home/claude/seven/beta/taxi/sfx/car.mp3',d)
    print(id,sheet.size,sum(os.path.getsize(os.path.join(p,f)) for p,_,fs in os.walk(O+id) for f in fs)//1024,'KB')
bg=lambda n:{'bg_day':n+'_BG','bg_night':n+'_BG_N'}
# R36. Two pieces wait for their repair by the painter: the walls of the town and the print of the press (see TEMP)
T={f'p{i}':('PEOPLE',r,40) for i,r in enumerate(((89,103,373,747),(640,102,379,749),(1191,140,379,711),(1760,104,344,747),(2250,196,468,655)))}
for i,r in enumerate(((187,98,210,210),(716,98,210,210),(1262,135,218,218),(1815,98,210,210),(2350,190,215,215))):T[f'f{i}']=('PEOPLE',r,30)
for i,(a,b) in enumerate((((31,143,489,627),(31,1043,489,627)),((622,130,412,640),(622,1030,412,640)),((1136,185,488,585),(1136,1086,488,584)),((1726,131,411,639),(1726,1030,411,640)),((2240,245,488,525),(2239,1147,489,523)))):T[f'h{i}']=('HOUSES',a,56);T[f'o{i}']=('HOUSES',b,56)
for i,r in enumerate(((102,168,539,676),(775,327,536,517),(1469,324,495,520),(2119,510,537,335),(72,932,600,780),(744,1152,600,560),(1416,1152,600,560),(2088,1030,600,682))):T[f'b{i}']=('TOWN_BLOCKS',r,74)+((wall,) if i>3 else ())
T.update(gh=('ROAD_ITEMS',(76,41,597,237),72),gv=('ROAD_ITEMS',(1398,43,184,793),20),gl=('ROAD_ITEMS',(736,42,63,236),8),gr=('ROAD_ITEMS',(1271,42,63,236),8),gt=('ROAD_ITEMS',(1647,42,185,116),20),gb=('ROAD_ITEMS',(1648,722,183,116),20),pave=('ROAD_ITEMS',(75,940,600,800),84),fuel=('SHARED_ITEMS',(1640,190,900,150),220),seat=('SHARED_ITEMS',(2330,605,220,220),36),cs=('TAXI_CARS',(97,172,999,648),64),cf=('TAXI_CARS',(1195,171,678,649),46),cb=('TAXI_CARS',(1973,171,687,649),46))
T={k:v for k,v in T.items() if not (k[0] in 'bho' and k[1:].isdigit()) and k!='pave'}
NEW={'s':(20,40,1120,760),'f':(1150,40,760,760),'b':(1930,40,810,760),'d':(60,830,1300,960),'u':(1410,830,1300,960)}
q=66/crop('TAXI_CAR',NEW['s']).width
for v,r in NEW.items():T['c'+v]=('TAXI_CAR',r,crop('TAXI_CAR',r).width*q*{'s':1,'f':1.15,'b':1.15}.get(v,1.04))
make('taxi',T,{'bg_day':'TAXI_BIG_1','bg_night':'TAXI_BIG_1_N'})
G=dict(plankh=('GATES_ITEMS',(2080,901,270,169),46),plankv=('GATES_ITEMS',(1410,971,130,298),24),loose=('GATES_ITEMS',(2431,770,199,300),30),rocks=('GATES_ITEMS',(2073,351,254,218),30),star=('GATES_ITEMS',(61,1190,338,300),66),round=('GATES_ITEMS',(491,1190,339,300),66),trough=('GATES_ITEMS',(961,1491,218,138),40),box=('GATES_ITEMS',(2440,1212,200,298),48),kerb=('GATES_ITEMS',(1080,80,700,50),140),soil=('GATES_ITEMS',(1080,410,400,400),110),postt=('GATES_ITEMS',(1150,971,129,58),24),postb=('GATES_ITEMS',(1151,1210,128,60),24),postl=('GATES_ITEMS',(1640,901,45,128),9),postr=('GATES_ITEMS',(1865,901,45,129),9),foam=('GATES_ITEMS',(1810,1400,169,169),40))
for i,r in enumerate(((31,143,489,627),(622,130,412,640),(1136,185,488,585),(1726,131,411,639),(2240,245,488,525))):G[f'h{i}']=('HOUSES',r,46)
make('gates',G,bg('GATES'))
make('press',dict(bed=('PRESS_ITEMS',(75,85,700,698),200),q0=('PRESS_ITEMS',(851,101,398,398),66),q1=('PRESS_ITEMS',(1311,100,398,399),66),q2=('PRESS_ITEMS',(1770,101,400,399),66),ink=('PRESS_INK',(90,85,420,430),52),ink2=('PRESS_INK',(690,85,420,430),52),ring=('PRESS_ITEMS',(851,591,368,369),58),gold=('PRESS_ITEMS',(1291,591,368,369),58),box=('PRESS_ITEMS',(1730,591,379,379),90),m2=('PRESS_ITEMS',(76,1100,399,430),130),m3=('PRESS_ITEMS',(650,1100,399,430),130),m0=('PRESS_ITEMS',(1225,1100,400,430),130),m1=('PRESS_ITEMS',(1800,1100,400,430),130)),bg('PRESS'))
make('farms',dict(soil=('FARMS_ITEMS',(60,55,699,694),220),high=('FARMS_ITEMS',(820,57,519,513),160),wet=('FARMS_ITEMS',(1401,57,519,515),160),dry=('FARMS_ITEMS',(1982,56,514,514),160),t0=('FARMS_ITEMS',(61,815,338,420),52),t1=('FARMS_ITEMS',(461,817,338,416),52),t2=('FARMS_ITEMS',(860,815,360,418),52),t3=('FARMS_ITEMS',(1280,815,360,420),52),dead=('FARMS_ITEMS',(1700,815,320,418),48),up=('FARMS_ITEMS',(60,1295,400,439),60),low=('FARMS_ITEMS',(521,1297,398,436),60),sd=('FARMS_ITEMS',(981,1296,149,209),24),sr=('FARMS_ITEMS',(1190,1296,229,139),34),drop=('FARMS_ITEMS',(1481,1296,149,188),20)),bg('FARMS'))
make('thread',dict(loom=('THREAD_ITEMS',(62,60,895,898),240),S=('THREAD_ITEMS',(1020,60,440,548),46),M=('THREAD_ITEMS',(1520,60,439,550),46),D=('THREAD_ITEMS',(2020,60,438,549),46),P=('THREAD_ITEMS',(1020,670,440,550),46),O=('THREAD_ITEMS',(1520,671,440,548),46),back=('THREAD_ITEMS',(2020,671,440,618),46),fr=('THREAD_ITEMS',(60,1021,100,617),9),fl=('THREAD_ITEMS',(220,1021,100,619),9),cross=('THREAD_ITEMS',(2520,740,140,140),15),pin=('THREAD_ITEMS',(380,1021,129,619),16),tied=('THREAD_ITEMS',(570,1021,130,619),16),open=('THREAD_ITEMS',(760,1021,199,617),24),shut=('THREAD_ITEMS',(2521,60,199,620),24)),bg('THREAD'))
# crossing R36: the new cars and signs when their sheets are here, else the old cars on the new ground
import sys
new=all(os.path.exists(S+n+'.png') for n in('CROSS_CARS_A','CROSS_CARS_B','CROSS_ITEMS'))
C={}
if new:
    for k,(sh,c) in {0:('CROSS_CARS_A',0),1:('CROSS_CARS_A',1),2:('CROSS_CARS_A',2),3:('CROSS_CARS_B',0),5:('CROSS_CARS_B',1)}.items():
        for n,r,q in(('s',0,.0785),('f',1,.104),('b',2,.104)):
            box=(c*920+20,r*600+20,880,540);i=crop(sh,(max(12,box[0]),max(12,box[1]),box[2],box[3]));C[f'{n}{k}']=(sh,(max(12,box[0]),max(12,box[1]),box[2],box[3]),i.width*q)
    for n,r,w in(('board',(60,60,900,240),150),('panel',(1060,60,1200,240),150),('on',(60,400,220,220),24),('next',(380,400,220,220),24),('off',(700,400,220,220),24),('arrow',(1060,400,240,240),26),('ground',(60,740,600,600),120),('bar',(800,740,500,180),60)):C[n]=('CROSS_ITEMS',r,w)
else:
    S0,S='/home/claude/r36/','/home/claude/r35/'
    red=lambda i:hue(i,.005,1.15,1.15);grn=lambda i:hue(i,.27,1.0,.86);rose=lambda i:hue(i,.9,1.0,.95)
    for k,(sh,sd,fr,bk,f) in {0:('CROSS_CARS_A',(629,241,399,300),(684,841,289,300),(683,1441,290,300),red),1:('CROSS_CARS_B',(60,186,432,350),(114,785,323,353),(114,1384,324,353),grn),2:('CROSS_CARS_B',(581,161,492,376),(668,760,319,378),(668,1359,319,379),None),3:('CROSS_CARS_B',(2239,166,491,370),(2319,765,329,372),(2319,1365,330,372),None),5:('CROSS_CARS_B',(581,161,492,376),(668,760,319,378),(668,1359,319,379),rose)}.items():
        for n,r,w in(('s',sd,60),('f',fr,46),('b',bk,46)):C[f'{n}{k}']=(sh,r,w)+((f,) if f else ())
    crop('CROSS_CARS_A',(629,241,399,300));crop('CROSS_CARS_B',(60,186,432,350))
    S=S0
for n,r,w in(('s',(97,172,999,648),60),('f',(1195,171,678,649),46),('b',(1973,171,687,649),46)):C[n+'4']=('TAXI_CARS',r,w)
NEW={'s':(20,40,1120,760),'f':(1150,40,760,760),'b':(1930,40,810,760),'d':(60,830,1300,960),'u':(1410,830,1300,960)} # R40: five views of one car on a sheet
def five(C,k,sh,w,name=lambda v,k:f'{v}{k}'):
    q=w/crop(sh,NEW['s']).width
    for v,r in NEW.items():C[name(v,k)]=(sh,r,crop(sh,r).width*q*{'s':1,'f':1.2,'b':1.2}.get(v,1.04))
five(C,0,'CROSS_CAR_RED',62)
if not new:C['plaque']=('SHARED_ITEMS',(421,1201,419,258),74)
make('cross',C,{'bg_day':'CROSS_ART_D','bg_night':'CROSS_ART_D_N','bg2_day':'CROSS_BG_2_v2','bg2_night':'CROSS_BG_2_N_v2'})
for d in():shutil.rmtree(O+'turns/'+d,ignore_errors=True);shutil.copytree(O+'cross/'+d,O+'turns/'+d)
for q in('','-n'):shutil.copy(f'/home/claude/six/pic/cross{q}.webp',f'/home/claude/six/pic/turns{q}.webp')
print('crossing with','the new cars' if new else 'the OLD cars')
