"""يصوّر حوارات «موعد عند الشق» ويشغّل كل حوار إلى آخره.
python3 check/talks.py <webkit|chromium> <all | أرقام مثل 7,8> [act]
act: يصل إلى فعل اللمس ثم يكمل الحوار حتى يُغلق. يطبع ERR أو 404 أو «لم ينته» عند العيب. الصورة: /tmp/talks.jpg"""
import sys,pathlib;sys.path.insert(0,str(pathlib.Path(__file__).parent))
from serve import serve;from playwright.sync_api import sync_playwright;from PIL import Image
s=serve();eng,mode=sys.argv[1],sys.argv[2]
JS='''async([part,key,old])=>{const r=p=>import(new URL('games/rift/parts/'+p,BASE));const sh=await r('show/show.mjs');const st=await r('meet/stage.mjs');let d,lines;
if(part==='m'){const D=(await r('meet/direct.mjs')).DIRECT,C=(await r('meet/story.mjs')).CHAPTERS;d=D[key[0]][key[1]];lines=key[1]?C[key[0]].after:C[key[0]].before}
if(part==='o'){d=(await r('home/plates.mjs')).PLATES.open.all;const O=(await r('home/text.mjs')).OPEN;lines=[...O.put.L,...O.put.F,...O.light]}
if(part==='b'){const D=await r('before/direct.mjs');d=D.direct(key[0],key[1]);lines=(await r('before/story.mjs')).LINES?.(key[0],key[1])||Array.from({length:12},(_,i)=>['LF'[i%2],'سطر '+i,'calm'])}
if(part==='s'){const D=(await r('story/direct.mjs')).DIRECT,T=(await r('story/text.mjs')).TEXT;d=D[key]||{paint:{id:'e21m'}};lines=T[key]}
self.__p=st.perform(document.body,{title:'عنوان',lines,dir:d,base:new URL('games/rift/parts/meet/stage.mjs',BASE).href,extra:{}})}'''.replace('BASE',repr(s.url))
L=[('o','OPEN')]+[('m',[i,e]) for i in range(12) for e in (0,1)]+[('s','A')]+[('b',[i*3+k,e]) for i in range(6) for k,e in ((0,0),(1,0),(2,0),(2,1))]+[('s',k) for k in ('B','C','19-before','19-after','20-before','20-after','21-before','21-mid','21-after')]
if mode!='all':L=[L[int(i)] for i in mode.split(',')]
act=len(sys.argv)>3;n=len(L);C=min(n,10);R=(n+C-1)//C;w=230 if n>8 else 390;h=round(w*844/390);W=Image.new('RGB',(C*w,R*h))
with sync_playwright() as p:
  b=getattr(p,eng).launch(args=['--use-gl=swiftshader','--ignore-gpu-blocklist'] if eng=='chromium' else []);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2 if n<9 else 1,has_touch=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.on('response',lambda r:r.status>399 and print(r.status,r.url));g.goto(s.url+'games/rift/index.html?look=modern');g.wait_for_function('self.__game')
  for k,(a,q) in enumerate(L):
    try:
      g.evaluate(JS,[a,q,0]);g.wait_for_function("document.querySelector('.stage')?.probe.ready",timeout=15000)
      if act:
        for _ in range(60):
          if g.evaluate("!!document.querySelector('.stage')?.probe.act"):break
          g.evaluate("document.querySelector('.stage .go')?.click()")
      g.wait_for_timeout(1500);g.screenshot(path='/tmp/talks_a.png');W.paste(Image.open('/tmp/talks_a.png').convert('RGB').resize((w,h),Image.LANCZOS),(k%C*w,k//C*h))
      if a!='b' and act:
        for _ in range(140):
          if not g.query_selector('.stage'):break
          g.evaluate("document.querySelector('.stage .go')?.click()");g.wait_for_timeout(30)
        if g.query_selector('.stage'):print('لم ينته',a,q)
    except Exception as e:print(a,q,str(e)[:200])
    g.evaluate("document.querySelector('.stage')?.stop()")
W.save('/tmp/talks.jpg',quality=86)
