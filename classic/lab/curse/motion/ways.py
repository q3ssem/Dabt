# Films a run and a walk in all eight directions, one row each: python3 ways.py
import functools,http.server,threading,io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=__import__('os').path.abspath(__import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/../../..')));threading.Thread(target=s.serve_forever,daemon=True).start()
CL="""(()=>{let t=0,q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{q=[]};performance.now=()=>t;window.tick=n=>{for(let i=0;i<n;i++){t+=1000/60;const w=q;q=[];w.forEach(f=>f(t))}}})()"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':520,'height':760},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(CL);g.goto(f'http://127.0.0.1:{s.server_port}/lab/curse/gym/index.html');g.wait_for_function('window.__gym',timeout=15000,polling=100);g.wait_for_timeout(300)
    g.evaluate('()=>{const s=document.createElement("style");s.textContent=".say,.how,.pad{display:none!important}";document.head.append(s);tick(20)}')
    # the ground is made tall for the test, so that she can go up and down it as well
    D=[(1,0),(.7,.7),(0,1),(-.7,.7),(-1,0),(-.7,-.7),(0,-1),(.7,-.7)]
    for name,amp,pre,gap in(('run',1,34,3),('walk',.6,40,5)):
        o=Image.new("RGB",(300*8,470*8))
        for r,(x,y) in enumerate(D):
            sx=640-x*(150 if amp==1 else 60);sy=667-y*(45 if amp==1 else 45)
            for i in range(8):
                g.evaluate(f"""()=>{{const P=__gym,A=P.A;P.push(0,0);tick(1);if({i}===0){{A.x={sx};A.y={sy};A.vx=A.vy=0;A.dir=A.want=Math.atan2({y},{x});A.run={1 if amp==1 else 0};for(const s of ['N','F'])Object.assign(A.foot[s],{{x:A.x,gy:A.y,H:0,k:0,t:null,air:false,lift:0}});P.B.x=40;P.B.y=640;tick(2)}}}}""") if i==0 else None
                if i==0:g.evaluate(f"__gym.push({x*amp},{y*amp});tick({pre})")
                else:
                    g.evaluate(f"()=>{{const A=__gym.A;if(A.y>715||A.y<622){{const d=A.y>715?-80:80;A.y+=d;for(const s of ['N','F']){{const f=A.foot[s];f.gy+=d;if(f.from)f.from.gy+=d;if(f.to)f.to.gy+=d}}}}tick({gap})}}")
                X,Y=g.evaluate("__gym.glass(__gym.A.x,__gym.A.y)");im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');o.paste(im.crop((int(X*2-150),int(Y*2-430),int(X*2+150),int(Y*2+40))),(i*300,r*470))
        o.save(f'w8_{name}.png')
    b.close()
