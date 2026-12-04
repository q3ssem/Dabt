"""Research-only six-game Playwright smoke/witness at mobile size."""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine=sys.argv[1]
out=Path('qa-neuro-evidence')/engine
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:8765/07_LAB/NEUROGENESIS/R03/index.html'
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
        m=page.evaluate("""async ({id,seed})=>{const m=await import('../R02/models.mjs');const f={NG03:m.museum,NG07:m.rotatedMap,NG21:m.swarm,NG22:m.causality,NG23:m.information,NG25:m.priorities}[id];const g=f(seed,2);if(id==='NG25')return m.scheduleOracle(g);if(id==='NG23'){let states=g.states,remaining=g.clues.map((_,i)=>i),budget=g.budget,path=[];while(states.length>1){const i=remaining.find(i=>{const c=g.clues[i],a=states.filter(s=>m.parity(s&c.mask)===0),b=states.filter(s=>m.parity(s&c.mask)===1),rest=remaining.filter(j=>i!==j);return a.length&&b.length&&c.cost+Math.max(m.worstCost(g,a,rest),m.worstCost(g,b,rest))<=budget});path.push(i);states=states.filter(s=>m.parity(s&g.clues[i].mask)===m.parity(g.hidden&g.clues[i].mask));budget-=g.clues[i].cost;remaining=remaining.filter(j=>j!==i)}return {path,hidden:g.hidden}}return g}""",{'id':id,'seed':seed})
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
        assert not errors,errors
        page.screenshot(path=str(out/(id+'-result.png')))
    # Interrupt animated round and verify replacement round remains stable.
    page.locator('#game').select_option('NG21');tap('begin')
    page.locator('#game').select_option('NG03')
    expect(page.locator('#round')).to_have_attribute('data-phase','study')
    page.wait_for_timeout(900)
    expect(page.locator('#round')).to_have_attribute('data-phase','study')
    assert not errors,errors
    ctx.close();browser.close()
(out/'report.json').write_text(json.dumps({'engine':engine,'games':ids,'legalWitnesses':6,'interruption':'PASS','physicalDevice':False},ensure_ascii=False),encoding='utf-8')
print(engine+': PASS NEUROGENESIS R03 six legal UI witnesses and interruption')
