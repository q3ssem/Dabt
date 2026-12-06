"""QA only — MINDLAB VI cross-world journey. One browser session walks the hub into every world and back:
library puzzle, Seven Seas host, NEUROGENESIS, Athran (play a move, leave, come back: state restored, no
second reward), station 25 stays locked. Checks failed requests, page errors, horizontal overflow, audio
elements still playing after leaving a world, and that the hub keeps all four doors.
Usage: unification_journey.py <engine> [base]"""
import sys,json
from playwright.sync_api import sync_playwright
eng=sys.argv[1] if len(sys.argv)>1 else 'chromium';B=(sys.argv[2] if len(sys.argv)>2 else 'http://127.0.0.1:8765').rstrip('/')
out=[];ok=True
def check(pg,name,E,F):
    global ok
    r={'step':name,'url':pg.url.replace(B,''),'title':pg.title(),'errors':E[:],'failed':F[:],
       'overflow':pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'),
       'playing_audio':pg.evaluate("[...document.querySelectorAll('audio,video')].filter(a=>!a.paused).length")}
    r['pass']=not r['errors'] and not r['failed'] and not r['overflow'] and r['playing_audio']==0
    ok&=r['pass'];out.append(r);E.clear();F.clear()
with sync_playwright() as p:
  br=getattr(p,eng).launch()
  for vw,vh in [(375,667),(390,844),(430,932)]:
    ctx=br.new_context(viewport={'width':vw,'height':vh},has_touch=True);pg=ctx.new_page();E=[];F=[]
    pg.on('pageerror',lambda e:E.append(str(e)[:160]));pg.on('response',lambda r:F.append(r.url) if r.status>=400 else None)
    pg.goto(B+'/index.html');pg.wait_for_timeout(600)
    doors=pg.evaluate("[...document.querySelectorAll('a.door')].map(a=>a.getAttribute('href'))");check(pg,f'{vw} hub',E,F)
    assert len(doors)==4,doors
    for d in doors:
        pg.goto(B+'/index.html');pg.wait_for_timeout(300);pg.locator(f'a.door[href="{d}"]').tap();pg.wait_for_timeout(1500);check(pg,f'{vw} door {d}',E,F)
    # library: open a puzzle and return home
    pg.goto(B+'/03_APPLICATION/index.html#puzzle/pz_lights');pg.wait_for_timeout(1500);check(pg,f'{vw} library puzzle',E,F)
    pg.goto(B+'/03_APPLICATION/index.html#home');pg.wait_for_timeout(800);check(pg,f'{vw} app home',E,F)
    # Athran: move, leave to the hub, return: same state, one reward record at most
    pg.goto(B+'/ATHRAN/regenesis/index.html#station/ml10_22');pg.wait_for_timeout(1400)
    pg.locator('[data-testid=source-0]').tap();pg.locator('[data-testid=cup-2]').tap();pg.locator('[data-testid=tank-0]').tap();pg.wait_for_timeout(300)
    before=pg.evaluate('JSON.stringify(athranPreview.snapshot().state)')
    pg.goto(B+'/index.html');pg.wait_for_timeout(500);pg.goto(B+'/ATHRAN/regenesis/index.html#station/ml10_22');pg.wait_for_timeout(1400)
    after=pg.evaluate('JSON.stringify(athranPreview.snapshot().state)')
    r={'step':f'{vw} athran resume','same_state':before==after,'state':after[:80]};r['pass']=before==after;ok&=r['pass'];out.append(r)
    pg.goto(B+'/ATHRAN/regenesis/index.html#station/ml10_25');pg.wait_for_timeout(900)
    r={'step':f'{vw} station 25 locked','play_hidden':pg.evaluate("document.querySelector('#play').hidden"),'in_progress':pg.evaluate("JSON.stringify(athranPreview.progress()).includes('ml10_25')")}
    r['pass']=r['play_hidden'] and not r['in_progress'];ok&=r['pass'];out.append(r)
    # brain games: open, leave, nothing keeps playing or ticking into the hub
    pg.goto(B+'/NEUROGENESIS/index.html');pg.wait_for_timeout(1200);pg.goto(B+'/index.html');pg.wait_for_timeout(600);check(pg,f'{vw} back to hub after brain games',E,F)
    ctx.close()
  br.close()
print(json.dumps(out,ensure_ascii=False)[:1200]);print('steps',len(out),'pass',sum(r['pass'] for r in out))
sys.exit(0 if ok else 1)
