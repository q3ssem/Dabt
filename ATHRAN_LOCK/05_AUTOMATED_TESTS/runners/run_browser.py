import concurrent.futures as cf, json, os, pathlib, re, subprocess, sys, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
root=pathlib.Path.cwd()
webkit=os.environ.get('ENGINE_LOCK_WEBKIT')=='1'
cases={
 'B01':'09_TEST_REPORTS/browser_qa_rc08.py',
 'B02':'09_TEST_REPORTS/browser_check.py',
 'B03':'09_TEST_REPORTS/offline_browser_qa_R08.py',
 'B05':'tests/browser_r05.py',
 'B06':'09_TEST_REPORTS/browser_touch.py',
 'B07':'qa/browser.py',
}
def run(batch,width):
 patch=(root/'full'/batch/cases[batch])
 s=patch.read_text().replace('/usr/bin/chromium','/tmp/chromium').replace("'width':430",f"'width':{width}").replace('==430',f'=={width}').replace('(1290,2796)',f'({width*3},2796)')
 if webkit:
  s=re.sub(r"p\.chromium\.launch\(executable_path=[^\n]+?\]\)", "p.webkit.launch()", s)
  if batch=='B03':
   start=s.index('  session=c.new_cdp_session(page)')
   end=s.index('  page.wait_for_timeout(450)',start)
   s=s[:start]+'''  if cancel:
   return
  page.mouse.move(x,y)
  page.mouse.down()
  page.mouse.move(u,v,steps=8)
  page.mouse.up()
'''+s[end:]
   s=s.replace('PASS_REAL_CDP_TOUCH_AND_CANCEL','PASS_WEBKIT_MOUSE_DRAG; native touch cancellation Chromium only')
  if batch=='B06':
   s=s.replace('; cdp=ctx.new_cdp_session(page)','')
   start=s.index("  cdp.send('Input.dispatchTouchEvent'")
   end=s.index('  page.wait_for_timeout(50)',start)
   s=s[:start]+'''  page.mouse.move(x,y)
  page.mouse.down()
  page.mouse.move(xx,yy,steps=8)
  page.mouse.up()
'''+s[end:]
   s=s.replace('Chromium touch via CDP','WebKit mouse pointer gestures')
  if batch=='B07':
   s=s.replace("'8767'","'8768'").replace('127.0.0.1:8767','127.0.0.1:8768').replace("'chromium':'PASS'", "'webkit':'PASS'")
 if batch=='B07':
  s=s.replace("def snap(id,state):page.screenshot", "def snap(id,state):\n   hero=page.locator('.hero img');hero.evaluate('(img)=>img.decode()');assert hero.get_attribute('data-pose')!='original_portrait_only';page.screenshot")
 server=None
 env=os.environ.copy()
 if batch in ('B01','B02','B06'):
  server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(root/'full'/batch)))
  threading.Thread(target=server.serve_forever,daemon=True).start()
  origin=f'http://127.0.0.1:{server.server_port}'
  env['B06_TEST_URL']=origin+'/'
  env['B01_URL']=origin+'/03_SOURCE_CODE/HOST_FIXTURE/'
  if batch=='B02':
   s=s.replace(" ctx.route('https://qa.invalid/**',route)","").replace("https://qa.invalid/03_SOURCE_CODE/qa.html",origin+'/03_SOURCE_CODE/rc5-qa.html').replace('Chromium intercepted HTTPS route; NOT real HTTP','RC5 engine via B02 renderer and Host, loopback HTTP').replace('B02-QA:mindlab6','B02-RC5-QA:mindlab6')
 # Keep widths and run outputs independent of archive evidence.
 evidence=root/'evidence'/('browser-webkit' if webkit else 'browser')/str(width)/batch
 evidence.mkdir(parents=True,exist_ok=True)
 s=s.replace('report={}\n',f'report={{}}\nDEST=Path({str(evidence)!r})\n') if batch=='B01' else s
 if batch=='B01':s=s.replace("ROOT/'08_BROWSER_EVIDENCE'/id/engine","DEST/id/engine")
 if batch=='B02':s=s.replace("root/'08_BROWSER_EVIDENCE'/f",f"Path({str(evidence)!r})/f")
 if batch=='B03':
  s=s.replace("ev=root/'08_BROWSER_EVIDENCE'/'OFFLINE_CHROMIUM_R08_FINAL'",f"ev=Path({str(evidence)!r})")
 if batch=='B06':s=s.replace("E=R/'08_BROWSER_EVIDENCE'",f"E=Path({str(evidence)!r})")
 if batch=='B05':s=s.replace("root/'evidence'/f",f"Path({str(evidence)!r})/f")
 if batch=='B07':
  s=s.replace("out=root/'qa/browser'",f"out=pathlib.Path({str(evidence)!r})")
  s=s.replace("root/'qa/browser-results.json'",f"pathlib.Path({str(evidence / 'browser-results.json')!r})")
 f=patch.with_name(f'.engine_lock_{int(webkit)}_{width}_'+patch.name)
 f.write_text(s)
 try:
  job=subprocess.run([sys.executable,str(f)],cwd=patch.parents[1],env=env,capture_output=True,text=True,timeout=200)
  (evidence/'run.log').write_text(job.stdout+job.stderr)
  print(batch,width,job.returncode,job.stdout[-1400:],job.stderr[-350:],flush=True)
 except subprocess.TimeoutExpired as e:
  (evidence/'run.log').write_bytes((e.stdout or b'')+(e.stderr or b'')+b'\ntimeout')
  print(batch,width,'timeout',flush=True)
 finally:
  f.unlink(missing_ok=True)
  if server:server.shutdown()
width=int(sys.argv[1])
with cf.ThreadPoolExecutor(max_workers=5) as ex: list(ex.map(lambda n:run(n,width),sys.argv[2:] or list(cases)))
