"""QA only — with text size 'أكبر' (1.3), open every visible puzzle and check nothing overflows sideways or
leaves the 430px viewport inside the puzzle. Usage: textscale_layout.py <engine> <base> <out>"""
import sys,json
from playwright.sync_api import sync_playwright
ENG,B,OUT=sys.argv[1],sys.argv[2].rstrip('/'),sys.argv[3]
ids=[x['id'] for x in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if x['visibility']=='normal']
CHK="""()=>{const bad=[];const W=innerWidth;const walk=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot);const b=e.getBoundingClientRect();if(b.width>0&&b.height>0&&(b.right>W+1||b.left<-1)&&getComputedStyle(e).position!=='fixed')bad.push(String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:(e.className||e.tagName)).slice(0,30))});walk(document.querySelector('.runtime-mount'));
 const fail=/تعذر/.test(document.querySelector('.runtime-mount')?.innerText||'');return {fail,outside:[...new Set(bad)].slice(0,5),hscroll:document.documentElement.scrollWidth>innerWidth}}"""
res=[]
with sync_playwright() as p:
  b=getattr(p,ENG).launch();pg=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3).new_page()
  for scale in ['1','1.3']:
    pg.goto(B+'/03_APPLICATION/index.html#settings');pg.wait_for_timeout(1000)
    pg.evaluate("v=>{const e=document.querySelector(`input[name=text][value='${v}']`);e.click();e.dispatchEvent(new Event('change',{bubbles:true}))}",scale);pg.wait_for_timeout(300)
    for i in ids:
      pg.goto(B+'/03_APPLICATION/index.html#puzzle/'+i);pg.wait_for_timeout(1800);r=pg.evaluate(CHK);res.append({'scale':scale,'id':i,**r});pg.goto('about:blank')
  b.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
base={r['id']:r for r in res if r['scale']=='1'}
new=[r for r in res if r['scale']=='1.3' and (r['fail'] or r['hscroll'] or (r['outside'] and not base[r['id']]['outside']))]
print(ENG,'puzzles',len(ids),'new problems at 1.3:',[(r['id'],r['outside'],r['hscroll'],r['fail']) for r in new])
print('pre-existing outside at 1.0:',[(r['id'],r['outside']) for r in base.values() if r['outside']][:8])
