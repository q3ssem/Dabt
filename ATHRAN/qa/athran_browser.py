"""Grand Final — original Atheran journey (expedition10) in its MindLab 6 host.
1) every one of the 24 stations opens from #station/<id> (journey save unlocks it), starts, renders
   its board: no page error, no failed request, no horizontal overflow at 390 px
2) real-click wins for stations 21–25 using the journey's own logic audits (ported from the
   original qa/browser/expedition25_smoke.py)
3) a locked station does not open; the journey never writes MindLab 6 progress keys (HOLD)
usage: athran_browser.py <engine>"""
import sys, json
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = 'http://127.0.0.1:8765/ATHRAN/index.html'
IDS = [f'ml10_{i:02d}' for i in range(1, 26) if i != 15]
def seed(done_ids):
    return "localStorage.setItem('mindlab:expedition10:v1'," + json.dumps(json.dumps({'done': {k: True for k in done_ids}, 'stars': {}, 'best': {}, 'totalStars': 0}, ensure_ascii=False)) + ")"
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, locale='ar-SA')
    page = ctx.new_page(); errors, failed = [], []
    page.on('pageerror', lambda e: errors.append(str(e)[:200]))
    page.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.goto(base + '#station/ml10_01'); page.wait_for_timeout(300)
    page.evaluate("localStorage.setItem('mindlab6:progress:v1','[\"pz_rid\"]')")
    before = page.evaluate("JSON.stringify(Object.keys(localStorage).filter(k=>k.startsWith('mindlab6:')).sort().map(k=>[k,localStorage.getItem(k)]))")
    # 3a locked station
    page.evaluate("localStorage.removeItem('mindlab:expedition10:v1')")
    page.goto(base + '#station/ml10_05'); page.reload()
    expect(page.locator('.athran-locked')).to_be_visible()
    # 1 every station opens and starts
    opened = []
    for i, sid in enumerate(IDS):
        page.evaluate(seed(IDS[:i]))
        page.goto(base + f'#station/{sid}'); page.reload()
        page.locator('[data-ex10="start"]').click()
        page.wait_for_timeout(350)
        assert page.locator('.ex10-game-scene, .ex10-panel, .ex10').count() > 0, sid
        ov = page.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        assert ov <= 2, (sid, 'horizontal overflow', ov)
        opened.append(sid)
    # 2 real-click wins 21–25 (original smoke, same selectors)
    page.evaluate(seed(IDS[:19]))
    page.goto(base + '#station/ml10_21'); page.reload(); page.locator('[data-ex10="start"]').click()
    for cell in page.evaluate('ML10Logic.mazeAudit().path')[1:]:
        page.locator(f'[data-maze="{cell[0]},{cell[1]}"]').click()
    expect(page.get_by_text('نجاح!', exact=True)).to_have_count(1)
    page.locator('[data-ex10="next"]').click(); page.locator('[data-ex10="start"]').click()
    for a in page.evaluate('ML10Logic.audit().jug.path'): page.locator(f'[data-jug="{a}"]').click()
    expect(page.get_by_text('نجاح!', exact=True)).to_have_count(1)
    page.locator('[data-ex10="next"]').click(); page.locator('[data-ex10="start"]').click()
    for k in page.evaluate('ML10Logic.signalSolution'): page.locator(f'[data-signal="{k}"]').click()
    expect(page.get_by_text('نجاح!', exact=True)).to_have_count(1)
    page.locator('[data-ex10="next"]').click(); page.locator('[data-ex10="start"]').click()
    for m in page.evaluate('ML10Logic.hanoiAudit().path'):
        page.locator(f'[data-hanoi-peg="{m["from"]}"]').click(); page.locator(f'[data-hanoi-peg="{m["to"]}"]').click()
    expect(page.get_by_text('نجاح!', exact=True)).to_have_count(1)
    page.locator('[data-ex10="next"]').click(); page.locator('[data-ex10="start"]').click()
    for i, v in enumerate(page.evaluate('ML10Logic.audit().seal[0]')):
        page.locator(f'#ex10-seal [data-tray] [data-tok="{v}"]').drag_to(page.locator(f'#ex10-seal [data-slot="{i}"]'))
    page.locator('[data-ex10="check-seal"]').click()
    expect(page.get_by_text('نجاح!', exact=True)).to_have_count(1)
    saved = json.loads(page.evaluate("localStorage.getItem('mindlab:expedition10:v1')"))
    assert all(saved['done'].get(k) for k in ['ml10_21', 'ml10_22', 'ml10_23', 'ml10_24', 'ml10_25']), saved['done']
    # 3b HOLD: MindLab 6 keys untouched by the journey
    after = page.evaluate("JSON.stringify(Object.keys(localStorage).filter(k=>k.startsWith('mindlab6:')).sort().map(k=>[k,localStorage.getItem(k)]))")
    assert after == before, 'journey changed MindLab 6 storage'
    # back to stations returns to the side-journey page
    page.locator('[data-ex10="stations"]').first.click(); page.wait_for_url('**/03_APPLICATION/index.html#side')
    b.close()
assert not errors, errors[:5]
assert not failed, failed[:5]
print(f'{engine}: PASS Atheran original journey: {len(opened)}/24 stations open and start; stations 21-25 won by real clicks; locked station refused; MindLab 6 progress untouched')
