"""Generates the MINDLAB VI start screen (index.html) from 03_APPLICATION/content/routes.json.
No dropdowns or accordions: four art doors, continue card, progress line, library section cards that
open their own page (#section/<id>), and search results shown as cards. Run: python3 -I TITAN/tools/build-hub.py"""
import json,html,pathlib
R=pathlib.Path(__file__).resolve().parents[2]
routes=json.loads((R/'03_APPLICATION/content/routes.json').read_text(encoding='utf-8'))
pz={p['id']:p for p in routes['puzzles']}
secs=[s for s in routes['sections'] if s['visibility']=='normal']
items=[{'id':i,'t':pz[i]['title'],'s':s['title']} for s in secs for i in s['puzzleIds'] if pz.get(i,{}).get('visibility')=='normal']
ar=lambda n:str(n).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
DOORS=[('./03_APPLICATION/index.html#library','مكتبة الألغاز',f'{ar(len(items))} لغزًا في {ar(len(secs))} أقسام','./04_PUZZLES/dragonwar1/045/assets/door_closed.webp'),
 ('./SEVEN_SEAS/07_LAB/seven-seas-host/index.html','البحار السبعة','سبعة بحار · ٢١ محطة','./SEVEN_SEAS/07_LAB/seven-seas-host/workshop/B03/05_ART_ASSETS/B03/boat.webp'),
 ('./NEUROGENESIS/index.html','ألعاب العقل','١٦ لعبة','./NEUROGENESIS/art/NG04/icon-256.webp'),
 ('./ATHRAN/regenesis/index.html','أسرار أَثْرَان','عهد الذاكرة المنسية · ٢٣ محطة','./ATHRAN/regenesis/art/phoenix4/ml10_23/tower_normal.webp')]
for _,_,_,img in DOORS: assert (R/img[2:]).exists(),img
doors=''.join(f'<a class="door" href="{h}"><img src="{i}" alt="" loading="eager" decoding="async"><b>{html.escape(t)}</b><span>{html.escape(sub)}</span></a>' for h,t,sub,i in DOORS)
cards=''.join(f'<a class="sec" href="./03_APPLICATION/index.html#section/{s["id"]}"><b>{html.escape(s["title"])}</b><span>{ar(sum(1 for x in items if x["s"]==s["title"]))} لغزًا</span></a>' for s in secs)
data=json.dumps(items,ensure_ascii=False)
page=f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#F4EBDB"><link rel="stylesheet" href="./02_CORE/fonts/mindlab-fonts.css"><title>MINDLAB VI — مختبر العقل</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f4ebdb;color:#4b4236;font:16px/1.55 Tajawal,system-ui,-apple-system,sans-serif;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left))}}
main{{max-width:640px;margin:auto}}header{{text-align:center;margin:8px 0 14px}}h1{{font:700 34px/1.1 Tajawal,system-ui,sans-serif;letter-spacing:2px;margin:0;color:#2f4b3f}}header p{{margin:2px 0 0;color:#6f6250}}
h2{{font-size:18px;margin:22px 0 10px}}.doors{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
.door{{display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:12px 8px 14px;border-radius:20px;background:#fff9ed;border:1px solid #d8c9ae;text-decoration:none;color:inherit;box-shadow:0 2px 6px rgba(80,60,30,.08);min-height:200px}}
.door img{{width:100%;max-width:150px;aspect-ratio:1;object-fit:contain}}.door b{{font-size:17px}}.door span{{font-size:13px;color:#766856}}
.resume{{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px;padding:12px 14px;border-radius:16px;background:#2f4b3f;color:#fff;text-decoration:none;min-height:56px}}.resume small{{opacity:.85}}
.progress{{text-align:center;color:#6f6250;font-size:14px;margin:12px 0 0}}
.secs,.results{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}.sec,.res{{display:flex;flex-direction:column;justify-content:center;min-height:64px;padding:10px;border-radius:14px;background:#fff9ed;border:1px solid #d8c9ae;text-decoration:none;color:inherit}}.sec span,.res span{{font-size:12px;color:#766856}}
input{{font:inherit;width:100%;min-height:48px;padding:10px 14px;border:1px solid #d8c9ae;background:#fff9ed;color:inherit;border-radius:14px;margin:6px 0 10px}}
a:focus-visible{{outline:3px solid #426e59;outline-offset:2px}}[hidden]{{display:none!important}}@media(max-width:350px){{.door{{min-height:170px}}.door b{{font-size:15px}}}}
</style></head><body><main><header><h1 lang="en" dir="ltr">MINDLAB VI</h1><p>مختبر العقل</p></header>
<a class="resume" id="resume" hidden href="#"><span><small>استكمل</small><br><b id="resume-title"></b></span><span aria-hidden="true">‹</span></a>
<nav class="doors" aria-label="العوالم">{doors}</nav><p class="progress" id="progress" hidden></p>
<h2>أقسام المكتبة</h2><div class="secs">{cards}</div>
<h2>ابحث عن لغز</h2><input type="search" id="search" placeholder="اكتب اسم اللغز" aria-label="ابحث عن لغز"><div class="results" id="results" role="list" aria-live="polite"></div>
</main><script>
const ITEMS={data};const ar=n=>String(n).replace(/\\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const norm=s=>s.normalize('NFKC').replace(/[\\u064B-\\u065F\\u0670\\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim();
const input=document.querySelector('#search'),out=document.querySelector('#results');
input.addEventListener('input',()=>{{const q=norm(input.value);out.replaceChildren(...(q?ITEMS.filter(i=>norm(i.t).includes(q)).slice(0,24).map(i=>{{const a=document.createElement('a');a.className='res';a.setAttribute('role','listitem');a.href='./03_APPLICATION/index.html#puzzle/'+i.id;const b=document.createElement('b');b.textContent=i.t;const s=document.createElement('span');s.textContent=i.s;a.append(b,s);return a}}):[]))}});
try{{const r=JSON.parse(localStorage.getItem('mindlab6:resume:v1')||'null'),last=r&&r.last,item=last&&ITEMS.find(i=>i.id===last.id);if(item){{const a=document.querySelector('#resume');a.href='./03_APPLICATION/index.html#puzzle/'+item.id;document.querySelector('#resume-title').textContent=item.t;a.hidden=false}}}}catch{{}}
try{{const won=JSON.parse(localStorage.getItem('mindlab6:progress:v1')||'[]');const n=Array.isArray(won)?won.filter(id=>ITEMS.some(i=>i.id===id)).length:0;if(n){{const p=document.querySelector('#progress');p.textContent='أنجزت '+ar(n)+' من '+ar(ITEMS.length)+' لغزًا في المكتبة';p.hidden=false}}}}catch{{}}
</script></body></html>'''
(R/'index.html').write_text(page,encoding='utf-8');print(len(items),len(secs),len(page))
