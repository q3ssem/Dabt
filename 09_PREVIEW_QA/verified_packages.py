"""TITAN II: library engines load only through verified package manifests.
1) intact files: pz_aring opens; 2) one byte altered in shared runtime.mjs: every puzzle refuses
to open (fail closed, no unverified code evaluated); 3) manifest keeps 78 visible / 8 hidden."""
import sys, json
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = 'http://127.0.0.1:8765/03_APPLICATION/index.html#puzzle/'
m = json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))
assert m['count'] == 86 and sum(p['visibility'] == 'normal' for p in m['packages']) == 78
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    page = b.new_page()
    page.goto(base + 'pz_aring')
    expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
    page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1")
    page.close()
    # Playwright routes do not see fetches made by the service worker; block it here so the
    # altered bytes really reach the verified importer (verification itself is source-independent).
    page = b.new_context(service_workers='block').new_page()
    evaluated = []
    page.on('console', lambda msg: evaluated.append(msg.text) if 'TAMPERED-CODE-RAN' in msg.text else None)
    def tamper(route):
        r = route.fetch(); body = r.body().replace(b'const copy=', b'console.log("TAMPERED-CODE-RAN");const copy=', 1)
        route.fulfill(response=r, body=body)
    page.route('**/04_PUZZLES/dragonwar1/runtime.mjs', tamper)
    # tamper only puzzles whose verified code graph really contains the shared runtime (R02 multi-stage engines own their runtime)
    users = [x['id'] for x in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if x['visibility'] == 'normal' and any(c['path'] == '04_PUZZLES/dragonwar1/runtime.mjs' for c in x['code'])]
    picks = [i for i in ['pz_aring', 'pz_rid', 'pz_river'] if i in users]
    picks += [i for i in users if i not in picks][:3 - len(picks)]
    assert len(picks) == 3, users
    for pid in picks:
        page.goto(base + pid); page.wait_for_timeout(1200)
        assert 'تعذر فتح اللغز' in page.locator('.runtime-mount').inner_text(), pid
    assert not evaluated, evaluated
    b.close()
print(f'{engine}: PASS verified packages: intact engine opens; altered shared runtime refused for 3 puzzles with no tampered code evaluated; 86 manifests, 78 visible / 8 hidden')
