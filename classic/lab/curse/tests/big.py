import functools,http.server,threading,io
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/r02/classic'));threading.Thread(target=s.serve_forever,daemon=True).start()
exec(open('/home/claude/work/tide/full.py').read().split('\nOUT=')[0].split('daemon=True).start()')[1])
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':760},device_scale_factor=1.5);g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(CL);g.goto(f'http://127.0.0.1:{s.server_port}/app/beta/curse/index.html');g.wait_for_function('window.__game',timeout=20000,polling=100)
    for _ in range(14):g.evaluate('tick(30)');g.mouse.click(195,150);g.wait_for_timeout(200)
    g.evaluate('()=>{const s=document.createElement("style");s.textContent=".talk,.how,.bag,.act,.pad{display:none!important}";document.head.append(s);__game.P.hold(false)}');rows=[]
    for a,t in (((200,630),(345,525)),((690,630),(740,435)),((920,630),(860,435)),((1165,630),(1220,437)),((1275,630),(1330,437)),((740,435),(690,640)),((300,630),(560,630))):
        g.evaluate(f"()=>{{const P=__game.P;P.push(0,0);for(const [o,x,y] of [[P.A,{a[0]},{a[1]}],[P.B,{a[0]-55},{a[1]}]]){{o.x=x;o.y=y;o.vx=o.vy=0;o.act=null;o.hands=null;for(const s of ['N','F'])Object.assign(o.foot[s],{{x,gy:y,H:0,k:0,t:null,air:false,lift:0}})}}tick(90);P.walk({t[0]},{t[1]},null,true)}}");r=[]
        for i in range(10):g.evaluate('tick(%d)'%(13 if t!=(560,630) else 11));r.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').crop((0,250,585,1010)).resize((390,507)))
        rows.append(r)
    o=Image.new('RGB',(3900,507*len(rows)))
    for j,r in enumerate(rows):
        for i,m in enumerate(r):o.paste(m,(i*390,j*507))
    o.save('big.png');b.close()
