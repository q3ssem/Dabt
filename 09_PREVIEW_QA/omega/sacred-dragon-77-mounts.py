"""Online smoke: 77 canonical production routes using one browser/tab and genuine stage touch."""
import argparse, functools, hashlib, http.server, json, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("root",type=Path);p.add_argument("output",type=Path)
p.add_argument("--browser",default="chromium");p.add_argument("--binary")
p.add_argument("--only",nargs="*")
a=p.parse_args()
games=[g["game"] for g in json.loads((a.root/"03_APPLICATION/experience/runtime.json").read_text())["games"] if g["kind"]=="puzzle"]
assert len(set(games))==77
if a.only: games=[g for g in games if g in a.only]
class Quiet(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args): pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=a.root))
threading.Thread(target=s.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{s.server_port}/03_APPLICATION/index.html"
digest=lambda:hashlib.sha256((a.root/"GENERATION_MANIFEST.json").read_bytes()).hexdigest()
result={'scope':'online mounts; no win or gameplay-solution claim','browser':a.browser,'gen_start':digest(),'rows':[]}
with sync_playwright() as pw:
  b=getattr(pw,a.browser).launch(**({"executable_path":a.binary} if a.binary else {}))
  result["version"]=b.version
  c=b.new_context(viewport={"width":430,"height":932},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion="reduce",service_workers="block")
  page=c.new_page();page.set_default_timeout(16000); page.goto(base+"#library",wait_until="domcontentloaded")
  faults=[];http=[];page.on("pageerror",lambda e:faults.append(str(e)));page.on("response",lambda r:http.append([r.status,r.url.split("?")[0].split("/")[3:]]) if r.status>=400 else None)
  page.locator('main#screen[data-cr-page=library]').wait_for()
  for i,g in enumerate(games):
    start=time.monotonic();faults.clear();http.clear();row={"game":g};result["rows"].append(row)
    try:
      page.evaluate("id=>location.hash='#puzzle/'+id",g)
      target=page.locator(".cr-open-recovery,.cr-stage-tile:enabled,.runtime-mount:not(.cr-preparing) .puzzle-runtime").first
      target.wait_for()
      tile=page.locator(".cr-stage-tile:enabled").first
      if tile.is_visible(): tile.tap()
      if page.locator(".cr-open-recovery").is_visible():
        raise RuntimeError(page.locator(".cr-open-recovery").inner_text())
      page.locator(".runtime-mount:not(.cr-preparing) .puzzle-runtime").first.wait_for()
      row["result"]="MOUNT_PASS"
    except Exception as e:
      row["result"]="NOT_CONFIRMED";row["reason"]=str(e).splitlines()[0]
    finally:
      row["ms"]=round((time.monotonic()-start)*1000);row["page_errors"]=faults.copy();row["http_errors"]=http.copy()
      print(g,row["result"],row["ms"],flush=True)
      result["gen_end"]=digest();a.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
      page.evaluate("location.hash='#library'")
      page.wait_for_function("!document.querySelector('.puzzle-runtime')")
  b.close()
