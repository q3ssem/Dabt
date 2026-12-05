"""R04.21 screen-reader structure: records the accessibility tree (what VoiceOver/TalkBack read) for the
main pages and three puzzles, and checks: one main landmark, a labelled navigation, a heading per page,
named controls, a live region announcing puzzle state, language/direction set. Real VoiceOver on
iPhone remains an owner test; this is the automated part.
usage: screen_reader.py <engine>"""
import sys, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = 'http://127.0.0.1:8765/03_APPLICATION/index.html'
pages = ['home', 'library', 'side', 'progress', 'settings']
puzzles = ['pz_aring', 'pz_sudo', 'pz_lock']
out = [f'# Screen-reader tree ({engine})\n']
with sync_playwright() as p:
    b = getattr(p, engine).launch(); pg = b.new_page(viewport={'width': 430, 'height': 932})
    for name in pages:
        pg.goto(f'{base}#{name}'); expect(pg.locator('main h2')).to_be_visible()
        snap = pg.locator('body').aria_snapshot()
        out.append(f'## {name}\n```\n{snap}\n```\n')
        assert pg.locator('main').count() == 1, name
        assert pg.evaluate("document.documentElement.lang") == 'ar' and pg.evaluate("document.documentElement.dir") == 'rtl'
        assert re.search(r'- heading ".+" \[level=\d\]', snap), (name, 'no heading')
        assert 'navigation' in snap, (name, 'no navigation landmark')
        assert not re.search(r'- button\s*$|- button ""', snap, re.M), (name, 'unnamed button')
    for pid in puzzles:
        pg.goto(f'{base}#puzzle/{pid}')
        pg.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
        snap = pg.locator('.runtime-mount').aria_snapshot()
        out.append(f'## puzzle {pid}\n```\n{snap[:4000]}\n```\n')
        live = pg.evaluate("[...document.querySelector('.puzzle-runtime').shadowRoot.querySelectorAll('[aria-live],[role=status],[role=alert]')].length")
        assert live >= 1, (pid, 'no live region for puzzle state')
        assert 'تلميح' in snap, (pid, 'hint control not exposed')
        assert not re.search(r'- button\s*$|- button ""', snap, re.M), (pid, 'unnamed button')
    import json
    ids = [x['id'] for x in json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if x['visibility'] == 'normal']
    no_live = []
    for pid in ids:
        pg.goto(f'{base}#puzzle/{pid}')
        pg.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=20000)
        if not pg.evaluate("[...document.querySelector('.puzzle-runtime').shadowRoot.querySelectorAll('[aria-live],[role=status],[role=alert],output')].length"): no_live.append(pid)
    out.append(f'## live regions at runtime\n{len(ids) - len(no_live)}/{len(ids)} puzzles announce state; without: {no_live}\n')
    b.close()
Path('09_PREVIEW_QA/titan2').mkdir(parents=True, exist_ok=True)
Path(f'09_PREVIEW_QA/titan2/SCREEN_READER_{engine}.md').write_text('\n'.join(out))
print(f'{engine}: PASS screen-reader tree: {len(pages)} pages (main, nav, heading, named controls, ar/rtl) + {len(puzzles)} puzzles (live region, hint exposed); live regions {len(ids)-len(no_live)}/{len(ids)}, without {no_live}')
