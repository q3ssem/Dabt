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
   # Installed-app regression: use full safe width, never shrink to fit stage height.
   fit=page.locator('#screen').evaluate("e=>({w:e.clientWidth,scale:Number(e.style.getPropertyValue('--runtime-scale')),mount:e.querySelector('.runtime-mount').getBoundingClientRect().width})")
   assert abs(fit['scale']-min(1,fit['w']/430))<.005,(id,fit)
   assert abs(fit['mount']-min(430,fit['w']))<2,(id,fit)
   if id=='pz_pipe':
    board=page.locator('.puzzle-runtime .af-board-frame').bounding_box()
    assert board['width']>=min(430,fit['w'])*.94,(id,fit,board)
   record('compact-'+str(width)+'x'+str(height),id)
   assert all(b['visible'] for b in rows[-1]['topControls']),id
   if id=='pz_rid':
    assert page.locator('[data-target="052"] .check').count()==1
    page.locator('[data-target="052"] .check').scroll_into_view_if_needed()
    expect(page.locator('[data-target="052"] .check')).to_be_in_viewport()
 # R03.8: exercise the real artwork in motion, in fresh disposable browser contexts.
 motion_results=[]
 performance_results=[]
 for reduced in (False,True):
  live=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True,reduced_motion='reduce' if reduced else 'no-preference')
  try:
   play=live.new_page()
   play.on('pageerror',lambda e:errors.append(str(e)))
   play.on('response',lambda r:failed.append({'url':r.url,'status':r.status}) if r.status>=400 and 'favicon' not in r.url else None)
   def enter(game):
    play.goto(url+'03_APPLICATION/index.html#puzzle/'+game)
    expect(play.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
    gate=play.locator('.cr-stage-gate')
    expect(gate).to_be_visible()
    gate.locator('.cr-stage-tile:not(:disabled)').first.tap()
    expect(gate).to_be_hidden()
   enter('pz_river')
   board=play.locator('.puzzle-runtime .board')
   raft=board.locator('.raft')
   expect(raft).to_be_visible()
   expect(board.locator('.river-decor')).to_have_count(3)
   for art in board.locator('.river-decor').all():
    expect(art).to_be_visible()
    art.evaluate("e=>e.decode()")
    assert art.evaluate("e=>e.naturalWidth>0 && getComputedStyle(e).pointerEvents==='none'")
   # RIVER-01 master: sheep and fox cover every unattended-bank conflict.
   expect(board.locator('.animal')).to_have_count(6)
   expect(raft).to_have_attribute('data-side','0')
   for i in (1,5):
    animal=board.locator('.animal[data-i="'+str(i)+'"]')
    animal.tap()
    expect(animal).to_have_attribute('aria-pressed','true')
   expect(raft.locator('.cargo:visible')).to_have_count(2)
   start=raft.evaluate("e=>e.getBoundingClientRect().x")
   play.locator('.puzzle-runtime .sail').tap()
   if not reduced:
    expect(board).to_have_attribute('data-busy','true',timeout=900)
    assert raft.evaluate("e=>e.getAnimations().some(a=>a.playState==='running')")
    timing=raft.evaluate("e=>{const a=e.getAnimations().find(a=>a.playState==='running');return {duration:a.effect.getTiming().duration,frames:a.effect.getKeyframes().length,wake:getComputedStyle(e.querySelector('.wake')).animationDuration}}")
    assert timing['duration']==1560 and timing['frames']==25 and timing['wake']=='1.56s',timing
    play.screenshot(path=str(out/'river-crossing-live.png'),animations='allow',timeout=15000)
   expect(board).to_have_attribute('data-busy','false',timeout=5000)
   expect(raft).to_have_attribute('data-side','1')
   assert raft.evaluate("e=>e.getBoundingClientRect().x")>start+20
   expect(board.locator('.bank.right .animal')).to_have_count(2)
   expect(raft.locator('.cargo:visible')).to_have_count(0)
   expect(play.locator('.puzzle-runtime .sail')).to_be_enabled()
   if reduced:
    assert board.locator('.river-clouds').evaluate("e=>getComputedStyle(e).animationName")== 'none'
   play.screenshot(path=str(out/('river-arrival-reduced.png' if reduced else 'river-arrival.png')),animations='disabled',timeout=15000)
   enter('pz_pvalve')
   valves=play.locator('.puzzle-runtime .ab-valve')
   expect(valves).to_have_count(4)
   v=valves.first
   body=v.locator('.ab-valve-body')
   wheel=v.locator('.ab-valve-wheel')
   for art in (body,wheel):
    art.evaluate("e=>e.decode()")
    assert art.evaluate("e=>e.naturalWidth>0")
   body_before=body.evaluate("e=>getComputedStyle(e).transform")
   wheel_before=wheel.evaluate("e=>e.style.transform")
   expect(v).to_have_attribute('data-flow','0')
   v.tap()
   expect(v).to_have_attribute('data-flow','1')
   assert wheel.evaluate("e=>e.style.transform")!=wheel_before
   assert body.evaluate("e=>getComputedStyle(e).transform")==body_before
   play.screenshot(path=str(out/('valve-turn-reduced.png' if reduced else 'valve-turn.png')),animations='disabled',timeout=15000)
   # R04.0 water: no stage gate on these three standalone engines.
   def enter_water(game):
    play.goto(url+'03_APPLICATION/index.html#puzzle/'+game)
    expect(play.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
   enter_water('pz_xreef')
   reef=play.locator('.puzzle-runtime #boat')
   expect(reef).to_be_visible()
   reef.press('ArrowRight')
   assert reef.evaluate("e=>parseFloat(e.style.left)")>80
   if not reduced:
    assert reef.evaluate("e=>e.getAnimations().some(a=>a.effect.getTiming().duration===410)")
   else:
    assert reef.evaluate("e=>e.getAnimations().length===0")
   expect(play.locator('.puzzle-runtime #info')).to_contain_text('1 / 10')
   enter_water('pz_yhold')
   hold=play.locator('.puzzle-runtime .board')
   expect(hold.locator('[data-cell="34"]')).to_have_class('cell current')
   for cell in (33,28,23,18):
    hold.locator('[data-cell="'+str(cell)+'"]').tap()
   expect(hold.locator('.cell.flood')).to_have_count(5)
   expect(hold.locator('[data-cell="18"]')).to_have_class('cell current')
   enter_water('pz_ytide')
   tide=play.locator('.puzzle-runtime .board')
   expect(tide.locator('[data-cell="26"] img').first).to_be_visible()
   tide.locator('[data-cell="34"]').tap()
   expect(tide.locator('[data-cell="26"] img').first).to_be_hidden()
   expect(tide.locator('[data-cell="26"] img').nth(1)).to_be_visible()
   enter_water('pz_aflow')
   flow=play.locator('.puzzle-runtime .river-scene')
   expect(flow.locator('#river-map')).to_be_visible()
   gate=play.locator('.puzzle-runtime #gate-editor .opts button').first
   gate.tap()
   expect(gate).to_have_attribute('aria-pressed','true')
   if not reduced:
    layer=flow.locator('.water-transition')
    expect(layer).to_have_count(1,timeout=900)
    assert layer.evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
    expect(layer).to_have_count(0,timeout=2000)
   else:
    expect(flow.locator('.water-transition')).to_have_count(0)
   enter_water('pz_zcur')
   coral=play.locator('.puzzle-runtime .oceangrid')
   expect(coral).to_be_visible()
   play.locator('.puzzle-runtime #launch').tap()
   expect(coral.locator('.visited')).to_have_count(2)
   expect(play.locator('.puzzle-runtime .small').last).to_contain_text('2')
   traveller=coral.locator('.coral-traveller')
   if not reduced:
    expect(traveller).to_be_visible()
    assert traveller.evaluate("e=>e.getAnimations().some(a=>a.effect.getKeyframes().length===2)")
    expect(traveller).to_be_hidden(timeout=2000)
   else:
    expect(traveller).to_be_hidden()
   enter_water('pz_agiant')
   giant=play.locator('.puzzle-runtime #board')
   expect(giant).to_be_visible()
   play.locator('.puzzle-runtime [data-giant="1"]').tap()
   expect(giant.locator('.foot-pair:visible')).to_have_count(2)
   enter_water('pz_aherd')
   herd=play.locator('.puzzle-runtime #board')
   expect(herd.locator('.token.giant')).to_have_count(7)
   play.locator('.puzzle-runtime .move-controls button[aria-label="انتظار خطوة"]').tap()
   expect(play.locator('.puzzle-runtime #turn')).to_contain_text('1')
   if reduced:
    assert herd.locator('.token.giant').first.evaluate("e=>e.getAnimations().length===0")
   else:
    assert herd.locator('.token.giant').first.evaluate("e=>e.getAnimations().some(a=>a.effect.getTiming().duration===360)")
   enter_water('pz_aroot')
   roots=play.locator('.puzzle-runtime .scene.roots')
   expect(roots).to_be_visible()
   roots.locator('[data-action="move:w"]').tap()
   if reduced:
    assert roots.locator('.traveller').evaluate("e=>e.getAnimations().length===0")
   else:
    assert roots.locator('.traveller').evaluate("e=>e.getAnimations().some(a=>a.effect.getTiming().duration===340)")
   enter_water('pz_pclock')
   clock=play.locator('.puzzle-runtime #board')
   expect(clock.locator('.hand')).to_have_count(3)
   gear=clock.locator('[data-gear="0"]')
   gear.tap()
   assert gear.locator('img').evaluate("e=>e.style.transform")=='rotate(30deg)'
   enter_water('pz_ydoor')
   temple=play.locator('.puzzle-runtime #board')
   expect(temple.locator('.ring')).to_have_count(3)
   lever=temple.locator('[data-lever="2"]')
   lever.tap()
   lever.tap()
   assert temple.locator('#ring2').evaluate("e=>e.style.transform")=='rotate(360deg)'
   enter_water('pz_plock')
   lock=play.locator('.puzzle-runtime [data-lock="0"]')
   expect(lock).to_be_visible()
   lock.tap()
   expect(lock.locator('strong')).to_have_text('١')
   enter_water('pz_pmirror')
   mirror=play.locator('.puzzle-runtime [data-mirror="0"]')
   expect(mirror).to_be_visible()
   before=mirror.locator('img').evaluate("e=>e.style.transform")
   mirror.tap()
   assert mirror.locator('img').evaluate("e=>e.style.transform")!=before
   enter_water('pz_pmaze')
   expect(play.locator('.puzzle-runtime .room-art').first).to_be_visible()
   enter_water('pz_pobs')
   chart=play.locator('.puzzle-runtime #chart')
   expect(chart).to_be_visible()
   chart.press('ArrowLeft')
   assert chart.locator('.gold-layer').evaluate("e=>e.style.transform")=='translate(-14.2857%, 0%)' or chart.locator('.gold-layer').evaluate("e=>e.style.transform.startsWith('translate(-14.285')")
   enter_water('pz_parm')
   piece=play.locator('.puzzle-runtime [data-test="piece0"]')
   expect(piece).to_be_visible()
   piece.tap()
   expect(piece).to_have_class('piece selected')
   enter_water('pz_zharp')
   harp=play.locator('.puzzle-runtime .harp')
   expect(harp).to_be_visible()
   harp.locator('[data-note="1"]').tap()
   expect(harp).to_have_attribute('data-last','1')
   harp.locator('[data-note="1"]').tap()
   expect(play.locator('.puzzle-runtime .played')).to_contain_text('1 · 1')
   if not reduced:
    assert harp.locator('.raster-strings img').first.evaluate("e=>e.getAnimations().some(a=>a.effect.getTiming().duration===320)")
   else:
    assert harp.locator('.raster-strings img').first.evaluate("e=>e.getAnimations().length===0")
   enter_water('pz_aecho')
   echo=play.locator('.puzzle-runtime .listeners')
   echo.locator('[data-action="watch:0"]').tap()
   expect(echo.locator('[data-action="watch:0"]')).to_have_class('selected')
   play.goto(url+'SEVEN_SEAS/07_LAB/seven-seas-host/index.html')
   station=play.locator('[data-station="sea7_6"]')
   station.evaluate("e=>e.closest('details').open=true")
   station.tap()
   vessels=play.locator('#runtime .jug')
   expect(vessels).to_have_count(4)
   vessels.nth(0).tap()
   vessels.nth(3).tap()
   expect(vessels.nth(3).locator('.measure i')).to_have_attribute('style','height:100%')
   assert vessels.nth(0).locator('.measure i').evaluate("e=>parseFloat(e.style.height)")>66
   if not reduced:
    assert vessels.nth(3).locator('.measure i').evaluate("e=>e.getAnimations().some(a=>a.effect.getTiming().duration===460)")
   else:
    assert vessels.nth(3).locator('.measure i').evaluate("e=>e.getAnimations().length===0")
   play.locator('#back').tap()
   expect(play.locator('#runtime .puzzle-runtime')).to_have_count(0)
   def open_sea(id):
    station=play.locator('[data-station="'+id+'"]')
    station.evaluate("e=>e.closest('details').open=true")
    station.tap()
    expect(play.locator('#runtime .puzzle-runtime')).to_have_count(1)
   def check_effect(node,ms):
    count=node.evaluate("(e,ms)=>e.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().duration===ms).length",ms)
    assert (count==0 if reduced else count>0),(ms,count,reduced)
   open_sea('sea7_9')
   tile=play.locator('#runtime [data-tile="1"]')
   tile.tap()
   assert tile.evaluate("e=>e.classList.contains('current')")
   check_effect(tile,240)
   play.locator('#back').tap()
   open_sea('sea7_15')
   cell=play.locator('#runtime [data-cell="22"]')
   cell.tap()
   assert cell.evaluate("e=>e.classList.contains('filled')")
   check_effect(cell,250)
   play.locator('#back').tap()
   open_sea('sea7_19')
   reels=play.locator('#runtime .reel')
   expect(reels).to_have_count(7)
   reels.first.tap()
   expect(reels.first.locator('.pulse strong')).to_have_text('1 / 1')
   check_effect(reels.first,280)
   play.locator('#back').tap()
   play.goto(url+'NEUROGENESIS/WAVE_3/index.html?game=NG15')
   expect(play.locator('#game')).to_have_value('NG15')
   play.locator('#start').tap()
   play.locator('[data-action="begin"]').tap()
   choices=play.locator('[data-action^="lane-"]')
   expect(choices).to_have_count(3)
   chosen=choices.evaluate_all("els=>els.findIndex(e=>e.getAttribute('aria-pressed')==='true')")
   dest=choices.nth((chosen+1)%3)
   dest.tap()
   expect(dest).to_have_attribute('aria-pressed','true')
   check_effect(play.locator('.road'),180)
   # Measure visible browser frame intervals during an actual practice interaction.
   # CI VM timings are diagnostic, not physical iPhone FPS certification.
   samples=play.evaluate("() => new Promise(resolve=>{const times=[];function f(t){times.push(t);if(times.length===31)resolve(times.slice(1).map((x,i)=>x-times[i]));else requestAnimationFrame(f)}requestAnimationFrame(f)})")
   assert len(samples)==30 and all(x>0 for x in samples),samples
   ordered=sorted(samples)
   performance_results.append({'reducedMotion':reduced,'sampleCount':len(samples),'medianMs':round((ordered[14]+ordered[15])/2,2),'p95Ms':round(ordered[28],2),'maxMs':round(max(samples),2),'physicalDevice':False})
   motion_results.append({'reducedMotion':reduced,'river':'PASS','valve':'PASS','reef':'PASS','hold':'PASS','tide':'PASS','flow':'PASS','coral':'PASS','footprints':'PASS','herd':'PASS','roots':'PASS','clock':'PASS','temple':'PASS','lock':'PASS','mirror':'PASS','mazeMount':'PASS','mapControl':'PASS','pieceSelection':'PASS','harpRepeatedNote':'PASS','echo':'PASS','seaPour':'PASS','seaIce':'PASS','seaRoute':'PASS','seaReels':'PASS','driverPractice':'PASS'})
   # R04.0 release candidate: exercise mode selection, lock after a real move,
   # reload saved journal, and reset to classic. Fresh context isolates player saves.
   def expert_choice():
    return play.locator('.puzzle-runtime [data-challenge="expert"]')
   def reload_game():
    play.reload()
    expect(play.locator('.runtime-mount .puzzle-runtime')).to_have_count(1)
   enter_water('pz_lights')
   expect(expert_choice()).to_be_visible()
   expert_choice().tap()
   expect(expert_choice()).to_have_attribute('aria-pressed','true')
   lamps=play.locator('.puzzle-runtime .lamp')
   expect(lamps).to_have_count(36)
   expect(lamps.nth(0)).to_have_attribute('aria-pressed','true')
   lamps.nth(0).tap()
   expect(expert_choice()).to_be_hidden()
   light_state=lamps.evaluate_all("els=>els.map(e=>e.getAttribute('aria-pressed'))")
   reload_game()
   expect(expert_choice()).to_be_hidden()
   expect(lamps).to_have_count(len(light_state))
   for index, pressed in enumerate(light_state):
    expect(lamps.nth(index)).to_have_attribute('aria-pressed',pressed)
   play.locator('.puzzle-runtime #reset').tap()
   expect(expert_choice()).to_be_visible()
   expect(expert_choice()).to_have_attribute('aria-pressed','false')
   enter_water('pz_sudo')
   expect(play.locator('.puzzle-runtime #board .fixed')).to_have_count(13)
   expert_choice().tap()
   expect(play.locator('.puzzle-runtime #board .fixed')).to_have_count(8)
   play.locator('.puzzle-runtime [data-cell="0"]').tap()
   play.locator('.puzzle-runtime [data-symbol="4"]').tap()
   expect(expert_choice()).to_be_hidden()
   expect(play.locator('.puzzle-runtime [data-cell="0"] img')).to_have_attribute('alt','نجمة')
   reload_game()
   expect(play.locator('.puzzle-runtime #board .fixed')).to_have_count(8)
   expect(expert_choice()).to_be_hidden()
   expect(play.locator('.puzzle-runtime [data-cell="0"] img')).to_have_attribute('alt','نجمة')
   play.locator('.puzzle-runtime #reset').tap()
   expect(play.locator('.puzzle-runtime #board .fixed')).to_have_count(13)
   enter_water('pz_znim')
   expect(play.locator('.puzzle-runtime [data-pile="0"][data-count="4"]')).to_have_count(0)
   expert_choice().tap()
   expect(play.locator('.puzzle-runtime [data-pile="0"][data-count="4"]')).to_be_visible()
   play.locator('.puzzle-runtime [data-pile="0"][data-count="1"]').tap()
   expect(expert_choice()).to_be_hidden()
   piles=play.locator('.puzzle-runtime .pile > b')
   pile_state=piles.all_text_contents()
   reload_game()
   expect(expert_choice()).to_be_hidden()
   expect(piles).to_have_text(pile_state)
   play.locator('.puzzle-runtime #reset').tap()
   expect(expert_choice()).to_be_visible()
   expect(expert_choice()).to_have_attribute('aria-pressed','false')
   enter_water('pz_zthrone')
   throne_expert=play.locator('.puzzle-runtime [data-action="challenge"][data-i="1"]')
   clues=play.locator('.puzzle-runtime [data-action="clue"]')
   expect(clues).to_have_count(6)
   classic_clues=clues.all_text_contents()
   throne_expert.tap()
   expect(throne_expert).to_have_attribute('aria-pressed','true')
   expert_clues=clues.all_text_contents()
   assert expert_clues!=classic_clues
   clues.first.tap()
   expect(throne_expert).to_be_hidden()
   reload_game()
   expect(throne_expert).to_be_hidden()
   expect(clues).to_have_text(expert_clues)
   assert clues.first.evaluate("e=>e.classList.contains('active')")
   motion_results[-1]['expertSaveRestore']=['031','057','082','086']
  finally:
   live.close()
 # R04.2: fresh context, actual service-worker prefetch, cached integrity and
 # offline load of a puzzle never opened in this context. Keep result separate
 # from the full-catalog online audit.
 preload_ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True)
 preload_page=preload_ctx.new_page()
 try:
  preload_page.goto(url+'03_APPLICATION/index.html#library')
  assert preload_page.evaluate("'serviceWorker' in navigator"),'Service worker unsupported in this browser context'
  preload_page.wait_for_function("!!navigator.serviceWorker.controller",timeout=45000)
  result=preload_page.evaluate("""() => new Promise((resolve,reject)=>{
    const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error('smart preload timed out')),60000);
    channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
    navigator.serviceWorker.controller.postMessage({type:'smart-prefetch',ids:['pz_aheart']},[channel.port2]);
  })""")
  assert result['status']=='ok' and result['planned']>5 and result['failed']==0,result
  assert result['cached']+result['downloaded']==result['planned'],result
  cached=preload_page.evaluate("""async()=>{const m=await (await fetch('../04_PUZZLES/PACKAGE_MANIFESTS.json')).json(),p=m.packages.find(p=>p.id==='pz_aheart');const reg=await navigator.serviceWorker.getRegistration();if(!reg)throw Error('missing worker registration');const response=await fetch(new URL('__mindlab_internal__/generation',reg.scope),{cache:'no-store'});if(!response.ok)throw Error('generation handshake failed');const generation=await response.json();if(!/^[a-f0-9]{64}$/.test(generation.worker)||generation.client!==generation.worker)throw Error('audit window not bound to active generation');const name='mindlab6-sw-scope:'+encodeURIComponent(new URL(reg.scope).pathname)+':g1-gen-'+generation.worker+'-verified';if(!(await caches.keys()).includes(name))throw Error('active verified cache missing');const c=await caches.open(name);let n=0;for(const f of [...p.code,...p.assets]){const hit=await c.match(new URL('../'+f.path,location.href).href);if(!hit)continue;const alias=hit.headers.get('x-mindlab-media-key');if(alias){const key=f.path.split('.').pop().toLowerCase()+':'+f.bytes+':'+f.sha256;if(alias!==key||!await c.match(new URL('../__mindlab_internal__/media/'+key,location.href).href))continue;}n++;}return {n,total:p.code.length+p.assets.length}}""")
  assert cached['n']==cached['total'],cached
  # Manual library inventory is calculated from verified entries, and a single
  # explicit batch adds only missing files. Do not download all 137 MB in each QA job.
  def worker_call(kind):
   return preload_page.evaluate("""kind=>new Promise((resolve,reject)=>{
     const ch=new MessageChannel(),timer=setTimeout(()=>reject(Error('offline library timed out')),60000);
     ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data)};
     navigator.serviceWorker.controller.postMessage({type:kind},[ch.port2]);
   })""",kind)
  before=worker_call('library-offline-status')
  inventory=json.loads((Path(__file__).resolve().parents[1]/'04_PUZZLES/PACKAGE_MANIFESTS.json').read_text(encoding='utf-8'))
  visible=[p for p in inventory['packages'] if p['active'] and p['visibility']=='normal']
  members={}
  for package in visible:
   for member in package['code']+package['assets']:
    assert member['path'] not in members or members[member['path']]==member,member
    members[member['path']]=member
  assert before['status']=='ok' and before['packages']==len(visible)==77 and before['totalFiles']==len(members) and before['totalBytes']==sum(f['bytes'] for f in members.values()),before
  assert before['readyFiles']>=cached['total'] and not before['complete'],before
  batch=worker_call('library-offline-batch')
  assert batch['status']=='ok' and batch['readyFiles']>before['readyFiles'],batch
  assert batch['readyFiles']-before['readyFiles']<=24 and batch['downloadedBytes']<=12*1024*1024,batch
  after=worker_call('library-offline-status')
  assert after['readyFiles']==batch['readyFiles'] and after['readyBytes']==batch['readyBytes'],after
  preload_page.goto(url+'03_APPLICATION/index.html#settings')
  panel=preload_page.locator('[data-offline-library]')
  expect(panel.get_by_role('button',name='فحص الملفات')).to_be_visible()
  panel.get_by_role('button',name='فحص الملفات').click()
  expect(panel.locator('[data-offline-status]')).to_contain_text('يمكن تنزيل')
  expect(panel.get_by_role('button',name='تنزيل / استكمال المكتبة')).to_be_enabled()
  for group in ['seas','brain','athran']:
   expect(preload_page.locator('[data-offline-world="'+group+'"]').get_by_role('button',name='فحص الملفات')).to_be_visible()
  print('OFFLINE_LIBRARY_AUDIT '+json.dumps({'before':before,'batch':batch,'after':after}))
  center=preload_page.locator('[data-storage-center]')
  expect(center).to_be_visible()
  center.get_by_role('button',name='فحص المساحة').click()
  expect(center.locator('[data-storage-summary]')).to_contain_text('بيانات الحزم:',timeout=90000)
  expect(center.locator('[data-storage-remove]')).to_have_count(4)
  # A cancelled confirmation must not send a deletion command.
  remove=center.locator('[data-storage-remove="library"]')
  if remove.is_enabled():
   preload_page.once('dialog',lambda d:d.dismiss())
   prior=worker_call('library-offline-status')
   remove.click()
   assert worker_call('library-offline-status')['readyFiles']==prior['readyFiles']
  # Liquid shell: interrupt route transitions repeatedly, keep one active tab,
  # verify a route round trip and ensure no puzzle runtime leaks into catalog.
  preload_page.evaluate("""()=>{for(const page of ['home','library','campaign','settings','library']){
   document.querySelector('nav [data-page="'+page+'"]').click();
  }}""")
  expect(preload_page.locator('nav [aria-current=page]')).to_have_count(1)
  expect(preload_page.locator('nav [data-page=library]')).to_have_attribute('aria-current','page')
  expect(preload_page.locator('.puzzle-runtime')).to_have_count(0)
  assert preload_page.evaluate("document.querySelector('nav').style.getPropertyValue('--liquid-index')")=='2'
  preload_page.wait_for_function("window.mindlabLiquidDiagnostics?.summary().route?.count>=1")
  print('LIQUID_ROUTE_TIMING '+json.dumps(preload_page.evaluate('window.mindlabLiquidDiagnostics.summary()')))
  # Return to the expected screen for the offline mount test.
  preload_page.goto(url+'03_APPLICATION/index.html#settings')
  # Keep the native WebKit offline test; capture diagnostics instead of treating
  # successful cache population as proof of offline runtime readiness.
  offline_errors=[]
  preload_page.on('console',lambda msg:offline_errors.append({'type':msg.type,'text':msg.text[:400]}) if msg.type in ['warning','error'] else None)
  preload_page.on('pageerror',lambda e:offline_errors.append({'type':'pageerror','text':str(e)[:400]}))
  preload_page.on('requestfailed',lambda req:offline_errors.append({'type':'requestfailed','url':req.url,'failure':req.failure}))
  preload_ctx.set_offline(True)
  try:
   preload_page.goto(url+'03_APPLICATION/index.html#puzzle/pz_aheart')
   expect(preload_page.locator('.runtime-mount .puzzle-runtime')).to_have_count(1,timeout=20000)
  except Exception:
   try:
    diag=preload_page.evaluate("""async()=>({url:location.href,online:navigator.onLine,controller:!!navigator.serviceWorker?.controller,body:document.body?.innerText.slice(0,1200),caches:await caches.keys()})""")
   except Exception as e:
    diag={'diagnosticFailure':str(e)}
   print('OFFLINE_FAILURE_DIAGNOSTIC '+json.dumps({'diag':diag,'errors':offline_errors[-30:]},ensure_ascii=False))
   preload_page.screenshot(path=str(out/'offline-failure.png'),timeout=10000)
   raise
  preload_page.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1",timeout=20000)
  preload_page.evaluate("document.fonts.ready")
  assert preload_page.locator('.puzzle-runtime img').count()>0
  assert preload_page.locator('.puzzle-runtime img').evaluate_all("els=>Promise.all(els.map(e=>e.decode().then(()=>true,()=>false))).then(v=>v.every(Boolean))")
  (out/'smart-preload-audit.json').write_text(json.dumps({'result':result,'cached':cached,'offlineMount':True,'physicalDevice':False},indent=2))
  print('SMART_PRELOAD_AUDIT '+json.dumps({'result':result,'cached':cached,'offlineMount':True}))
 finally:
  preload_ctx.close()
 # R06: independent first-open/repeat-open sample, same document and same engine.
 # Timing is diagnostic only, not an iPhone performance certification.
 speed_ctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True)
 speed_page=speed_ctx.new_page()
 try:
  speed_page.goto(url+'03_APPLICATION/index.html#library')
  speed_page.wait_for_function("!!navigator.serviceWorker.controller && !!window.mindlabLiquidDiagnostics",timeout=45000)
  speed_page.wait_for_function("document.querySelector('#screen')?.dataset.crPage==='library'")
  speed_page.evaluate("location.hash='#puzzle/pz_aheart'")
  speed_page.wait_for_function("window.mindlabLiquidDiagnostics.summary().puzzle?.count===1",timeout=45000)
  first=speed_page.evaluate("window.mindlabLiquidDiagnostics.summary().puzzle")
  speed_page.evaluate("location.hash='#library'")
  expect(speed_page.locator('.puzzle-runtime')).to_have_count(0)
  speed_page.evaluate("location.hash='#puzzle/pz_aheart'")
  speed_page.wait_for_function("window.mindlabLiquidDiagnostics.summary().puzzle?.count===2",timeout=45000)
  both=speed_page.evaluate("window.mindlabLiquidDiagnostics.summary().puzzle")
  timing={'firstOpenMs':first['p50'],'twoOpenSample':both,'repeatOpenApproxMs':max(0,both['p50']+both['p95']-first['p50']),'physicalDevice':False}
  (out/'r06-open-timing.json').write_text(json.dumps(timing,indent=2))
  print('R06_OPEN_TIMING '+json.dumps(timing),flush=True)
 finally:
  speed_ctx.close()
 # R07: separate clean owner-flow context, real UI settings, rapid route changes,
 # repeated mount/dispose, and reload of session-only mode.
 cert=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True)
 cp=cert.new_page()
 cert_errors=[];cp.on('pageerror',lambda e:cert_errors.append(str(e)))
 try:
  cp.goto(url+'03_APPLICATION/index.html#settings')
  cp.wait_for_function("!!navigator.serviceWorker.controller && !!window.mindlabLiquidDiagnostics",timeout=45000)
  off=cp.locator('input[name="performance-mode"][value="off"]')
  expect(off).to_be_attached()
  off.check()
  expect(off).to_be_checked()
  effects=cp.locator('input[name="effects"][value="false"]')
  effects.check();expect(effects).to_be_checked()
  cp.reload();expect(cp.locator('input[name="performance-mode"][value="off"]')).to_be_checked()
  expect(cp.locator('input[name="effects"][value="false"]')).to_be_checked()
  cp.evaluate("""()=>{window.__certAuto=[];const original=ServiceWorker.prototype.postMessage;
   ServiceWorker.prototype.postMessage=function(message,...args){if(message?.type==='smart-prefetch')window.__certAuto.push(message.ids);return original.call(this,message,...args)};
  }""")
  cp.evaluate("location.hash='#library'")
  expect(cp.locator('#screen')).to_have_attribute('data-cr-page','library')
  for i in range(8):
   cp.evaluate("location.hash='#puzzle/pz_aheart'")
   expect(cp.locator('.puzzle-runtime')).to_have_count(1,timeout=45000)
   cp.wait_for_function("document.querySelector('.puzzle-runtime')?.shadowRoot?.children.length>1",timeout=45000)
   cp.evaluate("location.hash='#library'")
   expect(cp.locator('#screen')).to_have_attribute('data-cr-page','library')
   expect(cp.locator('.puzzle-runtime')).to_have_count(0)
   expect(cp.locator('.cr-card-bridge')).to_have_count(0)
  # Allow the normal speculation delay to elapse; off mode must emit no automatic request.
  cp.wait_for_timeout(1900)
  assert cp.evaluate("window.__certAuto.length")==0
  cp.evaluate("location.hash='#settings'")
  expect(cp.locator('input[name="performance-mode"][value="off"]')).to_be_checked()
  cp.locator('input[name="performance-mode"][value="eco"]').check()
  expect(cp.locator('input[name="performance-mode"][value="eco"]')).to_be_checked()
  cp.locator('input[name="effects"][value="true"]').check()
  expect(cp.locator('input[name="effects"][value="true"]')).to_be_checked()
  cp.screenshot(path=str(out/'r07-settings.png'),full_page=True)
  cp.evaluate("location.hash='#library'")
  expect(cp.locator('#screen')).to_have_attribute('data-cr-page','library')
  cp.screenshot(path=str(out/'r07-library.png'),full_page=True)
  cards=cp.locator('#screen>.grid>.cr-card')
  expect(cards.first).to_be_visible()
  assert cards.first.evaluate("e=>{const c=getComputedStyle(e);return c.flexDirection==='row'&&c.borderTopWidth==='0px'}")
  cp.locator('#screen>.grid>.cr-card').first.click()
  expect(cp.locator('.cr-puzzle-card').first).to_be_visible()
  assert cp.locator('.cr-puzzle-card').first.evaluate("e=>{const c=getComputedStyle(e);return c.flexDirection==='row'&&c.borderTopWidth==='0px'}")
  cp.screenshot(path=str(out/'r08-flat-list.png'),full_page=True)
  assert not cert_errors,cert_errors
  evidence={'mountCloseCycles':8,'noRuntimeLeak':True,'noBridgeLeak':True,'offModeNoSpeculation':True,'sessionModeReload':True,'effectsReload':True,'pageErrors':cert_errors,'physicalDevice':False}
  (out/'r07-owner-flow.json').write_text(json.dumps(evidence,indent=2))
  print('R07_OWNER_FLOW '+json.dumps(evidence),flush=True)
 finally:
  cert.close()
 # R08.1: deliberately fail normal sack image requests, then require verified
 # recovery through fetch and actual bitmap decoding, not merely img existence.
 artctx=browser.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,is_mobile=True,service_workers='block')
 ap=artctx.new_page()
 failed_sacks=[]
 def block_image(route):
  if route.request.resource_type=='image' and '/071/assets/sack_' in route.request.url and not route.request.url.startswith('data:'):
   failed_sacks.append(route.request.url);route.abort()
  else:route.continue_()
 artctx.route('**/071/assets/sack_*.png',block_image)
 try:
  ap.goto(url+'03_APPLICATION/index.html#puzzle/pz_xloot')
  expect(ap.locator('.puzzle-runtime .bag')).to_have_count(12,timeout=45000)
  ap.wait_for_function("""()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;return r&&r.querySelectorAll('.sack').length===12&&[...r.querySelectorAll('.sack')].every(x=>x.src.startsWith('data:image/png')&&x.complete&&x.naturalWidth>0)}""",timeout=45000)
  assert len(failed_sacks)>=6,failed_sacks
  ap.locator('.puzzle-runtime .bag').first.tap()
  expect(ap.locator('.puzzle-runtime .bag').first).to_have_attribute('aria-pressed','true')
  assert ap.locator('.puzzle-runtime .sack').evaluate_all("els=>els.every(e=>e.complete&&e.naturalWidth>0)")
  ap.screenshot(path=str(out/'r08-071-recovered.png'))
  print('R08_ART_RECOVERY '+json.dumps({'imagesDecoded':12,'originalFailures':len(failed_sacks),'selectedState':True}),flush=True)
 finally:artctx.close()
 (out/'motion-audit.json').write_text(json.dumps(motion_results,indent=2))
 print('MOTION_AUDIT '+json.dumps(motion_results))
 (out/'performance-audit.json').write_text(json.dumps(performance_results,indent=2))
 print('PERFORMANCE_AUDIT '+json.dumps(performance_results))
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
