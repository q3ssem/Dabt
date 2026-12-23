import asyncio,base64,csv,io,os,shutil,json,zipfile
from playwright.async_api import async_playwright
from PIL import Image
from data import D,cen,CEN,rect,circ,line,path,doorp
OUT='/home/claude/work/art/out/';import sys
ORDER=sys.argv[1:] or ['manor','cube','twins','seals','box','gears','meet']
V={'meet':[(rect(40,130,350,250),'بيت ليان: \u2066x 40–390, y 130–380\u2069',215,122),(rect(40,412,350,250),'بيت فادي: \u2066x 40–390, y 412–662\u2069',215,680)], # رسم فوق دليل المواضع بإحداثيات اللعبة: (svg, تسمية, x, y)
'gears':[(rect(20,128,390,510),'الباب: \u2066x 20–410, y 128–638\u2069',215,300),(rect(6,114,418,538,'h'),'إطار الخزنة: \u2066x 6–424, y 114–652\u2069',215,108),(rect(14,657,402,116),'درج التروس: \u2066x 14–416, y 657–773\u2069',215,672),(''.join(rect(x,y-9,28,18,'h') for x in(0,402) for y in(220,383,546)),'المزاليج: y 220 و383 و546',215,400)],
'manor':[(rect(38,212,354,424),'غرف بيت 4 طبقات: \u2066x 38–392, y 212–636\u2069',215,205),(rect(12,122,406,528,'h'),'هيكل house4: أعلى الصورة y = 122',215,118),(line(-95,650,525,650,s='h'),'ground: حافتها العليا y = 650 (وفي بيت 3 طبقات 585)',215,672)],
'cube':[(rect(23,128,384,591.4),'البلاط 6×11: \u2066x 23–407, y 128–719\u2069. الخانة 64×53.76',215,121)],
'twins':[(rect(28,118,374,274),'room_a: \u2066x 28–402, y 118–392\u2069',215,110),(rect(28,400,374,274),'room_b: \u2066x 28–402, y 400–674\u2069',215,694)],
'seals':[(path(doorp),'فتحة الباب واللوح: \u2066x 22–408, y 128–682\u2069',215,120)]+[(circ(round(cen(i)[0],1),round(cen(i)[1],1),94,'h')+circ(round(cen(i)[0],1),round(cen(i)[1],1),132),f'\u2066x {cen(i)[0]:.0f}, y {cen(i)[1]:.1f}\u2069',cen(i)[0]+[0,-38,38][i],cen(i)[1]+[0,14,-10][i]) for i in range(3)]+[(circ(215,190,52),'الخريطة: \u2066x 215, y 190, r 52\u2069',215,250)],
'box':[(rect(23,208,384,384),'الصندوق: \u2066x 23–407, y 208–592\u2069',215,202),(circ(215,400,249.5),'القرص: \u2066x 215, y 400, r 249.5\u2069',215,143)],
}
CSS="body{margin:0;background:transparent}svg{display:block;overflow:hidden}.g{fill:none;stroke:#00b7d8;stroke-width:1}.h{fill:none;stroke:#e0218a;stroke-width:.8;stroke-dasharray:4 3}"
CHECK='''# فحص التسليم. شغّله من مجلد الحزمة: python check_art.py ART
import csv, sys, os
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else "ART"; bad = 0; rows = list(csv.DictReader(open("ASSETS.csv", encoding="utf-8")))
for r in rows:
    p = os.path.join(root, r["file"])
    if not os.path.exists(p): print("MISSING", r["file"]); bad += 1; continue
    im = Image.open(p); want = (int(r["width_px"]), int(r["height_px"]))
    if im.size != want: print("SIZE", r["file"], im.size, "expected", want); bad += 1
    if r["transparent"] == "yes":
        if im.mode != "RGBA": print("NO ALPHA", r["file"]); bad += 1; continue
        a = im.getchannel("A")
        if a.getextrema()[0] != 0: print("NO TRANSPARENT AREA", r["file"]); bad += 1
        if a.getbbox() is None: print("EMPTY", r["file"]); bad += 1
    elif im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 255: print("SHOULD BE OPAQUE", r["file"]); bad += 1
extra = [f for f in os.listdir(root) if f.endswith(".png") and f not in {r["file"] for r in rows}] if os.path.isdir(root) else []
for f in extra: print("EXTRA", f)
print("OK" if not bad else f"{bad} problems", "-", len(rows), "files expected"); sys.exit(1 if bad else 0)
'''
OPAQUE=lambda n:n.startswith(('bg_','cover_','scene_','face_','tile_','crack_','edge_','floor_','band_')) or n.startswith('room_') and n[5:7].isdigit() or n.startswith('block_') or n in('box_shell','frame_edge','photo') 
def num(v):return str(int(v)) if float(v).is_integer() else f'{v:g}'
def md(k,d,total):
    o=[f"# طلب رسم: {d['ar']}",'',f"هذا الملف كامل بذاته. عدد الملفات المطلوبة: **{total}**. القائمة الدقيقة بالبكسل في ASSETS.csv.",'','## فكرة اللغز',d['idea'],'','## الأسلوب',d['style'],'رسم يدوي غني ومصقول، بيئة واحدة وإضاءة واحدة لكل القطع. تصميم أصلي: لا شخصيات ولا شعارات ولا مشاهد من ألعاب أو مسلسلات معروفة.','','## قواعد هذا اللغز']+[f'- {r}' for r in d['rules']]
    o+=['','## قواعد عامة لازمة','- المقاسات بالنقاط، والتسليم بثلاثة أضعافها بالبكسل. PNG فقط، بلا ضغط.','- القوالب في مجلد TEMPLATES بالمقاس النهائي نفسه. الخط السماوي حد الشكل، والوردي المتقطع للإرشاد. ارسم داخل الحد، ولا تُظهر خطوط القالب.','- القطع شفافة الخلفية وحوافها نظيفة: بلا هالة بيضاء أو سوداء.','- لا ظل ساقط تحت أي قطعة، لأن الكود يرسم الظل ويحركه.','- خيوط الضوء والشرر والغبار وأشعة الفوز والاهتزاز يرسمها الكود أيضًا، فلا تُطلب ولا تُرسم.','- الإضاءة على القطع محايدة من الأعلى، وتصلح للنهار والليل.','- لا نص ولا أرقام ولا أزرار داخل الصور. أزرار اللعبة وعنوانها من واجهة مشتركة، ولا تُرسم.','- نسختا النهار والليل بالهندسة نفسها بالبكسل، ويختلف الضوء واللون فقط.','- النسخ المضيئة _lit و _on بحدود النسخة العادية نفسها، ويزيد التوهج في حدود الصورة.','- الصور في REFERENCE للمواضع وفهم اللعب، وليست أسلوبًا مطلوبًا.','','## الخلفية: كيف تُقرأ المقاسات','- bg_day و bg_night: 620×1100 نقطة (1860×3300 بكسل)، معتمة.','- نقطة الصفر في اللعبة تقع في الصورة عند x = 95 و y = 84. نافذة الجوال هي x من 95 إلى 525، وما خارجها يظهر في الشاشات الأعرض فقط.','- المواضع كلها على LAYOUT_GUIDE.png. المنطقتان المظللتان أعلى وأسفل عليهما العنوان والأزرار، فاجعلهما هادئتين.','','## الملفات']
    for t,g in d['assets']:
        o+=['',f'### {t}','| الملف | النقاط | البكسل | المحور | الوصف |','|---|---|---|---|---|']
        for n,w,h,desc,s,ax in g:
            o.append(f"| {n}.png | {num(w)}×{num(h)} | {w*3}×{h*3} | {'x '+num(round(ax[0],1))+', y '+num(round(ax[1],1)) if ax else '—'} | {desc}{'' if not OPAQUE(n) else ' (معتمة)'} |")
    o+=['','المحور نقطة داخل الصورة يضعها الكود على موضع القطعة أو يدير القطعة حولها، فمكانها ملزم.','','## ترتيب العمل','1. ارسم أولًا مشهدًا واحدًا كاملًا نهاريًا 430×932 نقطة، مثل أول صورة في REFERENCE، واعرضه للموافقة على الأسلوب. لا ترسم الباقي قبل الموافقة.','2. بعد الموافقة ارسم الخلفية والهيكل، ثم القطع، ثم النسخ المضيئة والليلية، ثم الأيقونة والغلاف.','3. ركّب القطع النهائية نفسها في مشهد نهاري وآخر ليلي للمراجعة.','','## التسليم',f'ملف واحد ART_{k.upper()}_R01.zip فيه:','- مجلد ART: كل الملفات بالأسماء نفسها تمامًا.','- مجلد PREVIEW: المشهدان المركّبان.','- INDEX.csv: اسم كل ملف ومقاسه وبصمته sha256.','',f'قبل التسليم شغّل: `python check_art.py ART` حتى يطبع OK.']
    t='\n'.join(o)+'\n'
    if d.get('nobg'):i=t.index('## الخلفية: كيف');j=t.index('## الملفات',i);t=t[:i]+'## المواضع\nمواضع اللعب على LAYOUT_GUIDE.jpg. شاشة الحوار في REFERENCE، والوجوه فيها مؤقتة من الكود وليست تصميم الشخصيتين.\n\n'+t[j:]
    if 'order' in d:i=t.index('## ترتيب العمل');j=t.index('## التسليم',i);t=t[:i]+'## ترتيب العمل\n'+'\n'.join(f'{q+1}. {x}' for q,x in enumerate(d['order']))+'\n\n'+t[j:]
    return t
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();summary={}
    tp=await b.new_page(device_scale_factor=3)
    for k in ORDER:
      d=D[k];R=OUT+k+'/';shutil.rmtree(R,ignore_errors=True);[os.makedirs(R+x) for x in('TEMPLATES','REFERENCE')];errs=[]
      refs=[]
      for j,(st,s) in enumerate([(d['stage'][0],'light'),(d['stage'][0],'dark'),(d['stage'][1],'light'),(d['stage'][2],'dark')]):
        c=await b.new_context(viewport={'width':430,'height':932},color_scheme=s,device_scale_factor=2);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));await p.goto(f'http://127.0.0.1:8773/{k}/index.html');await p.wait_for_function('window.__lab')
        steps=0 if j in(2,) else 5
        await p.evaluate("([k,n])=>{const L=__lab,R=L.D.rules,st=L.D.stages[k];let s=R.fresh(st);for(const m of st.sol.slice(0,n))s=R.apply(st,s,m);L.open(k,{s,log:[1],tags:[]});document.querySelector('.say').style.display='none'}",[st,steps]);await p.wait_for_timeout(600)
        nm=f"{j+1}_stage{st+1}_{'day' if s=='light' else 'night'}"
        if j==0:await p.screenshot(path=R+f'REFERENCE/0_phone_screen_day.png');view=await p.evaluate('__lab.view')
        data=await p.evaluate("""([k,night])=>{const L=__lab,c=document.createElement('canvas');c.width=1240;c.height=2200;const g=c.getContext('2d');g.setTransform(2,0,0,2,190,168);g.save();L.D.scene(g,{x:-95,y:-84,w:620,h:1100},{st:L.D.stages[k],s:L.s,idx:k,night});g.restore();g.save();L.V.draw(g,performance.now());g.restore();return c.toDataURL('image/png').split(',')[1]}""",[st,s=='dark']);open(R+f'REFERENCE/{nm}.png','wb').write(base64.b64decode(data));refs.append(R+f'REFERENCE/{nm}.png');await c.close()
      # دليل المواضع
      y0=-view['oy']/view['sc'];img=base64.b64encode(open(refs[0],'rb').read()).decode();lab=''.join(s+(f'<text x="{x}" y="{y}" class="t">{t}</text>' if t else '') for s,t,x,y in V[k])
      gp=await b.new_page(viewport={'width':620,'height':1100},device_scale_factor=2)
      await gp.set_content(f"""<style>{CSS}.g{{stroke:#00e0ff;stroke-width:2.4}}.h{{stroke:#ff4fb4;stroke-width:2}}.t{{font:700 13px 'Noto Naskh Arabic','DejaVu Sans',sans-serif;fill:#fff;paint-order:stroke;stroke:#000;stroke-width:4px;text-anchor:middle;direction:rtl}}</style><svg width="620" height="1100" viewBox="-95 -84 620 1100"><image href="data:image/png;base64,{img}" x="-95" y="-84" width="620" height="1100"/><rect x="-95" y="-84" width="620" height="1100" fill="#000" opacity=".35"/><rect x="0" y="{y0}" width="430" height="72" fill="#ffd84d" opacity=".3"/><rect x="0" y="{y0+932-84}" width="430" height="84" fill="#ffd84d" opacity=".3"/><rect x="0" y="{y0}" width="430" height="932" fill="none" stroke="#ffd84d" stroke-width="3"/><text x="215" y="{y0+42}" class="t">العنوان والأزرار هنا: خلفية هادئة</text><text x="215" y="{y0+932-38}" class="t">أزرار اللعب هنا: خلفية هادئة</text><circle cx="0" cy="0" r="5" fill="#f33"/><text x="-48" y="-22" class="t" style="font-size:11px">نقطة الصفر</text><text x="-48" y="-8" class="t" style="font-size:11px">&#8294;x 95, y 84&#8297;</text>{lab}<text x="-48" y="480" class="t" transform="rotate(-90 -48 480)">خارج الجوال: امتداد</text></svg>""");await gp.wait_for_timeout(150);await gp.screenshot(path=R+'LAYOUT_GUIDE.png');await gp.close()
      for f in os.listdir(R+'REFERENCE'):
        Image.open(R+'REFERENCE/'+f).convert('RGB').save(R+'REFERENCE/'+f[:-3]+'jpg',quality=90);os.remove(R+'REFERENCE/'+f)
      if k=='meet':
        for f in sorted(os.listdir('/home/claude/work/new/ref')):shutil.copy('/home/claude/work/new/ref/'+f,R+('REFERENCE/' if f.endswith('.jpg') else '')+f)
      rows=[];sheet=[]
      for t,g in d['assets']:
        for n,w,h,desc,s,ax in g:
          rows.append([n+'.png',w,h,w*3,h*3,'no' if OPAQUE(n) else 'yes','' if not ax else round(ax[0],1),'' if not ax else round(ax[1],1),t])
          if n.startswith('bg_'):continue
          a='' if not ax else f'<path d="M{ax[0]-4} {ax[1]} H{ax[0]+4} M{ax[0]} {ax[1]-4} V{ax[1]+4}" stroke="#ff3b30" stroke-width="1" fill="none"/>'
          body=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><rect x=".25" y=".25" width="{w-.5}" height="{h-.5}" fill="none" stroke="#888" stroke-width=".5"/>{s or ""}{a}</svg>'
          await tp.set_viewport_size({'width':max(w,1),'height':max(h,1)});await tp.set_content(f'<style>{CSS}</style>{body}');await tp.screenshot(path=R+f'TEMPLATES/{n}.png',omit_background=True);sheet.append((n,w,h,body))
          with Image.open(R+f'TEMPLATES/{n}.png') as im:assert im.size==(w*3,h*3),(n,im.size,w,h)
      cells=''.join(f'<div style="display:inline-block;margin:8px;vertical-align:bottom;text-align:center"><div style="zoom:{min(1,230/max(w,h))*(2 if max(w,h)<60 else 1)}">{x}</div><p style="font:700 12px sans-serif;margin:3px 0">{n}<br>{w}×{h}</p></div>' for n,w,h,x in sheet)
      sp=await b.new_page(viewport={'width':1100,'height':800},device_scale_factor=1.5);await sp.set_content(f'<style>{CSS}body{{background:#fff;padding:14px}}</style>{cells}');await sp.screenshot(path=R+'TEMPLATE_SHEET.png',full_page=True);await sp.close()
      with open(R+'ASSETS.csv','w',newline='',encoding='utf-8') as f:
        w=csv.writer(f);w.writerow(['file','width_pt','height_pt','width_px','height_px','transparent','anchor_x_pt','anchor_y_pt','group']);w.writerows(rows)
      open(R+'check_art.py','w').write(CHECK);open(R+'REQUEST_AR.md','w').write(md(k,d,len(rows)).replace('وليست أسلوبًا مطلوبًا.','وليست أسلوبًا مطلوبًا، عدا STYLE_manor_detective.' if k=='meet' else 'وليست أسلوبًا مطلوبًا.'));
      if k=='meet':Image.open(R+'LAYOUT_GUIDE.png').convert('RGB').save(R+'LAYOUT_GUIDE.jpg',quality=92,subsampling=0);os.remove(R+'LAYOUT_GUIDE.png')
      with zipfile.ZipFile(OUT+f'ART_REQUEST_{k.upper()}.zip','w',zipfile.ZIP_DEFLATED) as z:
        for r,_,fs in os.walk(R):
          for f in sorted(fs):z.write(os.path.join(r,f),f'ART_REQUEST_{k.upper()}/'+os.path.relpath(os.path.join(r,f),R))
      print(k,len(rows),'view',{a:round(v,2) for a,v in view.items()},errs)
asyncio.run(main())
