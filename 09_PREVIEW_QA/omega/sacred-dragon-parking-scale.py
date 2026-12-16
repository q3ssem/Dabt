"""Measure real touch-to-car tracking in the production Parking puzzle.
Usage: python sacred-dragon-parking-scale.py REPO CHROMIUM_PATH OUTPUT.json
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import subprocess
import sys
import threading
from playwright.sync_api import sync_playwright

repo, executable, output = map(lambda p: Path(p).resolve(), sys.argv[1:])
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=repo))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/03_APPLICATION/index.html#puzzle/pz_rush"
result = dict(head=subprocess.check_output(["git", "-C", str(repo), "rev-parse", "HEAD"], text=True).strip(),
              rows=[], errors=[])
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=str(executable))
    for w,h in [(430,932),(390,844),(375,667)]:
        ctx = b.new_context(viewport=dict(width=w,height=h), is_mobile=True, has_touch=True,
                            device_scale_factor=3, reduced_motion="reduce")
        page = ctx.new_page()
        page.set_default_timeout(24000)
        page.on("pageerror",lambda e:result["errors"].append(str(e)))
        assert page.goto(url,wait_until="domcontentloaded").status == 200
        page.locator(".cr-stage-tile:enabled").first.tap()
        shell = page.locator(".puzzle-runtime .rush")
        shell.wait_for()
        cars = shell.locator("button.car[data-car]")
        grid = shell.locator(".grid")
        moves = shell.locator(".moves")
        grid.scroll_into_view_if_needed()
        unit = grid.bounding_box()["width"] / 6
        scale = float(page.locator("#screen").evaluate("e=>getComputedStyle(e).getPropertyValue('--runtime-scale')"))
        cd = ctx.new_cdp_session(page)
        def event(typ, x=None, y=None):
            cd.send("Input.dispatchTouchEvent", dict(type="touch"+typ, touchPoints=[] if x is None else [dict(x=x,y=y)]))
        observed = []
        for i in range(1, cars.count()):
            car = cars.nth(i)
            r = car.bounding_box()
            axis = "x" if r["width"] > r["height"] else "y"
            x0, y0 = round(r["x"]+r["width"]/2), round(r["y"]+r["height"]/2)
            for sign in (-1,1):
                distance = round(unit * 0.80) * sign
                dx, dy = (distance,0) if axis == "x" else (0,distance)
                event("Start",x0,y0)
                event("Move",x0+dx,y0+dy)
                car.evaluate("e=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))")
                during = car.bounding_box()[axis] - r[axis]
                if abs(during) > 10:
                    event("End")
                    released = car.bounding_box()[axis] - r[axis]
                    observed = [dict(index=i,axis=axis,expectedTracking=distance,actualTracking=round(during,2),
                                     expectedRelease=round(unit*sign,2),actualRelease=round(released,2),
                                     trackingPassed=abs(during-distance)<=1.3,releasePassed=abs(released-unit*sign)<=1.3,
                                     moveCommitted=moves.text_content().endswith("1"))]
                    break
                event("Cancel")
            if observed: break
        assert observed, "No movable car found"
        row=dict(viewport=[w,h],zoom=scale,unit=round(unit,2),**observed[0])
        print(row,flush=True)
        result["rows"].append(row)
        output.write_text(json.dumps(result,indent=2))
        ctx.close()
    b.close()
server.shutdown()
sys.exit(0 if not result["errors"] and all(r["trackingPassed"] and r["releasePassed"] and r["moveCommitted"] for r in result["rows"]) else 1)
