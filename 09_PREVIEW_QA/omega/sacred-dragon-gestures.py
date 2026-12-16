"""Run real touch drags through the app with disposable browser data.
Usage: python gesture_qa.py ROOT AFTER.json [CHROMIUM_PATH].
No engine or storage writes. Only the blur notification and foreign pointercancel
are synthetic interruptions interleaved into genuine CDP touchscreen gestures.
"""
from pathlib import Path
import sys,functools,http.server,threading,json,os
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=sys.argv[1]))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/03_APPLICATION/index.html#puzzle/'
results=[]; errors=[]
def run(b,sz):
    ctx=b.new_context(viewport={'width':sz[0],'height':sz[1]},has_touch=True,is_mobile=True,device_scale_factor=3,reduced_motion='reduce')
    p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
    c=ctx.new_cdp_session(p); host=p.locator('.puzzle-runtime')
    def touch(kind,x=0,y=0):
        c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[] if kind in ('End','Cancel') else [dict(x=x,y=y,id=1)]))
    def center(q):
        q.scroll_into_view_if_needed()
        bb=q.bounding_box();return round(bb['x']+bb['width']/2),round(bb['y']+bb['height']/2)
    def check(name,result,expected):
        results.append(dict(viewport=sz,test=name,observed=result,expected=expected,passed=result==expected));print(results[-1],flush=True)
    def load(game):
        assert p.goto(url+game,wait_until='domcontentloaded').status==200
        p.wait_for_function("()=>document.querySelector('.cr-stage-tile:enabled,.cr-open-recovery')||document.querySelector('.runtime-mount:not(.cr-preparing) .puzzle-runtime')?.getClientRects().length",timeout=14000)
        tile=p.locator('.cr-stage-tile:enabled').first
        if tile.is_visible(): tile.tap()
        p.evaluate('document.fonts.ready')
        p.wait_for_timeout(350)
    load('pz_pvalve')
    valve=host.locator('.ab-valve').first; valve.wait_for(timeout=25000)
    reading=host.locator('.ab-live-dial')
    def total():return int(reading.get_attribute('data-total'))
    def swipe(deltas,cancel=False):
        x,y=center(valve);touch('Start',x,y)
        for dx,dy in deltas:touch('Move',x+dx,y+dy)
        touch('Cancel' if cancel else 'End')
        p.wait_for_timeout(50)
    t=total()
    swipe([(46,1),(1,0)])
    check('005 drag away then return does not become a tap',total(),t)
    t=total();swipe([(40,0)],True);check('005 touchCancel',total(),t)
    swipe([(1,42)]);check('005 vertical swipe',total(),t)
    valve.tap();check('005 tap',total(),t+1)
    swipe([(48,0)]);check('005 right',total(),t+2)
    swipe([(-48,0)]);check('005 left',total(),t+1)
    valve.press('Enter');check('005 keyboard Enter',total(),t+2)
    p.close()
    p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
    c=ctx.new_cdp_session(p);host=p.locator('.puzzle-runtime')
    load('pz_ice')
    lake=host.locator('.lake');lake.wait_for(timeout=25000)
    counter=host.locator('.counter').first
    def turns():p.wait_for_timeout(100);return int(counter.inner_text().split(':')[-1].strip())
    def reset():
        host.locator('[data-action=reset]').press('Enter')
        p.wait_for_timeout(350)
        assert turns()==0, 'reset did not clear current turns'

    directions=[(0,-60),(60,0),(0,60),(-60,0)]
    for i,(dx,dy) in enumerate(directions):
        host.locator(f'[data-direction="{i}"]').tap()
        if turns():break
    else:raise ValueError('No valid opening swipe')
    reset()
    def slide(interrupt=''):
        x,y=center(lake);touch('Start',x,y);touch('Move',x+dx,y+dy)
        if interrupt=='blur':p.evaluate("() => window.dispatchEvent(new Event('blur'))")
        if interrupt=='secondary':lake.evaluate("(el)=>el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:99999,isPrimary:false,bubbles:true}))")
        touch('Cancel' if interrupt=='cancel' else 'End');p.wait_for_timeout(60)
    slide('blur');check('030 focus loss during swipe',turns(),0)
    reset();slide('cancel');check('030 touchCancel',turns(),0)
    reset();slide('secondary');check('030 foreign cancel preserves primary',turns(),1)
    reset();slide();check('030 normal swipe',turns(),1)
    host.locator('[data-action=undo]').press('Enter');p.wait_for_timeout(300);check('030 undo',turns(),0)
    host.locator('[data-action=redo]').press('Enter');p.wait_for_timeout(300);check('030 redo',turns(),1)
    ctx.close()
with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':sys.argv[3]} if len(sys.argv)>3 else {}))
    try:
        for size in ([430,932],[390,844],[375,667]):run(browser,size)
    finally:
        browser.close();server.shutdown()
        Path(sys.argv[2]).write_text(json.dumps({'results':results,'errors':errors},indent=2))
assert results and all(t['passed'] for t in results) and not errors
