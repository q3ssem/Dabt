import re
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine=sys.argv[1]
url='http://127.0.0.1:8765/'
out=Path('preview-qa')/engine;out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=getattr(p,engine).launch()
    ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True)
    page=ctx.new_page()
    errors=[];failures=[]
    # WebKit reports same-origin fetches cancelled by a session change (rapid hash switches abort
    # the previous puzzle's template/style/package requests) as page errors ending in
    # 'due to access control checks.'; those are expected cancellations, not application errors.
    cancelled=lambda m:bool(re.fullmatch(r'/127\.0\.0\.1:8765/[^ ]+ due to access control checks\.',m))
    page.on('pageerror',lambda e:None if cancelled(str(e)) else errors.append(str(e)))
    page.on('response',lambda r:failures.append(r.url+':'+str(r.status)) if r.status>=400 and 'favicon' not in r.url else None)
    page.goto(url)
    # MINDLAB VI start screen: four doors and section cards, no accordion; the 78 public puzzles are the
    # search index of the page (every one is still opened below)
    expect(page.locator('a.door')).to_have_count(4); expect(page.locator('a.sec')).to_have_count(6); expect(page.locator('details')).to_have_count(0)
    links=page.evaluate("ITEMS.map(i=>new URL('./03_APPLICATION/index.html#puzzle/'+i.id,location.href).href)")
    assert len(set(links))==78
    page.screenshot(path=str(out/'home.png'))
    for link in links:
        page.goto(link)
        expect(page.locator('.runtime-mount')).to_be_visible()
        page.wait_for_function("document.querySelector('.runtime-mount')?.children.length>0")
        assert 'تعذر فتح اللغز' not in page.locator('.runtime-mount').inner_text(),link
    page.goto(url+'NEUROGENESIS/index.html')
    expect(page.locator('a.game')).to_have_count(19)
    page.screenshot(path=str(out/'brain.png'))
    brain=page.locator('a.game').evaluate_all('els=>els.map(e=>e.href)')
    for link in brain:
        page.goto(link)
        expected=link.split('game=')[1]
        expect(page.locator('#game')).to_have_value(expected)
        expect(page.locator('#round')).not_to_be_empty()
    # Owner regression cases: real routes, actual in-app hash transitions.
    page.goto(url+'03_APPLICATION/index.html#puzzle/pz_rush')
    expect(page.locator('.runtime-sound')).to_be_visible()
    page.locator('.runtime-sound').tap()
    expect(page.locator('.runtime-sound')).to_have_attribute('aria-pressed','true')
    page.evaluate("location.hash='#puzzle/pz_aring'")
    expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
    expect(page.locator('[data-target="018"] #trunk-location svg')).to_have_count(1)
    expect(page.locator('.runtime-sound')).to_have_attribute('aria-pressed','true')
    for _ in range(10):
        page.evaluate("location.hash='#puzzle/pz_rush'")
        expect(page.locator('[data-target="004"] .board')).to_be_visible()
        page.evaluate("location.hash='#puzzle/pz_aring'")
        expect(page.locator('[data-target="018"] #trunk-location svg')).to_have_count(1)
        assert page.locator('.runtime-mount .puzzle-runtime').count()==1
        assert page.locator('[data-target="018"] #log').evaluate("e=>getComputedStyle(e).backgroundImage")=='none'
    # WebKit persists localStorage across its processes asynchronously; a reload in the same
    # millisecond window as the write can read the old value. Give the write time to land.
    page.wait_for_timeout(500)
    page.reload()
    expect(page.locator('.runtime-sound')).to_have_attribute('aria-pressed','true')
    # PHOENIX III: each game opens on its start screen (cover); the round starts from it
    def enter_game():
        b=page.locator('#round [data-action="cover-start"]')
        expect(page.locator('#round')).to_have_attribute('data-phase','cover'); b.tap()
    page.goto(url+'NEUROGENESIS/R04/index.html?game=NG22')
    expect(page.locator('#round')).to_have_attribute('data-game','NG22')
    enter_game()
    page.locator('[data-action="observe-0"]').tap()
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    expect(page.locator('#round')).to_have_attribute('data-phase','paused')
    page.reload()
    expect(page.locator('#round')).to_have_attribute('data-phase','paused')
    page.locator('[data-action="resume"]').tap()
    expect(page.locator('[data-action="observe-0"]')).to_be_disabled()
    expect(page.locator('#round')).to_have_attribute('data-phase','play')
    page.goto(url+'NEUROGENESIS/R04/index.html?game=NG21')
    enter_game()
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    expect(page.locator('#round')).to_have_attribute('data-phase','cancelled')
    assert not errors,errors
    assert not failures,failures
    ctx.close();browser.close()
(out/'report.json').write_text(json.dumps({'engine':engine,'puzzlesOpened':len(links),'brainRoutesOpened':len(brain),'physicalDevice':False,'scope':'entry smoke checks only'},indent=2))
print(engine+': combined preview opened all 78 puzzle routes and 19 brain routes')
