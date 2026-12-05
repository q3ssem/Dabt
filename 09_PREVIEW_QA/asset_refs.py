"""TITAN II asset audit: classify statically 'missing' references by running every puzzle.
For each puzzle: record every HTTP request and failure during load; for each missing CSS url()
reference, test whether any rule using it matches an element of the rendered puzzle.
Usage: asset_refs.py <engine> <TITAN_ASSET_REGISTRY.json>"""
import sys, json, re
from playwright.sync_api import sync_playwright, expect
engine, registry = sys.argv[1], json.load(open(sys.argv[2]))
missing = registry['missingReferences']['byFile']
by_pkg = {}
for f, specs in missing.items():
    m = re.match(r'04_PUZZLES/dragonwar1/(\d{3})/(.+)', f)
    if m: by_pkg.setdefault(m[1], []).append((m[2], specs))
num_to_id = {}
for n in by_pkg:
    try: num_to_id[n] = json.load(open(f'04_PUZZLES/dragonwar1/{n}/SOURCE.json'))['historicalId']
    except Exception: pass
rows, failures = [], []
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    page = browser.new_page(viewport={'width': 430, 'height': 932})
    page.on('response', lambda r: failures.append(r.url) if r.status >= 400 else None)
    page.on('requestfailed', lambda r: failures.append(r.url))
    for n, files in sorted(by_pkg.items()):
        pid = num_to_id.get(n)
        if not pid: continue
        page.goto(f'http://127.0.0.1:8765/03_APPLICATION/index.html#puzzle/{pid}')
        try:
            page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=15000)
        except Exception:
            rows.append({'puzzle': pid, 'number': n, 'status': 'not public or not mountable'}); continue
        page.wait_for_timeout(300)
        css = open(f'04_PUZZLES/dragonwar1/{n}/style.css', encoding='utf-8').read() if any(f == 'style.css' for f, _ in files) else ''
        for f, specs in files:
            for spec in specs:
                exists = False
                if f == 'style.css':
                    sels = [m.group(1).strip() for m in re.finditer(r'([^{}]+)\{[^}]*' + re.escape(spec) + r'[^}]*\}', css)]
                    matched = page.evaluate("""sels=>{const s=document.querySelector('.puzzle-runtime').shadowRoot;return sels.flatMap(x=>x.split(',')).some(x=>{try{return !!s.querySelector(x.replace(/:host/g,'').trim()||'*')}catch{return false}})}""", sels)
                    kind = 'css-rule-matches-now (would 404)' if matched else 'dead-css-rule (no element matches at load)'
                else:
                    kind = 'conditional-js-path (not requested at load)'
                requested = any(spec.split('${')[0].split('/')[-1] in u for u in failures)
                rows.append({'puzzle': pid, 'number': n, 'file': f, 'ref': spec, 'class': 'confirmed-404' if requested else kind})
    browser.close()
summary = {}
for r in rows: summary[r.get('class', r.get('status'))] = summary.get(r.get('class', r.get('status')), 0) + 1
out = {'engine': engine, 'references': len(rows), 'summary': summary, 'httpFailuresDuringLoad': sorted(set(failures)), 'rows': rows}
json.dump(out, open(f'/tmp/asset_refs_{engine}.json', 'w'), ensure_ascii=False, indent=1)
print(f'{engine}: ASSET_REFS ' + json.dumps({'references': len(rows), 'summary': summary, 'http404': len(set(failures))}, ensure_ascii=False))
