import functools,http.server,threading,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
src=open('/home/claude/work/tide/full.py').read()
exec(src.split("with sync_playwright()")[0].replace('import math',''))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':620,'height':900},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(CL);g.goto(f'http://127.0.0.1:{s.server_port}/lab/curse/gym/index.html');g.wait_for_function('window.__gym',timeout=15000,polling=100);g.wait_for_timeout(300)
    i=src.index("g.evaluate('()=>{const s=document");j=src.index("\n",i);exec(src[i:j].strip())
    W,H=230,250;rows=[]
    def shot():
        X,Y=g.evaluate("__gym.glass(__gym.A.x,__gym.A.y)");im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');return im.crop((int(X*2-W),int(Y*2-H*2+40),int(X*2+W),int(Y*2+40))).resize((W,H))
    def row(n,pre,go,gap,cnt=11):
        g.evaluate(pre);g.evaluate(go);r=[]
        for _ in range(cnt):g.evaluate(f'tick({gap})');r.append(shot())
        rows.append((n,r))
    row('start','SET(560,667,0);tick(20)','__gym.push(1,0)',4)
    row('stop','SET(300,667,0);__gym.push(1,0);tick(70)','__gym.push(0,0)',4)
    row('turn','SET(300,667,0);__gym.push(1,0);tick(70)','__gym.push(-1,0)',4)



    row('run','SET(200,667,0);__gym.push(1,0);tick(60)','0',4)
    row('idle','SET(560,667,0);__gym.push(.7,0);tick(30);__gym.push(0,0)','0',9)
    o=Image.new('RGB',(W*11,H*len(rows)));d=ImageDraw.Draw(o)
    for j,(n,r) in enumerate(rows):
        for i,m in enumerate(r):o.paste(m,(i*W,j*H))
        d.text((4,j*H+4),n,fill='red')
    o.save('/home/claude/work/tide/hero.png');b.close()
