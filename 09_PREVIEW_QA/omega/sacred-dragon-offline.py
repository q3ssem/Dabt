"""Sacred Dragon end-to-end offline regression from an exact local candidate."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import argparse, json, os
from playwright.sync_api import sync_playwright

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--browser', default='chromium', choices=['chromium','webkit'])
p.add_argument('--root', default=str(Path(__file__).resolve().parents[2]))
p.add_argument('--output', required=True)
a = p.parse_args()
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=a.root))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
entry=url+'/03_APPLICATION/index.html'
errors=[]
results={'browser':a.browser,'groups':{},'offlineMounts':[],'pageErrors':errors}
msg='''({group,type})=>new Promise((resolve,reject)=>{
  const c=new MessageChannel(),t=setTimeout(()=>reject(Error('worker timeout')),120000);
  c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};
  navigator.serviceWorker.controller.postMessage({type,group,mode:'fast'},[c.port2])
})'''
def open_page(ctx):
    page=ctx.new_page()
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(entry,wait_until='domcontentloaded',timeout=60000)
    page.locator('[data-portal=journey]').wait_for(timeout=30000)
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
    return page
try:
    with sync_playwright() as pw, TemporaryDirectory(prefix='sacred-dragon-') as profile:
        kind=getattr(pw,a.browser)
        options=dict(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
        binary=os.getenv('CHROMIUM_PATH') if a.browser=='chromium' else os.getenv('WEBKIT_PATH')
        if binary: options['executable_path']=binary
        if a.browser=='chromium': options['args']=['--no-sandbox']
        ctx=kind.launch_persistent_context(profile,**options)
        page=open_page(ctx)
        results['generation']=page.evaluate("fetch('/GENERATION_MANIFEST.json').then(x=>x.arrayBuffer()).then(x=>crypto.subtle.digest('SHA-256',x)).then(x=>Array.from(new Uint8Array(x),y=>y.toString(16).padStart(2,'0')).join(''))")
        for group in ['brain','library']:
            for n in range(350):
                batch=page.evaluate(msg,{'group':group,'type':'library-offline-batch'})
                if batch['status']=='busy':
                    page.wait_for_timeout(150)
                    continue
                assert batch['status']=='ok',batch
                if batch['complete']: break
            completion=page.evaluate(msg,{'group':group,'type':'library-offline-status'})
            assert completion['complete'] and completion['readyFiles']==completion['totalFiles'],completion
            results['groups'][group]=[completion['readyFiles'],completion['totalFiles']]
            print('download',group,results['groups'][group],flush=True)
        ctx.close()
        server.shutdown()
        # Reopen the same disposable profile with HTTP server stopped and browser offline.
        ctx=kind.launch_persistent_context(profile,**options)
        page=open_page(ctx)
        for group in results['groups']:
            assert page.evaluate(msg,{'group':group,'type':'library-offline-status'})['complete']
        mount=page.locator('.runtime-mount:not(.cr-preparing) .puzzle-runtime')
        for puzzle in ['pz_untangle','pz_stroke','pz_pipe','pz_ice','pz_pvalve','pz_pheart']:
            page.evaluate("id=>location.hash='#puzzle/'+id",puzzle)
            tile=page.locator('.cr-stage-tile:enabled').first
            page.locator('.cr-stage-tile:enabled,.runtime-mount:not(.cr-preparing) .puzzle-runtime,.cr-open-recovery').first.wait_for(timeout=15000)
            if tile.is_visible(): tile.tap()
            mount.first.wait_for(timeout=15000)
            assert page.locator('.cr-open-recovery').count()==0,puzzle
            results['offlineMounts'].append(puzzle)
            page.evaluate("location.hash='#home'")
            page.locator('[data-portal=journey]').wait_for()
        r=page.evaluate("""async()=>{const r=await fetch('/04_PUZZLES/dragonwar1/042/assets/r10/turn_01.m4a',{headers:{Range:'bytes=0-15'}});return [r.status,(await r.arrayBuffer()).byteLength]}""")
        assert r==[206,16],r
        results['offlineRange']=r
        page.goto(url+'/NEUROGENESIS/index.html',wait_until='domcontentloaded')
        assert page.locator('[data-hold=cognitive]').count()==2
        results['brainCatalogAndHolds']=True
        assert not errors,errors
        ctx.close()
finally:
    Path(a.output).write_text(json.dumps(results,indent=2)+'\n')
    print(json.dumps(results))
