# حزمة الخلفيات: خلفية بهوية كل لغز. المرجع هو التركيب الحالي داخل اللعبة. الاستعمال: python3 -B bg.py
import asyncio,os,shutil,zipfile
from playwright.async_api import async_playwright
from PIL import Image
L='/home/claude/dabt/classic/lab/';O='/home/claude/work/art/out/backgrounds/'
G=[('box','box/art/bg','box',6,'الصندوق المائل','مكتب مخترع عند نافذة بحرية. فوق: النافذة يسارًا، والكتب والخزامى على الرف يمينًا. تحت: خشب الطاولة، ووعاء الكرات الزجاجية يسارًا، والخريطة والفرجار يمينًا.','القرص الدوار يغطي الوسط من y 125 إلى y 655'),
('twins','twins/art/bg','twins',6,'الغرفتان','رواق بقبوين: بيت الشمس الدافئ يسارًا، وبيت القمر الحجري يمينًا، وبينهما عمود وشعار الشمس والقمر. تحت: درج الساحة وأوراق متساقطة.','الغرفتان تغطيان y 118 إلى y 674، ويبقى هامش 28 نقطة من كل جانب'),
('manor','manor/art/bg','manor',6,'القصر المتحرك','حديقة القصر عند الغروب: زيتونة وفانوس معلق ومعبد على التل يسارًا، وسرو وبحر وبلدة يمينًا. الوسط سماء هادئة.','البيت يغطي كل العرض من y 125 تقريبًا'),
('manor_ground','manor/art/ground','manor',6,'أرض القصر','العشب أسفل البيت: مقعد حجري وخزامى يسارًا، ونافورة وفانوس وخزامى يمينًا، وممر حجري في الوسط. المقاس 1860×1680 وحافتها العليا كما في المرجع.','باب القبو يظهر فوقها عند أسفل البيت في أي عمود من الثلاثة'),
('meet_garden','meet/art/bg_garden','meet',4,'موعد عند الشق، فصل الحديقة','الحديقة نفسها حول الغرفتين: السماء فوق، وسياج ورد على الجانبين، والمقعد والنافورة تحت.','الغرفتان تغطيان y 118 إلى y 674')]
async def main():
  shutil.rmtree(O,ignore_errors=True);os.makedirs(O+'REFERENCE');T=['# خلفيات الألغاز: طلب رسم','','ركّبت خلفية لكل لغز من رسومك المعتمدة، وأعجب اتجاهها المالك إن وصلتك هذه الحزمة. المطلوب رسمها من جديد لوحة واحدة متصلة بدقتها الكاملة، بدل القص والتكبير.','','## المطلوب','','| الملف | البكسل | اللغز |','|---|---|---|']
  async with async_playwright() as pw:
    b=await pw.chromium.launch()
    for n,src,game,k,ar,desc,cover in G:
      for t in('day','night'):
        im=Image.open(L+f'{src}_{t}.webp');bg=Image.new('RGB',im.size,(120,140,90) if t=='day' else (60,64,60));bg.paste(im,(0,0),im if im.mode=='RGBA' else None);bg.resize((930,round(930*im.height/im.width))).save(O+f'REFERENCE/{n}_{t}.jpg',quality=88);T.append(f"| {n}_{t}.png | 1860×{1680 if 'ground' in n else 3300} | {ar} |")
        if 'ground' in n:continue
        c=await b.new_context(viewport={'width':430,'height':932},color_scheme='light' if t=='day' else 'dark',device_scale_factor=2);p=await c.new_page();await p.goto(f'http://127.0.0.1:8773/{game}/index.html');await p.wait_for_function('window.__lab');await p.evaluate(f"()=>{{const L=__lab,R=L.D.rules,st=L.D.stages[{k}];L.open({k},{{s:R.fresh(st),log:[1],tags:[]}});document.querySelector('.say').style.display='none'}}");await p.wait_for_timeout(700);await p.screenshot(path='/tmp/x.png');Image.open('/tmp/x.png').convert('RGB').save(O+f'REFERENCE/{n}_{t}_in_game.jpg',quality=88);await c.close()
  T+=['','## المشاهد','']+[f'- **{ar}:** {d} {c}.' for _,_,_,_,ar,d,c in G]
  T+=['','## القواعد','','- كل لوحة 620×1100 نقطة بثلاثة أضعاف. شاشة الجوال هي العرض من x 95 إلى x 525 نقطة، والباقي امتداد طبيعي للشاشات العريضة. نقطة الصفر في اللعبة عند x 95 وy 84.','- الأماكن والعناصر كما في REFERENCE، والوصل بينها رسم متصل بلا قص ولا ضباب.','- شريط العنوان أعلى الشاشة وشريط الأزرار أسفلها فوق الرسم، فلا تضع تحتهما وجهًا ولا عنصرًا مهمًا.','- بلا لوح ولا قطع ولا نص ولا أرقام ولا أشخاص.','- النهار والليل بالهندسة نفسها تمامًا، ويختلف الضوء فقط.','- الهوية المائية المعتمدة نفسها، بخطوط رفيعة وورق محبب.','','## الترتيب','','1. ارسم box_day وحده واعرضه للموافقة.','2. بعد الموافقة ارسم بقية النهار، ثم الليل.','3. ركّب كل خلفية تحت لقطة اللعب وتأكد أن الأطراف تظهر.']
  open(O+'REQUEST_AR.md','w',encoding='utf-8').write('\n'.join(T).replace('، وأعجب اتجاهها المالك إن وصلتك هذه الحزمة','')+'\n')
  with zipfile.ZipFile('/home/claude/work/art/out/ART_REQUEST_BACKGROUNDS.zip','w',zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(O):
      for f in sorted(fs):z.write(os.path.join(r,f),'ART_REQUEST_BACKGROUNDS/'+os.path.relpath(os.path.join(r,f),O))
asyncio.run(main())
