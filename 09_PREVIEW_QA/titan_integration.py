"""TITAN II central integration in the real app: settings, text size persistence, backup
export + import preview, self-check, resume card, local stats, brain results isolated from
story progress."""
import sys, json
from playwright.sync_api import sync_playwright, expect
engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
app = 'http://127.0.0.1:8765/03_APPLICATION/index.html'
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, has_touch=True, accept_downloads=True)
    page = ctx.new_page(); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(app + '#settings')
    expect(page.locator('main h2')).to_have_text('الإعدادات')
    page.locator('details.cr-diagnostics > summary').click()  # CRYSTAL runs the self-check when its section is opened
    expect(page.locator('main')).to_contain_text('كل شيء سليم', timeout=10000)
    page.get_by_label('أكبر').check()
    assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--ml-font-size').trim()") == '20.8px'
    with page.expect_download() as d:
        page.get_by_role('button', name='تنزيل نسخة احتياطية').click()
    path = d.value.path(); backup = json.load(open(path)); assert backup['format'] == 'mindlab6-backup'
    page.locator('input[type=file]').set_input_files(path)
    expect(page.locator('main')).to_contain_text('مختلفًا عن الجهاز')
    page.reload(); expect(page.locator('main h2')).to_have_text('الإعدادات')
    assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--ml-font-size').trim()") == '20.8px'
    progress_before = page.evaluate("localStorage.getItem('mindlab6:progress:v1')")
    page.goto(app + '#puzzle/pz_aring')
    page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1")
    page.wait_for_timeout(300)
    page.goto(app + '#home')
    expect(page.get_by_role('button', name='متابعة آخر لغز')).to_be_visible()
    stats = json.loads(page.evaluate("localStorage.getItem('mindlab6:stats:v1')"))
    assert stats['items']['pz_aring']['attempts'] >= 1, stats
    page.evaluate("import('/NEUROGENESIS/results.mjs').then(m=>m.recordBrainRound({id:'NG22',seed:1,level:1,mode:'untimed',phase:'done',result:{correct:3,total:4}}))")
    page.wait_for_timeout(200)
    brain = json.loads(page.evaluate("localStorage.getItem('mindlab6:brain-results:v1')"))
    assert brain['games']['NG22']['best']['accuracy'] == 0.75
    assert page.evaluate("localStorage.getItem('mindlab6:progress:v1')") == progress_before
    page.goto(app + '#settings'); expect(page.locator('main')).to_contain_text('نتائج ألعاب العقل: 1 لعبة')
    assert not errors, errors
    b.close()
print(f'{engine}: PASS TITAN integration: settings + text size persisted, backup export/import preview, self-check ok, resume card, local stats, brain results isolated from story progress')
