# six.py <game> <engine> <light|dark> W H [open stages]: plays every board of a game by finger from V.way, and takes pictures
import sys,json,threading,functools,http.server,os
from playwright.sync_api import sync_playwright as P
G=sys.argv[1].split(',');eng,sch,w,h=sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);OUT='/home/claude/work/s6/';os.makedirs(OUT,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/six'));threading.Thread(target=s.serve_forever,daemon=True).start()
with P() as p:
    b=getattr(p,eng).launch();bad=0
    for id in G:
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,color_scheme=sch,has_touch=True);g=c.new_page();E=[]
        g.on('pageerror',lambda e:E.append(str(e)[:300]));g.on('response',lambda r:r.status>399 and 'favicon' not in r.url and E.append(f'{r.status} {r.url}'))
        g.goto(f'http://127.0.0.1:{s.server_port}/beta/{id}/index.html')
        try:g.wait_for_function('self.__game&&__game.loaded',timeout=15000)
        except Exception as e:print(id,'NOT LOADED',E[:3]);continue
        n=g.evaluate("import('./stages.js').then(m=>(self.B=m.default).length)");R=[]
        for i in range(n):
            g.evaluate(f'__game.open({i})');g.wait_for_timeout(350);shot=lambda t:g.screenshot(path=f'{OUT}{id}{i+1}_{t}_{eng}_{sch}_{w}.png');shot('open');sol=g.evaluate(f'B[{i}].sol');why=''
            for j,m in enumerate(sol):
                if j==len(sol)//2:shot('half')
                pts=g.evaluate('m=>{const v=__game.view;return __game.V.way(m).map(p=>[p[0]*v.sc+v.ox,p[1]*v.sc+v.oy])}',m);was=g.evaluate('__game.n')
                for x,y in pts:
                    if g.evaluate("([x,y])=>document.elementFromPoint(x,y)?.tagName",[x,y])!='CANVAS':why=why or f'move {j+1} under something at {x:.0f},{y:.0f}'
                g.mouse.move(*pts[0]);g.mouse.down()
                for q in pts[1:]:g.mouse.move(*q,steps=6)
                g.wait_for_timeout(20);g.mouse.up()
                for _ in range(90):
                    if g.evaluate('__game.n')>was and g.evaluate('__game.V.idle'):break
                    g.wait_for_timeout(30)
                else:why=why or f'move {j+1}/{len(sol)} {m} not taken';break
            for _ in range(40):
                if g.is_visible('.win'):break
                g.wait_for_timeout(100)
            won=g.is_visible('.win');shot('won');R.append('ok' if won and not why else f'BAD {i+1} won={won} {why}');bad+=R[-1]!='ok'
        print(eng,sch,w,id,R,E[:3],flush=True);c.close()
    b.close();sys.exit(bad>0)
