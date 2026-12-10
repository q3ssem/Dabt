#!/usr/bin/env python3
"""Exercise the actual historical entry UI; compare before and candidate without changing player data."""
import argparse,json,sys,time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright,expect
from g3_r05_recovery import origin
ap=argparse.ArgumentParser()
ap.add_argument('engine',choices=['chromium','webkit'])
ap.add_argument('phase',choices=['baseline','candidate'])
a=ap.parse_args()
result={'engine':a.engine,'phase':a.phase,'games':{},'physicalDevice':False}
with origin(Path.cwd()) as (_,base),sync_playwright() as pw:
    browser=getattr(pw,a.engine).launch()
    for game in ('dual','cards','dx_balance'):
        ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
        page=ctx.new_page()
        page.add_init_script("""(()=>{if(!sessionStorage.getItem('r06b-init')){localStorage.setItem('dabt:mode','main');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true,sentinel:'R06B'}));sessionStorage.setItem('r06b-init','1')}})()""")
        requests=set()
        page.on('request',lambda req:requests.add(urlsplit(req.url).path))
        started=time.monotonic()
        page.goto(base+'/LEGACY_NEURO/index.html?game='+game)
        expect(page.locator('#play')).to_be_visible(timeout=45000)
        expect(page.locator('#go')).to_be_visible(timeout=45000)
        elapsed=round(1000*(time.monotonic()-started))
        title=page.locator('#pt').inner_text()
        raw=page.evaluate("localStorage.getItem('miran:v2')")
        page.locator('#go').tap()
        try:
            expect(page.locator('#go')).to_have_count(0,timeout=10000)
            started_game=True
        except AssertionError:
            started_game=False
            if a.phase=='candidate': raise
        if game=='cards' and started_game:
            page.locator('#cq').fill('لون تجريبي')
            page.locator('#ca').fill('أزرق')
            page.locator('#cadd').tap()
            page.locator('#crev').tap()
            expect(page.locator('.cq')).to_have_text('لون تجريبي')
            page.locator('#crv').tap()
            expect(page.locator('#cans')).to_have_text('أزرق')
            page.locator('#cyes').tap()
            expect(page.locator('#stage #cnt')).to_have_text('20',timeout=15000)
            saved=page.evaluate("localStorage.getItem('miran:v2')")
            h=json.loads(saved)['hist']
            assert len(h)==1 and h[0]['g']=='cards' and h[0]['pts']==20,h
        else:
            saved=raw
        # R06-B2 root cause evidence: on the untouched historical path the story bundle's openings.js
        # replaces countdown with a full-screen rules dialog (#fit-opening-overlay, z-index 75) that sits
        # over #quit. Record what is on top of the quit button before tapping it; never bypass it on the
        # candidate, which must start and quit directly.
        blocker=page.evaluate("""()=>{const q=document.querySelector('#quit').getBoundingClientRect();const e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);
            const o=e&&e.closest('#fit-opening-overlay');return o?'fit-opening-overlay':null}""")
        if a.phase=='candidate':
            assert blocker is None,blocker
        elif blocker:
            # Baseline only: a real player closes the rules dialog with its own visible button first.
            page.locator('#fit-op-start').tap()
            expect(page.locator('#fit-opening-overlay')).to_have_count(0)
        page.locator('#quit').tap()
        expect(page.locator('#play')).to_be_hidden()
        assert page.evaluate("localStorage.getItem('miran:v2')")==saved
        layers=sorted(p for p in requests if p.startswith('/LEGACY_NEURO/motion/') or '/LEGACY_NEURO/atheran/' in p or p.endswith('/ui/mini.js') or '/LEGACY_NEURO/ui/journey-' in p)
        # mini.js may load eagerly on historical entry, independently of the story bundle.
        story=[p for p in layers if not p.endswith(('/ui/mini.js','/motion/wreck-painted.css'))]
        if a.phase=='candidate':
            assert not story,story
            assert not page.evaluate('!!window.__mlPlayReady')
        result['games'][game]={'quitBlockedBy':blocker,'title':title,'readyMs':elapsed,'storyRequests':story,'totalRequests':len(requests),'score':20 if game=='cards' and started_game else None,'started':started_game,'saveStable':True}
        print('R06B_CASE',game,json.dumps(result['games'][game],ensure_ascii=False),flush=True)
        ctx.close()
    # The child path is intentionally unchanged. Create two synthetic profiles through the real UI.
    for band in ('a','b'):
        ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
        page=ctx.new_page()
        page.add_init_script("""(()=>{if(!sessionStorage.getItem('r06b-init')){localStorage.setItem('dabt:mode','kid');localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true,sentinel:'R06B-kid'}));sessionStorage.setItem('r06b-init','1')}})()""")
        page.goto(base+'/LEGACY_NEURO/index.html')
        expect(page.locator('#kname')).to_be_visible(timeout=30000)
        page.locator('#kname').fill('اختبار')
        age=page.locator('[data-age]')
        if age.count():
            (age.first if band=='a' else age.last).tap()
        else:
            page.locator('[data-b="'+band+'"]').tap()
        page.locator('#ksave').tap()
        games=page.locator('.kgame[data-g]')
        expect(games.first).to_be_visible(timeout=30000)
        ids=games.evaluate_all('(els)=>els.map(e=>e.dataset.g)')
        registry=page.evaluate("()=>G.filter(g=>g.kid).map(g=>g.id).sort()")
        assert len(registry)==26
        games.first.tap()
        expect(page.locator('#go')).to_be_visible(timeout=45000)
        page.locator('#quit').tap()
        expect(page.locator('#play')).to_be_hidden()
        expect(games.first).to_be_visible()
        state=json.loads(page.evaluate("localStorage.getItem('miran:v2')"))
        assert state['sentinel']=='R06B-kid' and not state.get('hist')
        assert not state['kids']['list'][0].get('hist')
        assert state['kids']['list'][0]['band']==band
        result['games']['child-'+band]={'ids':ids,'registry':registry,'introAndCancel':True}
        ctx.close()
    browser.close()
result['status']='PASS'
Path('/tmp/r06b-'+a.engine+'-'+a.phase+'.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('R06B_BROWSER',json.dumps(result,ensure_ascii=False))
