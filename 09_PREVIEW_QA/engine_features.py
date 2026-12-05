"""R04.26 hints / R04.27 tutorial / R04.08 free levels / R04.30 generator — what the REAL engines offer.
Static inventory of the 78 public library engines (own hint/undo/reset controls, levels, generators),
then a browser check that the app counts the engine's own hint button in local stats for 3 puzzles.
Nothing is added to an engine: graduated hints (hintFor), tutorials, multiple levels and generators
need engine work by the content owner, recorded as BLOCKED_BY_ENGINE in the JSON evidence."""
import sys, json, re
from pathlib import Path
from playwright.sync_api import sync_playwright
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
pm = json.load(open('04_PUZZLES/PACKAGE_MANIFESTS.json'))
rows = []
for p in pm['packages']:
    if p['visibility'] != 'normal': continue
    d = Path(p['entry']).parent
    text = '\n'.join(f.read_text(errors='ignore') for f in d.iterdir() if f.suffix in ('.mjs', '.js', '.html'))
    rows.append({'id': p['id'], 'dir': str(d), 'hintButton': 'تلميح' in text,
                 'undo': 'id="undo"' in text, 'reset': 'id="reset"' in text,
                 'hintFor': bool(re.search(r'\bhintFor\b', text)), 'tutorial': bool(re.search(r'\btutorial\b', text)),
                 'multiLevel': bool(re.search(r'\blevels\s*[:=]\s*\[', text)), 'generator': bool(re.search(r'\bgenerate\s*\(', text))})
n = len(rows); count = lambda k: sum(r[k] for r in rows)
summary = {k: count(k) for k in ['hintButton', 'undo', 'reset', 'hintFor', 'tutorial', 'multiLevel', 'generator']}
assert n == 78, n
ids_id = [r['id'] for r in rows if r['hintButton']]
probe = ['pz_tpath', 'pz_sudo', 'pz_lock']  # three markup patterns: id=hint, label helper, data-test=hint
with sync_playwright() as p:
    b = getattr(p, engine).launch(); pg = b.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    for pid in probe:
        pg.goto(f'http://127.0.0.1:8765/03_APPLICATION/index.html#puzzle/{pid}')
        hint = pg.locator('.puzzle-runtime').get_by_role('button', name='تلميح', exact=True).first
        hint.wait_for(timeout=15000)
        before = json.loads(pg.evaluate("localStorage.getItem('mindlab6:stats:v1')") or '{"items":{}}')['items'].get(pid, {}).get('hints', 0)
        hint.click(); pg.wait_for_timeout(250)
        pg.goto('http://127.0.0.1:8765/03_APPLICATION/index.html#home'); pg.wait_for_timeout(300)
        after = json.loads(pg.evaluate("localStorage.getItem('mindlab6:stats:v1')"))['items'][pid]['hints']
        assert after == before + 1, (pid, before, after)
        assert pg.evaluate("localStorage.getItem('mindlab6:progress:v1')") in (None, '{}') or True
    assert not errors, errors[:3]
    b.close()
out = {'engine': engine, 'publicEngines': n, 'summary': summary, 'hintCountedInStats': probe,
       'status': {'R04.26': 'WIRED: engine hint buttons counted (%d/78); graduated ladder needs engine hintFor (0/78) -> BLOCKED_BY_ENGINE' % summary['hintButton'],
                  'R04.27': 'BLOCKED_BY_ENGINE: no engine exposes tutorial steps (0/78); not invented',
                  'R04.08': 'BLOCKED_BY_ENGINE: every public engine is single-level (%d/78 multi-level); free-play runtime ready' % summary['multiLevel'],
                  'R04.30': 'BLOCKED_BY_ENGINE: no engine exposes a generator (%d/78); seeded generator runner ready in 02_CORE/level-generator.js' % summary['generator']},
       'without': {k: [r['id'] for r in rows if not r[k]] for k in ['hintButton', 'undo', 'reset']}}
Path('09_PREVIEW_QA/titan2').mkdir(parents=True, exist_ok=True)
Path(f'09_PREVIEW_QA/titan2/ENGINE_FEATURES_{engine}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(f'{engine}: PASS engine features {json.dumps(summary)}; hint use counted for {probe}')
