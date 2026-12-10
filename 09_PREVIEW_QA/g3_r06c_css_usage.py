#!/usr/bin/env python3
"""G3 R06-C runtime proof (Chromium CSS rule-usage coverage) for g3_r06c_css_purify.py.

Exercises the real historical entry UI at 430x932 DPR3 on the CURRENT tree: the main hub tabs, every
registered classic opened and started through ?game=, and both children's bands with every listed
child game opened and started. Records every CSS rule that matched at any point, then requires that
no rule the purifier removes whole (every selector part dead) was ever used.
usage: g3_r06c_css_usage.py <tree> <out.json>
"""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright, expect
from g3_r05_recovery import origin

tree, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
DEAD = re.compile(r'\[data-la-game\^?=["\']pz_[a-z0-9_]*["\']\]')
GUARDED = re.compile(r':(is|where|not|has)\(')

def split_top(sel):
    parts, depth, cur = [], 0, ''
    for ch in sel:
        depth += {'(': 1, '[': 1, ')': -1, ']': -1}.get(ch, 0)
        if ch == ',' and depth == 0: parts.append(cur); cur = ''
        else: cur += ch
    return parts + [cur]

used, sheets, visited = {}, {}, {'classics': [], 'children': []}
with origin(tree) as (_, base), sync_playwright() as pw:
    browser = pw.chromium.launch()
    def session(mode, seed_kid=False):
        ctx = browser.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        page.add_init_script("(()=>{if(!sessionStorage.getItem('u')){localStorage.setItem('dabt:mode','%s');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true}));sessionStorage.setItem('u','1')}})()" % mode)
        cdp = ctx.new_cdp_session(page)
        cdp.send('DOM.enable'); cdp.send('CSS.enable')
        cdp.on('CSS.styleSheetAdded', lambda e: sheets.setdefault(e['header']['styleSheetId'], e['header'].get('sourceURL', '')))
        cdp.send('CSS.startRuleUsageTracking')
        return ctx, page, cdp
    def harvest(cdp):
        for r in cdp.send('CSS.takeCoverageDelta')['coverage']:
            if not r['used']: continue
            sid = r['styleSheetId']
            if sid not in sheets: continue
            key = (sheets[sid], r['startOffset'])
            if key in used: continue
            try: text = cdp.send('CSS.getStyleSheetText', {'styleSheetId': sid})['text']
            except Exception: continue
            used[key] = text[r['startOffset']:r['endOffset']]
    def play(page, cdp):
        page.wait_for_timeout(400)
        if page.locator('#stage > #go').count(): page.locator('#stage > #go').tap(); page.wait_for_timeout(1200)
        harvest(cdp)
        if page.locator('#fit-op-start').count(): page.locator('#fit-op-start').tap()
        page.locator('#quit').tap(); expect(page.locator('#play')).to_be_hidden(); harvest(cdp)

    # main hub tabs + every classic
    ctx, page, cdp = session('main')
    page.goto(base + '/LEGACY_NEURO/index.html'); page.wait_for_function("typeof G!=='undefined'&&G.length>0", timeout=30000)
    ids = page.evaluate("()=>G.filter(g=>!g.kid).map(g=>g.id)")
    for tab in ('home', 'games', 'me'):
        if page.locator(f'nav.tabs [data-t="{tab}"]').count(): page.locator(f'nav.tabs [data-t="{tab}"]').first.tap(); page.wait_for_timeout(300); harvest(cdp)
    ctx.close()
    for gid in ids:
        ctx, page, cdp = session('main')
        page.goto(base + '/LEGACY_NEURO/index.html?game=' + gid)
        try:
            expect(page.locator('#play')).to_be_visible(timeout=30000); play(page, cdp); visited['classics'].append(gid)
        except Exception as e:
            visited['classics'].append(gid + ' (open only: ' + str(e).split('\n')[0][:80] + ')'); harvest(cdp)
        ctx.close()
    # children: both bands, every listed game
    for band in ('first', 'last'):
        ctx, page, cdp = session('kid')
        page.goto(base + '/LEGACY_NEURO/index.html'); expect(page.locator('#kname')).to_be_visible(timeout=30000)
        page.locator('#kname').fill('اختبار'); getattr(page.locator('[data-age]'), band).tap(); page.locator('#ksave').tap()
        games = page.locator('.kgame[data-g]'); expect(games.first).to_be_visible(timeout=30000); harvest(cdp)
        for gid in games.evaluate_all('els=>els.map(e=>e.dataset.g)'):
            page.locator(f'.kgame[data-g="{gid}"]').tap(); expect(page.locator('#play')).to_be_visible(timeout=30000)
            play(page, cdp); visited['children'].append(gid)
        ctx.close()
    browser.close()

def dead_rule(rule_text):
    sel = rule_text.split('{', 1)[0]
    parts = split_top(sel.strip())
    return all(DEAD.search(p) and not GUARDED.search(p) for p in parts)

violations = [{'sheet': k[0].split('/LEGACY_NEURO/')[-1], 'rule': v[:200]} for k, v in used.items() if '{' in v and dead_rule(v)]
pz_any = [{'sheet': k[0].split('/LEGACY_NEURO/')[-1], 'rule': v[:200]} for k, v in used.items() if 'pz_' in v.split('{', 1)[0]]
report = {'usedRules': len(used), 'classics': visited['classics'], 'children': sorted(set(visited['children'])),
          'usedRulesWhollyDead': violations, 'usedRulesMentioningPz': pz_any[:40]}
out.write_text(json.dumps(report, ensure_ascii=False, indent=1))
print('R06C_USAGE', json.dumps({'usedRules': len(used), 'classics': len(visited['classics']), 'children': len(set(visited['children'])), 'violations': len(violations), 'usedMentioningPz': len(pz_any)}))
sys.exit(1 if violations else 0)
