#!/usr/bin/env python3
"""G3 additional classic sessions through public controls, with the normal game clock."""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

from g3_r04b2_additional_drivers import rings, rover, sorter


def reverse_span(frame):
    prompt = frame.locator("#qp > div:not(.sub)")
    options = frame.locator("#qo .opt")
    for _ in range(24):
        expect(prompt).to_have_text(re.compile(r"[١-٩](\s+[١-٩])+"))
        answer = " ".join(reversed(prompt.inner_text().split()))
        options.filter(has_text=re.compile(rf"^\s*{answer}\s*$")).tap()
        expect(frame.locator("#qo .opt.ok")).to_have_count(0, timeout=3000)
    expect(frame.locator("#stage .res")).to_be_visible(timeout=105000)
    expected = sum(10 * min(4, 1 + attempt // 4) for attempt in range(1, 25))
    return {"outcome": "scored", "correct": 24, "points": expected, "level": 6}


def crossword(frame):
    hint = frame.locator("#xh")
    expect(hint).to_be_visible()
    hints = 0
    while frame.locator("#xg .xcell").evaluate_all(
        "cells => cells.some(cell => !cell.querySelector('b')?.textContent.trim())"
    ):
        assert hints < 60, "The crossword never filled"
        if frame.locator("#stage .res").is_visible():
            break
        hint.tap()
        hints += 1
    expect(frame.locator("#stage .res")).to_be_visible(timeout=10000)
    return {"outcome": "assisted", "hints": hints, "points": 0, "level": 1}


def personal_list(frame):
    items = ["كتاب", "مفتاح", "برتقال"]
    frame.locator("#ml-in").fill("\n".join(items))
    frame.locator("#bld").tap()
    for item in items:
        expect(frame.locator(".litem")).to_have_text(item)
        frame.locator("#nx").tap()
    for index, item in enumerate(items, start=1):
        expect(frame.locator("#tl")).to_have_text(f"{index}/{len(items)}")
        frame.locator("#lp").get_by_role("button", name=item, exact=True).tap()
    expect(frame.locator("#stage .res")).to_be_visible(timeout=10000)
    return {"outcome": "manual", "indexApplicable": False, "points": 75, "items": items}


DISCOVERY = {"dx_sort": sorter, "dx_order": rover, "dx_signal": rings}
LEGACY = {"mylist": personal_list, "xw": crossword, "revspan": reverse_span}


def complete_discovery(frame, driver):
    for task in "١٢٣٤٥٦":
        expect(frame.locator(".dx-meta")).to_contain_text(f"{task} من ٦")
        expect(frame.locator(".dx-board")).to_be_visible()
        driver(frame)
        expect(frame.locator(".dx-fb")).to_have_class("dx-fb good")
        frame.locator(".dx-acts .primary").tap()
    expect(frame.locator("#stage .res")).to_be_visible()
    return {"outcome": "scored", "tasks": 6, "points": 126, "level": 2}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=("chromium", "webkit"))
    parser.add_argument("--game", choices=tuple(DISCOVERY | LEGACY))
    args = parser.parse_args()
    engine = args.engine
    port = 8987 if engine == "chromium" else 8988
    base = f"http://127.0.0.1:{port}/NEUROGENESIS/"
    suffix = f"-{args.game}" if args.game else ""
    output = Path(f"/tmp/g3-r04b2-additional-{engine}{suffix}.json")
    viewport = {"width": 430, "height": 932}
    report = {"engine": engine, "viewport": viewport, "dpr": 3, "physicalDevice": False, "games": []}
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        with sync_playwright() as playwright:
            browser = getattr(playwright, engine).launch()
            report["browserVersion"] = browser.version
            context = browser.new_context(viewport=viewport, device_scale_factor=3, is_mobile=True, has_touch=True)
            for game, driver in (DISCOVERY | LEGACY).items():
                if args.game and game != args.game:
                    continue
                row = {"game": game, "status": "FAIL"}
                errors = []
                page = context.new_page()
                page.on("pageerror", lambda error: errors.append(str(error)))
                try:
                    page.goto(base + "index.html#family-classic")
                    page.evaluate("""() => localStorage.setItem("miran:v2", JSON.stringify({
                        hist: [], best: {}, lv: {}, days: {}, mute: true, sentinel: "R04B2-extra",
                        discoveryPrefs: {rounds: 6, speech: false}
                    }))""")
                    page.goto(base + "classic-play.html?game=" + game)
                    expect(page.locator("html")).to_have_attribute("data-classic-ready", game, timeout=22000)
                    frame = page.frame_locator("#capsule")
                    frame.locator("#go").tap()
                    if game in DISCOVERY:
                        row.update(complete_discovery(frame, driver))
                    else:
                        row.update(driver(frame))
                    saved = page.evaluate("localStorage.getItem('miran:v2')")
                    data = json.loads(saved)
                    assert data["sentinel"] == "R04B2-extra"
                    assert len(data["hist"]) == 1 and data["hist"][0]["g"] == game, data
                    assert data["hist"][0]["pts"] == row["points"], data["hist"][0]
                    row["historyIndex"] = data["hist"][0]["idx"]
                    if game in DISCOVERY:
                        assert row["historyIndex"] == 1000
                        frame.locator("#ag").tap()
                        expect(frame.locator(".dx-meta")).to_contain_text("١ من ٦")
                        expect(frame.locator(".dx-lv")).to_contain_text("المستوى ٢")
                        assert page.evaluate("localStorage.getItem('miran:v2')") == saved
                        row["replayAndCancellation"] = True
                    if "level" in row:
                        assert data["lv"][game] == row["level"], data["lv"]
                    if game == "mylist":
                        assert data["mylist"]["items"] == row["items"]
                        assert data["mylist"]["next"] > data["mylist"]["ts"]
                    frame.locator("#quit").tap()
                    page.wait_for_url("**/NEUROGENESIS/index.html#family-classic")
                    expect(page.locator("#capsule")).to_have_count(0)
                    page.reload()
                    assert page.evaluate("localStorage.getItem('miran:v2')") == saved
                    assert not errors, errors
                    row.update(status="PASS", persisted=True)
                except Exception as error:
                    row["error"] = str(error)
                    row["pageErrors"] = errors
                finally:
                    report["games"].append(row)
                    output.write_text(json.dumps(report, ensure_ascii=False, indent=2))
                    page.close()
            browser.close()
    finally:
        server.terminate()
        server.wait()
    print(json.dumps(report, ensure_ascii=False))
    return int(any(row["status"] != "PASS" for row in report["games"]))


if __name__ == "__main__":
    sys.exit(main())
