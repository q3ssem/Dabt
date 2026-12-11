"""Exercise the first asset batch at iPhone 16 Plus CSS dimensions in Playwright."""
import argparse
import functools
import http.server
import json
from pathlib import Path
import threading
import traceback

from playwright.sync_api import sync_playwright

PUZZLES = {
    "pz_tmap": ".map-grid",
    "pz_pobs": ".starboard",
    "pz_yhold": ".board[data-puzzle=pz_yhold]",
    "pz_aheart": ".coast",
    "pz_zharp": ".harp",
}


def serve(root):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    server = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), functools.partial(Handler, directory=root)
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/03_APPLICATION/index.html"


def open_puzzle(page, base, puzzle):
    page.goto(f"{base}#puzzle/{puzzle}", wait_until="domcontentloaded")
    board = page.locator(f".puzzle-runtime {PUZZLES[puzzle]}").first
    gate = page.locator(".cr-stage-gate .cr-stage-tile").first
    board.or_(gate).first.wait_for(state="visible")
    if gate.is_visible():
        gate.tap()
    board.wait_for(state="visible")
    page.evaluate("document.fonts.ready")
    return board


def drag(page, board, dx, dy, cancel=False):
    box = board.bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + dx, y + dy, steps=4)
    if cancel:
        board.dispatch_event("pointercancel", {"pointerId": 1, "pointerType": "mouse"})
    page.mouse.up()


def exercise(page, puzzle, board):
    runtime = page.locator(".puzzle-runtime")
    if puzzle == "pz_tmap":
        assert board.locator(".cell").count() == 49
        assert board.locator(".cell:not(:disabled)").count() == 21
        assert board.locator(".landmark").count() == 4
        assert board.locator("img[src*=treasure_chest]").count() == 0
        clue = runtime.locator("[data-clue='0']")
        assert clue.bounding_box()["height"] >= 48
        clue.tap()
        assert clue.get_attribute("aria-pressed") == "true"
        board.locator("[data-cell='9']").tap()
        assert board.locator("[data-cell='9'] .dig-marker").get_attribute("src").endswith("dig_pin_marker.webp")
        assert board.locator("img[src*=treasure_chest]").count() == 0
        return ["21 valid cells", "4 engine-positioned landmarks", "clue selection", "dig marker without reward"]
    if puzzle == "pz_pobs":
        layer, plate, grip = board.locator(".gold-layer"), board.locator(".gold-rotation"), board.locator("#rotate")
        assert grip.bounding_box()["width"] >= 48 and grip.bounding_box()["height"] >= 48
        initial = layer.evaluate("e => e.style.transform")
        drag(page, board, -65, 0, cancel=True)
        assert layer.evaluate("e => e.style.transform") == initial
        drag(page, board, -65, 0)
        assert layer.evaluate("e => e.style.transform") != initial
        angle = plate.evaluate("e => e.style.transform")
        grip.tap()
        assert plate.evaluate("e => e.style.transform") != angle
        assert plate.evaluate("e => getComputedStyle(e,'::before').pointerEvents") == "none"
        assert layer.evaluate("e => e.getAnimations({subtree:true}).length") == 0
        return ["48 px grip", "cancelled drag", "one-cell drag", "grip rotation", "decorative transparency", "reduced motion"]
    if puzzle == "pz_yhold":
        assert board.locator("[data-cell='34']").evaluate("e => e.classList.contains('current')")
        board.locator("[data-cell='29']").tap()
        assert board.locator("[data-cell='29']").evaluate("e => e.classList.contains('current')")
        assert board.locator(".prop").first.evaluate("e => getComputedStyle(e).pointerEvents") == "none"
        return ["engine-linked movement", "non-intercepting decorative sprites"]
    if puzzle == "pz_aheart":
        controls = runtime.locator(".shift-controls button")
        for control in controls.all():
            box = control.bounding_box()
            assert min(box["width"], box["height"]) >= 48, box
        control = controls.first
        control.tap()
        assert control.is_disabled()
        runtime.locator("#undo").tap()
        assert control.is_enabled()
        return ["48 px controls", "engine row/column action", "undo"]
    strings = board.locator("[data-note]")
    assert strings.count() == 5
    assert board.locator(".raster-strings img").evaluate_all("xs => new Set(xs.map(x => x.src)).size") == 5
    strings.nth(1).tap()
    assert (board.get_attribute("data-last"), board.locator(".last-note").count()) == ("2", 1)
    strings.nth(2).tap()
    assert (board.get_attribute("data-last"), board.locator(".last-note").count()) == ("3", 1)
    assert board.evaluate("e => e.getAnimations({subtree:true}).length") == 0
    return ["five distinct sprite bindings", "adjacent independent controls", "reduced motion"]



def verify_in_app_motion(browser, base):
    context = browser.new_context(viewport={"width": 430, "height": 932},
                                  device_scale_factor=3, has_touch=True,
                                  reduced_motion="no-preference")
    page = context.new_page()
    page.goto(base + "#settings")
    page.get_by_label("تقليل الحركة").check()
    page.wait_for_function("document.documentElement.dataset.motion === 'reduce'")
    count = {}
    for puzzle, control in (("pz_pobs", "#rotate"), ("pz_zharp", "[data-note='2']")):
        board = open_puzzle(page, base, puzzle)
        board.locator(control).tap()
        count[puzzle] = board.evaluate("e => e.getAnimations({subtree:true}).length")
    context.close()
    return count


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    parser.add_argument("browser", choices=("chromium", "webkit"))
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    urls = {name: serve(getattr(args, name).resolve()) for name in ("before", "after")}
    results = {}
    with sync_playwright() as p:
        browser = getattr(p, args.browser).launch()
        for version, url in urls.items():
            for puzzle in PUZZLES:
                ctx = browser.new_context(viewport={"width": 430, "height": 932}, device_scale_factor=3,
                                          has_touch=True, is_mobile=True, reduced_motion="reduce")
                page = ctx.new_page()
                errors = []
                broken = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("response", lambda response: broken.append(response.url)
                        if response.status >= 400 and "/assets/g5/" in response.url else None)
                row = {"checks": [], "pageerrors": errors, "missingAssets": broken}
                results[f"{version}/{puzzle}"] = row
                try:
                    board = open_puzzle(page, url, puzzle)
                    page.screenshot(path=args.out / f"{version}_{puzzle}.jpg", quality=85)
                    if version == "after":
                        row["checks"] = exercise(page, puzzle, board)
                        page.screenshot(path=args.out / f"interaction_{puzzle}.jpg", quality=85)
                except Exception:
                    row["error"] = traceback.format_exc()
                finally:
                    ctx.close()
        in_app_motion = verify_in_app_motion(browser, urls["after"])
        browser.close()
    output = {"browser": args.browser, "viewport": [430, 932], "dpr": 3, "results": results, "inAppReducedMotionAnimationCount": in_app_motion}
    (args.out / "results.json").write_text(json.dumps(output, ensure_ascii=False, indent=2))
    failed = {key: value for key, value in results.items()
              if value.get("error") or value["missingAssets"] or value["pageerrors"]}
    assert not failed, json.dumps(failed, ensure_ascii=False)
    assert not any(in_app_motion.values()), in_app_motion
    print(f"G5_ASSET_BATCH01_PASS {args.browser} {len(results)} board runs")


if __name__ == "__main__":
    main()
