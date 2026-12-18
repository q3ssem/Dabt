"""Sample an <img> src during a confirmed transition: --upto N taps then tap the last and sample selector src."""
import argparse,json,os,tempfile,threading,functools,http.server
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();[ap.add_argument('--'+k) for k in ['root','puzzle','moves','sel','out']];a=ap.parse_args()
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=a.root));threading.Thread(target=srv.serve_forever,daemon=True).start()
entry=f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html#puzzle/'+a.puzzle;mv=json.loads(a.moves)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
  pg.goto(entry);pg.wait_for_timeout(3000);q=pg.locator('.puzzle-runtime').locator
  for m in mv[:-1]:q(m).first.tap();pg.wait_for_timeout(300)
  pg.evaluate('''(sel)=>{window.__s=[];const root=document.querySelector('.puzzle-runtime');const t0=performance.now();const tick=()=>{const r=root.shadowRoot||root;const im=r.querySelector(sel)||document.querySelector('.puzzle-runtime '+sel);window.__s.push([Math.round(performance.now()-t0),im&&im.src.split('/').pop()]);if(performance.now()-t0<600)requestAnimationFrame(tick)};requestAnimationFrame(tick)}''',a.sel)
  q(mv[-1]).first.tap();pg.wait_for_timeout(120);pg.screenshot(path=a.out+'_mid.png');pg.wait_for_timeout(700)
  s=pg.evaluate('window.__s');u=[];[u.append(x[1]) for x in s if not u or u[-1]!=x[1]];print(json.dumps({'distinct_frames':u,'samples':len(s)}))
  json.dump({'distinct_frames':u},open(a.out+'.json','w'));b.close()
