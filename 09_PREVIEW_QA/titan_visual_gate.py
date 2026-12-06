"""R04.15 permanent visual gate.

Usage: visual_gate.py <engine> shell [--baseline DIR]   (project-zero app shell)
       visual_gate.py <engine> r03 <base-url>            (real R03 library puzzles)

shell: 10 routes x widths 320/375/390/430/768 x text scale 1.0/1.3, light theme under dark
preference, RTL. Blocking signals (clip, off-screen, broken image, text overflow, horizontal
scroll) fail the gate. Screenshots at 430 are compared with --baseline when given (pixel diff).
r03: every public library puzzle at 430x932, plus 375x667; blocking signals are reported and
fail the gate. This is geometry evidence only; human visual review remains required.
"""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine, mode = sys.argv[1], sys.argv[2]
args = sys.argv[3:]
CHECK = (Path(__file__).parent / 'titan-visual-check.js').read_text(encoding='utf-8')
out = Path('qa-visual-evidence') / engine / mode
out.mkdir(parents=True, exist_ok=True)
rows, errors, failed = [], [], []


def record(page, key, shot=False):
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(60)
    r = page.evaluate(CHECK)
    r['key'] = key
    rows.append(r)
    if shot:
        page.screenshot(path=str(out / (key.replace('/', '-') + '.png')), animations='disabled', timeout=20000)
    return r


def diff(a, b):
    from PIL import Image, ImageChops
    x, y = Image.open(a).convert('RGB'), Image.open(b).convert('RGB')
    if x.size != y.size:
        return 1.0
    box = ImageChops.difference(x, y).point(lambda v: 255 if v > 24 else 0).convert('L')
    return sum(box.histogram()[255:]) / (x.size[0] * x.size[1])


with sync_playwright() as p:
    browser = getattr(p, engine).launch()
    if mode == 'shell':
        routes = ['home', 'campaign', 'chapter/seven_seas', 'library', 'section/logic', 'side', 'chapter/side', 'journal', 'progress', 'brain']
        for width in [320, 375, 390, 430, 768]:
            for scale in [1.0, 1.3]:
                ctx = browser.new_context(viewport={'width': width, 'height': 932}, device_scale_factor=3 if width == 430 else 1, has_touch=True, is_mobile=True, color_scheme='dark', reduced_motion='reduce')
                page = ctx.new_page()
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('response', lambda r: failed.append({'url': r.url, 'status': r.status}) if r.status >= 400 and 'favicon' not in r.url else None)
                for route in routes:
                    page.goto('http://127.0.0.1:8765/03_APPLICATION/index.html#' + route)
                    expect(page.locator('main h2')).to_be_visible()
                    if scale != 1.0:
                        page.evaluate(f"document.documentElement.style.fontSize='{int(scale*100)}%'")
                    record(page, f'{route}@{width}x{scale}', shot=(width == 430 and scale == 1.0))
                ctx.close()
    else:
        base = args[0].rstrip('/') + '/'
        for width, height in [(430, 932), (375, 667)]:
            ctx = browser.new_context(viewport={'width': width, 'height': height}, has_touch=True, is_mobile=True)
            page = ctx.new_page()
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('response', lambda r: failed.append({'url': r.url, 'status': r.status}) if r.status >= 400 and 'favicon' not in r.url else None)
            page.goto(base)
            links = page.evaluate("ITEMS.map(i=>new URL('./03_APPLICATION/index.html#puzzle/'+i.id,location.href).href)")  # MINDLAB VI start screen search index
            assert len(links) == 78, len(links)
            for link in links:
                page.goto(link)
                expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
                page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1", timeout=15000)
                record(page, f"{link.split('/')[-1]}@{width}x{height}", shot=(width == 430))
            ctx.close()
    browser.close()

blocking = [r for r in rows if r['blocking']]
review = [r for r in rows if r['review'] and not r['blocking']]
report = {'engine': engine, 'mode': mode, 'screens': len(rows), 'blocking': len(blocking), 'reviewOnly': len(review),
          'jsErrors': errors, 'httpFailures': failed[:50], 'physicalDevice': False, 'humanReviewRequired': True,
          'blockingDetail': [{k: r[k] for k in ('key', 'clipped', 'outside', 'badImages', 'textOverflow', 'horizontalScroll')} for r in blocking][:60],
          'reviewDetail': [{k: r[k] for k in ('key', 'small', 'overlap', 'unlabeled')} for r in review][:60]}
if '--baseline' in args:
    bdir = Path(args[args.index('--baseline') + 1])
    report['baselineDiff'] = {s.name: round(diff(s, bdir / s.name), 5) for s in sorted(out.glob('*.png')) if (bdir / s.name).exists()}
    report['baselineChanged'] = [k for k, v in report['baselineDiff'].items() if v > 0.001]
(out / 'gate.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(f"{engine}: VISUAL_GATE {mode} " + json.dumps({k: report[k] for k in ('screens', 'blocking', 'reviewOnly')} | ({'baselineChanged': len(report.get('baselineChanged', [])), 'compared': len(report.get('baselineDiff', {}))} if 'baselineDiff' in report else {}), ensure_ascii=False))
assert not errors, errors
assert not failed, failed[:5]
assert not blocking, report['blockingDetail'][:5]
if '--baseline' in args:
    assert not report['baselineChanged'], report['baselineChanged']
