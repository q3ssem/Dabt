"""CELESTIAL RC6 — actual app shell, mobile layouts, navigation, text scale and evidence."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]
base='http://127.0.0.1:8765/03_APPLICATION/index.html'
out=Path('preview-qa')/engine/'celestial'
out.mkdir(parents=True,exist_ok=True)
report=[]
with sync_playwright() as p:
 b=getattr(p,engine).launch()
 for w,h in [(375,667),(390,844),(430,932),(768,1024)]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=True)
  page=ctx.new_page();errors=[];failures=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:failures.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
  page.goto(base+'#home');expect(page.locator('.celestial-hero')).to_be_visible()
  for route,heading in [('home','لكل لغز حكاية'),('campaign','رحلة الكنز'),('library','مكتبة الألغاز'),('settings','الإعدادات'),('side','رحلة جانبية'),('progress','دفتر التقدم'),('journal','دفتر الرحلة والأدلة')]:
   page.evaluate("(route)=>location.hash='#'+route",route)
   expect(page.locator('#screen h2')).to_have_text(heading)
   expect(page.locator('nav button .nav-art')).to_have_count(5)
   page.wait_for_function("[...document.querySelectorAll('nav .nav-art')].every(i=>i.complete&&i.naturalWidth>0)")
   expect(page.locator('nav button .nav-icon[hidden]')).to_have_count(5)
   expect(page.locator('nav button .nav-icon:visible')).to_have_count(0)
   expect(page.locator('nav button .nav-art:visible')).to_have_count(5)
   assert page.locator('nav button[aria-current=page]').evaluate("e=>getComputedStyle(e).backgroundColor")=='rgba(0, 0, 0, 0)'
   if route in ('home','library'):
    page.wait_for_function("[...document.querySelectorAll('#screen .world-art')].every(i=>i.complete&&i.naturalWidth>0)")
    assert page.locator('#screen .world-art').count()==(4 if route=='home' else 6)
    assert page.locator('#screen .grid>.card[data-kind]').evaluate_all("els=>els.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')")
   if route=='home':
    expect(page.locator('.vignette-art:visible')).to_have_count(3)
    assert page.locator('.celestial-hero').evaluate("e=>{const a=e.querySelector('.celestial-hero-copy').getBoundingClientRect(),b=e.querySelector('.sacred-vignette').getBoundingClientRect();return Math.min(a.right,b.right)-Math.max(a.left,b.left)<=1}")
   if route=='campaign':
    expect(page.locator('.sacred-atlas .chapter-symbol:visible')).to_have_count(4)
   if route=='journal':
    expect(page.locator('.museum-symbol:visible')).to_have_count(3)
    expect(page.locator('.museum-copy .empty-state')).to_have_count(3)
    expect(page.locator('.museum-copy .empty-state').first).to_have_text('لا توجد بيانات معتمدة للعرض.')
   if route=='progress':
    expect(page.locator('.progress-emblem')).to_be_visible()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),(route,w)
   assert page.locator('nav button').evaluate_all('(els)=>els.every(e=>e.getBoundingClientRect().width>=44 && e.getBoundingClientRect().height>=44)'),(route,w)
   page.screenshot(path=str(out/f'{w}x{h}-{route}.png'),animations='disabled',full_page=True)
  page.evaluate("location.hash='#settings'")
  expect(page.locator('#screen h2')).to_have_text('الإعدادات')
  page.get_by_label('أكبر',exact=True).check()
  page.get_by_label('مرتفع',exact=True).check()
  page.get_by_label('تقليل الحركة',exact=True).check()
  page.get_by_label('English',exact=True).check()
  expect(page.locator('nav [data-page=home] .nav-label')).to_have_text('Home')
  expect(page.locator('nav button .nav-art')).to_have_count(5)
  page.locator('nav [data-page=home]').click()
  expect(page.locator('.celestial-hero')).to_be_visible()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),('large text',w)
  page.screenshot(path=str(out/f'{w}x{h}-large-text.png'),full_page=True)
  page.locator('nav [data-page=library]').click()
  expect(page.locator('#screen h2')).to_have_text('مكتبة الألغاز')
  page.locator('nav [data-page=campaign]').click()
  expect(page.locator('#screen h2')).to_have_text('رحلة الكنز')
  assert not errors,errors
  assert not failures,failures
  report.append({'viewport':[w,h],'shellRoutes':7,'textContrastMotionAndLanguage':True,'physicalDevice':False})
  ctx.close()
 # Check the real fallback with a failed decorative asset, no service-worker interception.
 ctx=b.new_context(viewport={'width':390,'height':844},service_workers='block')
 page=ctx.new_page()
 page.route('**/NG03/art/objects/08-lamp.webp',lambda route:route.abort())
 page.goto(base+'#home')
 expect(page.locator('.celestial-hero')).to_be_visible()
 expect(page.locator('nav [data-page=home] .nav-art')).to_have_count(0)
 expect(page.locator('nav [data-page=home] .nav-icon')).to_be_visible()
 expect(page.locator('nav [data-page=campaign] .nav-icon')).to_be_hidden()
 page.locator('nav [data-page=library]').click()
 expect(page.locator('#screen h2')).to_have_text('مكتبة الألغاز')
 ctx.close()
 b.close()
(out/'report.json').write_text(json.dumps(report,indent=2))
print(engine+': CELESTIAL shell PASS at four viewports')
