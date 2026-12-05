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
