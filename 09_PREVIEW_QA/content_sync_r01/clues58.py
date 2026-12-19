"""P58 clue reading page: open/close with real taps; save untouched; no horizontal overflow; screenshots."""
import json,sys,threading,functools,http.server
from playwright.sync_api import sync_playwright
vw,vh,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
J="""()=>{const r=document.querySelector('.puzzle-runtime');const x=r.shadowRoot||r.querySelector('*').shadowRoot||r;const s=x.querySelector('.ab-stage')||[...r.querySelectorAll('*')].map(e=>e.shadowRoot).find(Boolean).querySelector('.ab-stage');const sh=s.getRootNode();const p=sh.querySelector('#cp-clue-page');return {pageHidden:p.hidden,clues:sh.querySelectorAll('#cp-clue-page .ab-clue-grid span').length,scrollTop:s.scrollTop,overflowX:s.scrollWidth-s.clientWidth,minTouch:Math.min(...[...sh.querySelectorAll('button')].filter(e=>e.getClientRects().length).map(e=>{const b=e.getBoundingClientRect();return Math.min(b.width,b.height)}))}}"""
with sync_playwright() as p:
  BR=sys.argv[5] if len(sys.argv)>5 else 'chromium';b=getattr(p,BR).launch();pg=b.new_page(viewport={'width':vw,'height':vh},device_scale_factor=2,is_mobile=BR=='chromium',has_touch=True)
  pg.goto(f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html#puzzle/pz_pvalve');pg.wait_for_timeout(3500)
  g=pg.locator('.cr-stage-gate .cr-stage-tile')
  if g.count() and g.first.is_visible():g.first.tap();pg.wait_for_timeout(2500)
  q=pg.locator('.puzzle-runtime').locator
  q('.ab-valve[data-valve-index="0"]').first.tap();pg.wait_for_timeout(600)
  key='mindlab6:pz_pvalve';s0=pg.evaluate(f'()=>localStorage.getItem("{key}")');R={'closed':pg.evaluate(J)}
  q('.ab-clue-launch').first.tap();pg.wait_for_timeout(700);R['open']=pg.evaluate(J);pg.screenshot(path=out+'_clues_open.png')
  q('.ab-clue-return').first.tap();pg.wait_for_timeout(600);R['returned']=pg.evaluate(J);pg.screenshot(path=out+'_clues_returned.png')
  R['save_unchanged_by_clue_page']=pg.evaluate(f'()=>localStorage.getItem("{key}")')==s0;b.close()
print(json.dumps(R,ensure_ascii=False));json.dump(R,open(out+'_clues.json','w'),ensure_ascii=False,indent=1)
