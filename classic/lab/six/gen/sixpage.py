import sys,threading,functools,http.server
from playwright.sync_api import sync_playwright as P
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/six'));threading.Thread(target=s.serve_forever,daemon=True).start()
with P() as p:
    for eng,sch,w,h in(('webkit','light',430,932),('chromium','dark',375,667)):
        b=getattr(p,eng).launch();c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,color_scheme=sch,has_touch=True);g=c.new_page();E=[]
        g.on('pageerror',lambda e:E.append(str(e)[:200]));g.on('response',lambda r:r.status>399 and 'favicon' not in r.url and E.append(r.url))
        g.goto(f'http://127.0.0.1:{s.server_port}/index.html');g.wait_for_timeout(900);g.screenshot(path=f'/home/claude/work/s6/page_{eng}.png',full_page=True)
        print(eng,'overflow',g.evaluate('document.documentElement.scrollWidth-innerWidth'))
        for id in 'cross turns taxi press thread farms gates'.split():
            g.click(f'[data-open={id}]');g.wait_for_selector('#wait',state='hidden',timeout=20000);f=[x for x in g.frames if f'beta/{id}/' in x.url][0];f.wait_for_function('self.__game&&__game.loaded');g.wait_for_timeout(500)
            f.evaluate('typeof __game.open');out=[]
            B=lambda t:f.locator('button',has_text=t).first
            f.evaluate("__game.open(2)");g.wait_for_timeout(400);B('تلميح').click();g.wait_for_timeout(500);g.screenshot(path=f'/home/claude/work/s6/hint_{id}_{eng}.png')
            # follow the hint function from the start to the end
            r=f.evaluate("""async id=>{const R=await import('./rules.js'),B=(await import('./stages.js')).default,o=[];for(const st of B){let s=R.fresh(st),n=0;while(!R.won(st,s)&&n++<90){const h=R.hint(st,s);let m=h==null||h.back?null:Array.isArray(h)?h:typeof h==='number'?h:h.next??h.m??h.way?.[0]??h.move;if(m==null){o.push('hint '+JSON.stringify(h));break}s=R.apply(st,s,m)}o.push(R.won(st,s)?n:'x')}return o}""",id);out.append(r)
            sol=f.evaluate("import('./stages.js').then(m=>m.default[0].sol)");f.evaluate('__game.open(0)');g.wait_for_timeout(400)
            pts=f.evaluate('m=>{const v=__game.view;return __game.V.way(m).map(p=>[p[0]*v.sc+v.ox,p[1]*v.sc+v.oy])}',sol[0]);g.mouse.move(*pts[0]);g.mouse.down();[g.mouse.move(*q,steps=6) for q in pts[1:]];g.mouse.up();g.wait_for_timeout(1300);a=f.evaluate('__game.n');B('تراجع').click();g.wait_for_timeout(500);out.append((a,f.evaluate('__game.n')))
            B('الحل').click();g.wait_for_timeout(600);yes=f.locator('button:visible').all_inner_texts();out.append(yes[-4:])
            g.screenshot(path=f'/home/claude/work/s6/sol_{id}_{eng}.png');print(id,out,flush=True)
            g.reload();g.wait_for_timeout(700)
        print(E);b.close()
