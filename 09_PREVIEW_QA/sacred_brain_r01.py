#!/usr/bin/env python3
"""SACRED BRAIN R01: real browser route and road-training smoke, not cognitive certification."""
import json, sys, time, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine=sys.argv[1]; size=tuple(map(int,sys.argv[2].split('x')))
port=8765
base=f'http://127.0.0.1:{port}/'
out=Path(f'/tmp/brain-r01-{engine}-{sys.argv[2]}.json')
report={'browser':engine,'viewport':size,'physicalDevice':False,'status':'FAIL','routes':[],'road':{},'errors':[]}
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def save():
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
try:
    time.sleep(.6)
    with sync_playwright() as p:
        browser=getattr(p,engine).launch()
        ctx=browser.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block')
        page=ctx.new_page()
        page.on('pageerror',lambda err:report['errors'].append(str(err)))
        page.goto(base+'NEUROGENESIS/index.html')
        catalog=page.locator('a.game[data-game],a.game[data-classic]').evaluate_all("(a)=>a.map(e=>({id:e.dataset.game||e.dataset.classic,href:e.href,classic:!!e.dataset.classic}))")
        assert len(catalog)==56 and len({r['id'] for r in catalog})==56,catalog
        assert sum(r['classic'] for r in catalog)==40
        assert page.locator('img[src*="art/r07-menu/"]').count()==49
        page.evaluate("localStorage.setItem('miran:v2',JSON.stringify({hist:[],best:{},lv:{},days:{},mute:true,sentinel:'brain-r01'}))")
        for r in catalog:
            id=r['id']
            if id in {'NG21','NG23'}:
                report['routes'].append({'id':id,'status':'COGNITIVE_HOLD'})
                continue
            row={'id':id,'status':'FAIL'}
            start=time.monotonic();err0=len(report['errors'])
            try:
                page.goto(r['href'])
                if r['classic']:
                    expect(page.locator('html')).to_have_attribute('data-classic-ready',id,timeout=25000)
                    f=page.frame_locator('#capsule')
                    expect(f.locator('#go')).to_be_visible()
                    row['readyMs']=round((time.monotonic()-start)*1000)
                    before=page.evaluate("localStorage.getItem('miran:v2')")
                    f.locator('#go').tap()
                    if id=='cards':
                        expect(f.locator('#cq')).to_be_visible()
                        expect(f.locator('#ca')).to_be_visible()
                        f.locator('#cadd').tap()
                        expect(f.locator('#cerr')).not_to_have_text('')
                    elif id=='mylist':
                        expect(f.locator('#ml-in')).to_be_visible()
                        f.locator('#bld').tap()
                        expect(f.locator('#err')).not_to_have_text('')
                    else:
                        expect(f.locator('#stage .intro')).to_have_count(0,timeout=15000)
                    f.locator('#quit').tap()
                    page.wait_for_url('**/NEUROGENESIS/index.html#family-classic',timeout=12000)
                    assert page.locator('#capsule').count()==0
                    # Cancellation may legitimately save application preferences; never add a scored round.
                    after=page.evaluate("localStorage.getItem('miran:v2')")
                    assert json.loads(before or '{}').get('hist',[])==json.loads(after or '{}').get('hist',[])
                else:
                    root=page.locator('#round')
                    expect(root).not_to_be_empty(timeout=15000)
                    expect(root).to_have_attribute('data-game',id)
                    if root.get_attribute('data-phase')=='cover':
                        root.locator('[data-action="cover-start"]').tap()
                        expect(root).not_to_have_attribute('data-phase','cover')
                    row['readyMs']=round((time.monotonic()-start)*1000)
                    expect(root).to_have_attribute('data-game',id)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
                    # Test the real pagehide/visibility lifecycle on the actual lab, not a mock engine.
                    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});window.dispatchEvent(new Event('pagehide'));document.dispatchEvent(new Event('visibilitychange'))")
                    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pageshow'))")
                    expect(root).not_to_have_attribute('data-phase','cancelled')
                    expect(root).to_have_attribute('data-game',id)
                assert len(report['errors'])==err0,report['errors'][err0:]
                row['status']='PASS'
            except Exception as e:row['error']=str(e)[:700]
            report['routes'].append(row);save()
            print('BRAIN_R01_ROUTE',json.dumps(row,ensure_ascii=False),flush=True)
        # Complete manual-input sessions using only visible UI. Separate from route cancellation.
        report['manualRounds']=[]
        for id in ['cards','mylist']:
            page.goto(base+'NEUROGENESIS/classic-play.html?game='+id)
            expect(page.locator('html')).to_have_attribute('data-classic-ready',id,timeout=25000)
            f=page.frame_locator('#capsule')
            before=json.loads(page.evaluate("localStorage.getItem('miran:v2')"))
            f.locator('#go').tap()
            if id=='cards':
                f.locator('#cq').fill('لون الاختبار')
                f.locator('#ca').fill('أزرق')
                f.locator('#cadd').tap()
                f.locator('#crev').tap()
                expect(f.locator('.cq')).to_have_text('لون الاختبار')
                f.locator('#crv').tap()
                expect(f.locator('#cans')).to_have_text('أزرق')
                f.locator('#cyes').tap()
                points=20
            else:
                items=['كتاب','قلم','مفتاح']
                f.locator('#ml-in').fill('\n'.join(items))
                f.locator('#bld').tap()
                for i,item in enumerate(items):
                    expect(f.locator('#lp .litem')).to_have_text(item)
                    f.locator('#nx').tap()
                for i,item in enumerate(items):
                    expect(f.locator('#tl')).to_have_text(f'{i+1}/3')
                    f.locator('#lp').get_by_role('button',name=item,exact=True).tap()
                points=75
            expect(f.locator('#stage .res')).to_be_visible(timeout=15000)
            saved=page.evaluate("localStorage.getItem('miran:v2')")
            state=json.loads(saved)
            assert len(state['hist'])==len(before['hist'])+1,(id,state)
            assert state['hist'][:-1]==before['hist']
            assert state['hist'][-1]['g']==id and state['hist'][-1]['pts']==points,(id,state['hist'][-1])
            if id=='cards':
                assert any(c['q']=='لون الاختبار' and c['a']=='أزرق' and c['box']==1 for c in state['cards'])
            else:
                assert state['mylist']['items']==items
            f.locator('#quit').tap()
            page.wait_for_url('**/NEUROGENESIS/index.html#family-classic',timeout=12000)
            page.reload()
            assert page.evaluate("localStorage.getItem('miran:v2')")==saved
            report['manualRounds'].append({'id':id,'points':points,'savedAfterReload':True})
            print('BRAIN_R01_MANUAL',json.dumps(report['manualRounds'][-1],ensure_ascii=False),flush=True)
            save()
        page.goto(base+'NEUROGENESIS/WAVE_3/index.html?game=NG15')
        root=page.locator('#round')
        expect(root).to_have_attribute('data-game','NG15')
        if root.get_attribute('data-phase')=='cover':root.locator('[data-action="cover-start"]').tap()
        road=root.locator('[data-action="road-training"]')
        expect(road).to_be_visible()
        saved=page.evaluate("localStorage.getItem('mindlab6:brain-results:v1')")
        road.tap()
        host=root.locator('.ng15r')
        expect(host).to_have_attribute('data-art-ready','true',timeout=12000)
        expect(host.locator('img.nr-car')).to_be_visible()
        assert host.locator('img.nr-car').evaluate('(e)=>e.complete&&e.naturalWidth>0')
        expect(host.locator('[data-a=left]')).to_be_disabled()
        host.locator('[data-a=pause]').tap()
        expect(host.locator('[data-a=right]')).to_be_enabled()
        page.wait_for_timeout(1100)
        def number(locator):
            return float(locator.inner_text().translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')).replace('٬','').replace(',',''))
        distance=number(host.locator('[data-v=distance]'));assert distance>0
        host.locator('[data-a=right]').dispatch_event('pointerdown',{'pointerId':11,'button':0,'isPrimary':True})
        host.locator('[data-a=brake]').dispatch_event('pointerdown',{'pointerId':12,'button':0,'isPrimary':False})
        expect(host.locator('[data-a=right]')).to_have_attribute('aria-pressed','true')
        expect(host.locator('[data-a=brake]')).to_have_attribute('aria-pressed','true')
        page.wait_for_timeout(300)
        host.locator('[data-a=right]').dispatch_event('pointercancel',{'pointerId':11})
        host.locator('[data-a=brake]').dispatch_event('pointercancel',{'pointerId':12})
        expect(host.locator('[data-a=right]')).to_have_attribute('aria-pressed','false')
        expect(host.locator('[data-a=brake]')).to_have_attribute('aria-pressed','false')
        host.locator('[data-a=pause]').tap()
        stopped=host.locator('[data-v=distance]').inner_text()
        page.wait_for_timeout(350);assert host.locator('[data-v=distance]').inner_text()==stopped
        host.locator('[data-a=reset]').tap()
        assert number(host.locator('[data-v=distance]'))==0
        host.locator('[data-a=exit]').tap()
        expect(root).to_have_attribute('data-phase','study')
        expect(road).to_be_visible()
        assert page.evaluate("localStorage.getItem('mindlab6:brain-results:v1')")==saved
        report['road']={'status':'PASS','distanceM':distance,'simultaneousControls':True,'cancel':True,'pause':True,'reset':True,'noCognitiveSave':True}
        browser.close()
        assert all(r['status'] in {'PASS','COGNITIVE_HOLD'} for r in report['routes']),[r for r in report['routes'] if r['status']=='FAIL']
        assert not report['errors'],report['errors']
        report['status']='PASS'
finally:
    server.terminate();server.wait();save()
    print('BRAIN_R01_RESULT',json.dumps({'status':report['status'],'passed':sum(r['status']=='PASS' for r in report['routes']),'road':report['road'],'errors':report['errors']},ensure_ascii=False),flush=True)
