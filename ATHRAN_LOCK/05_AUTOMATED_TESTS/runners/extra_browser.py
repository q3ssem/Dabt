from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
import json,sys
ROOT=Path.cwd()
def read(p): return json.loads(p.read_text())
def service(batch):
    srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT/'full'/batch)))
    Thread(target=srv.serve_forever,daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_port}'
def assert_screen(page,width):
    assert page.evaluate('innerWidth')==width
    assert page.evaluate('devicePixelRatio')==3
    assert page.evaluate('document.dir')=='rtl'
    assert page.evaluate('document.documentElement.scrollWidth')<=width
def b04(page,url,n,root):
    proof=read(ROOT/'full/B04/B04_PREPRODUCTION/02_LOGIC_AND_LEVELS/INTERNAL_WITNESS_AND_RESULTS.json')
    page.goto(url+'/07_LAB/host.html')
    def open_station():
        page.locator('.station-nav').nth(n-10).tap()
        page.locator(f'[data-station="ml10_{n}"]').wait_for()
    open_station()
    page.locator('.character-image').evaluate('(img)=>img.decode()')
    assert page.locator('.success').count()==0
    page.get_by_role('button',name='تلميح',exact=True).tap()
    if n==10:
        for i,value in enumerate(proof['10']['witness']):
            piece=page.locator(f'[data-slot="{i}"]')
            for _ in range(3):
                if not piece.count() or piece.get_attribute('data-setting')==value: break
                piece.tap()
            if i==0:
                page.reload();open_station()
                assert page.locator('[data-slot="0"]').get_attribute('data-setting')==value
    elif n==11:
        for i,value in enumerate(proof['11']['witness']):
            field=page.locator(f'input[data-index="{i}"]')
            field.focus();field.press('Home')
            target=value-int(field.get_attribute('min'))
            for _ in range(target): field.press('ArrowUp')
        page.get_by_role('button',name='اختبار التدفق').tap()
    else:
        page.locator('[data-cell="0"]').tap()
        assert page.locator('[data-cell="12"]').get_attribute('data-occupied')=='true'
        for action,cell in proof['12']['support_runs'][2]['witness']:
            if action=='support': page.get_by_role('button',name='اختر وضع دعامة').tap()
            page.locator(f'[data-cell="{cell}"]').tap()
    page.locator('.success').wait_for()
    page.screenshot(path=str(root/'success.png'))
    page.reload();open_station()
    page.locator('.success').wait_for()
    other=(n-9)%3
    page.locator('.station-nav').nth(other).tap()
    assert page.locator(f'[data-station="ml10_{n}"]').count()==0
    open_station();page.locator('.success').wait_for()
    return 'B04 browser Host fixture; tap; keyboard for native range; success; reload and station switch'
def b08(page,url,n,root):
    proof=read(ROOT/'full/B08/tests/internal/research_results.json')
    page.goto(url+'/diagnostic.html')
    page.locator('#station').select_option(f'ml10_{n}')
    page.locator('[data-testid]').first.wait_for()
    page.locator('.b08-character img').evaluate('(img)=>img.decode()')
    page.screenshot(path=str(root/'start.png'))
    page.locator('#hint').tap()
    assert page.locator('#status').inner_text()=='HINT'
    if n==23:
        acts=[(f'fragment-{v}',f'tower-{t}-{s}') for t,row in enumerate(proof['network']['witness']) for s,v in enumerate(row)]
    elif n==24:
        page.get_by_test_id('collar-0').tap()
        assert page.locator('#status').inner_text()=='ERROR'
        acts=[]
        for item in proof['mechanical']['witness']:
            kind,i,v=item['action']
            acts.append((f'brace-{i}-{v}',) if kind=='brace' else (f'{kind}-{i}',))
    else:
        order,faces=proof['oath']['witnesses'][0]
        acts=[(f'token-{v}',f'face-{faces[i]}',f'socket-{i}') for i,v in enumerate(order)]
    for index,actions in enumerate(acts):
        for key in actions: page.get_by_test_id(key).tap()
        if index==0:
            page.locator('#save').tap()
            page.reload();page.locator('#station').select_option(f'ml10_{n}')
            page.locator('#restore').tap()
            assert page.locator('#status').inner_text()=='RESTORE'
    assert 'لا مكافآت أو انتقال إنتاجي' in page.locator('#status').inner_text()
    page.locator('.b08-character img').evaluate('(img)=>img.decode()')
    page.screenshot(path=str(root/'research-complete.png'))
    page.locator('#reset').tap()
    assert page.locator('#status').inner_text()=='RESET'
    return 'B08 archived diagnostic UI; taps, hint, local diagnostic save/reload, reset; research outcome only'
if __name__=='__main__':
    results=[]
    with sync_playwright() as p:
        backend=sys.argv[1] if len(sys.argv)>1 else 'chromium'
        try:
            browser=getattr(p,backend).launch(**({'executable_path':'/tmp/chromium','args':['--no-sandbox']} if backend=='chromium' else {}))
        except Exception as e:
            print(e);raise
        for batch,ns,fn in [('B04',range(10,13),b04),('B08',range(23,26),b08)]:
            srv,origin=service(batch)
            try:
                for w in (430,375,390):
                    for n in ns:
                        page=browser.new_page(viewport={'width':w,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
                        page.set_default_timeout(5500)
                        errors=[]
                        page.on('pageerror',lambda error:errors.append(str(error)))
                        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
                        folder=ROOT/'evidence'/'browser'/str(w)/batch/backend/f'ml10_{n}'
                        folder.mkdir(parents=True,exist_ok=True)
                        row={'station':f'ml10_{n}','width':w,'engine':backend}
                        try:
                            row['coverage']=fn(page,origin,n,folder)
                            assert_screen(page,w)
                            assert not errors,errors
                            row['status']='PASS'
                        except Exception as e:
                            row.update(status='FAIL',error=str(e),console=errors)
                            page.screenshot(path=str(folder/'failure.png'))
                        finally:page.close()
                        results.append(row);print(row,flush=True)
                        (ROOT/'evidence'/f'extra-browser-{backend}.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
            finally:srv.shutdown()
