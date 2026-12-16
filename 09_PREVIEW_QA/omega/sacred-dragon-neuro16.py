"""Real catalog taps, round starts and cognitive holds. No seeded answer or storage injection."""
import argparse, functools, json, os, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('root');p.add_argument('output');p.add_argument('--browser',default='chromium');p.add_argument('--binary');p.add_argument('--only',nargs='*')
a=p.parse_args()
class H(SimpleHTTPRequestHandler):
  def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=a.root)) as s:
  threading.Thread(target=s.serve_forever,daemon=True).start()
  base=f'http://127.0.0.1:{s.server_port}'
  out=[]
  with sync_playwright() as pw:
    options={} if not a.binary else {'executable_path':a.binary}
    b=getattr(pw,a.browser).launch(**options)
    c=b.new_context(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block')
    g=c.new_page();g.set_default_timeout(25000)
    errors=[];failed=[]
    g.on('pageerror',lambda e:errors.append(str(e)))
    g.on('response',lambda r:failed.append([r.status,r.url.split('?',1)[0].split(base)[-1]]) if r.status>=400 else None)
    g.goto(base+'/NEUROGENESIS/index.html',wait_until='domcontentloaded')
    ids=g.locator('[data-game^=NG]').evaluate_all('cards=>cards.map(x=>x.dataset.game)')
    assert len(set(ids))==16
    for i in range(16):
      if a.only and ids[i] not in a.only: continue
      errors.clear();failed.clear()
      row={'index':i}
      try:
        assert g.goto(base+'/NEUROGENESIS/index.html',wait_until='domcontentloaded').ok
        cards=g.locator('[data-game^=NG]'); assert cards.count()==16
        card=cards.nth(i);gid=card.get_attribute('data-game');row['game']=gid
        if a.only and gid not in a.only: continue
        if card.get_attribute('data-hold')=='cognitive':
          assert gid in {'NG21','NG23'}
          assert card.get_attribute('aria-disabled')=='true' and card.get_attribute('href') is None
          g.goto(base+'/NEUROGENESIS/R04/index.html?game='+gid,wait_until='domcontentloaded')
          g.get_by_text('هذه اللعبة قيد المراجعة.', exact=False).wait_for()
          assert g.locator('#round [data-action=cover-start]').count()==0
          g.locator('#start').tap()
          assert g.locator('#game').input_value()==''
          assert g.locator('#round').inner_text()==''
          row['result']='HOLD_ENFORCED'
        else:
          assert gid not in {'NG21','NG23'}
          card.tap()
          g.wait_for_url('**?game='+gid)
          sel=g.locator('#game'); assert sel.input_value()==gid
          start=g.locator('#round [data-action=cover-start]')
          start.wait_for()
          start.tap()
          start.wait_for(state='detached')
          content=g.locator('#round')
          g.wait_for_function("document.querySelector('#round').childElementCount>0")
          row['round_text']=content.inner_text()[:160]
          row['controls']=content.locator('button:enabled').count()
          row['result']='ROUND_STARTED'
      except Exception as e:
        row['result']='FAIL';row['reason']=str(e).splitlines()[0]
        row['url']=g.url.split(base)[-1]
      finally:
        if 'result' in row:
          row.update(errors=errors.copy(),http_failures=failed.copy());out.append(row);print(row,flush=True)
          Path(a.output).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    c.close();b.close()
  Path(a.output).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
