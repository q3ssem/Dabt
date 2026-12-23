# letters arrive last: does any game break?
import sys,time,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from serve import serve,ROOT;from playwright.sync_api import sync_playwright;import os
srv=serve();bad=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for i in sorted(x for x in os.listdir(ROOT+'/games') if os.path.isdir(ROOT+'/games/'+x)):
        c=b.new_context(viewport={'width':430,'height':932},service_workers='block');g=c.new_page()
        g.route('**/*.woff2',lambda r:(time.sleep(.25),r.continue_()))
        g.goto(srv.url);g.wait_for_function('self.__app',timeout=60000);g.evaluate("i=>__app.go(i)",i)
        try:g.wait_for_selector('#room iframe.on',timeout=12000);g.wait_for_timeout(250);assert g.evaluate('__app.inside()')
        except Exception:bad.append((i,g.evaluate("JSON.parse(localStorage['app:v1:faults']||'[]').map(x=>x.text+x.stack.slice(0,160))")))
        c.close()
print("نجح: كل لعبة تفتح ولو تأخر الخط" if not bad else f"مرفوض {bad}");sys.exit(1 if bad else 0)
