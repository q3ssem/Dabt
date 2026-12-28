import functools,http.server,threading,time
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/seven'));threading.Thread(target=s.serve_forever,daemon=True).start()
FAST='''(()=>{const K=12,p=performance.now.bind(performance),b=p(),st=setTimeout.bind(self),ra=requestAnimationFrame.bind(self);performance.now=()=>b+(p()-b)*K;self.setTimeout=(f,t,...a)=>st(f,(t||0)/K,...a);self.requestAnimationFrame=f=>ra(()=>f(performance.now()))})()'''
t0=time.time()
with sync_playwright() as p:
    b=p.webkit.launch()
    for id,n in (('gates',16),('taxi',25),('thread',25),('curtains',5),('farms',25),('press',25),('cross',25)):
        c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);c.add_init_script(FAST);g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.goto(f'http://127.0.0.1:{s.server_port}/index.html');g.locator(f'[data-open={id}]').tap();F=None
        for _ in range(80):
            g.wait_for_timeout(100);L=[f for f in g.frames if f'beta/{id}/' in f.url]
            if L and L[0].evaluate('!!self.__game'):F=L[0];break
        bad=[]
        for i in range(n):
            r=F.evaluate('''async i=>{__game.open(i);await new Promise(r=>setTimeout(r,900));if(__game.over)return'won at start';document.querySelector('[data-k=solve]').click();for(let k=0;k<400;k++){await new Promise(r=>setTimeout(r,300));if(__game.over)return 0}return'not won'}''',i)
            if r:bad.append((i+1,r))
        print(id,n,'bad',bad,'errors',e[:2],round(time.time()-t0),'s',flush=True);c.close()
    b.close()
