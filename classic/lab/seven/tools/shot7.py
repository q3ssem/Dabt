import functools,http.server,threading,sys
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/seven'));threading.Thread(target=s.serve_forever,daemon=True).start()
W,H=map(int,sys.argv[2].split('x'));G=sys.argv[3:]
with sync_playwright() as p:
    b=p.webkit.launch();out=Image.new('RGB',(400*4,int(400*H/W)*len(G)))
    for r,a in enumerate(G):
        id,*L=a.split(':');c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True);g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.on('console',lambda m:m.type=='error' and e.append(m.text));g.goto(f'http://127.0.0.1:{s.server_port}/index.html');g.locator(f'[data-open={id}]').tap();F=None
        for _ in range(60):
            g.wait_for_timeout(200);X=[f for f in g.frames if f'beta/{id}/' in f.url]
            if X and X[0].evaluate('!!self.__game&&__game.loaded'):F=X[0];break
        if not F:print(id,'did not start',e);continue
        for i,(st,do,nt) in enumerate(((int(L[0]),0,0),(int(L[1]),int(L[2]),0),(int(L[1]),0,1),(int(L[1]),999,1))):
            if i==2:F.locator('.th').tap();g.wait_for_timeout(1200)
            F.evaluate(f'__game.open({st})');g.wait_for_timeout(500)
            if do:
                F.evaluate("document.querySelector('[data-k=solve]').click()");g.wait_for_timeout(do if do<999 else 100)
                if do==999:
                    for _ in range(200):
                        g.wait_for_timeout(300)
                        if F.evaluate('__game.over'):break
            g.wait_for_timeout(200);g.screenshot(path='/tmp/a.png');out.paste(Image.open('/tmp/a.png').convert('RGB').resize((400,int(400*H/W))),(i*400,r*int(400*H/W)))
        print(id,'errors',e[:3]);c.close()
    out.save(sys.argv[1],quality=90);b.close()
