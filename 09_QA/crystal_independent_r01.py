import sys,json,time,subprocess,os,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
engine=sys.argv[1]; root=Path.cwd(); out=Path('/tmp/crystal-evidence')/engine; out.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python','-m','http.server','8765','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(0.6)
base='http://127.0.0.1:8765'; app=base+'/03_APPLICATION/index.html'
r={'commit':'adf12678a438ce37ff77bfebd11cc3f1b7a75028','engine':engine,'scope':'actual headless browser; not physical device; loopback network','tests':[],'screens':[],'pageerrors':[],'http_errors':[]}
def test(name,fn):
 if os.environ.get('CRYSTAL_ONLY') and name != os.environ['CRYSTAL_ONLY']: return
 try: result=fn(); r['tests'].append({'name':name,'status':'PASS','detail':result})
 except Exception as e: r['tests'].append({'name':name,'status':'FAIL','detail':str(e)[:1500]})
 print(json.dumps(r['tests'][-1],ensure_ascii=False),flush=True)
try:
 with sync_playwright() as p:
  browser=getattr(p,engine).launch()
  ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=3,has_touch=True,is_mobile=True,accept_downloads=True)
  page=ctx.new_page();page.on('pageerror',lambda e:r['pageerrors'].append({'url':page.url,'error':str(e)}));page.on('response',lambda x:r['http_errors'].append({'url':x.url,'status':x.status}) if x.status>=400 and 'favicon' not in x.url else None)
  def go(url,sel):
   start=time.perf_counter();page.goto(url,wait_until='domcontentloaded',timeout=15000);page.locator(sel).first.wait_for(state='visible',timeout=7000);return round((time.perf_counter()-start)*1000)
  def measure(name,url,sel,shot=True):
   ms=go(url,sel);data=page.evaluate("""()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,images:document.images.length,requests:performance.getEntriesByType('resource').length,bytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.transferSize,0),heap:performance.memory?.usedJSHeapSize??null})""");data.update(name=name,ready_ms=ms);r['screens'].append(data)
   if shot:page.screenshot(path=str(out/(name+'.png')),animations='disabled',scale='css')
   assert data['scroll']<=data['w']+1,data
   return data
  pages=[('landing',base+'/','a.tile'),('home',app+'#home','.cr-hero'),('library',app+'#library','.cr-search-box'),('campaign',app+'#campaign','.chapter'),('progress',app+'#progress','.cr-progress-hero'),('settings',app+'#settings','.cr-type-preview'),('brain',base+'/NEUROGENESIS/index.html','.game'),('sea',base+'/SEVEN_SEAS/07_LAB/seven-seas-host/index.html','#catalog'),('athran',base+'/ATHRAN/regenesis/index.html','#stations button')]
  for n,u,s in pages:test('screen_'+n,lambda n=n,u=u,s=s:measure(n,u,s))
  def font():
   go(app+'#settings','.cr-type-preview');loc=page.locator('.cr-type-preview');before=loc.evaluate('e=>getComputedStyle(e).fontSize');page.get_by_label('أكبر',exact=True).check();after=loc.evaluate('e=>getComputedStyle(e).fontSize');page.reload();page.locator('.cr-type-preview').wait_for();persist=page.locator('.cr-type-preview').evaluate('e=>getComputedStyle(e).fontSize');assert all(abs(float(v.removesuffix('px'))-expected)<0.02 for v,expected in zip((before,after,persist),(16,20.8,20.8))),(before,after,persist);page.screenshot(path=str(out/'settings_large.png'),scale='css');return [before,after,persist]
  test('font_scale_persistence',font)
  for w in (320,430):
   page.set_viewport_size({'width':w,'height':932})
   for n,u,s in pages:
    if n in ('home','settings','library','brain'):test(f'large_{w}_{n}',lambda n=n,u=u,s=s:measure(f'large_{w}_{n}',u,s,False))
  page.set_viewport_size({'width':430,'height':932})
  def search():
   go(app+'#library','.cr-search-box');page.locator('input.search').fill('القفل');page.locator('.search-item').first.wait_for();names=page.locator('.search-item').all_text_contents();page.locator('input.search').fill('zzzz-no-match');assert 'لا توجد نتائج' in page.locator('.search-results').inner_text();return names
  test('library_search',search)
  def settings():
   go(app+'#settings','.cr-type-preview');page.get_by_label('مرتفع',exact=True).check();assert page.locator('html').get_attribute('data-contrast')=='high';page.get_by_label('تقليل الحركة',exact=True).check();assert page.locator('html').get_attribute('data-motion')=='reduce';page.locator('.cr-diagnostics summary').click();page.wait_for_function("""()=>{const el=document.querySelector('.cr-diagnostics');return el.open&&['كل شيء سليم.','يحتاج انتباهًا:','تعذر الفحص على هذا الجهاز.'].some(v=>el.textContent.includes(v))}""");assert 'تعذر الفحص على هذا الجهاز.' not in page.locator('.cr-diagnostics').inner_text();return page.locator('.cr-diagnostics').inner_text()[:250]
  test('contrast_motion_diagnostics',settings)
  def brain():
   go(base+'/NEUROGENESIS/index.html','.game');a=page.locator('.game[data-game]');assert a.count()==16;assert a.locator('svg').count()==16;assert page.locator('a.game').count()==19;assert page.locator('img.ng-game-icon').count()==0;return {'official':16,'total':19,'icons':16}
  test('brain_catalog',brain)
  def cycles():
   go(app+'#puzzle/pz_aring','.runtime-mount');page.locator('.puzzle-runtime').wait_for(timeout=10000)
   for i in range(5):
    page.evaluate("location.hash='#puzzle/pz_rush'");page.locator('[data-target="004"] .board').wait_for(timeout=8000);page.evaluate("location.hash='#puzzle/pz_aring'");page.locator('[data-target="018"] #trunk-location svg').wait_for(timeout=8000);assert page.locator('.puzzle-runtime').count()==1
   page.evaluate("location.hash='#home'");page.locator('.cr-hero').wait_for();assert page.locator('.puzzle-runtime').count()==0;assert page.locator('.cr-resume').first.is_visible();return '10 route switches; one runtime during play; none on exit'
  test('runtime_cleanup_resume',cycles)
  def restore():
   go(app+'#settings','.cr-type-preview')
   with page.expect_download() as d:page.get_by_role('button',name='تنزيل نسخة احتياطية').click()
   backup=json.load(open(d.value.path()));key='mindlab6:stats:v1';desired={'version':1,'items':{'pz_aring':{'attempts':987,'completions':0,'hints':0,'playMs':0,'best':None}},'journeys':{}}
   backup['entries']=[e for e in backup['entries'] if e[0]!=key]+[[key,json.dumps(desired,separators=(',',':'))]];backup['count']=len(backup['entries'])
   backup['checksum']=page.evaluate("async entries=>(await import('/02_CORE/save-guard.js')).checksum(JSON.stringify(entries))",backup['entries'])
   f=out/'synthetic_restore.json';f.write_text(json.dumps(backup));page.locator('input[type=file]').set_input_files(str(f));page.get_by_role('button',name='استعادة (تُحفظ نسخة من بياناتك الحالية أولًا)').click();page.wait_for_timeout(1000);page.locator('.cr-type-preview').wait_for(timeout=8000);actual=page.evaluate("JSON.parse(localStorage.getItem('mindlab6:stats:v1')).items.pz_aring.attempts");assert actual==987,f'expected 987; restored {actual} after reload';page.reload();page.locator('.cr-type-preview').wait_for();again=page.evaluate("JSON.parse(localStorage.getItem('mindlab6:stats:v1')).items.pz_aring.attempts");assert again==987,f'second reload lost stats: {again}';return {'first_reload':actual,'second_reload':again}
  test('restore_stats_survives_reload',restore)
  ctx.close();browser.close()
finally:
 server.terminate();(out/'audit_results.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print('SUMMARY',sum(t['status']=='PASS' for t in r['tests']),len(r['tests']),flush=True)
sys.exit(1 if not r['tests'] or any(t['status']=='FAIL' for t in r['tests']) else 0)
