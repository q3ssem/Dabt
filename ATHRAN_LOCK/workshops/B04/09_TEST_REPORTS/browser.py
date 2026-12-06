import pathlib, functools, http.server, threading,json
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];reports=[]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  for name,b,opts in [('Chromium',p.chromium,{'executable_path':'/usr/bin/chromium','args':['--no-sandbox']}),('WebKit',p.webkit,{})]:
   try:
    browser=b.launch(**opts);page=browser.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True);page.goto(f'http://127.0.0.1:{server.server_port}/07_LAB/index.html',timeout=5000);page.locator('.character-image').wait_for(timeout=4000);reports.append({'browser':name,'status':'START_RENDERED_ONLY'});browser.close()
   except Exception as e:reports.append({'browser':name,'status':'BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) or 'Executable doesn' in str(e) else 'FAIL','detail':str(e)[:600]})
finally:server.shutdown();(root/'09_TEST_REPORTS/BROWSER_REPORT.json').write_text(json.dumps(reports,indent=2))
print(reports)
