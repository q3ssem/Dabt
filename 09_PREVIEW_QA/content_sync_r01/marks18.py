"""P18 grass marks: visual only, own key, survives close/reopen, cleared by reset, does not change the game save or win."""
import json,tempfile,threading,functools,http.server,sys
from playwright.sync_api import sync_playwright
vw,vh,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
MK='mindlab6:pz_tent:marks:deep-01';GK='mindlab6:pz_tent';sol=[0,11,14,17,28,30,32,34,44,48,55,59,61]
R={};LS='()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))'
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  ctx=lambda:p.chromium.launch_persistent_context(prof,viewport={'width':vw,'height':vh},device_scale_factor=2,is_mobile=True,has_touch=True)
  def open_():
    c=ctx();pg=c.pages[0];pg.goto(base+'#puzzle/pz_tent');pg.wait_for_timeout(3500);return c,pg,pg.locator('.puzzle-runtime').locator
  c,pg,q=open_();pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  q('.cell[data-cell="0"]').first.tap();pg.wait_for_timeout(500)          # one real tent
  g0=pg.evaluate(LS).get(GK)
  q('.modes button[data-mode="grass"]').first.tap();q('.cell[data-cell="1"]').first.tap();q('.cell[data-cell="2"]').first.tap();pg.wait_for_timeout(400)
  q('.cell[data-cell="0"]').first.tap();pg.wait_for_timeout(300)          # grass mode on a tent: ignored
  ls=pg.evaluate(LS);R['marks_saved']=ls.get(MK);R['game_save_unchanged_by_marks']=ls.get(GK)==g0
  R['grass_class']=pg.evaluate("()=>{const r=document.querySelector('.puzzle-runtime');const x=r.shadowRoot||r;return [...x.querySelectorAll('.cell.grass')].map(e=>e.dataset.cell)}")
  pg.screenshot(path=out+'_marked.png');c.close()
  c,pg,q=open_();ls=pg.evaluate(LS);R['reopen_marks']=ls.get(MK);R['reopen_game_save_equal']=ls.get(GK)==g0
  R['reopen_grass_class']=pg.evaluate("()=>{const r=document.querySelector('.puzzle-runtime');const x=r.shadowRoot||r;return [...x.querySelectorAll('.cell.grass')].map(e=>e.dataset.cell)}")
  pg.screenshot(path=out+'_reopened.png')
  # win with marks present (marks must not affect the rule)
  q('.modes button[data-mode="tent"]').first.tap()
  for i in sol[1:]:q(f'.cell[data-cell="{i}"]').first.tap();pg.wait_for_timeout(200)
  pg.wait_for_timeout(1500);R['win_with_marks']=pg.get_by_text('تم حفظ تقدمك').count()>0;pg.screenshot(path=out+'_win.png')
  R['marks_after_win']=pg.evaluate(LS).get(MK);c.close()
  # reset clears marks (fresh profile path: place marks, then reset)
  c,pg,q=open_()
  for b in pg.get_by_text('متابعة اللعب').all()[:1]:b.tap();pg.wait_for_timeout(500)
  q('#reset').first.tap();pg.wait_for_timeout(800);R['after_reset_marks']=pg.evaluate(LS).get(MK);c.close()
json.dump(R,open(out+'.json','w'),ensure_ascii=False,indent=1);print(json.dumps(R,ensure_ascii=False))
