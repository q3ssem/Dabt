import sys,time,subprocess,json
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8820 if engine=='chromium' else 8821
base=f'http://127.0.0.1:{port}/'
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.5)
result={}
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  ctx=browser.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True)
  page=ctx.new_page();page.goto(base)
  expect(page.locator('#groups,#search')).to_have_count(0)
  expect(page.locator('.tiles .tile')).to_have_count(4)
  result['landing']='PASS'
  page.goto(base+'SEVEN_SEAS/07_LAB/seven-seas-host/index.html')
  groups=page.locator('#catalog details');expect(groups).to_have_count(7)
  expect(page.locator('[data-station]')).to_have_count(21)
  for i in range(7):
   group=groups.nth(i)
   if group.get_attribute('open') is None:group.locator('summary').click()
   grid=group.locator('.cr-sea-stations')
   expect(grid).to_be_visible();expect(grid.locator('button')).to_have_count(3)
   assert grid.evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")==2
   assert group.evaluate("""e=>{const a=e.querySelector('summary').getBoundingClientRect();const b=[...e.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return b.every(x=>x.top>=a.bottom-1&&x.left>=0&&x.right<=innerWidth+1&&x.bottom<=e.getBoundingClientRect().bottom+1)}"""),i
   group.locator('summary').click();expect(grid).to_be_hidden()
  result['seasGroups']=7;result['stations']=21
  groups.first.locator('summary').click();groups.first.locator('button').first.click()
  expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1,timeout=25000)
  page.locator('#back').click();expect(page.locator('#catalog')).to_be_visible()
  result['stationOpenClose']='PASS'
  page.goto(base+'03_APPLICATION/index.html#library');expect(page.locator('#screen>.grid')).to_be_visible(timeout=20000)
  assert page.locator('#screen>.grid').evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")==2
  page.locator('#screen>.grid>.cr-card').first.click();expect(page.locator('.cr-puzzle-grid')).to_be_visible()
  result['library']='PASS'
  page.goto(base+'NEUROGENESIS/index.html');assert page.locator('.grid').first.evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")==2
  result['brain']='PASS';print('RESULT',engine,json.dumps(result),flush=True);browser.close()
finally:server.terminate();server.wait()
