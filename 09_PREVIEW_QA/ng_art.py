"""Grand Final RC4 — NEUROGENESIS art layer.
1) every file listed in NEUROGENESIS/art/<game>/index.json exists with its recorded SHA-256 (16 games)
2) in the browser each of the 16 production games shows its verified board art behind the round
3) NG03 shows the object picture chosen by the model id (names stay as text), no failed request
usage: ng_art.py <engine>"""
import sys, json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
G16 = {'R04': ['NG03', 'NG07', 'NG21', 'NG22', 'NG23', 'NG25'], 'WAVE_2': ['NG06', 'NG09', 'NG10', 'NG13', 'NG17'], 'WAVE_3': ['NG04', 'NG08', 'NG15', 'NG16', 'NG24']}
n = 0
for games in G16.values():
    for g in games:
        idx = json.load(open(f'NEUROGENESIS/art/{g}/index.json'))
        for a in idx['assets']:
            b = Path(f'NEUROGENESIS/art/{g}/{a["path"]}').read_bytes(); n += 1
            assert hashlib.sha256(b).hexdigest() == a['sha256'], (g, a['path'])
with sync_playwright() as p:
    br = getattr(p, engine).launch(); pg = br.new_page(viewport={'width': 390, 'height': 844}); errors, failed = [], []
    pg.on('pageerror', lambda e: errors.append(str(e)[:200])); pg.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    shown = []
    for lab, games in G16.items():
        for g in games:
            pg.goto(f'http://127.0.0.1:8765/NEUROGENESIS/{lab}/index.html'); pg.select_option('#game', g); pg.locator('#start').click()
            expect(pg.locator('#round')).to_have_class('has-art', timeout=10000)
            bg = pg.evaluate("getComputedStyle(document.querySelector('#round')).backgroundImage")
            assert f'/art/{g}/' in bg, (g, bg); shown.append(g)
            if g == 'NG03':
                cells = pg.locator('#round .cell')
                expect(cells.first.locator('img.ng-art')).to_have_count(1)
                for i in range(cells.count()):
                    name = cells.nth(i).inner_text().strip(); src = cells.nth(i).locator('img.ng-art').get_attribute('src')
                    model = next(a for a in json.load(open('NEUROGENESIS/art/NG03/index.json'))['assets'] if a.get('nameAr') == name and a['role'] == 'collectible')
                    assert src.endswith(model['path']), (name, src)
    br.close()
assert not errors, errors[:3]; assert not failed, failed[:3]
print(f'{engine}: PASS NEUROGENESIS art: {n} files match their hashes; board art shown for {len(shown)}/16 games; NG03 pictures follow the model ids')
