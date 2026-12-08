"""R03 visual triage: actual routes, not visual approval. No player save changes outside fresh context."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1]
url='http://127.0.0.1:8765/'
out=Path('preview-qa')/engine/'visual'
out.mkdir(parents=True,exist_ok=True)
rows=[]
# Use visible element rectangles and clipping ancestors; distinguish scrollable content
# from unreachable clipping. Small targets and text/image intersections are review signals.
CHECK=r"""() => {
 const roots=[document];for(let i=0;i<roots.length;i++)for(const e of roots[i].querySelectorAll('*'))if(e.shadowRoot)roots.push(e.shadowRoot);
 const viewport={w:innerWidth,h:innerHeight};
 const rect=e=>e.getBoundingClientRect(), visible=e=>{const c=getComputedStyle(e),r=rect(e);return c.display!=='none'&&c.visibility!=='hidden'&&r.width>0&&r.height>0};
 const parent=e=>e.parentElement||e.getRootNode()?.host||null;
 const name=e=>[e.tagName.toLowerCase(),e.id?'#'+e.id:'',typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''].join('');
 const all=roots.flatMap(r=>[...r.querySelectorAll('*')]).filter(visible);
 const controls=all.filter(e=>e.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button]')&&!e.disabled);
 const small=[],clipped=[],outside=[],overlap=[],badImages=[];
 for(const e of controls){
  const r=rect(e),n=name(e);if(r.width<43.5||r.height<43.5)small.push({element:n,w:Math.round(r.width),h:Math.round(r.height)});
  let scrollX=false,scrollY=false;
  for(let p=parent(e);p;p=parent(p)){
   const c=getComputedStyle(p),a=rect(p);
   if(/auto|scroll/.test(c.overflowX))scrollX=true;if(/auto|scroll/.test(c.overflowY))scrollY=true;
   if(!scrollX&&/hidden|clip/.test(c.overflowX)&&(r.left<a.left-2||r.right>a.right+2)){clipped.push({element:n,ancestor:name(p),axis:'x'});break}
   if(!scrollY&&/hidden|clip/.test(c.overflowY)&&(r.top<a.top-2||r.bottom>a.bottom+2)){clipped.push({element:n,ancestor:name(p),axis:'y'});break}
  }
  if(!scrollX&&(r.left<-2||r.right>viewport.w+2))outside.push({element:n,axis:'x'});
 }
 for(const e of all.filter(e=>e.matches('img')))if(e.complete&&e.naturalWidth===0)badImages.push(name(e));
 for(const e of all.filter(e=>e.matches('h1,h2,.instruction,.instructions,.rules,.lead,[role=status]'))){
  const r=rect(e),text=e.textContent.trim();if(!text)continue;
  if(e.scrollWidth>e.clientWidth+3&&e.clientWidth>0)overlap.push({element:name(e),reason:'text-width-overflow'});
  for(const img of all.filter(x=>x.matches('img')&&x.closest('header')&&x.getRootNode()===e.getRootNode())){
   if(e.contains(img)||img.contains(e))continue;const a=rect(img),w=Math.min(r.right,a.right)-Math.max(r.left,a.left),h=Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top);if(w>8&&h>8)overlap.push({element:name(e),image:name(img),reason:'text-image-intersection'});
  }
 }
 const bar=document.querySelector('.runtime-bar');
 const topControls=bar?[...bar.querySelectorAll('button')].filter(visible).map(e=>{const r=rect(e);return {label:e.textContent,visible:r.top>=-1&&r.left>=-1&&r.bottom<=viewport.h+1&&r.right<=viewport.w+1}}):[];
 return {viewport,controlCount:controls.length,smallCount:small.length,clippedCount:clipped.length,outsideCount:outside.length,overlapCount:overlap.length,badImageCount:badImages.length,small:small.slice(0,30),clipped:clipped.slice(0,30),outside:outside.slice(0,30),overlap:overlap.slice(0,30),badImages:badImages.slice(0,30),topControls};
}"""
with sync_playwright() as p:
 browser=getattr(p,engine).launch()
 ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True)
 page=ctx.new_page()
 errors=[]; failed=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:failed.append({'url':r.url,'status':r.status}) if r.status>=400 and 'favicon' not in r.url else None)
 def record(section,id):
  page.evaluate("document.fonts.ready")
  page.wait_for_timeout(100)
  data=page.evaluate(CHECK)
  data.update(section=section,id=id)
  rows.append(data)
  page.screenshot(path=str(out/(section+'-'+id+'.png')),animations='disabled',timeout=15000)
 page.goto(url)
 links=page.locator('a.puzzle').evaluate_all('els=>els.map(e=>e.href)')
 assert len(links)==77, len(links)
 for link in links:
  page.goto(link)
  expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
  page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.querySelector('main, #mount, #app, .page') || document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1")
  lobby=page.locator('.cr-stage-gate')
  if lobby.count():
   expect(lobby).to_be_visible()
   expect(lobby.locator('.cr-stage-tile:not(:disabled)').first).to_be_enabled()
   lobby.locator('.cr-stage-tile:not(:disabled)').first.tap()
   expect(lobby).to_be_hidden()
   expect(page.locator('.runtime-mount')).not_to_have_class('runtime-mount cr-preparing')
  record('library',link.split('/')[-1])
 page.goto(url+'SEVEN_SEAS/07_LAB/seven-seas-host/index.html')
 stations=page.locator('[data-station]').evaluate_all('els=>els.map(e=>e.dataset.station)')
 assert len(stations)==21
 for id in stations:
  button=page.locator('[data-station="'+id+'"]')
  button.evaluate("e=>e.closest('details').open=true")
  button.tap()
  expect(page.locator('#runtime .puzzle-runtime')).to_have_count(1,timeout=15000)
  record('seas',id)
  page.locator('#back').tap()
  expect(page.locator('#runtime .puzzle-runtime')).to_have_count(0)
 page.goto(url+'NEUROGENESIS/index.html')
 links=page.locator('a.game:not(.classic)').evaluate_all('els=>els.map(e=>e.href)')
 assert len(links)==19
 for link in links:
  page.goto(link)
  id=link.split('game=')[1]
  expect(page.locator('#game')).to_have_value(id)
  expect(page.locator('#round')).not_to_be_empty()
  record('brain',id)
 # Shorter viewport replicates restricted visible height, not actual iOS safe-area values.
 for width,height in [(430,780),(390,844),(375,667)]:
  page.set_viewport_size({'width':width,'height':height})
  for id in ['pz_rid','pz_rush','pz_aring','pz_pipe','pz_pvalve','pz_abridge']:
   page.goto(url+'03_APPLICATION/index.html#puzzle/'+id)
   expect(page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
   page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1")
   lobby=page.locator('.cr-stage-gate')
   if lobby.count():
    expect(lobby.locator('.cr-stage-tile:not(:disabled)').first).to_be_enabled()
    lobby.locator('.cr-stage-tile:not(:disabled)').first.tap()
    expect(lobby).to_be_hidden()
   record('compact-'+str(width)+'x'+str(height),id)
   assert all(b['visible'] for b in rows[-1]['topControls']),id
   if id=='pz_rid':
    assert page.locator('[data-target="052"] .check').count()==1
    page.locator('[data-target="052"] .check').scroll_into_view_if_needed()
    expect(page.locator('[data-target="052"] .check')).to_be_in_viewport()
 summary={'engine':engine,'referenceRoutes':sum(r['section'] in ['library','seas','brain'] for r in rows),'compactChecks':sum(r['section'].startswith('compact') for r in rows),'screensWithReviewSignals':sum(any(r[k] for k in ['smallCount','clippedCount','outsideCount','overlapCount','badImageCount']) for r in rows),'pageErrors':errors,'httpFailures':failed,'physicalDevice':False,'visualApproval':False,'rows':rows}
 (out/'audit.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
 print('VISUAL_AUDIT '+json.dumps({k:v for k,v in summary.items() if k!='rows'},ensure_ascii=False))
 assert summary['referenceRoutes']==117 and summary['compactChecks']==18
 flags=[{'id':r['id'],'section':r['section'],'small':r['small'],'clipped':r['clipped'],'outside':r['outside'],'overlap':r['overlap'],'badImages':r['badImages']} for r in rows if any(r[k] for k in ['smallCount','clippedCount','outsideCount','overlapCount','badImageCount'])]
 print('VISUAL_REVIEW_FLAGS '+json.dumps(flags,ensure_ascii=False))
 assert not flags,flags
 assert not errors,errors
 assert not failed,failed
 ctx.close();browser.close()
