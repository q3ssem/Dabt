"""QA only — every CRYSTAL setting from its control to its real effect, on each world, and after reload.
Usage: settings_effect.py <engine> <base> <out.json>"""
import json,sys
from playwright.sync_api import sync_playwright
ENG,B,OUT=sys.argv[1],sys.argv[2].rstrip('/'),sys.argv[3]
SCREENS={'app home':'/03_APPLICATION/index.html#home','library':'/03_APPLICATION/index.html#library','puzzle pz_rid':'/03_APPLICATION/index.html#puzzle/pz_rid','start screen':'/index.html','brain games':'/NEUROGENESIS/index.html','seven seas':'/SEVEN_SEAS/07_LAB/seven-seas-host/index.html','athran':'/ATHRAN/regenesis/index.html'}
PROBE="""()=>{const roots=[];const walk=r=>{roots.push(r);r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot)})};walk(document);
 const txt=roots.flatMap(r=>[...r.querySelectorAll('p,button,h1,h2,h3,span,b,a,li,small')]).filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1)});
 const fs=txt.slice(0,40).map(e=>parseFloat(getComputedStyle(e).fontSize));const med=fs.sort((a,b)=>a-b)[Math.floor(fs.length/2)]||0;
 const de=document.documentElement;return {median_font_px:med,root_font:getComputedStyle(de).fontSize,attrs:[...de.attributes].map(a=>a.name+'='+a.value).join(' ').slice(0,200),
  body_bg:getComputedStyle(document.body).backgroundColor,body_color:getComputedStyle(document.body).color,nav:[...document.querySelectorAll('nav button')].map(b=>b.textContent.trim()).join('|').slice(0,80)}}"""
def setv(pg,name,val):
    pg.goto(B+'/03_APPLICATION/index.html#settings');pg.wait_for_timeout(1200)
    loc=pg.locator(f'input[name="{name}"][value="{val}"]')
    if loc.count()==0:return False
    pg.evaluate("([n,v])=>{const e=document.querySelector(`input[name='${n}'][value='${v}']`);e.click();e.dispatchEvent(new Event('change',{bubbles:true}))}",[name,val]);pg.wait_for_timeout(500);return True
res=[]
with sync_playwright() as p:
  br=getattr(p,ENG).launch();ctx=br.new_context(viewport={'width':430,'height':932},device_scale_factor=3);pg=ctx.new_page()
  pg.goto(B+'/index.html');pg.evaluate('localStorage.clear()')
  base={}
  for n,u in SCREENS.items():pg.goto(B+u);pg.wait_for_timeout(1500);base[n]=pg.evaluate(PROBE)
  for name,vals in [('text',['1.15','1.3']),('contrast',['high']),('motion',['reduce']),('lang',['en']),('sound',['true'])]:
    for v in vals:
      ok=setv(pg,name,v)
      for n,u in SCREENS.items():
        pg.goto(B+u);pg.wait_for_timeout(1300);a=pg.evaluate(PROBE)
        pg.reload();pg.wait_for_timeout(1300);r=pg.evaluate(PROBE)
        changed={k:(base[n][k],a[k]) for k in a if a[k]!=base[n][k]}
        res.append({'engine':ENG,'setting':name,'value':v,'control_found':ok,'screen':n,'effect':changed,'persists_after_reload':r==a,'ratio_font':round(a['median_font_px']/base[n]['median_font_px'],3) if base[n]['median_font_px'] else None})
      # back to default
      setv(pg,name,{'text':'1','contrast':'normal','motion':'system','lang':'ar','sound':'false'}[name])
  br.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
for r in res:print(r['setting'],r['value'],r['screen'],'font x',r['ratio_font'],'changed:',','.join(r['effect'].keys()) or '-','persist',r['persists_after_reload'])
