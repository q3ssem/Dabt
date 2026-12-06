"""Native VI shell only. Synthetic browser contexts; never read owner storage."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);base=sys.argv[2]
ids=json.loads((out/"selected-ids.json").read_text())
report=json.loads((out/"vi-compatibility.json").read_text())
# Also open every affected public nonselected package. Hidden IDs are never opened.
# Public ID list is obtained from the unchanged VI route file.
results=[]
with sync_playwright() as p:
 for name in ("chromium","webkit"):
  b=getattr(p,name).launch()
  ctx=b.new_context(viewport={"width":430,"height":932},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers="block")
  pg=ctx.new_page();errors=[];warnings=[]
  pg.on("pageerror",lambda e:errors.append(str(e)))
  pg.on("console",lambda m:warnings.append(m.text) if "puzzle open failed" in m.text else None)
  pg.goto(base,wait_until="domcontentloaded")
  routes=pg.evaluate("async()=>await(await fetch('./content/routes.json')).json()")
  public={r["id"] for r in routes["puzzles"] if r["visibility"]=="normal"}
  assert set(ids)<=public
  all_ids=sorted(set(ids)|(set(report["outside_selected_packages"])&public))
  for gid in all_ids:
   row={"browser":name,"id":gid,"selected":gid in ids}
   errors.clear();warnings.clear()
   try:
    pg.goto(base+"#puzzle/"+gid,wait_until="domcontentloaded")
    pg.wait_for_function("()=>{let r=document.querySelector('.runtime-mount .puzzle-runtime');return !!r?.shadowRoot?.querySelector('button')}",timeout=25000)
    pg.wait_for_timeout(150)
    assert not errors and not warnings,(errors,warnings)
    row["status"]="PASS"
    if gid in ("pz_pvalve","pz_acity","pz_tan","pz_lock"):pg.screenshot(path=str(out/(name+"-"+gid+".png")))
    pg.locator(".runtime-bar").get_by_role("button",name="المكتبة",exact=True).click()
    pg.locator(".runtime-mount").wait_for(state="detached")
   except Exception as e:
    row["status"]="FAIL";row["error"]=str(e);row["warnings"]=warnings[:];row["page_errors"]=errors[:]
   results.append(row)
   (out/"native-mount-results.json").write_text(json.dumps(results,indent=2,ensure_ascii=False))
  ctx.close();b.close()
assert all(r["status"]=="PASS" for r in results),[(r["browser"],r["id"],r.get("error"),r.get("warnings")) for r in results if r["status"]!="PASS"]
assert sum(r["selected"] for r in results)==80
print("Native VI shell verified import / mount:",len(results),"cases passed.")
