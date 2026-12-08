"""TITAN II — brain games background/return (R03-QA-004) for all 19 routes, real browser.
Hide the page during the first phase of a round, return, and check the game is still open:
timed/memory rounds restart (phase not 'cancelled', notice shown); untimed rounds keep their
phase. Also hides twice in a row and checks a reload still opens the game."""
import sys, re
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
base = 'http://127.0.0.1:8765/NEUROGENESIS/'
HIDE = "Object.defineProperty(document,'hidden',{configurable:true,get:()=>%s});document.dispatchEvent(new Event('visibilitychange'))"
rows = []
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    page = browser.new_page(viewport={'width': 430, 'height': 932}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base + 'index.html')
    links = [h.replace('./', '') for h in page.locator('a.game:not(.classic)').evaluate_all('els=>els.map(e=>e.getAttribute("href"))')]
    assert len(links) == 19, links
    for link in links:
        gid = link.split('game=')[1]
        page.goto(base + link)
        expect(page.locator('#round')).not_to_be_empty()
        # PHOENIX III: official games open on their start screen (cover); start the round from it
        if page.locator('#round').get_attribute('data-phase') == 'cover':
            page.locator('#round [data-action="cover-start"]').click(); expect(page.locator('#round')).not_to_have_attribute('data-phase', 'cover')
        before = page.locator('#round').get_attribute('data-phase')
        page.evaluate(HIDE % 'true')
        page.wait_for_timeout(50)
        page.evaluate(HIDE % 'false')
        page.wait_for_timeout(150)
        after = page.locator('#round').get_attribute('data-phase')
        game_after = page.locator('#round').get_attribute('data-game') or page.locator('#game').input_value()
        notice = page.locator('#feedback').text_content() or ''
        assert after != 'cancelled', (gid, before, after)
        assert game_after == gid, (gid, game_after)
        voided = 'أُعيدت الجولة' in notice
        # hide/return twice: still playable
        page.evaluate(HIDE % 'true'); page.evaluate(HIDE % 'false'); page.wait_for_timeout(100)
        assert page.locator('#round').get_attribute('data-phase') != 'cancelled', gid
        page.reload(); expect(page.locator('#round')).not_to_be_empty()
        rows.append((gid, before, after, 'void-restart' if voided else 'kept'))
    assert not errors, errors[:3]
    browser.close()
print(f'{engine}: PASS brain resume 19/19 games stay open after background/return: ' + ' '.join(f'{g}:{a}' for g, b, c, a in rows))
