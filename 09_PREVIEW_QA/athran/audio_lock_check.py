"""QA only: sound toggle, B07 named-sound requests, exit cleanup, and the station-25 lock (no bypass)."""
import json,os,sys,pathlib
from playwright.sync_api import sync_playwright
U=os.environ.get('ATHRAN_BASE','http://127.0.0.1:8765')+'/ATHRAN/regenesis/index.html'
OUT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else pathlib.Path('.')
res={};ok=True
with sync_playwright() as p:
  for bn in sys.argv[2:] or ['chromium','webkit']:
    br=getattr(p,bn).launch();pg=br.new_page(viewport={'width':390,'height':844});F=[];E=[];WAV=[]
    pg.on('pageerror',lambda e:E.append(str(e)[:200]));pg.on('response',lambda r:F.append(r.url) if r.status>=400 else None)
    pg.on('request',lambda r:WAV.append(r.url) if r.url.endswith('.wav') else None)
    pg.goto(U);pg.wait_for_timeout(800)
    t=pg.locator('#sound-toggle');r={'default':t.get_attribute('aria-pressed'),'muted0':pg.evaluate('athranPreview.audioLog().length')}
    t.click();r['afterClick']=t.get_attribute('aria-pressed');pg.reload();pg.wait_for_timeout(800);r['afterReload']=pg.locator('#sound-toggle').get_attribute('aria-pressed')
    for sid in ['ml10_20','ml10_21','ml10_22']:
      pg.goto(U+'#station/'+sid);pg.wait_for_timeout(900)
      pg.locator('#runtime button:not([disabled])').first.click();pg.wait_for_timeout(200)
      pg.locator('#close').click();pg.wait_for_timeout(200)
    r['audioLog']=pg.evaluate('athranPreview.audioLog()');r['wavRequests']=WAV[:];r['playingAfterExit']=pg.evaluate("[...document.querySelectorAll('audio')].filter(a=>!a.paused).length")
    r['runtimeEmptyAfterExit']=pg.evaluate("document.querySelector('#runtime').children.length===0")
    # station 25 lock
    pg.goto(U+'#station/ml10_25');pg.wait_for_timeout(900)
    r['lock25']={'playHidden':pg.evaluate("document.querySelector('#play').hidden"),
      'listItem':pg.evaluate("[...document.querySelectorAll('#stations li')].filter(l=>/25/.test(l.textContent)).map(l=>({text:l.textContent.trim().slice(0,80),buttons:l.querySelectorAll('button,a').length}))"),
      'dispatch':pg.evaluate("(()=>{try{return JSON.stringify(athranPreview.dispatch({type:'solve',stationId:'pz_ml10_25'}))}catch(e){return 'REFUSED: '+e.message}})()"),
      'progressHas25':pg.evaluate("JSON.stringify(athranPreview.progress()).includes('ml10_25')"),
      'storageHas25':pg.evaluate("Object.keys(localStorage).filter(k=>k.includes('25'))")}
    pg.screenshot(path=str(OUT/f'lock25_{bn}.png'))
    r['errors']=E;r['failed']=F;res[bn]=r
    good=r['default']=='false' and r['afterClick']=='true' and r['afterReload']=='true' and not WAV and not F and not E and r['playingAfterExit']==0 and r['lock25']['playHidden'] and not r['lock25']['progressHas25'] and len(r['audioLog'])>0
    ok&=good;print(bn,'PASS' if good else 'FAIL',json.dumps(r,ensure_ascii=False)[:900])
    br.close()
(OUT/'audio_lock_results.json').write_text(json.dumps(res,ensure_ascii=False,indent=1))
sys.exit(0 if ok else 1)
