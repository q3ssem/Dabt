"""Two challenger research UI witnesses; not human validation."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]
out=Path('qa-neuro-challengers')/engine
out.mkdir(parents=True,exist_ok=True)
report={'engine':engine,'physicalDevice':False,'humanPlay':False}
with sync_playwright() as p:
    b=getattr(p,engine).launch()
    c=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
    page=c.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/07_LAB/NEUROGENESIS/CHALLENGERS/index.html')
    def tap(k):page.locator('[data-action="'+k+'"]').tap()
    def phase(x):expect(page.locator('#round')).to_have_attribute('data-phase',x)
    def select(id):
        page.locator('#game').select_option(id);page.locator('#level').select_option('2');page.locator('#start').tap()
    def model(id):
        seed=int(page.locator('#round .muted').first.inner_text().split(' · ')[0].split()[-1])
        return page.evaluate("""async ({id,seed})=>{const m=await import('./models.mjs');if(id==='NG02')return m.dual(seed,2);const g=m.rings(seed,2);return {...g,steps:g.rings.map(m.witnessTick)}}""",{'id':id,'seed':seed})
    select('NG02');g=model('NG02');tap('begin')
    page.screenshot(path=str(out/'NG02-warmup.png'))
    for i in range(g['n']):tap('continue')
    phase('play');page.screenshot(path=str(out/'NG02-play.png'))
    for mask in g['masks']:
        if mask&1:tap('match-1')
        if mask&2:tap('match-2')
        tap('submit')
    phase('done');expect(page.locator('.result')).to_have_text('أحسنت')
    report['NG02']='PASS';page.screenshot(path=str(out/'NG02-result.png'))
    select('NG20');g=model('NG20');tap('begin');phase('play')
    page.screenshot(path=str(out/'NG20-play.png'))
    for t in g['steps']:
        for _ in range(t):tap('step')
        tap('cross')
    phase('done');expect(page.locator('.result')).to_have_text('أحسنت')
    report['NG20']='PASS';page.screenshot(path=str(out/'NG20-result.png'))
    select('NG20');g=model('NG20');tap('begin')
    r=g['rings'][0]
    def is_open(t):
        a=(r['offset']+r['direction']*t)%r['period'];return min(a,r['period']-a)<=r['half']
    for _ in range(3):
        t=0
        while is_open(t):tap('step');t+=1
        tap('cross')
    phase('done');expect(page.locator('.result')).to_have_text('انتهت الجولة')
    report['wrongOutcome']='PASS'
    select('NG20');page.locator('#mode').select_option('timed');tap('begin');phase('play')
    before=page.locator('.ring').get_attribute('style')
    page.wait_for_timeout(400)
    assert page.locator('.ring').get_attribute('style')!=before
    select('NG02');phase('study');page.wait_for_timeout(400);phase('study')
    report['timedAnimationAndInterruption']='PASS'
    report['geometry']=[]
    for width in [320,430]:
        page.set_viewport_size({'width':width,'height':932})
        for id in ['NG02','NG20']:
            select(id);tap('begin')
            if id=='NG02':
                for _ in range(2):tap('continue')
            measures=page.locator('button:visible,select:visible').evaluate_all("""els=>({minTarget:Math.min(...els.map(e=>Math.min(e.getBoundingClientRect().width,e.getBoundingClientRect().height))),overflow:document.documentElement.scrollWidth>innerWidth})""")
            assert not measures['overflow'],(id,width,measures)
            assert measures['minTarget']>=43.9,(id,width,measures)
            report['geometry'].append({'id':id,'width':width,**measures})
    assert not errors,errors
    c.close();b.close()
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(engine+': PASS CHALLENGERS two practice wins, wrong outcome, timed animation interruption, four geometry samples')
