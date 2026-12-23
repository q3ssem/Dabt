# The black box: play a while by touch, then play the kept tokens again and expect the very same state.   python3 check/replay.py
import os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from serve import serve, pick
U=serve().url+'index.html';R=[]
def ok(n,v,x=''):R.append(v);print('نجح' if v else 'فشل',n,x)
STATE={'mot':"JSON.stringify([__game.W.phase,__game.W.t,__game.run.i,__game.run.lv,__game.W.boats.map(b=>[b.x,b.y,b.f,b.hot,!!b.pick])])",
'balance':"JSON.stringify([__game.W.moves,__game.W.off,__game.W.a.v,__game.W.box.map(q=>[q.x,q.y,q.h&&q.h.d])])",
'river':"JSON.stringify([__game.R.s,document.getElementById('mv').textContent])",
'gears':"JSON.stringify([__game.s,__game.n,__game.V.state.A])",
'wind':"JSON.stringify([__game.R.s,document.getElementById('mv').textContent])",
'boats':"JSON.stringify([__game.R.moves(),__game.R.state()])",
'heart':"JSON.stringify([__game.R.moves(),__game.R.state()])"}
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    pg.goto(U);pg.wait_for_timeout(500)
    fr=lambda:next((f for f in pg.frames if '/games/' in f.url),None)
    def drag(P):
        cd=c.new_cdp_session(pg);t=lambda k,q:cd.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if q is None else [{'x':q[0],'y':q[1],'id':1}]})
        t('touchStart',P[0]);n=9
        for i in range(1,n+1):t('touchMove',[P[0][0]+(P[-1][0]-P[0][0])*i/n,P[0][1]+(P[-1][1]-P[0][1])*i/n]);pg.wait_for_timeout(18)
        t('touchEnd',None)
    for g in ('mot','balance','boats','wind','river','gears','heart'):
        pick(pg, g);pg.wait_for_timeout(1500);f=fr()
        if g=='mot':
            f.tap('#go')
            for _ in range(90):
                pg.wait_for_timeout(150);q=f.evaluate("__game.W.probe()")
                if q:pg.touchscreen.tap(*q['tap'])
                if f.evaluate("__game.run.i")>=2:break
            f.tap('[data-k=look]');pg.wait_for_timeout(700)
        if g=='balance':
            f.tap('[data-i="3"]');pg.wait_for_timeout(700)
            for _ in range(2):
                q=f.evaluate("__game.W.probe()");q and drag(q['drag']);pg.wait_for_timeout(600)
            f.tap('[data-k=undo]');pg.wait_for_timeout(500)
        if g=='boats':
            f.tap('[data-stage="0"]');pg.wait_for_timeout(1500)
            for m in f.evaluate("import('./stages.js').then(m=>m.default[0].sol.slice(0,5))"):
                x,y=f.evaluate("j=>{const q=__game.R.state().p[j];return [12+(q%7+.5)*58,126+((q/7|0)+.5)*58]}",m>>2);d=m&3;drag([(x,y),(x+[0,60,0,-60][d],y+[-60,0,60,0][d])]);pg.wait_for_timeout(700)
            f.tap('[data-tool=undo]');pg.wait_for_timeout(400)
        if g=='wind':
            f.tap('[data-i="1"]');pg.wait_for_timeout(700);f.tap('#hok');pg.wait_for_timeout(200)
            for i in (0,1,0):f.locator('.vane').nth(i).tap();pg.wait_for_timeout(250)
            f.locator('.tb.big').tap();pg.wait_for_timeout(5200)
        if g=='river':
            f.tap('[data-i="0"]');pg.wait_for_timeout(1200);f.tap('#hok');pg.wait_for_timeout(200)
            s=f.evaluate("__game.R.s")
            for t in [t for t in s['T'] if t['reg']==s['at']][:2]:pg.touchscreen.tap(t['x'],t['y']);pg.wait_for_timeout(500)
            drag([(s['RX']+s['x'],s['y']),(s['RX']+s['x'],s['y']-260)]);pg.wait_for_timeout(1500)
        if g=='gears':
            pg.wait_for_timeout(1200)
            for i,k in f.evaluate("import('./stages.js').then(m=>m.default[0].sol.slice(0,3))"):
                a,z=f.evaluate("([i,k])=>import('./stages.js').then(m=>{const v=__game.view,X=(x,y)=>[x*v.sc+v.ox,y*v.sc+v.oy],[u,w]=m.default[0].pegs[i];return [X([76,193,328][k],714),X(u+20,w+162)]})",[i,k]);drag([a,z]);pg.wait_for_timeout(500)
        if g=='heart':
            f.tap('[data-stage="0"]');pg.wait_for_timeout(1800)
            for (x,y) in ((41,606),(389,562),(230,667),(144,624)):pg.touchscreen.tap(x,y);pg.wait_for_timeout(500)
            drag([(215,716),(262,730)]);pg.wait_for_timeout(1500);pg.touchscreen.tap(144,624);pg.wait_for_timeout(2500)
        s,box=f.evaluate(f"(()=>{{const b=door.box;return [{STATE[g]},b]}})()");n=box['log'].count(',')+1
        pg.evaluate("__app.leave()");pg.wait_for_timeout(500)
        pg.evaluate("b=>{self.__end=null;__app.go('%s',{replay:b,speed:0,done:v=>{self.__end=[v]}})}"%g,box)
        for _ in range(200):
            pg.wait_for_timeout(100)
            if pg.evaluate("!!self.__end"):break
        s2=fr().evaluate(STATE[g]);ok(f'إعادة {g}: الحالة نفسها تمامًا',s==s2,f'{n} خطوة، {len(box["log"])//1024} ك.ب')
        if s!=s2:print(s[:300]);print(s2[:300])
        pg.evaluate("__app.leave()");pg.wait_for_timeout(500)
    # the owner's own trial of a fault, then playing it again
    pg.tap('#bar [data-p=prefs]');[pg.tap('#ver') for _ in range(5)];pg.tap('#own');pg.wait_for_timeout(300);pg.tap('article[data-id=mot] [data-do=break]');pg.wait_for_timeout(1200);fr().tap('#go');pg.wait_for_timeout(4200)
    t=pg.inner_text('#card');ok('العطل التجريبي أعادك إلى اللوحة','توقفت' in t and pg.is_visible('#owner'),t[:60].replace('\n',' '));pg.click('#card [data-a="1"]');pg.wait_for_timeout(200);
    pg.click('[data-no]');pg.wait_for_timeout(2500);pg.wait_for_timeout(3500);t=pg.inner_text('#room .bar');ok('أعد ما حدث: تكرر العطل نفسه','تكرر العطل نفسه' in t,t.replace(chr(10),' '));
    b.close()
print(sum(R),'من',len(R));sys.exit(0 if all(R) else 1)
