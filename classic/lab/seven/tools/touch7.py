# real drags with a mouse-as-finger: every move of the known answer is made by hand on the board
import functools,http.server,threading,sys,re
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/seven'));threading.Thread(target=s.serve_forever,daemon=True).start()
ST={g:None for g in sys.argv[1:]}
import subprocess,json
J='''const fs=require('fs');const o={};for(const g of %s){const t=fs.readFileSync('/home/claude/seven/beta/'+g+'/main.js','utf8');const i=t.indexOf('stages_default=')+15;let d=0,j=i;for(;j<t.length;j++){if('[{('.includes(t[j]))d++;if(']})'.includes(t[j]))d--;if(!d)break}o[g]=eval(t.slice(i,j+1))}console.log(JSON.stringify(o))'''%json.dumps(sys.argv[1:])
ST=json.loads(subprocess.check_output(['node','-e',J]))
def geo(id,st):
    if id=='taxi':
        c=min(426/st['n'],84);cy=min(464/st['m'],c*1.1);x0=215-st['n']*c/2;y0=420-st['m']*cy/2;return lambda p:(x0+(p%st['n']+.5)*c,y0+(p//st['n']+.5)*cy)
    if id=='gates':
        w,h=st['w'],st['h'];ux=90 if w>4 else 108;uy=min(400/(h-1),ux*1.1);x0=215-(w-1)*ux/2;y0=405-(h-1)*uy/2;return lambda p:(x0+p%w*ux,y0+p//w*uy)
    if id=='thread':return lambda i:(112 if i%2 else 318,528+i//2*61)
    if id=='curtains':return lambda i:(215-179*1.07+(st['R'][i][0]+st['R'][i][2]/2)*1.07,224+(st['R'][i][1]+st['R'][i][3]/2)*1.08)
    if id=='farms':
        n=st['n'];cx=410/n;cy=461/n;return lambda p:(215-n*cx/2+(p%n+.5)*cx,460-n*cy/2+(p//n+.5)*cy)
    if id=='press':
        n=len(st['m']);col=2 if n<=4 else 3;row=-(-n//col);w=414/col;h=min(312/row,138);return lambda i:(215+((min(col,n-i//col*col)-1)/2-i%col)*w,642+(i//col-(row-1)/2)*h)
    if id=='cross':
        W=414/len(st['routes']);return lambda i:(422-(i+.5)*W,710)
with sync_playwright() as p:
  for eng in('webkit','chromium'):
    b=getattr(p,eng).launch()
    for id in ST:
        c=b.new_context(viewport={'width':390,'height':844});g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.goto(f'http://127.0.0.1:{s.server_port}/index.html');g.locator(f'[data-open={id}]').click();F=None
        for _ in range(60):
            g.wait_for_timeout(200);X=[f for f in g.frames if f'beta/{id}/' in f.url]
            if X and X[0].evaluate('!!self.__game&&__game.loaded'):F=X[0];break
        R=[]
        for i in ([1,3] if id=='curtains' else [0,len(ST[id])//2,len(ST[id])-1]):
            st=ST[id][i];F.evaluate(f'__game.open({i})');g.wait_for_timeout(400);v=F.evaluate('__game.view');at=geo(id,st)
            px=lambda q:(q[0]*v['sc']+v['ox'],q[1]*v['sc']+v['oy'])
            def drag(a,z,n=8):
                g.mouse.move(*px(a));g.mouse.down();g.mouse.move(*px(z),steps=n);g.wait_for_timeout(60);g.mouse.up()
            if id=='taxi':
                g.mouse.move(*px(at(st['s'])));g.mouse.down()
                for q in st['sol']:g.mouse.move(*px(at(q)),steps=5);g.wait_for_timeout(25)
                g.mouse.up()
            elif id=='gates':
                for _,w in st['sol']:
                    a,z=map(at,st['ways'][w]);over=any(w in o[1:] for o in st.get('over') or []);k=.25 if over else .5;m=(a[0]+(z[0]-a[0])*k,a[1]+(z[1]-a[1])*k);drag((215,702),(m[0],m[1]+34));g.wait_for_timeout(250)
            elif id=='thread':
                for q in st['sol']:drag(at(q),(230,300));g.wait_for_timeout(600)
            elif id=='curtains':
                for q in st['sol']:
                    r=st['R'][q];cs=[(x,y) for x in range(6,int(r[2])-4,8) for y in range(6,int(r[3])-4,8)]
                    a=at(q);drag((a[0],a[1]),(a[0]+10,a[1]-90)) if not F.evaluate(f'(()=>{{return 0}})()') else 0;g.wait_for_timeout(750)
            elif id=='farms':
                for a,z in st['sol']:drag(at(a),at(z));g.wait_for_timeout(120)
            elif id=='press':
                for q in st['sol']:drag(at(q),(113,300));g.wait_for_timeout(900)
            elif id=='cross':
                for q,v2 in st['sol']:
                    for _ in range(v2):g.mouse.click(*px(at(q)));g.wait_for_timeout(120)
            for _ in range(90):
                if F.evaluate('__game.over'):break
                g.wait_for_timeout(150)
            R.append((i+1,F.evaluate('__game.over'),F.evaluate('__game.n')))
        print(eng,id,R,e[:2],flush=True);c.close()
    b.close()
