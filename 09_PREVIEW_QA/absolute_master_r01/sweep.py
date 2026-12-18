"""Unified R01 card sweep: every library card by real tap -> correct game opens (id/route/title), no duplicates;
real moves -> save written; offline download (library+brain) -> close -> reopen online and offline -> save intact, game mounts."""
import sys,json,time,tempfile,functools,threading,http.server
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,br,out=sys.argv[1:4]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/';entry=base+'03_APPLICATION/index.html'
MSG='''({group,type})=>new Promise((resolve,reject)=>{const c=new MessageChannel(),t=setTimeout(()=>reject(Error('worker timeout')),120000);c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data)};navigator.serviceWorker.controller.postMessage({type,group,mode:'fast'},[c.port2])})'''
res={'browser':br,'cards':{},'errors':[],'offline':{}}
def log(*a):print(*a,flush=True)
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,br);opt=dict(viewport={'width':430,'height':932},device_scale_factor=2,is_mobile=True,has_touch=True)
  def ctx(off=False):
    c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page()
    pg.on('pageerror',lambda e:res['errors'].append((pg.url[-60:],str(e)[:160])))
    if off and br=='chromium':c.set_offline(True)
    return c,pg
  c,pg=ctx();pg.goto(entry);pg.wait_for_function('!!navigator.serviceWorker.controller',timeout=90000)
  pg.goto(entry+'#library');pg.wait_for_timeout(2500)
  cards={}
  for g in ['multi','single','brain']:
    pg.locator(f'.ml-lib-tab[data-group={g}]').tap();pg.wait_for_timeout(1500)
    for x in pg.evaluate("[...document.querySelectorAll('.ml-lib-list .ml-lib-card')].map(c=>({id:c.dataset.game,title:c.querySelector('h3').textContent,href:c.getAttribute('href')}))"):
      cards.setdefault(x['id'],[]).append(dict(x,group=g))
  res['dupes']=[k for k,v in cards.items() if len(v)>1];log('cards',len(cards),'dupes',res['dupes'])
  EXCLUDED={'pz_alight':'P06 OWNER_PROTECTED — excluded from play/save by owner (18-12 18:50)'}
  for cid,(card,*_) in cards.items():
    g=card['group'];r={'group':g,'title':card['title']};e0=len(res['errors'])
    if cid in EXCLUDED:r.update(excluded=EXCLUDED[cid],open_ok=None);res['cards'][cid]=r;continue
    try:
      pg.goto(entry+'#library');pg.wait_for_timeout(900)
      pg.locator(f'.ml-lib-tab[data-group={g}]').tap();pg.wait_for_timeout(700 if g!='brain' else 1500)
      face=pg.locator(f'.ml-lib-card[data-game="{cid}"] .ml-lib-face').first;face.scroll_into_view_if_needed();face.tap()
      try:pg.wait_for_function("()=>!!document.querySelector('.puzzle-runtime')||/game=/.test(location.href)",timeout=10000)
      except Exception:pass
      pg.wait_for_timeout(1800)
      if g=='brain':
        r['url_ok']=(f'game={cid}' in pg.url);pg.wait_for_timeout(800);r['page_has_title']=any(card['title'] in (f.evaluate("document.body?document.body.innerText:''") or '') for f in pg.frames)
        r['open_ok']=r['url_ok'] and r['page_has_title']
      else:
        r['route_ok']=pg.url.endswith('#puzzle/'+cid)
        r['mounted']=pg.locator('.puzzle-runtime').count()>0
        r['uxe']=pg.evaluate("document.querySelector('#screen')?.dataset.uxe||null")
        r['title_ok']=pg.evaluate("([id,t])=>{const r=document.querySelector('.puzzle-runtime');return !!r&&(r.dataset.uxe===id||(r.shadowRoot?.textContent||'').includes(t))}",[cid,card['title']])
        gate=pg.locator('.cr-stage-gate .cr-stage-tile:not(:disabled)')
        if gate.count() and gate.first.is_visible():r['stages_shown']=pg.locator('.cr-stage-gate .cr-stage-tile').count();gate.first.tap();pg.wait_for_timeout(900)
        for i in range(4):
          bs=pg.locator('.puzzle-runtime button:visible:enabled')
          if bs.count():
            try:bs.nth(min(i,bs.count()-1)).tap(timeout=2500)
            except Exception:pass
          pg.wait_for_timeout(300)
        pg.wait_for_timeout(500)
        r['save']=pg.evaluate(f"localStorage.getItem('mindlab6:{cid}')")
        r['saved']=bool(r['save'])
        r['open_ok']=r['route_ok'] and r['mounted'] and r['title_ok']
    except Exception as ex:r['exception']=str(ex)[:200];r['open_ok']=False
    r['errors']=res['errors'][e0:];res['cards'][cid]=r
  log('opened',sum(1 for v in res['cards'].values() if v.get('open_ok')),'of',len(res['cards']))
  for gname in ['library','brain']:
    for n in range(500):
      b=pg.evaluate(MSG,{'group':gname,'type':'library-offline-batch'})
      if b['status']=='busy':pg.wait_for_timeout(150);continue
      if b['status']!='ok' or b.get('complete'):break
    st=pg.evaluate(MSG,{'group':gname,'type':'library-offline-status'});res['offline'][gname]=[st['readyFiles'],st['totalFiles'],st['complete']]
  log('offline',res['offline']);c.close()
  for mode in ['online','offline']:
    if mode=='offline':srv.shutdown()
    c,pg=ctx(mode=='offline')
    for cid,r in res['cards'].items():
      if r.get('excluded'):continue
      try:
        if r['group']=='brain':
          pg.goto(r_href if (r_href:=cards[cid][0]['href']) else base,timeout=20000);pg.wait_for_timeout(1800);r[f'reopen_{mode}']=any(cards[cid][0]['title'] in (f.evaluate("document.body?document.body.innerText:''") or '') for f in pg.frames)
        else:
          pg.goto(entry+'#puzzle/'+cid,timeout=20000)
          try:pg.wait_for_function("()=>!!document.querySelector('.puzzle-runtime')||/غير مكتملة|غير متاح/.test(document.body.innerText)",timeout=10000)
          except Exception:pass
          pg.wait_for_timeout(400)
          ok=pg.locator('.puzzle-runtime').count()>0 and 'غير مكتملة' not in pg.evaluate("document.body.innerText")
          kept=(pg.evaluate(f"localStorage.getItem('mindlab6:{cid}')")==r['save']) if r.get('saved') else None
          r[f'reopen_{mode}']=ok;r[f'save_kept_{mode}']=kept
      except Exception as ex:r[f'reopen_{mode}']=False;r[f'reopen_{mode}_err']=str(ex)[:120]
    log(mode,'reopened',sum(1 for v in res['cards'].values() if v.get(f'reopen_{mode}')));c.close()
for r in res['cards'].values():r.pop('save',None)
json.dump(res,open(out,'w'),ensure_ascii=False,indent=1);log('DONE')
