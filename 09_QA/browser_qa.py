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
