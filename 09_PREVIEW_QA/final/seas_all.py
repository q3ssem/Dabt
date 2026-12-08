"""QA — Seven Seas host: every station of the 7 seas opens from the catalog and renders a board, no failed requests,
no page errors. Usage: seas_all.py <engine> <base>"""
import sys
from playwright.sync_api import sync_playwright
ENG,B=sys.argv[1],sys.argv[2].rstrip('/')
URL=B+'/SEVEN_SEAS/07_LAB/seven-seas-host/index.html'
with sync_playwright() as p:
  b=getattr(p,ENG).launch();pg=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3).new_page()
  E=[];pg.on('pageerror',lambda e:E.append('ERR '+str(e)[:150]));pg.on('response',lambda r:E.append(f'{r.status} {r.url[-70:]}') if r.status>=400 else None)
  pg.goto(URL);pg.wait_for_timeout(2500)
  names=pg.evaluate("()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).filter(t=>!/الصوت|إعدادات|التجربة/.test(t))")
  res=[]
  for n in names:
    ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3);pg=ctx.new_page()
    pg.on('pageerror',lambda e:E.append('ERR '+str(e)[:150]));pg.on('response',lambda r:E.append(f'{r.status} {r.url[-70:]}') if r.status>=400 else None)
    e0=len(E);pg.goto(URL);pg.wait_for_timeout(1500)
    ok=pg.evaluate("n=>{const b=[...document.querySelectorAll('button')].find(e=>e.offsetParent&&e.textContent.trim()===n);if(!b)return false;b.click();return true}",n)
    if not ok:res.append((n,{'controls':0,'text':0,'status':'NOT IN CATALOG','title':''},[]));ctx.close();continue
    pg.wait_for_timeout(3000)
    r=pg.evaluate('''()=>{const host=[...document.querySelectorAll('*')].find(e=>e.shadowRoot&&e.shadowRoot.querySelector('#app'));const sr=host&&host.shadowRoot;
      const app=sr&&sr.querySelector('#app');const ctrls=app?app.querySelectorAll('button,[role=button],svg,canvas,img').length:0;
      return {title:app?.querySelector('h1')?.textContent||'',controls:ctrls,status:(document.querySelector('[role=status],.status,#status')||{}).textContent||'',text:(app?.innerText||'').length}}''')
    res.append((n,r,E[e0:]));ctx.close()
  for n,r,e in res:print(n,'| controls',r['controls'],'| text',r['text'],'| status',r['status'][:30],'| errors',e[:2])
  fails=[n for n,r,e in res if r['controls']<3 or e or ('تعذر' in r['status'])]
  print(ENG,'stations',len(res),'FAILED',fails)
  b.close()
