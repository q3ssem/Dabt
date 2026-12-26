# the two walk along the quay: is he quiet when she stands, does a foot slide
exec(open('/home/claude/work/tide/clim.py').read().split('with sync_playwright')[0])
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);g.on('pageerror',lambda e:print('ERR',e));g.add_init_script(CL);g.goto(f'http://127.0.0.1:{s.server_port}/app/beta/curse/index.html');g.wait_for_function('window.__game',timeout=20000,polling=100)
    for _ in range(14):g.evaluate('tick(30)');g.mouse.click(195,150);g.wait_for_timeout(200)
    g.evaluate('()=>{const s=document.createElement("style");s.textContent=".talk,.how,.bag,.act,.pad{display:none!important}";document.head.append(s);__game.P.hold(false)}')
    fr=[]
    def walk(x,y,n,step,keep):
        g.evaluate(f'()=>__game.P.walk({x},{y},null,true)');mv=0
        for i in range(n):
            g.evaluate(f'tick({step})')
            if i in keep: fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').crop((0,500,780,1330)).resize((390,415)))
        for i in range(60):
            g.evaluate('tick(2)');v=g.evaluate('Math.hypot(__game.P.B.vx,__game.P.B.vy)');mv+=v>14
        print((x,y),'boy still moving in the last 60:',mv,g.evaluate('[__game.P.A.x,__game.P.B.x].map(Math.round)'))
    walk(560,630,40,3,range(12,20));walk(345,525,160,3,[]);walk(740,435,300,3,[]);walk(1220,437,420,3,[]);walk(300,630,420,3,range(60,68))
    o=Image.new('RGB',(3120,830))
    for i,f in enumerate(fr):o.paste(f,(i%8*390,i//8*415))
    o.resize((1920,511)).save('steps.png');b.close()
