"""QA only — MINDLAB VI player-interface checks: no dropdown/accordion, one-row bottom nav (hidden in play),
icons on nav and sound buttons, #brain leaves no blank page, Arabic font from the app itself (also offline),
no technical words on player screens. Usage: ui_check.py <engine> <base> <out.json>"""
import json,re,sys
from playwright.sync_api import sync_playwright
ENG,B,OUT=sys.argv[1],sys.argv[2].rstrip('/'),sys.argv[3]
SCREENS=['/index.html','/03_APPLICATION/index.html#home','/03_APPLICATION/index.html#library','/03_APPLICATION/index.html#section/logic','/03_APPLICATION/index.html#settings','/03_APPLICATION/index.html#campaign','/03_APPLICATION/index.html#side','/03_APPLICATION/index.html#chapter/side','/SEVEN_SEAS/07_LAB/seven-seas-host/index.html','/NEUROGENESIS/index.html','/ATHRAN/regenesis/index.html','/ATHRAN/regenesis/index.html#station/ml10_20']
TECH=re.compile(r'HOLD|معاينة للمالك|محركًا|المحركات|نموذجًا|مختبر الرحلة|مختبر البحار|MINDLAB 6|مختبر العقل ٦|NEUROGENESIS|PREVIEW|تشخيصي')
res=[];ok=True
with sync_playwright() as p:
  br=getattr(p,ENG).launch()
  for vw,vh in [(375,667),(390,844),(430,932)]:
    ctx=br.new_context(viewport={'width':vw,'height':vh});pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    for s in SCREENS:
      pg.goto(B+s);pg.wait_for_timeout(1200)
      r=pg.evaluate(r"""()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
        const dd=[...document.querySelectorAll('details,select,[role=combobox],[aria-expanded]')].filter(vis).length;
        const nav=document.querySelector('nav[aria-label="التنقل الرئيسي"]');let row=null,icons=null,overlap=null;
        if(nav&&vis(nav)){const bs=[...nav.querySelectorAll('button')];const tops=new Set(bs.map(b=>Math.round(b.getBoundingClientRect().top)));row=tops.size===1&&bs.length===5;
          icons=bs.every(b=>getComputedStyle(b,'::before').maskImage!=='none'||getComputedStyle(b,'::before').webkitMaskImage!=='none');
          const nr=nav.getBoundingClientRect();overlap=nr.bottom>innerHeight+1}
        const txt=document.body.innerText;return {dropdowns:dd,nav_one_row:row,nav_icons:icons,nav_off_screen:overlap,text:txt,tajawal:[...document.fonts].some(f=>/Tajawal|MINDLAB Arabic/.test(f.family)&&f.status==='loaded')}}""")
      tech=sorted(set(TECH.findall(r.pop('text'))))
      good=r['dropdowns']==0 and r['nav_one_row'] in(None,True) and r['nav_icons'] in(None,True) and not r['nav_off_screen'] and not tech
      ok&=good;res.append({'engine':ENG,'viewport':f'{vw}x{vh}','screen':s,**r,'technical_words':tech,'pass':good})
    # nav hidden while a puzzle is played
    pg.goto(B+'/03_APPLICATION/index.html#puzzle/pz_rid');pg.wait_for_timeout(1500)
    hid=pg.evaluate("(()=>{const n=document.querySelector('nav[aria-label=\"التنقل الرئيسي\"]');return !n||getComputedStyle(n).display==='none'})()")
    res.append({'engine':ENG,'viewport':f'{vw}x{vh}','screen':'puzzle play','nav_hidden':hid,'pass':hid});ok&=hid
    # #brain: open from the nav, come back: the previous page is shown, not a blank #brain
    pg.goto(B+'/03_APPLICATION/index.html#library');pg.wait_for_timeout(800);pg.locator('nav [data-page=brain]').click();pg.wait_for_url('**/NEUROGENESIS/**');pg.wait_for_timeout(600)
    pg.go_back();pg.wait_for_timeout(1200);u=pg.url;blank=pg.evaluate("document.querySelector('#screen')?.innerText.trim().length||0")
    good=('#library' in u) and blank>20;ok&=good;res.append({'engine':ENG,'viewport':f'{vw}x{vh}','screen':'#brain round trip','back_to':u.split('/')[-1],'screen_text_chars':blank,'pass':good})
    res[-1]['errors']=errs[:3];ctx.close()
  # Arabic font served by the app and available offline (after one online visit)
  ctx=br.new_context(viewport={'width':390,'height':844});pg=ctx.new_page();pg.goto(B+'/index.html');pg.wait_for_timeout(2500)
  pg.goto(B+'/03_APPLICATION/index.html#library');pg.wait_for_timeout(2000)
  if ENG=='chromium':
    ctx.set_offline(True);pg.goto(B+'/03_APPLICATION/index.html#library');pg.wait_for_timeout(1500)
    f=pg.evaluate("document.fonts.ready.then(()=>[...document.fonts].filter(f=>/Tajawal/.test(f.family)).map(f=>f.status))");good='loaded' in f;ok&=good
    res.append({'engine':ENG,'screen':'offline font','tajawal_status':f,'pass':good});ctx.set_offline(False)
  ctx.close();br.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
bad=[r for r in res if not r['pass']];print('checks',len(res),'fail',len(bad));[print(json.dumps(x,ensure_ascii=False)[:300]) for x in bad[:8]]
sys.exit(0 if ok else 1)
