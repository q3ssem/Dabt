"""Capture the second batch at 430×932, DPR3, and exercise the live controls."""
import argparse
import json
from pathlib import Path
import traceback

from playwright.sync_api import sync_playwright

from g5_asset_batch01 import PUZZLES, open_puzzle, serve

TARGETS = {
    "pz_pvalve": (".ab-machine", "[data-valve-index='0']"),
    "pz_abridge": (".map", "[data-node='1']"),
    "pz_aflow": ("#river-map", ".river-node"),
    "pz_alayer": ("#strata", "#bank button"),
    "pz_alight": (".dial", ".shutter[data-fixed='0']"),
    "pz_acity": (".city-scene", ".city-node[aria-pressed=false]"),
    "pz_aring": (".trunk-location", "#later"),
    "pz_aroot": (".roots", "[data-action='move:w']"),
    "pz_ashade": (".shade-board", ".tabs button"),
    "pz_parm": (".tray", "[data-test='piece0']"),
    "pz_pclock": (".clocks", "[data-gear='0']"),
    "pz_pheart": (".balance-scene", "[data-piece='0']"),
    "pz_pliar": (".statues", "[data-truth='0']"),
    "pz_pmaze": (".board", "[data-cell]"),
    "pz_pmirror": (".board", "[data-mirror]"),
    "pz_ydoor": (".face", "[data-lever='0']"),
    "pz_zcomp": (".navigation-scene", "#bearing-1"),
    "pz_zcur": (".oceangrid", "button.gate"),
    "pz_zshadow": (".shadow-grid", "[data-action='slot']"),
}
PUZZLES.update({key: selector for key, (selector, _) in TARGETS.items()})
ACTIONS = {
    "pz_pvalve": (".ab-valve-wheel", "transform"),
    "pz_alight": (".shutter", "data-on"),
    "pz_acity": (".city-node", "aria-pressed"),
    "pz_pliar": ("[data-truth='0']", "data-value"),
    "pz_pmirror": ("[data-mirror] img", "transform"),
    "pz_ydoor": (".ring", "transform"),
    "pz_zcomp": (".compass img", "transform"),
    "pz_zcur": ("button.gate", "aria-label"),
    "pz_zshadow": ("[data-action='slot'] img", "src"),
}


def read_state(root, target):
    selector, field = target
    elements = root.locator(selector)
    return elements.evaluate_all("(xs, field) => xs.map(e => field === 'transform' ? e.style.transform : e.getAttribute(field))", field)


