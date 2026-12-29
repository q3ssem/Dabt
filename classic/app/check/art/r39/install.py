# يركّب لوحات R39 (الفصول 7–12): الصور بعرض 1240، ومواضع الوجوه والأدوات في show.mjs، وتوزيع الجمل في home/plates.mjs. الأرقام ببكسل لوحة جبتي (1400×2100).
# python3 check/art/r39/install.py <الوارد>     لوحة أُعيدت باسم ‎-v2 تُقدَّم على الأولى
import sys,re,json,os;from pathlib import Path;from PIL import Image,ImageFilter
I=sys.argv[1];G=Path('games/rift/parts');q=lambda p:p and [round(p[0]*1.12),round(p[1]*1.12)]
FACE={'C07_A1':((385,440),(1030,390)),'C07_A2':((590,540),(840,510)),'C07_A3':((700,440),None),'C07_B1':((270,460),(1130,440)),'C07_B2':((480,380),(1050,380)),'C07_B3':((430,590),(1000,570)),'C07_B4':((430,600),(1020,600)),
'C08_A1':((450,400),(925,390)),'C08_A2':(None,(430,450)),'C08_A3':((430,370),(940,350)),'C08_B1':((350,460),(980,430)),'C08_B2':((320,390),(1010,760)),'C08_B3':((400,370),(960,350)),
'C09_A1':((690,480),None),'C09_A2':((390,310),(980,300)),'C09_A3':((470,510),(960,500)),'C09_B1':((430,500),(1010,470)),'C09_B2':((340,350),(1050,340)),'C09_B3':((710,370),None),
'C10_A1':((420,290),(930,720)),'C10_A2':(None,(560,230)),'C10_A3':(None,(620,570)),'C10_A4':((750,480),None),'C10_B1':((440,390),(950,370)),'C10_B2':((640,530),None),'C10_B3':((330,460),(1080,430)),
'C11_A1':((600,700),(740,700)),'C11_A2':((450,490),(1000,500)),'C11_A3':((340,350),(990,330)),'C11_B1':((480,380),(960,360)),'C11_B2':((500,480),(930,470)),'C11_B3':(None,(620,380)),'C11_B4':((520,420),(880,400)),'C11_B5':((515,365),(860,340)),
'C12_A1':((500,310),(890,290)),'C12_A2':((370,410),(980,400)),'C12_A3':((620,560),None),'C12_A4':((340,350),(1050,310)),'C12_B1':((350,540),(1080,530)),'C12_B2':((520,480),(910,430)),'C12_B3':((540,360),(700,520)),'C12_B4':((450,500),(1010,510)),'C12_B5':((450,470),(970,480))}
# cut: أين تنقطع الأرض تحت من رُسم نصفه، فتقترب الكاميرا حتى يغطيها صندوق الكلام
CUT={'C08_A2':1225,'C09_B3':1236,'C12_A3':1190,'C12_B3':1325}
ONE={'C07_A1':('clock',(700,400)),'C07_B3':('candle',(690,745)),'C08_B3':('seek',(612,485)),'C09_A1':('thread',(960,700),(1215,715)),'C09_B2':('thread',(690,660)),'C10_A3':('tape',(700,1010)),'C10_B1':('chest',(980,960),(405,1000)),
'C11_A3':('photoL',(372,545),(880,520)),'C11_B2':('camera',(712,720)),'C12_A4':('chest',(822,890),(790,1120)),'C12_B1':('hands',(695,790)),'C12_B4':('clock',(700,340))}
def clean(k,i):
    # بقية كمّين مقصوصين أسفل C11_A1-v2: تُغطّى بخشب الطاولة الذي بجانبها
    if k=='C11_A1':
        for x0,x1,d in ((0,190,200),(1200,1400,-210)):
            m=Image.new('L',(x1-x0,250),255);m.paste(0,(0,0,x1-x0,6));z=ImageFilter.GaussianBlur(7);m=Image.new('L',(x1-x0+40,250),0);m.paste(255,(20 if x0 else 0,8,x1-x0+(40 if x0 else 20),236));m=m.filter(z);a=x0-20 if x0 else 0;i.paste(i.crop((a+d,1490,a+d+m.width,1740)),(a,1490),m)
    return i
for k in FACE:
    f=next(p for p in (f'{I}/{k}-v2.png',f'{I}/{k}.png') if os.path.exists(p));clean(k,Image.open(f).convert('RGB')).resize((1240,1860),Image.LANCZOS).save(G/f'show/art/{k.lower()}.webp',quality=68,method=6)
F=G/'show/show.mjs';s=re.sub(r'  /\* R39 \*/.*?/\* / \*/\n','',F.read_text(),flags=re.S);J=json.dumps
A=', '.join(f"{k.lower()}: "+(lambda a:f"{{ ...{a}, cut: {round(CUT[k]*1.12)} }}" if k in CUT else a)(f"at({J(q(l))}, {J(q(f))})") for k,(l,f) in FACE.items());B=', '.join(f"{k.lower()}: {{ {v[0]}: {J([q(x) for x in v[1:]] if len(v)>2 else q(v[1]))} }}" for k,v in ONE.items())
F.write_text(s.replace('const SHOW = {\n','const SHOW = {\n  /* R39 */ '+A+', /* / */\n',1).replace('const ON = {\n','const ON = {\n  /* R39 */ '+B+', /* / */\n',1))
src=(Path(__file__).parent/'order.py').read_text();ns={};exec(src[src.index('P={7:'):src.index('def card')],ns);P=ns['P']
D=lambda c,s:(lambda L:f"{{ paint: {{ id: '{L[0][1]}' }}, plates: ["+', '.join(f"[{n}, {{ id: '{i}' }}]" for n,i in L)+'] }')([(p[1],f"c{c:02d}_{p[0].lower()}") for p in P[c][2] if p[0][0]==s])
F=G/'home/plates.mjs';s=re.sub(r",?\n  /\* R39 \*/.*",'\n};\n',F.read_text(),flags=re.S);F.write_text(s.rstrip()[:-2].rstrip().rstrip(',')+',\n  /* R39 */\n'+',\n'.join(f"  {c}: [{D(c,'A')}, {D(c,'B')}]" for c in P)+'\n};\n')
