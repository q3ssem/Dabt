import sys,functools,http.server,threading,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),functools.partial(Q,directory='/home/claude/r02/classic/app'));threading.Thread(target=s.serve_forever,daemon=True).start()
D='''async()=>{window.SP=(await import('./parts/p01/place.js')).default.spots}'''
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,sch in [json.loads(sys.argv[1])]:
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,color_scheme=sch,has_touch=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('response',lambda r:r.status>=400 and print(r.status,r.url));g.goto(f'http://127.0.0.1:{sys.argv[2]}/beta/curse/index.html');g.wait_for_timeout(1200);g.evaluate(D)
        talk=lambda:[t.inner_text() for t in g.query_selector_all('.talk')]
        g.screenshot(path=f'w{w}_0.png');print('hello',talk())
        def quiet():
            for _ in range(12):
                if not g.query_selector('.talk') and not g.evaluate('__game.P.busy'):break
                g.touchscreen.tap(w/2,h*.2);g.wait_for_timeout(400)
        def tap(id,ox=0,oy=0):
            quiet();x,y=g.evaluate(f"(()=>{{const s=SP.find(s=>s.id==='{id}');return __game.P.glass(s.box[0]+s.box[2]/2,s.box[1]+s.box[3]/2)}})()");
            if not 4<x<w-4:
                X=w-20 if x>w else 20;g.touchscreen.tap(X,h*.79);g.wait_for_timeout(3000);return tap(id)
            g.touchscreen.tap(x,y)
            for _ in range(260):
                g.wait_for_timeout(100)
                if not g.evaluate('__game.P.moving'):break
            g.wait_for_timeout(350);print(id,talk())
        tap('mark');tap('desk');g.screenshot(path=f'w{w}_1.png');tap('gate');g.screenshot(path=f'w{w}_2.png');tap('net');g.screenshot(path=f'w{w}_3.png');tap('net');quiet();print('bag',g.evaluate('__game.book.story.p01.bag'));tap('desk');quiet();g.click('.bag button');g.screenshot(path=f'w{w}_4.png');tap('desk');quiet();quiet();g.wait_for_timeout(2500);print('stage',g.evaluate('!!__game.stage'));g.screenshot(path=f'w{w}_5.png')
        st=g.evaluate("import('./parts/p01/stages.js').then(m=>m.default[0])")
        # leave in the middle, come back
        g.evaluate(f"__game.stage.V.up&&0");g.click('.ls');g.wait_for_timeout(1200);print('left; bag',g.evaluate('__game.book.story.p01.seen'));tap('desk');g.wait_for_timeout(2500);print('again',g.evaluate('!!__game.stage'))
        G=g.evaluate("__game.stage.view");P=lambda c,W:(G['ox']+G['sc']*(19+(c%7+.5)*56),G['oy']+G['sc']*(152+(c//7)*50-(W+1 if st['land'][c]=='r' else int(st['land'][c]))*10+10))
        q=[st['w'],*st['at']];sel=0
        for m in st['sol']:
            if m[0]=='w':x,y=G['ox']+G['sc']*(84+262*m[1]/3),G['oy']+G['sc']*590
            else:
                if sel!=m[0]:g.touchscreen.tap(*P(q[m[0]+1],q[0]));g.wait_for_timeout(90);sel=m[0]
                x,y=P(m[1],q[0])
            g.touchscreen.tap(x,y);q[0 if m[0]=='w' else m[0]+1]=m[1];g.wait_for_timeout(2500)
        g.wait_for_timeout(900);print('won',g.is_visible('.win'));g.screenshot(path=f'w{w}_6.png');g.click('.nx');g.wait_for_timeout(3300);g.screenshot(path=f'w{w}_7.png');quiet();print('stuck?',g.evaluate('__game.P.busy'));tap('gate');g.wait_for_timeout(1500);g.screenshot(path=f'w{w}_8.png');print('end',g.is_visible('.fin'))
        c.close()
    b.close()
