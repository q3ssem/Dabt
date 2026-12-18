"""«تابع» to a later stage from real saved progress: win pz_lock stage 1 (real taps), choose stage 2, type two digits,
back to the library -> card shows «تابع · 2» and 1 completed; close browser; reopen -> same; tap «تابع» -> stage 2 opens
directly in play with the two typed digits restored."""
import sys,json,tempfile,functools,threading,http.server
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,br,out=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
e=f'http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html'
res={'browser':br,'errors':[]}
def digits(pg,code):
  for d in code:pg.locator(f'.puzzle-runtime [data-test=digit{d}]:visible').first.tap();pg.wait_for_timeout(150)
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,br);opt=dict(viewport={'width':430,'height':932},device_scale_factor=2,is_mobile=True,has_touch=True)
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda x:res['errors'].append(str(x)[:200]))
  pg.goto(e+'#library');pg.wait_for_timeout(2500)
  pg.locator('.ml-lib-tab[data-group=multi]').tap();pg.wait_for_timeout(600)
  pg.locator('.ml-lib-card[data-game="pz_lock"] .ml-lib-face').tap();pg.wait_for_timeout(2500)
  pg.locator('.cr-stage-gate .cr-stage-tile[data-num="1"]').tap();pg.wait_for_timeout(900)
  digits(pg,'1574');pg.locator('.puzzle-runtime .lockbutton:visible, #check:visible').first.tap();pg.wait_for_timeout(1500)
  res['stage1_won']=pg.get_by_text('تم حفظ تقدمك').count()>0
  pg.goto(e+'#library');pg.wait_for_timeout(1500);pg.locator('.ml-lib-tab[data-group=multi]').tap();pg.wait_for_timeout(600)
  pg.locator('.ml-lib-card[data-game="pz_lock"] .ml-lib-face').tap();pg.wait_for_timeout(2500)
  t2=pg.locator('.cr-stage-gate .cr-stage-tile[data-num="2"]');res['stage2_unlocked']=t2.is_enabled();t2.tap();pg.wait_for_timeout(900)
  digits(pg,'12');pg.wait_for_timeout(600)
  pg.goto(e+'#library');pg.wait_for_timeout(2000);pg.locator('.ml-lib-tab[data-group=multi]').tap();pg.wait_for_timeout(600)
  card=pg.locator('.ml-lib-card[data-game="pz_lock"]');res['label']=card.locator('.ml-lib-launch').inner_text();res['progress_text']=card.locator('small').inner_text();res['progress_value']=card.locator('progress').evaluate('p=>p.value')
  card.screenshot(path=out+'_card.png');c.close()
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda x:res['errors'].append(str(x)[:200]))
  pg.goto(e+'#library');pg.wait_for_timeout(3000);pg.locator('.ml-lib-tab[data-group=multi]').tap();pg.wait_for_timeout(600)
  card=pg.locator('.ml-lib-card[data-game="pz_lock"]');res['label_after_reopen']=card.locator('.ml-lib-launch').inner_text()
  card.locator('.ml-lib-launch').tap();pg.wait_for_timeout(3000)
  res['opened_into_play']=pg.evaluate("(()=>{const g=document.querySelector('.cr-stage-gate');return !g||g.hidden})()")
  res['digits_restored']=pg.evaluate("""(()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;if(!r)return null;return [...r.querySelectorAll('[data-test=digit1],[data-test=digit2]')].map(b=>b.disabled)})()""")
  pg.screenshot(path=out+'_resumed.png')
  pg.locator('.runtime-stages-back:visible').first.tap();pg.wait_for_timeout(800)
  res['active_tile']=pg.evaluate("document.querySelector('.cr-stage-gate [data-resume=true]')?.dataset.num||null")
  c.close()
res['ok']=res.get('stage1_won') and res.get('stage2_unlocked') and res['label']=='تابع · 2' and res['label_after_reopen']=='تابع · 2' and res['opened_into_play'] and res['active_tile']=='2' and res['digits_restored']==[True,True] and not res['errors']
print(json.dumps(res,ensure_ascii=False))
