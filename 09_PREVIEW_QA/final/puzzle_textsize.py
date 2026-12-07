"""QA only — does the text-size setting reach inside an opened puzzle? Usage: puzzle_textsize.py <engine> <base>"""
import sys,json
from playwright.sync_api import sync_playwright
ENG,B=sys.argv[1],sys.argv[2].rstrip('/')
M="""()=>{const out=[];const walk=(r,where)=>{r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot,where+'>shadow');if(e.tagName==='IFRAME'){try{walk(e.contentDocument,where+'>iframe')}catch(x){}}
 if(e.children.length==0&&e.textContent.trim().length>1&&e.getBoundingClientRect().width>0)out.push([where,Math.round(e.getBoundingClientRect().height*10)/10,e.textContent.trim().slice(0,14)])})};walk(document,'doc');return out}"""
with sync_playwright() as p:
  b=getattr(p,ENG).launch();pg=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3)
  res={}
  for ts in ['1','1.3']:
    pg.goto(B+'/03_APPLICATION/index.html#settings');pg.wait_for_timeout(1200)
    pg.evaluate("v=>{const e=document.querySelector(`input[name=text][value='${v}']`);e.click();e.dispatchEvent(new Event('change',{bubbles:true}))}",ts);pg.wait_for_timeout(400)
    pg.goto(B+'/03_APPLICATION/index.html#section/pirate');pg.wait_for_timeout(1500)
    pg.locator('#screen button:has(strong)').first.click();pg.wait_for_timeout(3500)
    res[ts]={'url':pg.url,'fonts':pg.evaluate(M)}
  b.close()
for ts,r in res.items():
  by={}
  for w,f,_ in r['fonts']:by.setdefault(w,[]).append(f)
  print(ts,r['url'],{w:sorted(v)[len(v)//2] for w,v in by.items()},'n=',{w:len(v) for w,v in by.items()})

a={(w,t):h for w,h,t in res['1']['fonts']};b={(w,t):h for w,h,t in res['1.3']['fonts']}
ratios=sorted(round(b[k]/a[k],2) for k in a if k in b and a[k])
print("ratios:",sorted((round(b[k]/a[k],2),k[0],k[1]) for k in a if k in b and a[k]))
