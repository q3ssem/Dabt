"""NEUROGENESIS FINAL — motion rules for the art layer.
NG21: the shared wing-flap cycle runs normally and is frozen under reduced motion (OS preference);
the study marker appears only on the engine's marked targets and never during tracking.
usage: ng_motion.py <engine>"""
import sys
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
url = 'http://127.0.0.1:8765/NEUROGENESIS/R04/index.html'
def run(reduce):
    with sync_playwright() as p:
        b = getattr(p, engine).launch(); ctx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce' if reduce else 'no-preference')
        pg = ctx.new_page(); pg.goto(url); pg.select_option('#game', 'NG21'); pg.locator('#start').click()
        expect(pg.locator('img.ng-fly')).to_have_count(9, timeout=10000)
        marked = pg.evaluate("[...document.querySelectorAll('.token')].map(t=>[t.classList.contains('marked'),!!t.querySelector('img.ng-overlay')])")
        assert all(m == o for m, o in marked) and any(m for m, _ in marked), marked
        srcs = set()
        for _ in range(8): srcs.add(pg.evaluate("document.querySelector('img.ng-fly').src")); pg.wait_for_timeout(70)
        pg.locator('[data-action="begin"]').click(); pg.wait_for_timeout(200)
        assert pg.evaluate("document.querySelector('#round').dataset.phase") == 'motion'
        assert pg.locator('#round img.ng-overlay').count() == 0, 'study marker visible during tracking'
        b.close(); return len(srcs)
normal, reduced = run(False), run(True)
assert normal > 1, ('flap does not animate', normal)
assert reduced == 1, ('flap animates under reduced motion', reduced)
print(f'{engine}: PASS NG21 motion: flap frames seen normal={normal}, reduced={reduced}; study marker only on targets and removed for tracking')
