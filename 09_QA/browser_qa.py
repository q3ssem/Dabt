import sys, tempfile
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
engine=sys.argv[1]
base='http://127.0.0.1:8765/09_QA/browser-fixture.html'
with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    browser=getattr(p,engine)
    opts=dict(headless=True,viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
    ctx=browser.launch_persistent_context(profile,**opts)
    errors=[]
    page=ctx.pages[0]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(base)
    page.locator('#open').tap()
    expect(page.locator('#count')).to_have_text('0')
    page.locator('#move').tap()
    expect(page.locator('#count')).to_have_text('1')
    expect(page.locator('#progress')).to_have_text('0')
    expect(page.locator('#status')).to_have_text('ok')
    page.locator('#close').tap()
    expect(page.locator('.puzzle-runtime')).to_have_count(0)
    before=page.evaluate('qaMetrics()')
    page.wait_for_timeout(100)
    assert page.evaluate('qaMetrics()')==before, 'timer/frame continued after close'
    assert not errors,errors
    ctx.close()
    ctx=browser.launch_persistent_context(profile,**opts)
    page=ctx.pages[0]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(base)
    page.locator('#open').tap()
    expect(page.locator('#count')).to_have_text('1')
    page.locator('#move').tap()
    expect(page.locator('#count')).to_have_text('2')
    expect(page.locator('#progress')).to_have_text('1')
    page.locator('#move').tap()
    expect(page.locator('#progress')).to_have_text('1')
    for i in range(30):
        page.locator('#close').tap()
        expect(page.locator('.puzzle-runtime')).to_have_count(0)
        page.locator('#open').tap()
        expect(page.locator('#count')).to_have_text('2')
        expect(page.locator('.puzzle-runtime')).to_have_count(1)
    page.locator('#close').tap()
    before=page.evaluate('qaMetrics()')
    page.wait_for_timeout(100)
    assert page.evaluate('qaMetrics()')==before
    assert not errors,errors
    ctx.close()
    print(f'{engine}: PASS actual HTTP, touch, persistent browser restart, completion, 30 reopen cycles, timer/frame cleanup, no page errors')

    # New isolated profile: play through actual UI, fail only the achievement write,
    # close browser, reopen without the injected failure, verify durable recovery.
    with tempfile.TemporaryDirectory() as failure_profile:
        ctx=browser.launch_persistent_context(failure_profile,**opts)
        page=ctx.pages[0]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(base+'?blockProgress=1')
        page.locator('#open').tap()
        expect(page.locator('#count')).to_have_text('0')
        page.locator('#move').tap()
        page.locator('#move').tap()
        expect(page.locator('#count')).to_have_text('2')
        expect(page.locator('#progress')).to_have_text('0')
        expect(page.locator('#status')).to_have_text('ok')
        assert page.evaluate("JSON.parse(localStorage.getItem('mindlab6:pz_qa_fixture')).pendingCompletion") is True
        ctx.close()
        ctx=browser.launch_persistent_context(failure_profile,**opts)
        page=ctx.pages[0]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(base)
        page.locator('#open').tap()
        expect(page.locator('#count')).to_have_text('2')
        expect(page.locator('#progress')).to_have_text('1')
        assert page.evaluate("JSON.parse(localStorage.getItem('mindlab6:pz_qa_fixture')).pendingCompletion") is False
        ctx.close()
        ctx=browser.launch_persistent_context(failure_profile,**opts)
        page=ctx.pages[0]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(base)
        page.locator('#open').tap()
        expect(page.locator('#progress')).to_have_text('1')
        assert page.evaluate("JSON.parse(localStorage.getItem('mindlab6:progress:v1'))")==['pz_qa_fixture']
        assert not errors,errors
        ctx.close()
    print(f'{engine}: PASS injected progress-write failure, persisted solution, browser restart recovery and no duplicate achievement')

    # G03 navigation: isolated storage, actual application URL, no production puzzle loaded.
    with tempfile.TemporaryDirectory() as app_profile:
        ctx=browser.launch_persistent_context(app_profile,**opts)
        page=ctx.pages[0]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:8765/03_APPLICATION/index.html')
        expect(page.locator('main h2')).to_have_text('لكل لغز حكاية')
        page.locator('nav [data-page="campaign"]').tap()
        expect(page.locator('.chapter')).to_have_count(4)
        for index, count in enumerate([21,19,21,24]):
            page.locator('.chapter').nth(index).tap()
            expect(page.locator('.station')).to_have_count(count)
            assert page.locator('.station-grid').evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length")==4
            page.locator('.back').tap()
            if index==3:
                expect(page.locator('main h2')).to_have_text('رحلة جانبية')
            else:
                expect(page.locator('main h2')).to_have_text('رحلة الكنز')
        page.locator('nav [data-page="library"]').tap()
        expect(page.locator('.card')).to_have_count(6)
        for index,count in enumerate([9,10,8,11,19,21]):
            page.locator('.card').nth(index).tap()
            expect(page.locator('.station')).to_have_count(count)
            assert not any(s in page.locator('main').inner_text() for s in ['أجراس الحطام','الخريطة الممزقة','كوكبة المعبد','وادي الهياكل'])
            page.locator('.back').tap()
        search=page.locator('input[type="search"]')
        search.fill('الليزر')
        expect(page.locator('.search-item')).to_have_count(1)
        expect(page.locator('.search-status')).to_be_visible()
        page.locator('.search-item').tap()
        expect(page.locator('main h2')).to_have_text('حركة ومسارات')
        page.go_back()
        expect(page.locator('main h2')).to_have_text('مكتبة الألغاز')
        page.goto('http://127.0.0.1:8765/03_APPLICATION/index.html#section/first_trace')
        expect(page.locator('main h2')).to_have_text('لكل لغز حكاية')
        page.goto('http://127.0.0.1:8765/03_APPLICATION/index.html#chapter/palace')
        expect(page.locator('.station')).to_have_count(19)
        page.locator('nav [data-page="campaign"]').tap()
        page.get_by_role('button',name='دفتر الرحلة والأدلة').tap()
        expect(page.locator('main h2')).to_have_text('دفتر الرحلة والأدلة')
        expect(page.locator('.journal-shelf')).to_have_count(3)
        page.locator('nav [data-page="home"]').tap()
        page.get_by_role('button',name='دفتر التقدم',exact=False).tap()
        expect(page.locator('.progress-summary')).to_be_visible()
        expect(page.locator('.achievement-list')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('nav [data-page="brain"]').tap()
        expect(page.locator('main h2')).to_have_text('ألعاب العقل')
        page.locator('#sound').tap()
        expect(page.locator('#sound')).to_have_attribute('aria-pressed','true')
        page.locator('#sound').tap()
        expect(page.locator('#sound')).to_have_attribute('aria-pressed','false')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors,errors
        ctx.close()
    print(f'{engine}: PASS G03 application navigation, 85 historical stations, library visibility, sound controls, mobile width')


    # R04.05–07 actual DOM/WAAPI/Blob/MutationObserver pressure fixture.
    # Logical resource counters and elapsed times are not heap measurements.
    pressure_browser=browser.launch(headless=True)
    ctx=pressure_browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
    page=ctx.new_page()
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(base)
    result=page.evaluate("""async()=>{
      const {Host}=await import('../02_CORE/host.js');
      const {Registry}=await import('../02_CORE/registry.js');
      const {AudioService}=await import('../02_CORE/audio.js');
      const {Scope}=await import('../02_CORE/scope.js');
      const root=document.createElement('section');document.body.append(root);
      const r=new Registry(),events=new EventTarget(),samples=[];
      let live=0,hits=0,ticks=0,frames=0,observations=0,lastAnimation,lastURL,lastScope;
      r.register({id:'pz_pressure',version:'1'},async()=>({createDriver({target,scope}){
        live++;lastScope=scope;
        return {mount(){
          const node=document.createElement('div');target.append(node);
          scope.listen(events,'tick',()=>hits++);
          scope.interval(()=>ticks++,10);
          const frame=()=>{frames++;scope.frame(frame)};scope.frame(frame);
          scope.observe(new MutationObserver(()=>observations++),node,{attributes:true});
          lastAnimation=scope.animate(node,[{opacity:1},{opacity:.5}],{duration:1000,iterations:Infinity}).animation;
          lastURL=scope.objectURL(new Blob(['qa'])).url;
        },dispose(){live--},snapshot(){return {}},dispatch(){},isSolved(){return false}};
      }}));
      const host=new Host(r);
      function check(ok,msg){if(!ok)throw Error(msg)}
      for(let i=0;i<100;i++){
        const start=performance.now();check(await host.open('pz_pressure',root),'mount');
        samples.push(performance.now()-start);
        check(root.childElementCount===1&&live===1,'root/live count');
        const m=host.diagnostics().resources;
        check(m.total===8&&m.byKind.animation===1&&m.byKind.objectURL===1&&m.byKind.observer===1,'resource ownership');
        events.dispatchEvent(new Event('tick'));
        if(i===0||i===99){const response=await fetch(lastURL);check(response.ok&&(await response.text())==='qa','live blob URL unreadable');}
        host.close();
        check(root.childElementCount===0&&live===0,'retained root');
        check(lastScope.stats().total===0&&lastScope.closed,'retained ownership');
        check(lastAnimation.playState==='idle','animation not cancelled');
        if(i===0||i===99){
          let rejected=false;try{await fetch(lastURL)}catch{rejected=true}check(rejected,'blob URL retained');
        }
      }
      const before={ticks,frames,hits,observations};
      events.dispatchEvent(new Event('tick'));await new Promise(r=>setTimeout(r,100));
      check(JSON.stringify(before)===JSON.stringify({ticks,frames,hits,observations}),'late callback');
      check(hits===100&&host.diagnostics().resources.total===0,'final counters');
      const d=new EventTarget();d.hidden=false;d.defaultView=new EventTarget();
      const s=new Scope(),audio=new AudioService();let plays=0,pauses=0;
      const media={currentTime:1,async play(){plays++},pause(){pauses++}};
      audio.bindVisibility(d,s);audio.setMuted(false);check(await audio.play(media),'audio mock play');
      d.defaultView.dispatchEvent(new Event('pagehide'));check(pauses===1&&media.currentTime===0,'pagehide audio');
      d.defaultView.dispatchEvent(new Event('pageshow'));check(plays===1,'unexpected autoresume');
      s.dispose();root.remove();samples.sort((a,b)=>a-b);
      return {cycles:100,rootsAfterClose:0,ownedResourcesAfterClose:0,hits,lateCallbacks:0,blobRevocationSamples:2,audioLifecycleMock:true,mountP50Ms:samples[49],mountP95Ms:samples[94],heapMeasured:false,physicalDevice:false};
    }""")
    assert not errors,errors
    ctx.close()
    pressure_browser.close()
    print(f'{engine}: PASS R04.05–07 100 actual DOM resource cycles, animation cancel, blob revocation, observers, late callbacks and audio lifecycle mock: {result}')
