"""Wave III research UI verification using real HTTP and touch. No device/clinical claims."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine=sys.argv[1]
out=Path('qa-neuro-wave3-evidence')/engine
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:8765/07_LAB/NEUROGENESIS/WAVE_3/index.html'
ids=['NG04','NG08','NG15','NG16','NG24']
report={'engine':engine,'games':[],'physicalDevice':False,'opticalCalibration':False}
with sync_playwright() as p:
    browser=getattr(p,engine).launch()
    ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    def tap(key):page.locator('[data-action="'+key+'"]').tap()
    def phase(name,timeout=12000):expect(page.locator('#round')).to_have_attribute('data-phase',name,timeout=timeout)
    def choose(id,level='2'):
        page.locator('#game').select_option(id)
        page.locator('#level').select_option(level)
        page.locator('#start').tap()
    def model(id,level):
        seed=int(page.locator('#round .muted').first.inner_text().split(' · ')[0].split()[-1])
        return page.evaluate("""async ({id,seed,level})=>{const {makers}=await import('./session.mjs');return makers[id](seed,level)}""",{'id':id,'seed':seed,'level':level})
    for id in ids:
        choose(id);g=model(id,2)
        page.screenshot(path=str(out/(id+'-start.png')))
        if id=='NG04':
            tap('begin');phase('mask');expect(page.locator('.room')).to_have_count(0);phase('play')
            for x in g['queries']:tap('object-'+str(g['objects'][g['locations'].index(x)]))
        elif id=='NG08':
            tap('begin')
            for x in g['path'][1:]:tap('cell-'+str(x))
        elif id=='NG15':
            tap('begin');phase('play')
            for i,lane in enumerate(g['road']):
                tap('lane-'+str(lane))
                if g['signals'][i]==1:tap('signal')
                tap('tick')
        elif id=='NG16':
            for x in g['answer']:tap('cell-'+str(x))
            tap('submit')
        elif id=='NG24':
            tap('begin');phase('exposure');page.screenshot(path=str(out/(id+'-exposure.png')))
            tap('hide');phase('mask');expect(page.locator('.dots')).to_have_count(0);phase('play')
            page.locator('#estimate').fill(str(g['n']));tap('submit')
        phase('done');expect(page.locator('.result')).not_to_have_class('result fail')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),id
        page.screenshot(path=str(out/(id+'-result.png')))
        report['games'].append({'id':id,'level':2,'legalTouchWin':True})
    choose('NG16');tap('submit');phase('done');expect(page.locator('.result')).to_have_class('result fail')
    report['wrongOutcome']='PASS'
    choose('NG24','1');page.locator('#mode').select_option('timed');g=model('NG24',1);tap('begin')
    page.wait_for_function("['play','cancelled'].includes(document.querySelector('#round').dataset.phase)")
    if page.locator('#round').get_attribute('data-phase')=='play':
        page.locator('#estimate').fill(str(g['n']));tap('submit');phase('done')
        report['timedExposure']={'status':'VALID_BROWSER_ESTIMATE','text':page.locator('#round').inner_text()}
    else:report['timedExposure']={'status':'CANCELLED_OUTSIDE_TOLERANCE'}
    page.screenshot(path=str(out/'NG24-timed-result.png'))
    choose('NG15','1');tap('begin')
    # Real touch tap on the lane surface; pointer handling must update the steering state.
    lane=page.locator('.lane').nth(2)
    lane.tap()
    expect(page.locator('[data-action="lane-2"]')).to_have_attribute('aria-pressed','true')
    report['surfaceSteering']='PASS'
    choose('NG15','1');page.locator('#mode').select_option('timed');tap('begin');phase('play')
    page.wait_for_function("document.querySelector('#round').dataset.phase==='cancelled'||document.querySelector('#round .stat').textContent.startsWith('٢ /')")
    report['timedDriver']={'status':'FIRST_CHECKPOINT_OR_EXPLICIT_CANCELLATION','phase':page.locator('#round').get_attribute('data-phase')}
    choose('NG04');phase('study');page.wait_for_timeout(1200);phase('study')
    report['interruption']='PASS'
    report['geometry']=[]
    for width in [320,430]:
        page.set_viewport_size({'width':width,'height':932})
        for id in ids:
            choose(id,'3')
            if id in ['NG04','NG08','NG15','NG24']:
                tap('begin')
                if id=='NG04':phase('play')
                elif id=='NG24':tap('hide');phase('play')
            measures=page.locator('button:visible,select:visible,input:visible').evaluate_all("""els=>({minTarget:Math.min(...els.map(e=>Math.min(e.getBoundingClientRect().width,e.getBoundingClientRect().height))),overflow:document.documentElement.scrollWidth>innerWidth})""")
            assert not measures['overflow'],(id,width,measures)
            assert measures['minTarget']>=43.9,(id,width,measures)
            report['geometry'].append({'id':id,'width':width,**measures})
            if width==430:page.screenshot(path=str(out/(id+'-advanced-full.png')),full_page=True)
    assert not errors,errors
    ctx.close();browser.close()
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(engine+': PASS WAVE_3 five legal touch wins, wrong outcome, surface steering, interruption, 10 play geometry checks; timed estimates see report')
