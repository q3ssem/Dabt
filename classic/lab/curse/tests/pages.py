import functools,http.server,threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/work/tide/site2'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch()
    for i,v in ((1,'__game'),(2,'__gym')):
        g=b.new_page(viewport={'width':390,'height':760});g.on('pageerror',lambda e:print('ERR',e));g.on('response',lambda r:r.status>=400 and print(r.status,r.url));g.goto(f'http://127.0.0.1:{s.server_port}/');g.wait_for_timeout(1500)
        if i==1:g.screenshot(path='/home/claude/work/tide/pick.png')
        g.click(f'#pick button:nth-of-type({i})');g.wait_for_function('window.'+v,timeout=15000);g.wait_for_timeout(2500);g.screenshot(path=f'/home/claude/work/tide/p{i}.png');print(v,'ok')
