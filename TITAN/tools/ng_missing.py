"""NEUROGENESIS FINAL — production requests (PHOENIX III) and MISSING_ASSETS.md from the audit."""
import json
m=json.load(open('NEUROGENESIS_FINAL/GAMES_MATRIX.json'))['games'];a=json.load(open('NEUROGENESIS_FINAL/ASSET_AUDIT.json'))['games']
reqs=[]
for g,x in sorted(m.items()):
    t=x['title']
    reqs.append({'assetId':f'{g}/cover','game':g,'type':'cover','description':f'غلاف «{t}»: مشهد رئيسي من عالم اللعبة، حبر وألوان مائية، خلفية بيج هادئة، بلا نص داخل الصورة','size':'1024×1536 (2:3)','states':['default'],'transparent':False,'references':[f'NEUROGENESIS/art/{g}/ (لوحة اللعبة وقطعها)'],'engineBinding':'بطاقة اللعبة في قائمة ألعاب العقل؛ لا يؤثر على القواعد','file':'cover.png','folder':f'NG_ART_R02/{g}/art/'})
    reqs.append({'assetId':f'{g}/icon','game':g,'type':'icon','description':f'أيقونة «{t}»: عنصر واحد مميز من اللعبة، حدود مرسومة، مقروء على 48px','size':'1024×1024 (1:1)','states':['default'],'transparent':True,'references':[f'NEUROGENESIS/art/{g}/'],'engineBinding':'قائمة الألعاب والتنقل','file':'icon.png','folder':f'NG_ART_R02/{g}/art/'})
S=[('select','اختيار قطعة','0.08–0.15s','نقرة خشبية ناعمة'),('move','انتقال قطعة','0.2–0.4s','انزلاق ورق أو خشب خفيف'),('round-start','بدء الجولة','0.4–0.7s','نغمة افتتاح هادئة'),('round-end','نهاية الجولة','0.6–1.0s','نغمة إغلاق محايدة'),('correct','إجابة صحيحة','0.3–0.6s','جرس صغير دافئ'),('wrong','إجابة غير صحيحة','0.3–0.5s','نغمة منخفضة غير مزعجة')]
for k,n,d,c in S:
    reqs.append({'assetId':f'NG/sfx/{k}','game':'ALL','type':'sound','description':f'مؤثر «{n}»: {c}؛ مرخص ومعروف المصدر','size':f'{d}, mono, 48kHz, -16 LUFS','format':'WAV مصدر + OGG/M4A للعرض','transparent':None,'references':['02_CORE/audio.js'],'engineBinding':'خارج نوافذ القياس الموقوتة فقط؛ لا صوت يكشف الإجابة؛ يحترم الكتم؛ NG13 يحتفظ بنغماته البحثية','file':f'{k}.wav','folder':'NG_AUDIO_R01/sfx/'})
D=[{'game':'NG15','decision':'ربط أشكال الإشارة الثلاثة (ثماني أحمر، دائري أخضر، مثلث كهرماني) بحالتي المحرك الهدف (★) والمشتت (◆)، والمحايد للحالة 0','why':'MANIFEST لا يحدد أي شكل للهدف؛ التخمين قد يقلب الهدف والمشتت'},
   {'game':'NG17','decision':'ربط لوحات القواعد (almond/scallop/hatch/dots) بتسميات المحرك (دائرة/معيّن، مستقيمة/متموجة)','why':'لا ربط صريح في MANIFEST'},
   {'game':'NG06','decision':'ربط الرسائل الست والوجهات الثلاث بقيم المحرك واستجاباته (زوجي/فردي/تذكرت)','why':'لا ربط صريح في MANIFEST'}]
json.dump({'schemaVersion':1,'to':'PHOENIX III','requests':reqs,'ownerDecisions':D},open('NEUROGENESIS_FINAL/PRODUCTION_REQUESTS.json','w'),ensure_ascii=False,indent=1)
L=['# NEUROGENESIS FINAL — الأصول الناقصة وطلبات الإنتاج','','المصدر الآلي `NEUROGENESIS_FINAL/PRODUCTION_REQUESTS.json`: 38 طلبًا (16 غلافًا و16 أيقونة و6 مؤثرات)، لكل طلب المعرّف واللعبة والنوع والوصف والمقاس والحالات والشفافية والمراجع وشرط الربط واسم الملف والمجلد. يُسلَّم إلى PHOENIX III.','',
'## 1. الأغلفة: 16 من 16 ناقصة','تصحيح لتقرير RC4: أصلا NG04 وNG07 المسميان «cover» في MANIFEST طبقتا حجب (غطاء قماشي للقصر، وغطاء للخريطة). صارا مربوطين بمرحلة الحجب في اللعبتين، وليسا غلافين للبطاقة.','',
'## 2. الأيقونات: 16 من 16 ناقصة','المقاس 1024×1024 بخلفية شفافة، ومقروءة على 48px.','',
'## 3. المؤثرات الصوتية: 6 أحداث مشتركة','لا توجد صوتيات في أي حزمة، ولا تُعد مكتملة. لم يُربط أي حدث صوتي فارغ بالألعاب.','','| الحدث | المدة | الطابع |','|---|---|---|']+[f'| {k} ({n}) | {d} | {c} |' for k,n,d,c in S]+['',
'## 4. قرارات مطلوبة من المالك (تمنع الربط الآن)']+[f"- **{x['game']}:** {x['decision']}. السبب: {x['why']}." for x in D]+['',
'## 5. أصول موجودة بلا حالة مقابلة في المحرك (ليست ناقصة، ولا تُعد مدمجة)',
'- NG08: بلاطات الطرق، لأن شبكة المدينة بلا هندسة طرق.',
'- NG09: أوجه الطي، لأن المحرك يرسم شبكات الثقوب.',
'- NG15: البلاطات المنحنية وحالات المركبة يسار/يمين/فرامل، لأن المسارات الثلاثة مستقيمة.',
'- NG22: الحافظات الزخرفية ومصباح الإضاءة المنخفضة وغير المتاح.',
'- NG25: الأحداث محجوزة، والموارد الأربعة غير موجودة في المحرك.',
'- السبب لكل أصل في `ASSET_AUDIT.json`.','',
'## 6. محجوز بحسب MANIFEST','- NG03 المعرّفات 16–23، وNG04 المقتنيات بلا معرّف بحثي، وNG06 الأختام 4–7، وNG10 الزخارف 11–17 والقاعدة 5، وNG17 النسيج 2 والنسخة الفاتحة.']
open('NEUROGENESIS_FINAL/MISSING_ASSETS.md','w').write('\n'.join(L)+'\n');print(len(reqs))
