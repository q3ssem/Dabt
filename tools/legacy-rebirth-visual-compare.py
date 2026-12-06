"""Compare actual old shell puzzle views with verified optimized pilot views.
This is a visual QA comparison, not a claim that both variants share rules."""
import sys, json, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'qa/browser'))
from player_openings import dismiss_opening, close_transition
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
url=sys.argv[2].rstrip('/')
cases=[('pz_pvalve','صمامات الأعماق','[data-valve="0"]'),('pz_abridge','جسور الضباب','[data-node="1"]'),('pz_aport','ميناء ما وراء المد','#hours button')]
results=[]
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch()
  for gid,title,selector in cases:
   ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block')
   await ctx.add_init_script("if(window===window.top && !localStorage.getItem('dabt:mode'))localStorage.setItem('dabt:mode','main')")
   pg=await ctx.new_page()
   await pg.goto(url+'/index.html',wait_until='domcontentloaded')
   await pg.evaluate("async()=>await window.mindlabPlayLayers.start()")
   await pg.wait_for_function("window.mindlabPlayLayers.ready===true")
   await pg.evaluate("(id)=>startRun([id])",gid)
   await pg.wait_for_timeout(300)
   go=pg.locator('#stage #go')
   if await go.count() and await go.is_visible():await go.click()
   await dismiss_opening(pg,wait=1000)
   await close_transition(pg)
   await pg.locator('#pzb').wait_for(state='visible',timeout=20000)
   await pg.wait_for_timeout(300)
   old=await pg.evaluate("""()=>{const b=document.querySelector('#pzb');return {title:document.querySelector('#pt')?.textContent,controls:b.querySelectorAll('button,[role=button],input').length,images:b.querySelectorAll('img').length,elementCount:b.querySelectorAll('*').length}}""")
   assert old['elementCount']>0
   await pg.screenshot(path=str(out/(gid+'-legacy.png')))
   await pg.goto(url+'/legacy-rebirth-preview.html',wait_until='domcontentloaded')
   await pg.locator('#rebirth-entry').click()
   frame=pg.frame_locator('#rebirth-overlay iframe')
   await frame.get_by_role('button',name=title,exact=True).click()
   await frame.locator(selector).first.wait_for(state='visible')
   await pg.wait_for_function("document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics?.().preload.status==='ready'")
   await pg.screenshot(path=str(out/(gid+'-optimized.png')))
   modern=await pg.evaluate("""()=>{const w=document.querySelector('#rebirth-overlay iframe').contentWindow;const b=w.document.querySelector('.puzzle-runtime').shadowRoot;return {preload:w.pilotDiagnostics().preload,controls:b.querySelectorAll('button,[role=button],input').length,images:b.querySelectorAll('img').length,elementCount:b.querySelectorAll('*').length}}""")
   await pg.locator('#rebirth-close').click()
   assert await pg.locator('#rebirth-overlay iframe').count()==0
   results.append({'id':gid,'legacy':old,'optimized':modern,'return':True})
   (out/'old-new-comparison.json').write_text(json.dumps({'cases':results,'scope':'actual screenshots; mechanics differ; no speed comparison','iphone':'NOT_RUN'},ensure_ascii=False,indent=2))
   await ctx.close()
  await b.close()
 assert len(results)==3
asyncio.run(main())
