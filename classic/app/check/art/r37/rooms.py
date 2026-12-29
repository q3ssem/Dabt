import sys,json;sys.path.insert(0,'/home/claude/dabt/classic/app/check')
from serve import serve
from playwright.sync_api import sync_playwright
s=serve();O={}
with sync_playwright() as p:
    b=p.webkit.launch();g=b.new_context(viewport={'width':900,'height':1500}).new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    g.goto(s.url+'games/rift/index.html?look=modern');g.wait_for_function('self.__game');g.evaluate("async B=>{const m=await import(B+'games/rift/parts/home/play.mjs');m.house(document.body,{intro:0})}",s.url);g.wait_for_selector('.hs .sy.on',timeout=20000);g.wait_for_timeout(400)
    while g.evaluate("!!document.querySelector('.hs .sy.on')"):g.click('.hs .sy')
    Q="document.querySelector('.hs').probe";g.add_style_tag(content='.hs .ts2{display:none!important}')
    for w in'LF':
        if w=='F':g.click('.hs .fc[data-w=F]');g.wait_for_timeout(1300)
        for r in'hkw':
            g.evaluate(f"([w,r])=>{{const q={Q};q.s.room[w]=r;q.s.glasses=2;q.s.blow=w==='L'&&r==='w'?1:0;q.s.room.F=w==='L'&&r==='w'?'k':q.s.room.F;q.s.mem.scratch=q.s.mem.flower=1;q.P[w].x=-900}}",[w,r]);g.wait_for_timeout(500);a=g.evaluate(f"[...{Q}.at(0,0),...{Q}.at(430,645)]");C={'x':a[0],'y':a[1],'width':a[2]-a[0],'height':a[3]-a[1]};g.screenshot(path=f'/home/claude/r37/g_{w}{r}.png',clip=C)
            g.evaluate("async([B,r])=>{const R=(await import(B+'games/rift/parts/home/rooms.mjs')).ROOMS;self.__k=[...R[r]];R[r].splice(0,99,...self.__k.filter(p=>!p[5].free))}",[s.url,r]);g.wait_for_timeout(300);g.screenshot(path=f'/home/claude/r37/b_{w}{r}.png',clip=C);g.evaluate("async([B,r])=>{const R=(await import(B+'games/rift/parts/home/rooms.mjs')).ROOMS;R[r].splice(0,99,...self.__k)}",[s.url,r])
    O=g.evaluate("async B=>{const R=await import(B+'games/rift/parts/home/rooms.mjs'),H=(await import(B+'games/rift/parts/meet/art/home.mjs')).default,M=(await import(B+'games/rift/parts/meet/art/mix.mjs')).default,o={};for(const r of'hkw')for(const w of'LF')o[w+r]=R.ROOMS[r].map(([id,a,b,x,base,q])=>{const n=w==='L'?a:b,[bw,bh]=R.size(q,M[n]||H[n].b,!!M[n]);return[id,n,x-bw/2,base-bh,x+bw/2,base,q.free?1:0,!!M[n],q.flip?q.flip[w==='L'?0:1]:0]});return o}",s.url);b.close()
json.dump(O,open('/home/claude/r37/boxes.json','w'));print({k:len(v) for k,v in O.items()})
