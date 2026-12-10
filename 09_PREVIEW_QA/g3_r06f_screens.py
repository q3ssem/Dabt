#!/usr/bin/env python3
"""G3 R06-F — real screenshots of the interfaces affected by R06-B2/R06-C (430x932, DPR 3).
usage: g3_r06f_screens.py <engine> <tree> <label> <outdir>
Captures: classic hub entry (dual) before start, the same classic after «ابدأ», the children's hub after
creating a synthetic profile, and the first children's game after start. Synthetic saves only."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from playwright.sync_api import sync_playwright, expect
from g3_r05_recovery import origin
engine, tree, label, outdir = sys.argv[1], Path(sys.argv[2]).resolve(), sys.argv[3], Path(sys.argv[4])
outdir.mkdir(parents=True, exist_ok=True)
INIT = "(()=>{if(!sessionStorage.getItem('s')){localStorage.setItem('dabt:mode','%s');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true}));sessionStorage.setItem('s','1')}})()"
shots = []
with origin(tree) as (_, base), sync_playwright() as pw:
    b = getattr(pw, engine).launch()
    def ctx(mode):
        c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=3, is_mobile=True, has_touch=True, reduced_motion='reduce')
        p = c.new_page(); p.add_init_script(INIT % mode); return c, p
    def shot(p, name):
        f = outdir / f'{label}_{engine}_{name}.png'; p.screenshot(path=str(f)); shots.append(f.name)
    c, p = ctx('main'); p.goto(base + '/LEGACY_NEURO/index.html?game=dual')
    expect(p.locator('#stage > #go')).to_be_visible(timeout=45000); p.wait_for_timeout(800); shot(p, '1_classic_intro')
    p.locator('#stage > #go').tap(); p.wait_for_timeout(1500); shot(p, '2_classic_after_start'); c.close()
    c, p = ctx('kid'); p.goto(base + '/LEGACY_NEURO/index.html'); expect(p.locator('#kname')).to_be_visible(timeout=30000)
    p.locator('#kname').fill('اختبار'); p.locator('[data-age]').first.tap(); p.locator('#ksave').tap()
    g = p.locator('.kgame[data-g]'); expect(g.first).to_be_visible(timeout=30000); p.wait_for_timeout(800); shot(p, '3_children_hub')
    g.first.tap(); expect(p.locator('#play')).to_be_visible(timeout=30000); p.wait_for_timeout(600)
    if p.locator('#stage > #go').count(): p.locator('#stage > #go').tap()
    p.wait_for_timeout(1500); shot(p, '4_children_game'); c.close()
    b.close()
print('R06F_SCREENS', json.dumps(shots))
