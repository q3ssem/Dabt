"""R04.05/R04.07 real memory measurement (Chromium only, via CDP) on real R03 content.

Opens every public library puzzle inside the single-page app (same document), closes it, and
repeats the full tour; then 100 open/close cycles of one puzzle. After forced GC it records
JSHeapUsedSize, DOM node count, documents and JS event listeners (Memory.getDOMCounters).
Usage: memory_qa.py <base-url-of-R03-tree> [rounds]
WebKit exposes no equivalent protocol here: not measured, not claimed.
"""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip('/') + '/'
rounds = int(sys.argv[2]) if len(sys.argv) > 2 else 3
out = Path('qa-memory-evidence'); out.mkdir(exist_ok=True)

def sample(cdp, label):
    cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.collectGarbage')
    m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    d = cdp.send('Memory.getDOMCounters')
    return {'label': label, 'heapMB': round(m['JSHeapUsedSize'] / 1048576, 2), 'nodes': d['nodes'], 'documents': d['documents'], 'listeners': d['jsEventListeners']}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 430, 'height': 932})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    cdp = page.context.new_cdp_session(page)
    cdp.send('Performance.enable')
    page.goto(base)
    ids = [h.split('#puzzle/')[-1] for h in page.locator('a.puzzle').evaluate_all('els=>els.map(e=>e.getAttribute("href")||e.href)')]
    page.goto(base + '03_APPLICATION/index.html#library')
    page.wait_for_timeout(500)
    samples = [sample(cdp, 'start')]
    def tour(idlist):
        for pid in idlist:
            page.evaluate(f"location.hash='#puzzle/{pid}'")
            expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1, timeout=15000)
            page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=15000)
            page.evaluate("location.hash='#library'")
            expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(0, timeout=15000)
    for r in range(rounds):
        tour(ids)
        samples.append(sample(cdp, f'after tour {r+1} ({len(ids)} puzzles)'))
    target = 'pz_aring' if 'pz_aring' in ids else ids[0]
    tour([target] * 100)
    samples.append(sample(cdp, f'after 100 cycles of {target}'))
    browser.close()

first, last = samples[1], samples[-2]
report = {'engine': 'chromium', 'source': 'R03 tree', 'puzzles': len(ids), 'rounds': rounds, 'samples': samples,
          'growthBetweenTour1AndLastTourMB': round(last['heapMB'] - first['heapMB'], 2),
          'nodeGrowthBetweenTours': last['nodes'] - first['nodes'], 'listenerGrowthBetweenTours': last['listeners'] - first['listeners'],
          'jsErrors': errors, 'physicalDevice': False, 'webkit': 'NOT_MEASURED (no heap protocol)'}
(out / 'memory.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
print('MEMORY ' + json.dumps({k: report[k] for k in ('puzzles', 'rounds', 'growthBetweenTour1AndLastTourMB', 'nodeGrowthBetweenTours', 'listenerGrowthBetweenTours')}) + ' ' + json.dumps(samples, ensure_ascii=False))
assert not errors, errors[:3]
