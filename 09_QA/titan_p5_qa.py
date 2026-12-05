"""TITAN R04.17 control center in a real browser (development page; fixture packages only)."""
import sys
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    page = browser.new_page(viewport={'width': 430, 'height': 932})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/12_STUDIO/engineering/control-center/index.html')
    page.wait_for_function('window.__controlCenter?.ready', timeout=20000)
    cc = page.evaluate('window.__controlCenter')
    assert cc['rows'] == 1 and not cc['errors'], cc
    row = page.locator('#packages tbody tr').first
    expect(row.locator('td').nth(1)).to_have_text('v1')
    row.get_by_role('button', name='تفعيل (اعتماد اختبار)').click()
    expect(page.locator('#packages tbody tr').first.locator('td').nth(1)).to_have_text('v2')
    page.locator('#packages tbody tr').first.get_by_role('button', name='تراجع').click()
    expect(page.locator('#packages tbody tr').first.locator('td').nth(1)).to_have_text('v1')
    expect(page.locator('#assets p')).to_contain_text('مراجع مفقودة')
    expect(page.locator('#defects p').first).to_be_visible()
    small = page.locator('button').evaluate_all('els=>els.filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).length')
    assert small == 0, small
    assert not errors, errors
    browser.close()
print(f'{engine}: PASS R04.17 control center: package matrix, owner-record activation and rollback on fixture, records, 44px controls')
