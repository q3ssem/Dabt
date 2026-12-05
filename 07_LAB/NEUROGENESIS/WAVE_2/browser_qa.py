"""Wave 2 research: real HTTP touch witnesses; no clinical or physical device claims."""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine=sys.argv[1]
out=Path('qa-neuro-wave2-evidence')/engine
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:8765/07_LAB/NEUROGENESIS/WAVE_2/index.html'
ids=['NG06','NG09','NG10','NG12','NG13','NG17']
report={'engine':engine,'games':[],'physicalDevice':False,'audibleAudioVerified':False}
with sync_playwright() as p:
    browser=getattr(p,engine).launch()
    ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    def tap(key):page.locator('[data-action="'+key+'"]').tap()
    def phase(name,timeout=12000):expect(page.locator('#round')).to_have_attribute('data-phase',name,timeout=timeout)
    def model(id,level):
        seed=int(page.locator('#round .muted').first.inner_text().split(' · ')[0].split()[-1])
        return page.evaluate("""async ({id,seed,level})=>{const {makers}=await import('./session.mjs');return makers[id](seed,level)}""",{'id':id,'seed':seed,'level':level})
    def choose_game(id,level='2'):
        page.locator('#game').select_option(id)
        page.locator('#level').select_option(level)
        page.locator('#start').tap()
    def geometry():
        return page.evaluate("""()=>({overflow:document.documentElement.scrollWidth>innerWidth,targets:[...document.querySelectorAll('button:visible')].length})""".replace("document.querySelectorAll('button:visible')","document.querySelectorAll('button')"))
    for id in ids:
        choose_game(id)
        g=model(id,2)
        page.screenshot(path=str(out/(id+'-start.png')))
        if id=='NG06':
            tap('begin')
            for x in g['items']:tap('response-'+str(2 if x['symbol']==g['future'] else x['value']%2))
        elif id=='NG09':
            for x in g['answer']:tap('cell-'+str(x))
            tap('submit')
        elif id=='NG10':
            tap('rule-'+str(g['rule']));tap('next-'+str(g['answer']));tap('submit')
        elif id=='NG12':
            tap('begin');phase('exposure');page.screenshot(path=str(out/(id+'-exposure.png')))
            tap('hide');phase('mask');expect(page.locator('.flash-grid')).to_have_count(0);phase('play')
            tap('cell-'+str(g['target']))
        elif id=='NG13':
            tap('begin');phase('sequence');phase('play')
            for x in g['answer']:tap('cell-'+str(x))
            tap('submit')
        elif id=='NG17':
            for x in g['items']:tap('response-'+str(x['answer']))
        phase('done');expect(page.locator('.result')).to_have_text('أحسنت')
        assert not geometry()['overflow'],id
        page.screenshot(path=str(out/(id+'-result.png')))
        report['games'].append({'id':id,'level':2,'legalTouchWin':True})
    # Wrong answers must remain selectable, not be disabled in advance.
    choose_game('NG10');g=model('NG10',2)
    tap('rule-'+str((g['rule']+1)%4));tap('next-'+str(g['answer']));tap('submit')
    phase('done');expect(page.locator('.result')).to_have_text('انتهت الجولة')
    report['wrongAnswer']='PASS'
    # Timed presentation: real browser rAF interval; invalid sample is cancellation, not a win.
    choose_game('NG12','1');page.locator('#mode').select_option('timed');g=model('NG12',1)
    tap('begin')
    page.wait_for_function("['play','cancelled'].includes(document.querySelector('#round').dataset.phase)")
    if page.locator('#round').get_attribute('data-phase')=='play':
        tap('cell-'+str(g['target']));phase('done');expect(page.locator('.result')).to_have_text('أحسنت')
        report['timedExposure']={'status':'VALID_BROWSER_ESTIMATE','text':page.locator('#round').inner_text()}
    else:report['timedExposure']={'status':'CANCELLED_OUTSIDE_TOLERANCE'}
    page.screenshot(path=str(out/'NG12-timed-result.png'))
    # Audio-context mode: a legal complete UI sequence or explicit unsupported feedback.
    choose_game('NG13','1');page.locator('#mode').select_option('audio-visual');g=model('NG13',1)
    tap('begin')
    page.wait_for_function("['sequence','play','cancelled'].includes(document.querySelector('#round').dataset.phase)||document.querySelector('#feedback').textContent.includes('تعذر')")
    if page.locator('#round').get_attribute('data-phase') in ['sequence','play']:
        phase('play')
        for x in g['answer']:tap('cell-'+str(x))
        tap('submit');phase('done');expect(page.locator('.result')).to_have_text('أحسنت')
        report['audioVisual']={'status':'CONTEXT_AND_UI_COMPLETION','audibleVerified':False}
    else:report['audioVisual']={'status':'UNAVAILABLE_OR_CANCELLED','audibleVerified':False}
    # Replace an active sequence; stale callbacks must not advance the new round.
    choose_game('NG13');tap('begin');phase('sequence')
    choose_game('NG06');phase('study');page.wait_for_timeout(900);phase('study')
    report['interruption']='PASS'
    report['geometry']=[]
    for width in [320,430]:
        page.set_viewport_size({'width':width,'height':932})
        for id in ids:
            choose_game(id,'3')
            measures=page.locator('button:visible,select:visible').evaluate_all("""els=>({minTarget:Math.min(...els.map(e=>Math.min(e.getBoundingClientRect().width,e.getBoundingClientRect().height))),overflow:document.documentElement.scrollWidth>innerWidth})""")
            assert not measures['overflow'],(id,width,measures)
            assert measures['minTarget']>=43.9,(id,width,measures)
            report['geometry'].append({'id':id,'width':width,**measures})
    assert not errors,errors
    ctx.close();browser.close()
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(engine+': PASS WAVE_2 six legal touch wins, wrong outcome, interruption and 12 start geometry checks; timing/audio see report')
