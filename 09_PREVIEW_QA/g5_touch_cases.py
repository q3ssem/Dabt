"""Measure the authored G5 touch cases against runtime controls, per browser."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

from g5_asset_batch02 import open_puzzle, serve

# The register lists proposed controls. A missing control is reported explicitly
# even when the existing model offers another way to perform the gameplay task.
GROUPS = [
    ("pz_pclock", 1, 6, "[data-gear]", 48),
    ("pz_zharp", 7, 11, "[data-note]", 48),
    ("pz_zharp", 12, 16, "[data-tuning-peg]", 48),
    ("pz_aheart", 17, 24, ".shift-controls button", 48),
    ("pz_aflow", 25, 30, ".river-node", 48),
    ("pz_pvalve", 31, 34, "[data-valve-index]", 48),
    ("pz_pvalve", 35, 35, ".ab-btn-submit", 48),
    ("pz_tmap", 36, 39, "[data-clue]", 48),
    ("pz_aroot", 40, 40, "[data-action='move:w']", 44),
    ("pz_aroot", 41, 41, "[data-action='move:u']", 44),
    ("pz_aroot", 42, 42, "[data-action='move:l']", 44),
    ("pz_aroot", 43, 43, "[data-action='move:r']", 44),
    ("pz_alayer", 44, 46, "#strata .cut.vein", 0),
    ("pz_pmaze", 47, 49, "button.rotating", 44),
]

HIT = """(el, decorative) => {
    const r = el.getBoundingClientRect(), root = el.getRootNode();
    const targets = [[.5,.5],[.14,.5],[.86,.5],[.5,.14],[.5,.86]];
    return {width:r.width, height:r.height,
      pointerEvents:getComputedStyle(el).pointerEvents,
      hits:targets.map(([x,y])=> {
        const hit=root.elementFromPoint(r.left+x*r.width,r.top+y*r.height);
        return decorative ? !el.contains(hit) : el.contains(hit);
      })
    };
}"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("tree", type=Path)
    parser.add_argument("browser", choices=("chromium", "webkit"))
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    url = serve(args.tree.resolve())
    cases = {}
    with sync_playwright() as p:
        browser = getattr(p, args.browser).launch()
        for puzzle in dict.fromkeys(group[0] for group in GROUPS):
            context = browser.new_context(viewport={"width":430,"height":932}, device_scale_factor=3,
                is_mobile=True, has_touch=True, reduced_motion="reduce")
            page = context.new_page()
            page.set_default_timeout(9000)
            open_puzzle(page, url, puzzle)
            for _, start, end, selector, target in [group for group in GROUPS if group[0] == puzzle]:
                elements = page.locator(".puzzle-runtime").locator(selector)
                for i, number in enumerate(range(start, end + 1)):
                    row = {"puzzle":puzzle,"selector":selector,"index":i,"targetCssPx":target}
                    cases[f"TO-{number:02d}"] = row
                    if i >= elements.count():
                        row["status"] = "control_not_present"
                        continue
                    control = elements.nth(i)
                    control.scroll_into_view_if_needed()
                    measure = control.evaluate(HIT, target == 0)
                    row.update(measure)
                    if target == 0:
                        row["status"] = "decorative_non_intercepting" if all(measure["hits"]) else "decorative_hit_detected"
                    elif not all(measure["hits"]):
                        row["status"] = "hit_overlap_or_clipping"
                    elif min(measure["width"], measure["height"]) < target:
                        row["status"] = "below_size_target"
                    else:
                        row["status"] = "geometry_pass"
            context.close()
        browser.close()
    assert len(cases) == 49
    args.output.write_text(json.dumps({"browser":args.browser,"cases":cases},ensure_ascii=False,indent=2))
    print(args.browser, {status: sum(x["status"]==status for x in cases.values()) for status in sorted({x["status"] for x in cases.values()})})


if __name__ == "__main__":
    main()
