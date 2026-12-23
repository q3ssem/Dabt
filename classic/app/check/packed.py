# Opens every game of the packed copy the way a player does, on a large and on a small phone: nothing missing, nothing broken, nothing outside the screen.
#   python3 check/packed.py <folder> [folder for pictures]
import os, sys, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from serve import serve
srv = serve(os.path.abspath(sys.argv[1])); pics = sys.argv[2] if len(sys.argv) > 2 else ''; bad = []; n = 0
if pics: os.makedirs(pics, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((430, 932), (375, 667)):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, service_workers='block'); g = c.new_page(); now = ['']
        g.on('pageerror', lambda e: bad.append(f'{w} {now[0]}: {e}')); g.on('response', lambda r: r.status >= 400 and bad.append(f'{w} {now[0]}: {r.status} {r.url[-60:]}'))
        g.goto(srv.url); g.wait_for_function('self.__app'); g.wait_for_timeout(500)
        if pics: g.screenshot(path=f'{pics}/{w}-home.png')
        for i in g.evaluate("[...document.querySelectorAll('[data-g]')].map(e=>e.dataset.g).filter((v,i,a)=>a.indexOf(v)===i)"):
            now[0] = i; n += 1
            try:
                g.tap(f'[data-g={i}]'); g.wait_for_selector('#room iframe.on', timeout=15000); f = g.frames[-1]; g.wait_for_timeout(350); f.evaluate('__game.play?.(0)'); g.wait_for_timeout(1300)
                over = f.evaluate('document.documentElement.scrollWidth-innerWidth'); over > 1 and bad.append(f'{w} {i}: أعرض من الشاشة بـ {over}')
                if pics: g.screenshot(path=f'{pics}/{w}-{i}.png')
            except Exception as e: bad.append(f'{w} {i}: {str(e)[:160]}')
            g.evaluate('__app.leave()'); g.wait_for_timeout(450)
        c.close()
    b.close()
print(f'{n} فتحة، المشاكل {len(bad)}', *bad[:20], sep='\n'); sys.exit(1 if bad else 0)
