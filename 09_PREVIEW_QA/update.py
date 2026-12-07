"""R04.18 update + rollback on a real BUILD OUTPUT served with its Vercel rewrites.
usage: update.py <engine> <build-dir>
1 install v1, open a puzzle, record all localStorage, add a foreign cache
2 publish v2 (only the service-worker version changes) -> old app cache removed, foreign cache kept,
  storage byte-identical, opened puzzle still opens offline (content carried forward)
3 roll back to v1 -> same guarantees in reverse
WebKit: Playwright WebKit cannot navigate offline (internal error), so steps 2/3 check caches and storage
only; the offline part needs a real iPhone."""
import re, sys, json, shutil, subprocess, time, tempfile, os
from pathlib import Path
from playwright.sync_api import sync_playwright
engine, build = sys.argv[1], sys.argv[2]
port = 8771 if engine == 'chromium' else 8772
work = Path(tempfile.mkdtemp(prefix=f'upd-{engine}-')) / 'site'
shutil.copytree(build, work)
def serve(): return subprocess.Popen([sys.executable, '-I', str(Path(__file__).with_name('rewrite_server.py')), str(work), str(port)])
srv = serve()
time.sleep(0.8)
base = f'http://127.0.0.1:{port}/03_APPLICATION/index.html'
sw = work / 'sw.js'; v1 = sw.read_text()
# the cache name follows whatever sw.js ships (R02: mindlab6-sw-unification-r02); never a hard-coded release name
SHIPPED = re.search(r"const VERSION='([^']+)'", v1).group(1)
def publish(tag):
    out = v1.replace(f"const VERSION='{SHIPPED}'", f"const VERSION='mindlab6-sw-rc3-{tag}'", 1)
    assert out != v1, 'sw.js VERSION line not found'
    sw.write_text(out)
CACHES = "async()=>(await caches.keys()).sort()"
STORE = "()=>JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))"
try:
    with sync_playwright() as p:
        b = getattr(p, engine).launch(); ctx = b.new_context(); page = ctx.new_page(); errors = []
        # WebKit sometimes reports its own 'Service Worker context closed' while the old worker is
        # terminated during the swap (seen 1 in 4 runs, never in Chromium); not an app error.
        page.on('pageerror', lambda e: None if str(e) == 'Service Worker context closed' else errors.append(str(e)))
        page.goto(base + '#home'); page.wait_for_function("navigator.serviceWorker.controller!==null", timeout=20000)
        page.goto(base + '#puzzle/pz_aring'); page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
        page.goto(base + '#settings'); page.wait_for_timeout(300)
        page.evaluate("async()=>{localStorage.setItem('mindlab6:update-probe','حفظ قبل التحديث');(await caches.open('other-app')).put('/probe',new Response('x'))}")
        assert page.evaluate(CACHES) == sorted([SHIPPED, 'other-app']), page.evaluate(CACHES)
        def roll(tag):
            global srv
            page.goto(base + '#home'); page.wait_for_timeout(500)  # close any open puzzle session first: leaving a puzzle records its play time, which is not an update effect
            before = page.evaluate(STORE)  # opening a puzzle legitimately counts an attempt, so compare per step
            publish(tag); want = sorted([f'mindlab6-sw-rc3-{tag}', 'other-app'])
            for i in range(20):
                page.goto(f'{base}?u={tag}{i}#home'); page.wait_for_timeout(700)  # a real load, not a hash change
                if page.evaluate(CACHES) == want: break
            assert page.evaluate(CACHES) == want, (tag, page.evaluate(CACHES))
            now = page.evaluate(STORE)
            if now != before:
                a, c = dict(json.loads(before)), dict(json.loads(now))
                raise AssertionError('player storage changed by update: ' + json.dumps({k: [a.get(k), c.get(k)] for k in set(a) | set(c) if a.get(k) != c.get(k)}, ensure_ascii=False)[:600])
            carried = page.evaluate("async v=>(await (await caches.open(v)).keys()).filter(r=>r.url.includes('/04_PUZZLES/dragonwar1/')).length", f'mindlab6-sw-rc3-{tag}')
            offline = None
            if engine == 'chromium':
                srv.terminate(); srv.wait(); ctx.set_offline(True)  # real outage: set_offline alone misses SW fetches in some versions
                page.goto(base + '#puzzle/pz_aring'); page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
                offline = 'opened'; ctx.set_offline(False); srv = serve(); time.sleep(0.8)
            return {'tag': tag, 'caches': want, 'carriedPuzzleFiles': carried, 'offlineAfterUpdate': offline}
        steps = [roll('v2'), roll('v1')]
        assert all(s['carriedPuzzleFiles'] > 0 for s in steps), steps
        assert not errors, errors[:3]
        b.close()
finally:
    srv.terminate(); sw.write_text(v1); shutil.rmtree(work.parent, ignore_errors=True)
print(f'{engine}: PASS update/rollback on build: ' + json.dumps(steps, ensure_ascii=False))
