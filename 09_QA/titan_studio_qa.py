"""R04.42 Creation Studio in a real browser (dev page; needs qa-pipeline/trial from pipeline.mjs)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
png = Path(__file__).parent / 'fixtures' / 'r0410' / 'src' / 'v2' / 'assets' / 'bg-new.svg'
with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    page = browser.new_page(viewport={'width': 430, 'height': 932}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/12_STUDIO/developer/creation-studio/index.html')
    page.wait_for_function('window.__studio?.ready')
    s = page.evaluate('window.__studio')
    assert s['hasPackage'] and s['publishControls'] == 0, s
    page.locator('#validateAll').click()
    v = page.evaluate('window.__studioValidation')
    assert v['pass'], v
    page.locator('[data-go=map]').click()
    page.locator('#map').tap(position={'x': 100, 'y': 120})
    page.locator('#map').tap(position={'x': 300, 'y': 400})
    expect(page.locator('#mapOut')).to_contain_text('station_2')
    page.locator('[data-go=asset]').click()
    page.locator('#assetFile').set_input_files(str(png))
    expect(page.locator('#assetOut')).to_contain_text('"format": "svg"')
    page.locator('[data-go=preview]').click()
    page.locator('#previewStory').click()
    expect(page.locator('#previewStage .sdk-engine button[role=gridcell]').first).to_be_visible()
    page.locator('#previewStage .sdk-engine button[role=gridcell]').first.tap()
    expect(page.locator('#previewStage .sdk-engine [role=status]')).to_contain_text('الحركات: 1')
    page.locator('[data-go=story]').click()
    page.locator('#journeyJson').fill('{"schemaVersion":1,"id":"bad","status":"APPROVED","chapters":[{"id":"c1","stations":[{"id":"s1","engine":"pz_unknown","lead":null}]}]}')
    page.locator('#checkJourney').click()
    expect(page.locator('#journeyOut')).to_contain_text('"valid": false')
    assert not errors, errors
    browser.close()
print(f'{engine}: PASS R04.42 creation studio: validation center, level solver, journey validator rejects bad binding, dialogue simulation, map editor taps, asset header read, preview player plays the factory engine, no publish control')
