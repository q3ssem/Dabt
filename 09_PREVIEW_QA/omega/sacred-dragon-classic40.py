"""40 Classic production routes: direct from verified catalog, real touch Start and Quit."""
import argparse, functools, hashlib, http.server, json, threading
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("root",type=Path);p.add_argument("output",type=Path)
p.add_argument("--browser",default="chromium");p.add_argument("--binary")
a=p.parse_args()
class Quiet(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args): pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=a.root))
threading.Thread(target=s.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{s.server_port}/NEUROGENESIS/index.html"
digest=lambda:hashlib.sha256((a.root/"GENERATION_MANIFEST.json").read_bytes()).hexdigest()
out={"browser":a.browser,"scope":"touch Start/transition/Quit; not victories","gen_start":digest(),"rows":[]}
with sync_playwright() as pw:
  b=getattr(pw,a.browser).launch(**({"executable_path":a.binary} if a.binary else {}))
  out["version"]=b.version
  c=b.new_context(viewport={"width":430,"height":932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion="reduce",service_workers="block")
  page=c.new_page();page.set_default_timeout(22000); page.goto(base+"#family-classic",wait_until="domcontentloaded")
  cards=page.locator("a[data-classic]").evaluate_all("els=>els.map(e=>[e.dataset.classic,e.getAttribute('href')])")
  assert len(cards)==len(set(g for g,_ in cards))==40
  errors=[];bad=[]
  page.on("pageerror",lambda e:errors.append(str(e)))
  page.on("response",lambda r:bad.append(r.status) if r.status>=400 else None)
  for game,href in cards:
    errors.clear();bad.clear();row={"game":game};out["rows"].append(row)
    try:
      assert page.goto(urljoin(base,href),wait_until="domcontentloaded").ok
      page.locator('html[data-classic-ready="'+game+'"]').wait_for()
      f=page.frame_locator("#capsule")
      start=f.locator("#go")
      start.tap()
      start.wait_for(state="hidden")
      f.locator("#quit").tap()
      page.wait_for_url("**#family-classic")
      row["result"]="START_QUIT_PASS"
    except Exception as e:
      row["result"]="NOT_CONFIRMED";row["reason"]=str(e).splitlines()[0]
    finally:
      row["page_errors"]=errors.copy();row["http_errors"]=bad.copy()
      print(game,row["result"],flush=True)
      out["gen_end"]=digest();a.output.write_text(json.dumps(out,ensure_ascii=False,indent=2)+"\n")
  b.close()
