# يركّب لوحات R38: الصور بعرض 1240، ومواضع الوجوه والأدوات في show.mjs، وتوزيع الجمل في home/plates.mjs. الأرقام ببكسل لوحة جبتي (1400) قبل الإصلاح.
# python3 check/art/r38/install.py <الوارد> <المُصلح>
import sys,re,json,os;from pathlib import Path;from PIL import Image
I,O=sys.argv[1:3];G=Path('games/rift/parts');sys.path.insert(0,str(Path(__file__).parent));from unstretch import FIX
T={}
for k,(l,a,r,b,y0) in FIX.items():w=round(l*a)+r-l+round((1400-r)*b);T[k]=(l-round(l*a),y0,1400/w)
def q(k,p):
    if not p:return None
    dx,dy,z=T.get(k,(0,0,1));return [round((p[0]-dx)*z*1.12),round((p[1]-dy)*z*1.12)]
FACE={'C02_A1':((865,340),None),'C02_A2':(None,(750,440)),'C02_A3':((345,400),(1010,400)),'C02_B1':((680,420),None),'C02_B2':(None,(720,440)),'C02_B3':((420,470),(940,430)),
'C03_A1':((555,520),(960,520)),'C03_A2':(None,(640,480)),'C03_A3':((800,390),None),'C03_B1':((545,500),(970,490)),'C03_B2':((470,400),(970,460)),'C03_B3':((540,500),(850,500)),
'C04_A1':((430,620),(1100,600)),'C04_A2':((590,660),(800,650)),'C04_A3':((420,500),(1030,490)),'C04_B1':((525,490),(910,500)),'C04_B2':((560,590),(1130,450)),'C04_B3':((420,350),(980,350)),
'C05_A1':((760,520),None),'C05_A2':((455,500),(925,520)),'C05_A3':((740,530),None),'C05_B1':((760,490),None),'C05_B2':((450,340),(925,320)),'C05_B3':((440,390),(900,400)),
'C06_A1':((500,490),(930,500)),'C06_A2':((560,520),(1030,530)),'C06_A3':((840,560),None),'C06_B1':((520,520),(890,530)),'C06_B2':((240,390),(1000,380)),'C06_B3':((560,370),(1000,330))}
ONE={'C02_A3':('door',(660,620)),'C02_B1':('flower',(390,640),(1065,790)),'C03_A2':('reel',(935,845)),'C03_B1':('reel',(907,855)),'C04_A1':('mirror',(755,725)),'C04_B1':('photoR',(1010,1010),(710,1010)),
'C05_A2':('paper',(845,1070)),'C05_B1':('paper',(700,1020)),'C06_A1':('book',(520,960)),'C06_B2':('book',(627,585),(1030,640))}
for k in FACE:
    f=f'{O}/{k}.png' if os.path.exists(f'{O}/{k}.png') else f'{I}/{k}.png';Image.open(f).convert('RGB').resize((1240,1860),Image.LANCZOS).save(G/f'show/art/{k.lower()}.webp',quality=68,method=6)
F=G/'show/show.mjs';s=F.read_text();s=re.sub(r'  /\* R38 \*/.*?/\* / \*/\n','',s,flags=re.S)
A=', '.join(f"{k.lower()}: at({json.dumps(q(k,l))}, {json.dumps(q(k,f))})" for k,(l,f) in FACE.items())
B=', '.join(f"{k.lower()}: {{ {v[0]}: {json.dumps([q(k,x) for x in v[1:]] if len(v)>2 else q(k,v[1]))} }}" for k,v in ONE.items())
s=s.replace('const SHOW = {\n','const SHOW = {\n  /* R38 */ '+A+', /* / */\n',1).replace('const ON = {\n','const ON = {\n  /* R38 */ '+B+', /* / */\n',1);F.write_text(s)
src=(Path(__file__).parent/'order.py').read_text();ns={};exec(src[src.index('P={2:'):src.index('def card')],ns);P=ns['P']
row=lambda L:'['+', '.join(f"[{n}, {{ id: '{i}' }}]" for n,i in L)+']';D=lambda L:f"{{ paint: {{ id: '{L[0][1]}' }}, plates: {row(L)} }}"
one={'before':[(0,'c01_a1'),(2,'c01_a2'),(4,'c01_a3')],'after':[(0,'c01_b1'),(2,'c01_b2'),(3,'c01_b3')]};pl=lambda c,s:[(p[1],f"c{c:02d}_{p[0].lower()}") for p in P[c][2] if p[0][0]==s]
(G/'home/plates.mjs').write_text("// ينشئه check/art/r38/install.py: لوحات الفصول 1–6 من حوارها. plates: [أول جملة، اللوحة]. open بداية القصة\nexport const PLATES = {\n  open: { L: "+D([(0,'open_1')])+", F: "+D([(0,'open_2'),(1,'open_3')])+", all: "+D([(0,'open_1'),(1,'open_2'),(2,'open_3')])+" },\n"+',\n'.join(f"  {c}: [{D(one['before'] if c==1 else pl(c,'A'))}, {D(one['after'] if c==1 else pl(c,'B'))}]" for c in range(1,7))+'\n};\n')
