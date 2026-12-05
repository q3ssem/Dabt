"""Actual app shell geometry and screenshots; no claim of physical iPhone QA."""
import sys, json, struct
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

engine=sys.argv[1]
out=Path('qa-shell-evidence')/engine
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:8765/03_APPLICATION/index.html'
routes=[
 ('home','لكل لغز حكاية'),('campaign','رحلة الكنز'),
 ('chapter/seven_seas','حكايات البحار السبعة'),('library','مكتبة الألغاز'),
 ('section/logic','منطق وأرقام'),('side','رحلة جانبية'),
 ('chapter/side','رحلة أسرار أَثْرَان'),('journal','دفتر الرحلة والأدلة'),
 ('progress','دفتر التقدم'),('brain','ألعاب العقل')
]
report={'engine':engine,'physicalDevice':False,'scope':'G03 shell, no production puzzle runtime','checks':[]}
with sync_playwright() as p:
    browser=getattr(p,engine).launch()
    try:
        for width in [320,375,430,768]:
            context=browser.new_context(viewport={'width':width,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True,color_scheme='dark',reduced_motion='reduce')
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            for route,title in routes:
                page.goto(url+'#'+route)
                expect(page.locator('main h2')).to_have_text(title)
                assert page.evaluate("document.documentElement.dir==='rtl'"),route
                assert page.evaluate("getComputedStyle(document.documentElement).colorScheme==='light'"),route
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(engine,width,route)
                geometry=page.locator('header button,main button,main input,nav button').evaluate_all("""els=>els.filter(e=>e.getClientRects().length&&!e.disabled).map(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height}})""")
                assert geometry and all(e['w']>=43.9 and e['h']>=43.9 for e in geometry),(width,route,geometry)
                assert not errors,errors
                if route.startswith('chapter/'):
                    columns=page.locator('.station-grid').evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")
                    assert columns=={320:2,375:3,430:4,768:4}[width],(route,width,columns)
                evidence=None
                if width==430:
                    evidence=route.replace('/','-')+'.png'
                    page.screenshot(path=str(out/evidence),animations='disabled')
                    with (out/evidence).open('rb') as fh:
                        h=fh.read(24)
                    assert h[:8]==b'\x89PNG\r\n\x1a\n'
                    assert struct.unpack('>II',h[16:24])==(1290,2796)
                report['checks'].append({'width':width,'height':932,'route':route,'touchTargets':len(geometry),'screenshot':evidence,'status':'PASS'})
            context.close()
    finally:
        browser.close()
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(f"{engine}: PASS G03 shell {len(report['checks'])} route/viewport checks, light under dark preference, RTL, 44px targets, ten 1290x2796 screenshots")
