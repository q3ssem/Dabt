# Plays the whole trial by touch inside the app itself, so that keeping and coming back are the real ones: python3 play.py webkit|chromium light|dark folder-for-pictures [width height]
# It makes its own private copy of the app with the trials shown; nothing in the repository changes. For sound WebKit needs gstreamer1.0-libav and gstreamer1.0-plugins-good
import sys,functools,http.server,threading,json,os,re,subprocess,tempfile
from playwright.sync_api import sync_playwright
eng,sch,out=sys.argv[1:4];w,h=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (430,932)
os.makedirs(out,exist_ok=True)
APP=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../app'));ROOT=tempfile.mkdtemp()
subprocess.run(['node','check/build.mjs','--beta','--out',ROOT],cwd=APP,check=True,capture_output=True);f=ROOT+'/app.json';t=open(f).read();open(f,'w').write(re.sub(r'"stage":"\w+"','"stage":"trial"',t));subprocess.run(['node','check/build.mjs'],cwd=APP,capture_output=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{s.server_port}/index.html#curse';bad=[];ok=lambda y,t:(print(('ok   ' if y else 'FAIL ')+t,flush=True),y or bad.append(t))
# the sound: every engine made is kept, so that its state after the first touch can be read
AU='''(()=>{const O=self.AudioContext||self.webkitAudioContext;self.__ac=[];self.__played=0;if(!O)return;const N=class extends O{constructor(...a){super(...a);__ac.push(this)}};self.AudioContext=N;if(self.webkitAudioContext)self.webkitAudioContext=N;const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){self.__played++;return s.apply(this,a)}})()'''
with sync_playwright() as p:
    b=getattr(p,eng).launch();c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,color_scheme=sch,has_touch=True,is_mobile=True)
    c.add_init_script(AU);g=c.new_page();err=[]
    g.on('pageerror',lambda e:err.append(str(e)));g.on('console',lambda m:m.type=='error' and err.append(m.text));g.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
    n=[0]
    def shot(t):n[0]+=1;g.screenshot(path=f'{out}/{n[0]:02d}_{t}.png')
    def load():
        global F
        (g.reload if n[0] else lambda:g.goto(U))()
        for _ in range(150):
            g.wait_for_timeout(200);L=[f for f in g.frames if 'beta/curse' in f.url]
            if L and L[0].evaluate('!!self.__game'):break
        else:sys.exit('FAIL the game never opens')
        F=L[0];F.evaluate("async()=>{self.SP=(await import('./parts/p01/place.js')).default.spots}");g.wait_for_timeout(900)
        if F.evaluate("document.querySelector('.isle').classList.contains('night')")!=(sch=='dark'):F.locator('.isle > .hd .th').tap();g.wait_for_timeout(500)
    load()
    ok(F.evaluate("document.querySelector('.isle').classList.contains('night')")==(sch=='dark'),'theme '+sch)
    g.wait_for_timeout(700);talk=lambda:F.evaluate("[...document.querySelectorAll('.talk')].map(e=>e.textContent)");shot('hello');ok(bool(talk()),'first words')
    def quiet():
        for _ in range(40):
            if not talk() and not F.evaluate('__game.P.busy'):return
            g.touchscreen.tap(w/2,h*.2);g.wait_for_timeout(350)
        ok(False,'stuck: never quiet')
    glass=lambda id:F.evaluate(f"(()=>{{const s=SP.find(s=>s.id==='{id}');return __game.P.glass(s.box[0]+s.box[2]/2,s.box[1]+s.box[3]/2)}})()")
    def still():
        for _ in range(300):
            g.wait_for_timeout(100)
            if not F.evaluate('__game.P.moving'):return True
        ok(False,'never arrives');return False
    def tap(id):
        for _ in range(14):
            quiet();x,y=glass(id)
            if 14<x<w-14:break
            g.touchscreen.tap(w-24 if x>w-14 else 24,h*.79);g.wait_for_timeout(400);still();g.wait_for_timeout(500)
        else:return ok(False,f'cannot reach {id}, seen at {x:.0f}')
        g.touchscreen.tap(x,y);still();g.wait_for_timeout(400)
    st=lambda:F.evaluate('__game.book.story.p01')
    tap('mark');tap('boat');a=g.evaluate("({n:__ac.length,s:__ac.map(a=>a.state),p:__played})");ok('running' in a['s'] and a['p']>0,f'sound after the first touch {a}')
    shot('boat');tap('desk');ok(bool(talk()),'desk: something lacks');tap('gate');shot('gate');ok(bool(talk()) and not F.query_selector('.fin'),'gate is shut');tap('net');shot('net');tap('net');quiet();ok(st()['bag']==['crank'],'crank in the bag');shot('bag')
    load();ok(st()['bag']==['crank'],'bag kept after closing the app and opening it');g.wait_for_timeout(500);quiet()
    tap('desk');quiet();F.locator('.bag button').tap();g.wait_for_timeout(200);tap('desk')
    for _ in range(60):
        if F.evaluate('!!__game.stage'):break
        if talk():g.touchscreen.tap(w/2,h*.2)
        g.wait_for_timeout(250)
    ok(F.evaluate('!!__game.stage'),'board opens');g.wait_for_timeout(1500);shot('board')
    S=F.evaluate("import('./parts/p01/stages.js').then(m=>m.default[0])")
    def play(ms,q):
        G=F.evaluate("__game.stage.view");P=lambda c,W:(G['ox']+G['sc']*(19+(c%7+.5)*56),G['oy']+G['sc']*(152+(c//7)*50-(W+1 if S['land'][c]=='r' else int(S['land'][c]))*10+10));sel=[F.evaluate('__game.stage.V.who')]
        for m in ms:
            if m[0]=='w':x,y=G['ox']+G['sc']*(84+262*m[1]/3),G['oy']+G['sc']*590
            else:
                if sel[0]!=m[0]:g.touchscreen.tap(*P(q[m[0]+1],q[0]));g.wait_for_timeout(120);sel[0]=m[0]
                x,y=P(m[1],q[0])
            g.touchscreen.tap(x,y);q[0 if m[0]=='w' else m[0]+1]=m[1]
            for _ in range(80):
                g.wait_for_timeout(60)
                if F.evaluate('__game.stage.V.idle'):break
            if F.evaluate('__game.stage.s')!=q:ok(False,f'move {m}: {F.evaluate("__game.stage.s")} not {q}');return
    q=[S['w'],*S['at']];play(S['sol'][:4],q);shot('half');F.locator('.lab .ls').tap();g.wait_for_timeout(1500);ok(not F.evaluate('!!__game.stage'),'left the board half done')
    load();g.wait_for_timeout(500);quiet()
    tap('desk')
    for _ in range(40):
        if F.evaluate('!!__game.stage'):break
        g.wait_for_timeout(250)
    g.wait_for_timeout(1200);ok(F.evaluate('__game.stage&&__game.stage.s')==q,'board as it was left');play(S['sol'][4:],q);g.wait_for_timeout(1500);ok(F.is_visible('.win'),'won in the least moves');ok(str(S['par']) in F.inner_text('.win'),'win says '+F.inner_text('.win').replace('\n',' | '));shot('won')
    F.locator('.nx').tap();g.wait_for_timeout(4000);shot('changed');quiet();ok(st().get('done')==1,'the place has changed');ok(not F.evaluate('__game.P.busy'),'free to walk');tap('gate')
    for _ in range(40):
        if F.query_selector('.fin'):break
        g.wait_for_timeout(200)
    ok(bool(F.query_selector('.fin')),'the end is reached');shot('end');ok(not err,'no errors '+str(err[:4]))
    print(eng,b.version,sch,f'{w}x{h}','ALL OK' if not bad else f'{len(bad)} FAILED');b.close()
sys.exit(bool(bad))
