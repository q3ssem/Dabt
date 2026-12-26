import functools,http.server,threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/r02/classic'));threading.Thread(target=s.serve_forever,daemon=True).start()
CL="""(()=>{let t=0,q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{q=[]};performance.now=()=>t;window.tick=n=>{for(let i=0;i<n;i++){t+=1000/60;const w=q;q=[];w.forEach(f=>f(t))}}})()"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':760});g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(CL);g.goto(f'http://127.0.0.1:{s.server_port}/lab/curse/gym/index.html');g.wait_for_function('window.__gym',timeout=15000)
    print('touch',g.evaluate('''()=>{const P=__gym,S=[[420,540],[716,462],[820,460],[930,455],[100,690],[600,640],[1280,700],[450,545]];let stuck=0,out=[],far=0,bad=0;for(let i=0;i<40;i++){const t=S[Math.random()*S.length|0];let ok=false;P.walk(...t,()=>{ok=true});let k=0;for(;k<1500&&!ok;k++){tick(1);if(!isFinite(P.A.x+P.A.y+P.B.x+P.B.y+P.A.drop))bad++}if(!ok){stuck++;out.push([t,P.A.x|0,P.A.y|0])}tick(260);const d=Math.hypot(P.A.x-P.B.x,P.A.y-P.B.y);far=Math.max(far,d)}return{stuck,out,bad,friendFarthest:far|0}}'''))
    print('stick',g.evaluate('''()=>{const P=__gym;let acts=0,bad=0,was=false,hi=0;for(let i=0;i<160;i++){const a=Math.random()*6.283;P.push(Math.cos(a),Math.sin(a));for(let k=0;k<40;k++){tick(1);if(P.A.act&&!was)acts++;was=!!P.A.act;if(!isFinite(P.A.x+P.A.y))bad++;if(P.A.y<470)hi++}}P.push(0,0);tick(300);return{acts,bad,still:P.A.go===0,moving:P.moving}}'''))
    for x,y,dx,dy in [(314,618,1,0),(516,618,-1,0),(674,618,1,0),(790,618,0,-1),(895,618,0,-1),(790,458,0,1),(357,550,-1,0)]:
        print('from',(x,y),'push',(dx,dy),g.evaluate(f'()=>{{const P=__gym;P.push(0,0);tick(200);P.A.x={x};P.A.y={y};P.A.vx=P.A.vy=0;P.A.act=null;tick(5);P.push({dx},{dy});tick(12);const a=!!P.A.act;P.push(0,0);tick(300);return[a,P.A.x|0,P.A.y|0]}}'))
    b.close()
