"""Cold/warm library open, same throttled network (CDP: 40 ms RTT, 12 Mbps down, 4 Mbps up), Chromium 430x932 DPR3.
cold = fresh profile; warm = second open in the same profile after the worker controls the page.
Metrics: first interactive library card (visible enabled card button), library-card tap -> puzzle runtime mounted (P09),
server-side request counts (PACKAGE_MANIFESTS, logo), time until the worker reports the generation complete.
Usage: bench10.py ROOT LABEL RUNS OUT"""
import sys, json, threading, functools, http.server, tempfile, time, statistics
from playwright.sync_api import sync_playwright
ROOT, LABEL, RUNS, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
log = []
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_head(self):
        log.append(self.path.split('?')[0]); return super().send_head()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hd, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
NET = {'offline': False, 'latency': 40, 'downloadThroughput': 12_000_000 / 8, 'uploadThroughput': 4_000_000 / 8}
CARD = "()=>{const b=document.querySelector('.ml-lib-card .ml-lib-face, .ml-lib-card button');if(!b)return false;const r=b.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&!b.disabled}"
def one(p, prof, kind):
    ctx = p.chromium.launch_persistent_context(prof, viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True, args=['--no-sandbox'])
    pg = ctx.pages[0] if ctx.pages else ctx.new_page()
    cdp = ctx.new_cdp_session(pg); cdp.send('Network.enable'); cdp.send('Network.emulateNetworkConditions', NET)
    n0 = len(log); t0 = time.perf_counter()
    pg.goto(BASE + '#library', wait_until='commit')
    pg.wait_for_function(CARD, timeout=60000, polling=16)
    card_ms = (time.perf_counter() - t0) * 1000
    # first tap response: open P09 from the library
    t1 = time.perf_counter(); pg.goto(BASE + '#puzzle/pz_rush')
    pg.wait_for_function("()=>!!document.querySelector('.cr-stage-gate .cr-stage-tile:not([disabled]), .puzzle-runtime')", timeout=60000, polling=16)
    open_ms = (time.perf_counter() - t1) * 1000
    ready = None
    if kind == 'cold':
        t2 = time.perf_counter()
        try:
            pg.wait_for_function('()=>!!navigator.serviceWorker.controller', timeout=180000, polling=100); ready = (time.perf_counter() - t0) * 1000
        except Exception: ready = None
    reqs = log[n0:]
    r = {'kind': kind, 'card_ms': round(card_ms), 'open_p09_ms': round(open_ms), 'worker_control_ms': round(ready) if ready else None,
         'pkg_requests': sum(1 for x in reqs if x.endswith('PACKAGE_MANIFESTS.json')), 'logo_requests': sorted({x.split('/')[-1] for x in reqs if 'ROYAL' in x}),
         'requests': len(reqs)}
    ctx.close(); return r
res = []
with sync_playwright() as p:
    for i in range(RUNS):
        with tempfile.TemporaryDirectory() as prof:
            c = one(p, prof, 'cold'); w = one(p, prof, 'warm'); res += [c, w]
            print(LABEL, i, c, w, flush=True)
def stat(kind, k):
    v = [x[k] for x in res if x['kind'] == kind and x[k] is not None]
    return {'median': round(statistics.median(v)), 'min': min(v), 'max': max(v), 'n': len(v)} if v else None
summary = {'label': LABEL, 'runs': RUNS, 'network': NET, **{f'{kind}_{k}': stat(kind, k) for kind in ('cold', 'warm') for k in ('card_ms', 'open_p09_ms', 'pkg_requests', 'requests')},
           'cold_worker_control_ms': stat('cold', 'worker_control_ms'), 'logo': sorted({l for x in res for l in x['logo_requests']})}
json.dump({'summary': summary, 'runs': res}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False))
