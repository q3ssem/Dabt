"""R13 browser gate for ten additional engines. No production saves or win injections."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);url=sys.argv[2]
cases=[
 ("pz_parm","تركيب الأدوات",'[data-test="piece0"]'),
 ("pz_pboss1","اختبار حارس البوابة",'[data-test="door1"]'),
 ("pz_pclock","برج الساعات",'[data-gear="0"]'),
 ("pz_pcrypt","النقش المخفي",'[data-action="cell"][data-r="0"][data-c="0"]'),
 ("pz_pdragon","لغة التنانين",'[data-action="bad"][data-value="-1"]'),
 ("pz_pgarden","قنوات الحديقة",'[data-gate="0"]'),
 ("pz_phall","قاعة الملوك السبعة",'[data-dial="0"]'),
 ("pz_pheart","القلب الأخير",'[data-slot="-3"]'),
 ("pz_pjail","شهادات السجناء",'[data-accuse="0"]'),
 ("pz_plast","تحدي السجين الأخير",'[data-liar="0"]')
]
prefix="mindlab:legacy-rebirth-pilot:r01:"
diag="document.querySelector('#rebirth-overlay iframe')?.contentWindow.pilotDiagnostics()"
def snapshot(pg):return pg.evaluate(diag)
def keys(pg):return pg.evaluate("(p)=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith(p)))",prefix)
def open_case(pg,title):
    pg.locator('#rebirth-entry').click()
    f=pg.frame_locator('#rebirth-overlay iframe')
    f.get_by_role('button',name=title,exact=True).click()
    pg.wait_for_function(diag+"?.host.mounted===true")
    pg.wait_for_function(diag+"?.preload.status==='ready'")
    return f
def observe(pg):
    pg.evaluate("""()=>{
      const w=document.querySelector('#rebirth-overlay iframe').contentWindow;
      const r=w.document.querySelector('.puzzle-runtime').shadowRoot;
      w.r07={added:0,removed:0,srcChanges:0,addedElements:0};
      const count=n=>n.nodeType===1?Number(n.matches('img,svg image'))+n.querySelectorAll('img,svg image').length:0;
      w.r07Observer=new w.MutationObserver(records=>{for(const a of records){
        if(a.type==='attributes'){if(a.target.matches('img,svg image'))w.r07.srcChanges++;continue}
        for(const n of a.addedNodes){w.r07.added+=count(n);if(n.nodeType===1)w.r07.addedElements+=1+n.querySelectorAll('*').length}
        for(const n of a.removedNodes)w.r07.removed+=count(n);
      }});
      w.r07Observer.observe(r,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href']});
    }""")
results=[]
with sync_playwright() as p:
 for name in ('chromium','webkit'):
  b=getattr(p,name).launch()
  for gid,title,selector in cases:
   row={'browser':name,'id':gid,'width':430}
   ctx=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block')
   ctx.add_init_script("if(window===window.top && !localStorage.getItem('dabt:mode'))localStorage.setItem('dabt:mode','main')")
   pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
   try:
    pg.goto(url,wait_until='domcontentloaded')
    pg.locator('#rebirth-entry').wait_for(state='visible')
    old=keys(pg);f=open_case(pg,title)
    start=snapshot(pg)
    assert start['preload']['estimatedBytes']<=12*1024*1024 and start['preload']['count']>0
    row['preload']=start['preload']
    pg.screenshot(path=str(out/(name+'-'+gid+'-initial.png')))
    sound=f.locator('body > header > #sound')
    sound.tap()
    pg.wait_for_function(diag+"?.audio.started>=1")
    pg.wait_for_function(diag+"?.audio.active===false")
    initial_audio=snapshot(pg)['audio']['started']
    observe(pg)
    if gid=='pz_pheart':f.locator('[data-piece="0"]').tap(timeout=10000)
    f.locator(selector).first.tap(timeout=10000)
    pg.wait_for_function("(before)=>JSON.stringify(document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().snapshot)!==before",arg=json.dumps(start['snapshot'],ensure_ascii=False,separators=(',',':')),timeout=5000)
    changed=snapshot(pg)
    assert changed['snapshot']!=start['snapshot'] and changed['status']['save']=='ok'
    pg.wait_for_function("(n)=>document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().audio.started>n",arg=initial_audio,timeout=5000)
    row['first_action_audio']=True
    if gid in ('pz_asong','pz_avsong'):
        pg.wait_for_function(diag+"?.audio.active===false")
        prior=snapshot(pg)['audio']['started']
        f.locator('[data-action^="listen:"]').first.tap(timeout=10000)
        pg.wait_for_function("(n)=>document.querySelector('#rebirth-overlay iframe').contentWindow.pilotDiagnostics().audio.started>n",arg=prior,timeout=5000)
        assert snapshot(pg)['snapshot']==changed['snapshot']
        # Authored playback adds its own highlight only after noteSequence audio starts.
        f.locator('[data-action^="listen:"].playing').first.wait_for(state='visible',timeout=5000)
        assert snapshot(pg)['audio']['active'] is True
        pg.wait_for_function(diag+"?.audio.active===false",timeout=10000)
        f.locator('[data-action^="listen:"].playing').first.wait_for(state='hidden',timeout=5000)
        assert snapshot(pg)['snapshot']==changed['snapshot']
        row['melody_audio_started']=True
        row['melody_highlight_and_completion']=True
    row['motion']=pg.evaluate("document.querySelector('#rebirth-overlay iframe').contentWindow.r07")
    pg.screenshot(path=str(out/(name+'-'+gid+'-changed.png')))
    pg.locator('#rebirth-close').click()
    assert keys(pg)==old and pg.locator('#rebirth-overlay iframe').count()==0
    f=open_case(pg,title)
    assert snapshot(pg)['snapshot']==changed['snapshot']
    f.locator('body > header > #close').click()
    released=snapshot(pg)
    assert released['host']['resources']['total']==0 and released['preload']['retained']==0
    pg.locator('#rebirth-close').click()
    row['functional']='PASS'
    row['motion_gate']='REVIEW' if row['motion']['added'] or row['motion']['removed'] else 'NO_IMAGE_NODE_CHURN_IN_ONE_ACTION'
   except Exception as e:
    row['functional']='FAIL';row['error']=str(e)
    try:pg.screenshot(path=str(out/(name+'-'+gid+'-failure.png')))
    except Exception:pass
   finally:
    row['page_errors']=errors
    results.append(row);ctx.close()
    (out/'batch50-browser-results.json').write_text(json.dumps({'cases':results,'scope':'one valid action per additional engine; not full solution or 50-move certification','iphone':'NOT_RUN'},ensure_ascii=False,indent=2))
  b.close()
assert len(results)==20 and all(x['functional']=='PASS' and not x['page_errors'] for x in results),[(r['id'],r['browser'],r.get('error')) for r in results if r['functional']!='PASS']
print("R13 functional smoke: 20/20. Image churn is diagnostic, not approved for expansion.")
