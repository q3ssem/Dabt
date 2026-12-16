"""Test the actual app shell at 430x932, with a fresh context per motion mode.

From the repo root, run: python 09_QA/sacred-dragon-motion.py . motion.json --verify
Optional: set CHROME_BIN to a Chromium executable. The report is not a device pass.
"""
import argparse, pathlib, http.server, threading, functools, json, os
from playwright.sync_api import sync_playwright
from contextlib import contextmanager
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
@contextmanager
def serve(directory):
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(directory))) as s:
        threading.Thread(target=s.serve_forever, daemon=True).start()
        try: yield f'http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html#home'
        finally: s.shutdown()

probe="""() => {
    const main=document.querySelector('main#screen');
    return {page:main.dataset.crPage, reduced:document.documentElement.dataset.motion, css:main.className,
            animations:main.getAnimations().map(a=>({name:a.animationName||'WAAPI',duration:a.effect.getTiming().duration,
            transforms:a.effect.getKeyframes().map(f=>f.transform).filter(Boolean), state:a.playState}))};
}"""
def check(browser,url,mode):
    c=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,device_scale_factor=3,
                          reduced_motion=mode,locale="ar-SA",service_workers='allow')
    page=c.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(e.stack or str(e)))
    page.set_default_timeout(10000)
    resp=page.goto(url, wait_until="domcontentloaded")
    page.wait_for_selector('main#screen[data-cr-page=home] .omega-home')
    page.wait_for_timeout(250)
    out={'http':resp.status,'mode':mode,'initial':page.evaluate(probe),'errors':errors,'routes':[]}
    def press():
        b=page.locator('.omega-home .omega-portal').first
        box=b.bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        page.mouse.move(x,y);page.mouse.down()
        page.wait_for_timeout(230)
        state=b.evaluate("""n=>({active:n.matches(':active'),transform:getComputedStyle(n).transform,scale:getComputedStyle(n).scale,transition:getComputedStyle(n).transitionDuration})""")
        page.mouse.move(1,1);page.mouse.up()
        return state
    out['press']=press()
    for path in ['library','progress','settings','home']:
        page.locator(f'nav button[data-page={path}]').tap()
        page.wait_for_function("p=>document.querySelector('#screen').dataset.crPage===p", arg=path)
        out['routes'].append(page.evaluate(probe))
    page.wait_for_timeout(350)
    out['settled']=page.evaluate(probe)
    out['height']=page.evaluate('()=>[document.documentElement.scrollHeight,innerHeight]')
    if mode=='no-preference':
        page.locator('nav button[data-page=settings]').tap()
        page.wait_for_selector('input[name=motion]',state='attached')
        out['choices']=page.locator('input[name=motion]').evaluate_all("els=>els.map(e=>[e.value,e.checked])")
        reduce=page.locator('input[name=motion][value=reduce]')
        if reduce.count():
            reduce.check()
            page.wait_for_function("document.documentElement.dataset.motion==='reduce'")
            page.locator('nav button[data-page=home]').tap()
            out['inApp']=page.evaluate(probe)
            page.wait_for_timeout(250)
            out['inAppPress']=press()
    c.close();return out
if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('repo',type=pathlib.Path)
    args.add_argument('output',type=pathlib.Path)
    args.add_argument('--chromium',default=os.environ.get('CHROME_BIN'))
    args.add_argument('--verify',action='store_true')
    a=args.parse_args()
    with sync_playwright() as p, serve(a.repo.resolve()) as url:
        browser=p.chromium.launch(**({'executable_path':a.chromium} if a.chromium else {}))
        results=[check(browser,url,m) for m in ('no-preference','reduce')]
        browser.close()
    print(json.dumps(results,ensure_ascii=False))
    a.output.write_text(json.dumps(results,ensure_ascii=False,indent=2))
    if a.verify:
        normal,reduced=results
        for m in results:
            assert not m['errors'] and m['http']==200
            assert not m['settled']['animations']
            assert m['height'][0]<=m['height'][1]
            assert m['press']['active']
            assert len(m['routes'])==4
        assert all(len(x['animations'])<=1 for x in normal['routes'])
        assert any(len(x['animations'])==1 for x in normal['routes'])
        assert normal['press']['scale']=='none'
        assert not any(a['transforms'] for x in reduced['routes']+[normal['inApp']] for a in x['animations'])
        for press in [reduced['press'],normal['inAppPress']]:
            assert press['active'] and press['transform']=='none' and press['scale']=='none'
