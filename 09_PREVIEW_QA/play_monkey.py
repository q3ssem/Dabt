"""Grand Final: play-time asset and error check. For every public puzzle, a seeded sequence of clicks
on the puzzle's own controls (buttons, cells, tiles — anything clickable inside the shadow root),
recording every failed request (HTTP >= 400 or network failure) and every page error.
This exercises the conditional asset paths that a load-only audit cannot reach (the 28 references
classified 'absent (404 if that code path runs)'). Story progress is not touched (library only).
usage: play_monkey.py <engine> [clicks-per-puzzle=60] [seed=7]"""
import sys, json, random
from pathlib import Path
from playwright.sync_api import sync_playwright
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
clicks = int(sys.argv[2]) if len(sys.argv) > 2 else 60
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 7
base = 'http://127.0.0.1:8765/03_APPLICATION/index.html'
ids = [p['id'] for p in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if p['visibility'] == 'normal']
PICK = """(n)=>{const s=document.querySelector('.puzzle-runtime')?.shadowRoot;if(!s)return null;
 const els=[...s.querySelectorAll('button:not([disabled]),[data-action],[data-i],[data-cell],[data-swap],[role=button],.tile,.cell,input[type=range]')]
  .filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&!/^(إعادة البدء|reset)$/i.test(e.textContent.trim())});
 if(!els.length)return null;const e=els[n%els.length];e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,els.length]}"""
rng = random.Random(seed); report = {}; failed_all = []; errors_all = []
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    for pid in ids:
        ctx = b.new_context(viewport={'width': 430, 'height': 932}, service_workers='block'); page = ctx.new_page()
        failed, errors = [], []
        page.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        page.on('requestfailed', lambda r: failed.append(f'FAILED {r.url} {r.failure}') if 'ERR_ABORTED' not in str(r.failure) and 'cancelled' not in str(r.failure).lower() else None)
        page.on('pageerror', lambda e: errors.append(str(e)[:200]))
        page.goto(f'{base}#puzzle/{pid}')
        page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
        page.wait_for_timeout(300); done = 0; targets = 0
        for i in range(clicks):
            pt = page.evaluate(PICK, rng.randrange(1 << 30))
            if not pt: break
            targets = pt[2]
            try: page.mouse.click(pt[0], pt[1]); done += 1
            except Exception: pass
            page.wait_for_timeout(40)
            if 'puzzle/' + pid not in page.url: page.goto(f'{base}#puzzle/{pid}'); page.wait_for_timeout(500)
        page.wait_for_timeout(400)
        report[pid] = {'clicks': done, 'targets': targets, 'failed': failed, 'errors': errors}
        failed_all += [(pid, f) for f in failed]; errors_all += [(pid, e) for e in errors]
        ctx.close()
    b.close()
out = {'engine': engine, 'seed': seed, 'clicksPerPuzzle': clicks, 'puzzles': len(ids),
       'failedRequests': failed_all, 'pageErrors': errors_all, 'detail': report}
Path('09_PREVIEW_QA/titan2').mkdir(parents=True, exist_ok=True)
Path(f'09_PREVIEW_QA/titan2/PLAY_MONKEY_{engine}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(f'{engine}: play check {len(ids)} puzzles x {clicks} clicks (seed {seed}): failed requests {len(failed_all)}, page errors {len(errors_all)}')
assert not failed_all, failed_all[:10]
assert not errors_all, errors_all[:10]
