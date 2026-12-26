# Measures how the bodies move, frame by frame, with a clock of its own: python3 measure.py
# stretch: the longest a leg gets against its true length (1 is straight). slip: how far a standing foot slides on the ground, in points a frame. snap: the greatest jump of the hips in one frame, for a leg of 60 points. strain: how long a leg is asked to be before it is held back
import functools, http.server, threading, io, sys, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../../..'); OUT = HERE + '/out'; FILM = 'film' in sys.argv
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
CLOCK = "(()=>{let t=0,q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{q=[]};performance.now=()=>t;window.tick=n=>{for(let i=0;i<n;i++){t+=1000/60;const w=q;q=[];w.forEach(f=>f(t))}}})()"
PROBE = """()=>{window.PUT=(P,a,b)=>{P.push(0,0);for(const [o,p] of [[P.A,a],[P.B,b]]){o.x=p[0];o.y=p[1];o.vx=o.vy=0;o.act=null;o.hands=null;o.arms=null;o.drop=0;o.dropV=0;for(const s of ['N','F'])Object.assign(o.foot[s],{x:p[0],gy:p[1],H:0,k:0,t:null,air:false,lift:0})}tick(50)};
window.RUN=(P,go,most,D)=>{let done=false;const R={A:{stretch:0,slip:0,snap:0},B:{stretch:0,slip:0,snap:0}},was={};go(()=>{done=true});let n=0,tail=0;for(;n<most&&tail<90;n++){tick(1);if(done)tail++;for(const k of ['A','B']){const o=P[k],r=R[k],z=D.size(o.y),L=o.leg;for(const s of ['N','F']){const f=o.feet?.[s];if(!f)continue;const len=Math.hypot(f.x,f.g,L*.992-o.drop-f.h)/(L*(1+Math.max(0,f.c)*.19));if(len>r.stretch)r.stretch=len;r.strain=Math.max(r.strain||0,o.strain?.[s]||0);const q=o.foot[s],id=k+s;if(!o.act&&!q.air&&was[id]&&!was[id][2])r.slip=Math.max(r.slip,Math.hypot(q.x-was[id][0],(q.gy-q.H-was[id][1])*1.5));was[id]=[q.x,q.gy-q.H,q.air||!!o.act]}const hip=o.y-(-o.drop)*z,h=was[k];if(h&&!h[2]===!o.act)r.snap=Math.max(r.snap,Math.abs(hip-h[0])*60/L);was[k]=[hip,0,!!o.act]}}for(const k in R)for(const m in R[k])R[k][m]=+R[k][m].toFixed(2);return{done,frames:n,...R}}}"""
with sync_playwright() as p:
    b = p.chromium.launch(); bad = 0
    def page(url, v):
        g = b.new_page(viewport={'width': 390, 'height': 760}, device_scale_factor=2 if FILM else 1); g.on('pageerror', lambda e: print('ERR', e)); g.add_init_script(CLOCK); g.goto(f'http://127.0.0.1:{srv.server_port}/{url}'); g.wait_for_function('window.' + v, timeout=20000, polling=100); g.wait_for_timeout(300); g.evaluate(PROBE); return g
    def show(name, r, stretch=1.03, slip=2.5, snap=3.5, strain=1.1):
        global bad
        ok = r['done'] and all(r[k]['stretch'] <= stretch and r[k]['slip'] <= slip and r[k]['snap'] <= snap and r[k]['strain'] <= strain for k in 'AB'); bad += not ok; print('✓' if ok else '✗', name, r)
    g = page('app/beta/curse/index.html', '__game')
    for _ in range(14):
        g.evaluate('tick(30)'); g.mouse.click(195, 150); g.wait_for_timeout(250)
    g.evaluate("async()=>{window.D=(await import('./parts/p01/place.js')).default;window.P=__game.P;P.hold(false)}")
    U = .3794; S = lambda x, y: f'[{x*U},{y*U}]'
    def quay(name, a, c, to): g.evaluate(f'PUT(P,{S(*a)},{S(*c)})'); show(name, g.evaluate(f'RUN(P,d=>P.walk(...{S(*to)},d,true),1500,D)'))
    quay('الدرج صعودًا', (1420, 1345), (1300, 1400), (1400, 1062)); quay('الدرج نزولًا', (1400, 1062), (1450, 1065), (1420, 1345)); quay('درج الجسر صعودًا', (1300, 1062), (1360, 1062), (1200, 950)); quay('درج الجسر نزولًا', (1200, 950), (1100, 955), (1330, 1062)); quay('مشي', (640, 1560), (500, 1540), (1500, 1600))
    g = page('lab/curse/gym/index.html', '__gym'); g.evaluate("async()=>{window.D=(await import('./place.js')).default;window.P=__gym}")
    def yard(name, a, to, **k): g.evaluate(f'PUT(P,{list(a)},{[a[0]-60, a[1]+(10 if a[1]>600 else 2)]})'); show(name, g.evaluate(f'RUN(P,d=>P.walk({to[0]},{to[1]},d),1500,D)'), **k)
    yard('ركض', (980, 660), (1290, 660)); yard('ركض ولفة', (1290, 660), (980, 690)); C = dict(snap=6, strain=1.12)
    yard('حجر صعودًا', (300, 630), (420, 540), **C); yard('حجر نزولًا', (440, 545), (560, 640), **C); yard('جدار', (650, 630), (716, 462), **C); yard('سلم', (785, 640), (790, 456), **C); yard('حبل', (890, 640), (890, 456), **C)
    b.close(); print('نجح' if not bad else f'لم ينجح: {bad}')
