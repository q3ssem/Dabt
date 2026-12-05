"""Research-only six-game Playwright smoke/witness at mobile size."""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine=sys.argv[1]
out=Path('qa-neuro-court-evidence')/engine
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:8765/07_LAB/NEUROGENESIS/R04/index.html'
ids=['NG03','NG07','NG21','NG22','NG23','NG25']
with sync_playwright() as p:
    browser=getattr(p,engine).launch()
    ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    def tap(action):
        page.locator('[data-action="'+action+'"]').tap()
    for id in ids:
        page.locator('#game').select_option(id)
        page.locator('#level').select_option('2')
        # Test harness only: derive a legal witness for the actual seeded round.
        seed=int(page.locator('#round .muted').first.inner_text().split(' · ')[0].split()[-1])
        m=page.evaluate("""async ({id,seed})=>{const m=await import('../R02/models.mjs');const q=await import('./quality-models.mjs');const g=q.makers[id](seed,2);if(id==='NG25')return m.scheduleOracle(g);if(id==='NG23'){let states=g.states,remaining=g.clues.map((_,i)=>i),budget=g.budget,path=[];while(states.length>1){const i=remaining.find(i=>{const c=g.clues[i],a=states.filter(s=>m.parity(s&c.mask)===0),b=states.filter(s=>m.parity(s&c.mask)===1),rest=remaining.filter(j=>i!==j);return a.length&&b.length&&c.cost+Math.max(m.worstCost(g,a,rest),m.worstCost(g,b,rest))<=budget});path.push(i);states=states.filter(s=>m.parity(s&g.clues[i].mask)===m.parity(g.hidden&g.clues[i].mask));budget-=g.clues[i].cost;remaining=remaining.filter(j=>j!==i)}return {path,hidden:g.hidden}}return g}""",{'id':id,'seed':seed})
        page.screenshot(path=str(out/(id+'-start.png')))
        if id in ['NG03','NG07','NG21']:
            tap('begin')
            expect(page.locator('#round')).to_have_attribute('data-phase','play',timeout=20000)
            if id=='NG03': tap('cell-'+str(m['answer']))
            else:
                for i in m['answer']: tap('cell-'+str(i))
                tap('submit')
        elif id=='NG22':
            for i in range(m['budget']): tap('observe-'+str(i))
            tap('answer-'+str(m['hidden']))
        elif id=='NG23':
            for i in m['path']: tap('observe-'+str(i))
            tap('answer-'+str(m['hidden']))
        else:
            for i in m['actions']: tap('wait' if i is None else 'task-'+str(i))
            tap('submit')
        expect(page.locator('#round')).to_have_attribute('data-phase','done')
        expect(page.locator('.result')).to_have_text('أحسنت')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('button:visible').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().width>=43.9&&e.getBoundingClientRect().height>=43.9)')
        assert not errors,errors
        page.screenshot(path=str(out/(id+'-result.png')))
    # Inference: after buying an observation, every hypothesis remains selectable.
    for id in ['NG22','NG23']:
        page.locator('#game').select_option(id)
        expect(page.locator('[data-action^="answer-"]').first).to_be_disabled()
        tap('observe-0')
        choices=page.locator('[data-action^="answer-"]')
        assert choices.count()>=4
        assert choices.evaluate_all('els=>els.every(e=>!e.disabled)')
        assert 'الاحتمالات المتبقية' not in page.locator('#round').inner_text()
        seed=int(page.locator('#round .muted').first.inner_text().split(' · ')[0].split()[-1])
        wrong=page.evaluate("""async ({id,seed})=>{const q=await import('./quality-models.mjs');const g=q.makers[id](seed,2);return (id==='NG22'?g.rules:g.states).find(x=>x!==g.hidden)}""",{'id':id,'seed':seed})
        tap('answer-'+str(wrong))
        expect(page.locator('#round')).to_have_attribute('data-phase','done')
        expect(page.locator('.result')).to_have_text('انتهت الجولة')
        expect(page.locator('.result-note')).to_contain_text('لا يطابق')
    # Mask must actually conceal the items; cancel it when changing games.
    page.locator('#game').select_option('NG03')
    tap('begin')
    expect(page.locator('.mask')).to_be_visible()
    expect(page.locator('.board')).to_have_count(0)
    page.locator('#game').select_option('NG07')
    page.wait_for_timeout(1000)
    expect(page.locator('#round')).to_have_attribute('data-phase','study')
    # Interrupt animated round and verify replacement round remains stable.
    page.locator('#game').select_option('NG21');tap('begin')
    page.locator('#game').select_option('NG03')
    expect(page.locator('#round')).to_have_attribute('data-phase','study')
    page.wait_for_timeout(900)
    expect(page.locator('#round')).to_have_attribute('data-phase','study')
    assert not errors,errors
    # Measure actual fold and touch geometry on all three research levels.
    # Below-fold controls are recorded, not silently counted as visible.
    geometry=[]
    for width in [320,430]:
        page.set_viewport_size({'width':width,'height':932})
        for id in ['NG22','NG23','NG25']:
            page.locator('#game').select_option(id)
            for level in ['1','2','3']:
                page.locator('#level').select_option(level)
                page.locator('#start').tap()
                page.evaluate('window.scrollTo(0,0)')
                metrics=page.locator('#round').evaluate("""e=>{const controls=[...e.querySelectorAll('button')].filter(b=>b.getClientRects().length),last=controls.at(-1);return {documentHeight:document.documentElement.scrollHeight,viewportHeight:innerHeight,lastActionBottom:Math.round(last.getBoundingClientRect().bottom),minTarget:Math.min(...controls.map(b=>Math.min(b.getBoundingClientRect().width,b.getBoundingClientRect().height))),horizontalOverflow:document.documentElement.scrollWidth>innerWidth}}""")
                assert not metrics['horizontalOverflow'],(id,width,level,metrics)
                assert metrics['minTarget']>=43.9,(id,width,level,metrics)
                geometry.append({'id':id,'width':width,'level':int(level),**metrics})
                if width==430 and level=='3':
                    page.screenshot(path=str(out/(id+'-advanced-full.png')),full_page=True)
    (out/'geometry.json').write_text(json.dumps(geometry,ensure_ascii=False,indent=2),encoding='utf-8')
    ctx.close();browser.close()
(out/'report.json').write_text(json.dumps({'engine':engine,'games':ids,'legalWitnesses':6,'interruption':'PASS','incorrectAnswerWitnesses':2,'allChoicesSelectableAfterEvidence':True,'maskCancellation':'PASS','physicalDevice':False},ensure_ascii=False),encoding='utf-8')
print(engine+': PASS NEUROGENESIS R04 six legal UI witnesses and interruption')