def inspect(page, base, puzzle, version, folder):
    if puzzle == "NG21":
        page.goto(base.split("/03_APPLICATION/")[0] + "/NEUROGENESIS/R04/index.html")
        page.locator("#game + .ml-choice-chip").tap()
        page.get_by_role("dialog").get_by_role("button", name="سرب الفراشات").tap()
        page.locator("#start").tap()
        flies = page.locator("#round img.ng-fly")
        flies.first.wait_for(state="visible")
        assert flies.count() == 9
        assert len(flies.evaluate_all("xs => [...new Set(xs.map(x => x.src))]")) == 1
        page.screenshot(path=folder / f"{version}_{puzzle}.jpg", quality=83)
        if version == "after":
            background = page.locator("#round").evaluate("e => e.style.getPropertyValue('--ng-board')")
            assert "lotus_pond_surface_wash.webp" in background
            page.locator('[data-action="begin"]').tap()
            assert page.locator("#round").get_attribute("data-phase") == "motion"
            assert page.locator("#round .ng-overlay").count() == 0
            assert len(flies.evaluate_all("xs => [...new Set(xs.map(x => x.src))]")) == 1
            page.screenshot(path=folder / f"interaction_{puzzle}.jpg", quality=83)
        return {"board": True, "studyMarkerRemoved": version == "after"}

    open_puzzle(page, base, puzzle)
    page.screenshot(path=folder / f"{version}_{puzzle}.jpg", quality=83)
    if version == "before":
        return {"board": True}

    root = page.locator(".puzzle-runtime")
    control = root.locator(TARGETS[puzzle][1]).first
    control.scroll_into_view_if_needed()
    box = control.bounding_box()
    assert control.evaluate("""el => {
      const r = el.getBoundingClientRect();
      return el.contains(el.getRootNode().elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }"""), "control center is intercepted"
    prior = read_state(root, ACTIONS[puzzle]) if puzzle in ACTIONS else None
    control.tap()
    if puzzle == "pz_alayer":
        assert root.locator("#timeline button").count() == 1
    elif puzzle == "pz_parm":
        assert control.evaluate("e => e.classList.contains('selected')")
        root.locator("[data-test='rotate']").tap()
        assert control.locator(".ceramic").first.evaluate("e => e.style.rotate") == "90deg"
    elif puzzle in ACTIONS:
        assert read_state(root, ACTIONS[puzzle]) != prior
    if puzzle == "pz_abridge":
        assert root.locator(".beam.selected").count() == 1
    if puzzle == "pz_pheart":
        assert control.get_attribute("aria-pressed") == "true"
    page.screenshot(path=folder / f"interaction_{puzzle}.jpg", quality=83)
    return {"board": True, "input": "tap", "touchWidth": box["width"], "touchHeight": box["height"]}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    parser.add_argument("browser", choices=("chromium", "webkit"))
    parser.add_argument("output", type=Path)
    parser.add_argument("selected", nargs="*")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((args.after / "09_QA/G5/G5_ASSET_INTEGRATION_BATCH02.json").read_text())
    sup_file = args.after / "09_QA/OMEGA/R02/SUPERSEDED_G5.json"   # OMEGA R02: approved successors of G5 candidates
    sup = json.loads(sup_file.read_text())["superseded"] if sup_file.exists() else {}
    assets = {key: {sup.get(entry["path"], entry["path"]) for entry in manifest["integrated"] if entry["id"] == key} for key in [*TARGETS, "NG21"]}
    urls = {name: serve(getattr(args, name).resolve()) for name in ("before", "after")}
    results = {}
    with sync_playwright() as p:
        browser = getattr(p, args.browser).launch()
        for version, url in urls.items():
            for puzzle in args.selected or [*TARGETS, "NG21"]:
                context = browser.new_context(viewport={"width": 430, "height": 932},
                    device_scale_factor=3, has_touch=True, is_mobile=True, reduced_motion="reduce")
                page = context.new_page()
                page.set_default_timeout(9000)
                errors, missing, loaded = [], [], set()
                page.on("pageerror", lambda error: errors.append(str(error)))
                def response(res):
                    if "/g5/" in res.url or "/omega/" in res.url or "/experience/art/" in res.url:
                        path = res.url.split("/", 3)[-1]
                        (missing.append if res.status >= 400 else loaded.add)(path)
                page.on("response", response)
                result = {"pageerrors": errors, "missingAssets": missing}
                results[f"{version}/{puzzle}"] = result
                try:
                    result.update(inspect(page, url, puzzle, version, args.output))
                    if version == "after":
                        assert assets[puzzle] & loaded, "no candidate asset requested by gameplay"
                except Exception:
                    result["error"] = traceback.format_exc()
                finally:
                    result["loadedAssets"] = sorted(loaded)
                    context.close()
        browser.close()
    output = {"browser": args.browser, "viewport": [430, 932], "dpr": 3, "results": results}
    (args.output / "results.json").write_text(json.dumps(output, ensure_ascii=False, indent=2))
    failed = [key for key,value in results.items() if value.get("error") or value["missingAssets"] or value["pageerrors"]]
    assert not failed, failed
    print(f"G5_ASSET_BATCH02_PASS {args.browser} {len(results)} board runs")


if __name__ == "__main__":
    main()
