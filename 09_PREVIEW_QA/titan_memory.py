"""TITAN II memory/stability across the three sections (Chromium CDP; WebKit has no heap API here).
Library: 3 tours of 78 puzzles inside the app document. Seven Seas: 2 tours of 21 stations in
its host (open/back). Brain: 2 rounds of 19 games within each lab document via game switch.
Navigation: library -> seas -> brain -> library x5. After forced GC: JS heap, DOM nodes,
listeners. Sound toggled on/off repeatedly during the library tour."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
label = sys.argv[2] if len(sys.argv) > 2 else 'RC3'  # same scenario run on RC2 and RC3 for before/after
def sample(cdp, label):
    cdp.send('HeapProfiler.collectGarbage'); cdp.send('HeapProfiler.collectGarbage')
    m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    d = cdp.send('Memory.getDOMCounters')
    return {'label': label, 'heapMB': round(m['JSHeapUsedSize'] / 1048576, 2), 'nodes': d['nodes'], 'listeners': d['jsEventListeners']}
report = {'engine': 'chromium', 'label': label, 'url': url, 'sections': {}}
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 430, 'height': 932}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def cdp_for(pg):
        c = pg.context.new_cdp_session(pg); c.send('Performance.enable'); return c
    # Library
    page.goto(url); ids = [h.split('#puzzle/')[-1] for h in page.locator('a.puzzle').evaluate_all('e=>e.map(x=>x.getAttribute("href"))')]
    page.goto(url + '03_APPLICATION/index.html#library'); cdp = cdp_for(page); lib = [sample(cdp, 'start')]
    for r in range(3):
        for i, pid in enumerate(ids):
            page.evaluate(f"location.hash='#puzzle/{pid}'")
            page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=15000)
            if i % 13 == 0: page.locator('.runtime-sound').click(); page.locator('.runtime-sound').click()
            page.evaluate("location.hash='#library'"); expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(0)
        lib.append(sample(cdp, f'library tour {r+1}'))
    report['sections']['library'] = lib
    # Seven Seas
    page.goto(url + 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'); cdp = cdp_for(page)
    stations = page.locator('[data-station]').evaluate_all('e=>e.map(x=>x.dataset.station)'); assert len(stations) == 21
    seas = [sample(cdp, 'start')]
    for r in range(2):
        for sid in stations:
            btn = page.locator(f'[data-station="{sid}"]'); btn.evaluate("e=>{const p=e.closest('.sea-page');if(p&&p.hidden)document.querySelector('.sea-card[data-sea=\"'+p.dataset.sea+'\"]').click()}"); btn.click()
            expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1, timeout=15000)
            page.locator('#back').click(); expect(page.locator('#runtime .puzzle-runtime')).to_have_count(0)
        seas.append(sample(cdp, f'seas tour {r+1}'))
    report['sections']['sevenSeas'] = seas
    # Brain: switch games inside each lab document
    page.goto(url + 'NEUROGENESIS/index.html'); links = page.locator('a.game').evaluate_all('e=>e.map(x=>x.getAttribute("href"))')
    labs = {}
    for l in links: labs.setdefault(l.split('?')[0], []).append(l.split('game=')[1])
    brain = {}
    for lab, games in labs.items():
        page.goto(url + 'NEUROGENESIS/' + lab.replace('./', '') + '?game=' + games[0]); cdp = cdp_for(page)
        rows = [sample(cdp, 'start')]
        for r in range(2):
            for g in games * 3:
                page.select_option('#game', g); expect(page.locator('#round')).not_to_be_empty()
            rows.append(sample(cdp, f'round {r+1}'))
        brain[lab] = rows
    report['sections']['brain'] = brain
    # Navigation between sections
    nav = []
    for i in range(5):
        for target in ['03_APPLICATION/index.html#library', 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html', 'NEUROGENESIS/index.html']:
            page.goto(url + target); page.wait_for_load_state('load')
    cdp = cdp_for(page); nav.append(sample(cdp, 'after 15 section navigations'))
    report['sections']['navigation'] = nav
    report['jsErrors'] = errors
    b.close()
def growth(rows): return round(rows[-1]['heapMB'] - rows[1]['heapMB'], 2), rows[-1]['nodes'] - rows[1]['nodes'], rows[-1]['listeners'] - rows[1]['listeners']
summary = {'library(heapMB,nodes,listeners after warm-up)': growth(report['sections']['library']), 'sevenSeas': growth(report['sections']['sevenSeas']), 'brain': {k: growth(v) for k, v in report['sections']['brain'].items()}}
report['growthAfterWarmup'] = summary
Path('09_PREVIEW_QA/titan2').mkdir(parents=True, exist_ok=True)
Path(f'09_PREVIEW_QA/titan2/MEMORY_{label}.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
print(f'MEMORY_{label} ' + json.dumps(summary, ensure_ascii=False) + ' errors=' + str(len(errors)))
assert not errors, errors[:3]
