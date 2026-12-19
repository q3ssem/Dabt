"""Library search across sections: type in the stages tab, follow the link, confirm the card shows once with the search kept."""
import json,sys,threading,functools,http.server
from playwright.sync_api import sync_playwright
root,vw,vh,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
R={}
with sync_playwright() as p:
  BR=sys.argv[5] if len(sys.argv)>5 else 'chromium';b=getattr(p,BR).launch();pg=b.new_page(viewport={'width':vw,'height':vh},device_scale_factor=2,is_mobile=BR=='chromium',has_touch=True)
  for q,pid in [('ممر الشعاب','pz_xreef'),('الطريق الآمن','pz_zroute')]:
    pg.goto(f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html#library');pg.wait_for_timeout(3000)
    pg.locator('.ml-lib-tab[data-group=multi]').tap();pg.wait_for_timeout(400)
    pg.locator('input.search').fill(q);pg.wait_for_timeout(500)
    r={'in_multi_cards':pg.locator(f'.ml-lib-card[data-game={pid}]').count(),'link':pg.locator('.ml-lib-elsewhere').all_text_contents()}
    pg.screenshot(path=f'{out}_{pid}_1_stages_tab.png')
    if pg.locator('.ml-lib-elsewhere').count():
      pg.locator('.ml-lib-elsewhere').first.tap();pg.wait_for_timeout(500)
      r['after_link_tab']=pg.locator('.ml-lib-tab[aria-selected=true]').get_attribute('data-group');r['search_kept']=pg.locator('input.search').input_value()
      r['cards_total']=pg.locator(f'.ml-lib-card[data-game={pid}]').count()
      pg.screenshot(path=f'{out}_{pid}_2_after_link.png')
      pg.locator(f'.ml-lib-card[data-game={pid}] .ml-lib-face').first.tap();pg.wait_for_timeout(3000);r['opened_runtime']=pg.locator('.puzzle-runtime').count()>0 or pg.locator('.cr-stage-gate').count()>0
    R[pid]=r
  b.close()
print(json.dumps(R,ensure_ascii=False));json.dump(R,open(out+'.json','w'),ensure_ascii=False,indent=1)
