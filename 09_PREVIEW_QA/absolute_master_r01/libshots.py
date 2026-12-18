import sys,functools,threading,http.server,json
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,out=sys.argv[1:3]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
e=f'http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html#library'
res={}
with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h in [(430,932),(375,667)]:
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);errs=[];pg.on('pageerror',lambda x:errs.append(str(x)[:200]))
    pg.goto(e);pg.wait_for_timeout(3000)
    for g in ['multi','single','brain']:
      pg.locator(f'.ml-lib-tab[data-group={g}]').click();pg.wait_for_timeout(1200)
      info=pg.evaluate("""()=>{const L=document.querySelector('.ml-lib-list');const cards=[...L.querySelectorAll('.ml-lib-card')];
        const cols=new Set(cards.slice(0,6).map(c=>Math.round(c.getBoundingClientRect().left))).size;
        const clip=cards.filter(c=>{const h=c.querySelector('h3');return h&&(h.scrollWidth>h.clientWidth+1)}).map(c=>c.dataset.game);
        const over=cards.filter(c=>c.getBoundingClientRect().right>innerWidth+1||c.getBoundingClientRect().left<-1).map(c=>c.dataset.game);
        const ids=cards.map(c=>c.dataset.game);return {count:cards.length,cols,clipped:clip,overflow:over,dupes:ids.length-new Set(ids).size,brokenImg:[...L.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth===0).length,tab:document.querySelector('.ml-lib-tab[data-group='+document.querySelector('.ml-lib-list').classList[1]+'] .ml-lib-count').textContent}}""")
      res[f'{w}_{g}']=info;pg.screenshot(path=f'{out}_{w}_{g}.png')
    res[f'{w}_errors']=errs;pg.close()
print(json.dumps(res,ensure_ascii=False,indent=0))
