"""R04.14 offline: after an online visit, the app shell, a visited puzzle, a visited brain game
and a Seven Seas station work with the network off; an unvisited puzzle states clearly that it
is not available offline. Player data untouched. Service worker upgrade removes only its own
old caches."""
import sys, json
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = 'http://127.0.0.1:8765/'
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, service_workers='allow')
    page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + '03_APPLICATION/index.html#library')
    page.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.ready.then(()=>true)")
    page.reload(); page.wait_for_function("!!navigator.serviceWorker.controller", timeout=15000)
    page.evaluate("caches.open('mindlab6-sw-old-test').then(c=>c.put('/x',new Response('x')));caches.open('another-app').then(c=>c.put('/y',new Response('y')))")
    page.evaluate("localStorage.setItem('mindlab6:progress:v1',JSON.stringify(['pz_rid']))")
    page.goto(base + '03_APPLICATION/index.html#puzzle/pz_aring')
    page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
    page.wait_for_timeout(2500)
    drivers = page.evaluate("caches.open('mindlab6-sw-rc3-v1').then(c=>c.keys()).then(k=>k.filter(r=>r.url.endsWith('/driver.mjs')).length)")
    assert drivers >= 3, ('R04.09 prefetch of the next two puzzles', drivers)
    page.goto(base + 'NEUROGENESIS/index.html'); first = page.locator('a.game').first.get_attribute('href')
    page.goto(base + 'NEUROGENESIS/' + first.replace('./', '')); expect(page.locator('#round')).not_to_be_empty()
    page.goto(base + 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'); st = page.locator('[data-station]').first
    st.evaluate("e=>e.closest('details').open=true"); st.click(); expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1, timeout=15000)
    page.wait_for_timeout(800)
    if engine == 'webkit':
        # Playwright's WebKit cannot navigate offline through a service worker (internal error);
        # here we verify registration, control and caching only. Offline play in Safari needs the iPhone.
        n = page.evaluate("caches.open('mindlab6-sw-rc3-v1').then(c=>c.keys()).then(k=>k.length)")
        assert n > 20, n
        assert page.evaluate("!!navigator.serviceWorker.controller")
        b.close(); print(f'webkit: PASS R04.14 service worker controls the app and cached {n} responses (offline navigation needs a real iPhone)'); sys.exit(0)
    ctx.set_offline(True)
    page.goto(base + '03_APPLICATION/index.html#library'); expect(page.locator('main h2')).to_be_visible()
    page.evaluate("location.hash='#puzzle/pz_aring'")
    page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
    # pick a public puzzle none of whose own files are cached, after background prefetch has settled
    # (prefetch timing differs between machines; shared runtime files are cached by any puzzle)
    keys = "async()=>(await (await caches.open('mindlab6-sw-rc3-v1')).keys()).map(r=>new URL(r.url).pathname)"
    prev = -1
    for _ in range(20):
        cached = set(page.evaluate(keys))
        if len(cached) == prev: break
        prev = len(cached); page.wait_for_timeout(500)
    pkgs = json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages']
    from collections import Counter
    use = Counter(c['path'] for p in pkgs for c in p['code'])
    own = lambda p: [p['entry']] + [c['path'] for c in p['code'] if use[c['path']] == 1]
    cold = next(p['id'] for p in reversed(pkgs) if p['visibility'] == 'normal' and p['id'] != 'pz_aring' and not any('/' + f in cached for f in own(p)))
    page.evaluate(f"location.hash='#puzzle/{cold}'")
    expect(page.locator('.runtime-mount')).to_contain_text('لا يتوفر دون اتصال', timeout=20000)
    page.goto(base + 'NEUROGENESIS/' + first.replace('./', '')); expect(page.locator('#round')).not_to_be_empty()
    page.goto(base + 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'); st = page.locator('[data-station]').first
    st.evaluate("e=>e.closest('details').open=true"); st.click(); expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1, timeout=15000)
    assert page.evaluate("localStorage.getItem('mindlab6:progress:v1')") == '["pz_rid"]'
    ctx.set_offline(False)
    keys = page.evaluate("caches.keys()")
    assert 'another-app' in keys, keys
    real_errors = [e for e in errors if 'Load failed' not in e and 'Failed to fetch' not in e and 'access control' not in e and 'Internet connection' not in e]
    assert not real_errors, real_errors[:3]
    b.close()
print(f'{engine}: PASS R04.14 offline: shell, visited puzzle (verified loader), visited brain game and Seven Seas station work offline; next 2 puzzles prefetched (R04.09); unvisited puzzle reports it is not available offline; player data untouched')
