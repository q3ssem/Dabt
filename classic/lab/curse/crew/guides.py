# Sheets of our own motion for the painter to draw over, each figure one whole drawing: python3 guides.py folder-out
# Twelve moments a movement, four in a row on a sheet, each cell 640 by 1536. The ground (or the hips, when he climbs) is at the same place in every cell. moments.json keeps what the game needs to play them back
import functools, http.server, threading, sys, os, json, math
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
CLOCK = "(()=>{let t=0,q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.cancelAnimationFrame=()=>{q=[]};performance.now=()=>t;window.tick=n=>{for(let i=0;i<n;i++){t+=1000/60;const w=q;q=[];w.forEach(f=>f(t))}}})()"
HELP = """async()=>{const m=await import('/app/beta/curse/parts/crew/crew.js');
window.SET=(x,y,d)=>{const P=__gym;P.push(0,0);tick(1);const A=P.A;for(const [o,X,Y] of [[A,x,y],[P.B,x>660?30:1290,714]]){o.x=X;o.y=Y;o.vx=o.vy=0;o.act=null;o.hands=null;o.arms=null;o.run=0;o.drop=0;o.dropV=0;o.go=0;o.spin=0;for(const s of ['N','F'])Object.assign(o.foot[s],{x:X,gy:Y,H:0,k:0,t:null,air:false,lift:0})}A.dir=A.want=d||0;A.face=Math.cos(d||0)<-.01?-1:1;tick(6)};
window.SNAP=()=>{const A=__gym.A;return JSON.parse(JSON.stringify({step:A.step,go:A.go,dir:A.dir,view:A.view,face:A.face,feet:A.feet,arms:A.arms,hands:A.hands,grip:A.grip,drop:A.drop,lean:A.lean,run:A.run,hair:A.hair,x:A.x,y:A.y,u:A.act?A.act.u:null}))};
window.HOME=()=>{const A=__gym.A;if(A.y>712||A.y<624){const d=A.y>712?-78:78;A.y+=d;for(const s of ['N','F']){const f=A.foot[s];f.gy+=d;if(f.from)f.from.gy+=d;if(f.to)f.to.gy+=d}}if(A.x>1200||A.x<80){const d=A.x>1200?-900:900;A.x+=d;for(const s of ['N','F']){const f=A.foot[s];f.x+=d;if(f.from)f.from.x+=d;if(f.to)f.to.x+=d}}};
window.CYCLE=(x,y)=>{const A=__gym.A;__gym.push(x,y);for(let i=0;i<150;i++){tick(1);HOME()}const L=[],ph=()=>{const v=A.step/2;return v-Math.floor(v)};let was=ph();for(let n=0;L.length<12&&n<900;n++){tick(1);HOME();const p=ph(),want=L.length/12;if(L.length===0?p<was:p>=want)L.push(SNAP());was=p}return L};
window.ACT=(f,t)=>{SET(f[0],f[1],0);__gym.walk(t[0],t[1]);const L=[];let seen=false;for(let i=0;i<1500;i++){tick(1);const u=__gym.A.act?__gym.A.act.u:null;if(u===null){if(seen)break;continue}seen=true;if(L.length<12&&u>=(L.length+.35)/11.7)L.push(SNAP())}return L};
window.SHEET=(n,L,k,mode)=>{const c=document.createElement('canvas');c.width=2560;c.height=1536;const g=c.getContext('2d');g.fillStyle='#fdf3e2';g.fillRect(0,0,2560,1536);L.forEach((o,i)=>{g.save();g.translate(i*640+(mode==='hang'?320:335),1330);g.scale(o.face*k,k);m.walkTo(g,n,{...o,shade:0,mood:o.mood||(o.hands?'calm':'smile')},.6,1);g.restore()});return c.toDataURL('image/png')};window.READY=1}"""
import base64
meta = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for who in ('riwaa', 'nabdh'):
        g = b.new_page(viewport={'width': 620, 'height': 900}); g.on('pageerror', lambda e: print('ERR', e)); g.add_init_script(CLOCK)
        if who == 'nabdh':
            def swap(r): t = open(ROOT + '/lab/curse/gym/place.js').read(); r.fulfill(body=t.replace('riwaa', '@@').replace('nabdh', 'riwaa').replace('@@', 'nabdh'), content_type='text/javascript')
            g.route('**/gym/place.js', swap)
        g.goto(f'http://127.0.0.1:{srv.server_port}/lab/curse/gym/index.html'); g.wait_for_function('window.__gym', timeout=15000, polling=100); g.wait_for_timeout(300); g.evaluate(HELP); K = 4.7 if who == 'riwaa' else 6
        def save(name, L, mode='walk'):
            if len(L) % 4: print('!', who, name, len(L))
            meta[f'{who}_{name}'] = L
            for n in range(0, len(L), 4): d = g.evaluate('([n,L,k,m])=>SHEET(n,L,k,m)', [who, L[n:n + 4], K, mode]); open(f'{OUT}/GUIDE_{who.upper()}_{name}_{n // 4 + 1}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
        D = dict(SIDE=(1, 0), Q=(.72, .7), FRONT=(.02, 1), R=(.72, -.7), BACK=(.02, -1))
        for v, (x, y) in D.items():
            for n, a in (('RUN', 1), ('WALK', .86)): g.evaluate(f'SET(300,667,{math.atan2(y, x)})'); save(f'{n}_{v}', g.evaluate(f'CYCLE({x * a},{y * a})'))
        L = []
        for d in (1.5, .75, 0, -.75, -1.5, .75, .75, .75): g.evaluate(f'SET(640,667,{d});tick(40)'); L.append(g.evaluate('SNAP()'))
        save('STAND', L)
        for n, f, t in (('BLOCK_UP', (290, 650), (420, 545)), ('BLOCK_DOWN', (440, 545), (570, 650)), ('WALL', (640, 650), (730, 462)), ('LADDER', (790, 650), (790, 456)), ('ROPE', (895, 650), (895, 456))): save(n, g.evaluate(f'ACT({list(f)},{list(t)})'), 'hang')
        g.close()
    b.close()
json.dump(meta, open(OUT + '/moments.json', 'w')); print(len(meta))
