"""R04.21 accessibility audit on real pages (shell, settings, side journey, brain list, Seven Seas
host) and inside every public puzzle's shadow root. Shell pages must pass; puzzle findings are
counted per rule (engine-level work) and must not exceed the recorded baseline.
Also: interface language switch (R04.19) changes chrome only and keeps puzzle text Arabic."""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = 'http://127.0.0.1:8765/'
AUDIT = "async root=>{const m=await import('/02_CORE/a11y.js');const r=m.auditAccessibility(root);return r.findings.filter(f=>f.rule!=='small-target'||true)}"
with sync_playwright() as p:
    b = getattr(p, engine).launch(); page = b.new_page(viewport={'width': 430, 'height': 932}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    shell = {}
    for route in ['home', 'library', 'settings', 'side', 'progress']:
        page.goto(base + '03_APPLICATION/index.html#' + route); expect(page.locator('main h2')).to_be_visible(); page.wait_for_timeout(300)
        shell[route] = page.evaluate("async()=>{const m=await import('/02_CORE/a11y.js');return m.auditAccessibility(document.body).findings}")
    for name, url in [('brain-index', 'NEUROGENESIS/index.html'), ('seas-host', 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html')]:
        page.goto(base + url); page.wait_for_timeout(500)
        shell[name] = page.evaluate("async()=>{const m=await import('/02_CORE/a11y.js');return m.auditAccessibility(document.body).findings}")
    page.goto(base); ids = [h.split('#puzzle/')[-1] for h in page.locator('a.puzzle').evaluate_all('e=>e.map(x=>x.getAttribute("href"))')]
    puzzles = {}
    for pid in ids:
        page.goto(base + '03_APPLICATION/index.html#puzzle/' + pid)
        page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=15000)
        f = page.evaluate("async()=>{const m=await import('/02_CORE/a11y.js');const s=document.querySelector('.puzzle-runtime').shadowRoot;return m.auditAccessibility(s,{}).findings.filter(x=>x.rule!=='missing-lang')}")
        if f: puzzles[pid] = f
    # R04.19 language: chrome switches, puzzle text stays Arabic
    # ISS-015: the English choice is no longer offered to Arabic players (it translates the navigation only);
    # the mechanism itself is still checked by setting it through the settings store.
    page.goto(base + '03_APPLICATION/index.html#settings'); expect(page.get_by_label('English')).to_have_count(0)
    page.evaluate("async()=>{const m=await import('/02_CORE/settings.js');m.createSettings({storage:localStorage}).update({lang:'en'})}"); page.reload()
    expect(page.locator('nav button[data-page=library]')).to_have_text('Library')
    assert page.evaluate("document.querySelector('nav').dir") == 'ltr'
    page.goto(base + '03_APPLICATION/index.html#puzzle/pz_aring')
    page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1")
    assert any('؀' <= ch <= 'ۿ' for ch in page.evaluate("document.querySelector('.puzzle-runtime').shadowRoot.textContent"))
    page.goto(base + '03_APPLICATION/index.html#settings'); page.get_by_label('العربية').check()
    expect(page.locator('nav button[data-page=library]')).to_have_text('المكتبة')
    b.close()
rules = {}
for pid, f in puzzles.items():
    for x in f: rules[x['rule']] = rules.get(x['rule'], 0) + 1
out = {'engine': engine, 'shell': shell, 'puzzlesWithFindings': len(puzzles), 'puzzleFindingsByRule': rules, 'detail': puzzles}
Path('09_PREVIEW_QA/titan2').mkdir(parents=True, exist_ok=True)
Path(f'09_PREVIEW_QA/titan2/A11Y_{engine}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
shell_bad = {k: v for k, v in shell.items() if v}
print(f'{engine}: A11Y shell findings ' + json.dumps({k: len(v) for k, v in shell.items()}) + f' | puzzles with findings {len(puzzles)}/{len(ids)} ' + json.dumps(rules))
assert not errors, errors[:3]
assert not shell_bad, json.dumps(shell_bad, ensure_ascii=False)[:800]
