import functools,http.server,threading,sys
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
D='/home/claude/seven/';s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D));threading.Thread(target=s.serve_forever,daemon=True).start()
Y=dict(gates=.40,taxi=.42,thread=.36,curtains=.40,farms=.45,press=.36,cross=.38);I=dict(gates=12,taxi=20,thread=20,curtains=3,farms=20,press=20,cross=14);P=dict(gates=2600,taxi=3600,thread=2600,curtains=3500,farms=2500,press=2800,cross=100)
with sync_playwright() as p:
    b=p.webkit.launch()
    for id in sys.argv[1:]:
        g=b.new_context(viewport={'width':430,'height':932},device_scale_factor=2,has_touch=True,is_mobile=True).new_page();g.goto(f'http://127.0.0.1:{s.server_port}/index.html');g.locator(f'[data-open={id}]').tap()
        for _ in range(60):
            g.wait_for_timeout(200);X=[f for f in g.frames if f'beta/{id}/' in f.url]
            if X and X[0].evaluate('!!self.__game&&__game.loaded!==false'):F=X[0];break
        for n in('','-n'):
            if n:F.locator('.th').tap();g.wait_for_timeout(1200)
            F.evaluate(f'__game.open({I[id]})');g.wait_for_timeout(300);F.evaluate("document.querySelector('[data-k=solve]').click()");g.wait_for_timeout(P[id]);F.evaluate("document.querySelectorAll('.hd,.ft,.say').forEach(e=>e.style.visibility='hidden')");g.screenshot(path='/tmp/p.png')
            i=Image.open('/tmp/p.png').convert('RGB');w,h=i.size;ph=int(w*.75);y=int(h*Y[id]-ph/2);i.crop((0,y,w,y+ph)).resize((720,540),Image.LANCZOS).save(D+f'pic/{id}{n}.webp',quality=82);i.crop((0,int(h*.05),w,int(h*.05)+int(w*.62))).resize((800,496),Image.LANCZOS).save(D+f'beta/{id}/art/cover{n}.webp',quality=80);F.evaluate("document.querySelectorAll('.hd,.ft,.say').forEach(e=>e.style.visibility='')")
        print(id)
    b.close()
for t,n in(('DAY',''),('NIGHT','-n')):Image.open(f'/home/claude/art7/TAXI_BG_{t}.png').convert('RGB').crop((0,0,1720,800)).resize((1240,577),Image.LANCZOS).save(D+f'pic/town{n}.webp',quality=82)
