import sys,functools,threading,http.server,json
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,br,out=sys.argv[1:4]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
e=f'http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html'
r={'browser':br,'errors':[]}
with sync_playwright() as p:
  b=getattr(p,br).launch(args=['--autoplay-policy=no-user-gesture-required'] if br=='chromium' else []);pg=b.new_page(viewport={'width':430,'height':932},has_touch=True)
  pg.on('pageerror',lambda x:r['errors'].append(str(x)[:200]))
  pg.add_init_script("""(()=>{window.__src=[];const P=HTMLMediaElement.prototype,pl=P.play,pa=P.pause;P.play=function(){window.__src.push('play:'+(this.src||'').slice(0,22)+':'+this.muted+':'+this.volume);return pl.call(this)};P.pause=function(){window.__src.push('pause');return pa.call(this)}})()""")
  pg.goto(e+'#puzzle/pz_asong');pg.wait_for_timeout(2500)
  g=pg.locator('.cr-stage-gate .cr-stage-tile').first
  if g.count() and g.is_visible():g.tap();pg.wait_for_timeout(1200)
  q=pg.locator('.puzzle-runtime').locator
  q('[data-action="listen:0:0"]').tap();pg.wait_for_timeout(350);r['playing_cue']=pg.locator('.note-playing').count()>0;r['play_log']=pg.evaluate('__src.slice()')
  pg.wait_for_timeout(1500);n0=pg.evaluate('__src.length')
  pg.locator('[data-audio-toggle]:visible').first.tap();pg.wait_for_timeout(300);r['mute_pressed']=pg.locator('[data-audio-toggle]:visible').first.get_attribute('aria-pressed')
  q('[data-action="listen:0:1"]').tap();pg.wait_for_timeout(1300);r['log_while_muted']=pg.evaluate('__src.slice(%d)'%n0)
  pg.locator('[data-audio-toggle]:visible').first.tap();pg.wait_for_timeout(300)
  q('[data-action="listen:0:2"]').tap();pg.wait_for_timeout(250);n1=pg.evaluate('__src')
  pg.locator('button:has-text("المكتبة"):visible, a:has-text("المكتبة"):visible').first.tap();pg.wait_for_timeout(1500);r['after_cancel_log_tail']=pg.evaluate('__src.slice(-6)');r['cancel_left_route']='#puzzle' not in pg.url
  pg.screenshot(path=out)
print(json.dumps(r,ensure_ascii=False))
