"""Exercise the review shell and close real sessions over HTTP."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run(engine):
    catalog = json.loads((ROOT / "03_APPLICATION/content/routes.json").read_text())
    visible = [item["id"] for item in catalog["puzzles"] if item["visibility"] == "normal"]
    assert len(visible) == 77

    Handler = partial(QuietServer, directory=ROOT)
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, sync_playwright() as playwright:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = getattr(playwright, engine).launch(executable_path=os.environ.get(engine.upper() + "_BIN"))
        try:
            page = browser.new_page(
                viewport={"width": 430, "height": 932}, device_scale_factor=3, has_touch=True, is_mobile=True
            )
            page.set_default_timeout(6500)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("response", lambda response: errors.append(f"{response.status} {response.url}")
                    if response.status >= 400 and not response.url.endswith("/favicon.ico") else None)
            home = f"http://127.0.0.1:{server.server_port}/"
            page.goto(home)
            page.get_by_role("link", name="مكتبة الألغاز", exact=False).first.tap()
            library = page.get_by_role("heading", name="مكتبة الألغاز", exact=True)
            expect(library).to_be_visible()
            for puzzle_id in visible:
                page.evaluate("(id) => { location.hash = '#puzzle/' + id; }", puzzle_id)
                page.locator(".puzzle-runtime style").first.wait_for(state="attached")
                lobby = page.locator('.cr-stage-gate')
                if lobby.count():
                    expect(lobby).to_be_visible()
                    lobby.locator('.cr-stage-tile:not(:disabled)').first.tap()
                    expect(lobby).to_be_hidden()
                    expect(page.locator('.runtime-mount')).to_have_attribute('class', 'runtime-mount')
                    page.locator('.runtime-stages-back').tap()
                    expect(lobby).to_be_visible()
                    lobby.locator('.cr-stage-tile:not(:disabled)').first.tap()
                    expect(lobby).to_be_hidden()
                expect(page.locator(".runtime-mount > .notice")).to_have_count(0)
                page.locator(".runtime-bar button").first.tap()
                expect(library).to_be_visible()
                expect(page.locator(".puzzle-runtime")).to_have_count(0)
                assert not errors, (puzzle_id, errors)
            page.get_by_role("link", name="جميع العوالم", exact=False).tap()

            page.get_by_role("link", name="البحار السبعة", exact=False).first.tap()
            expect(page.locator("[data-station]")).to_have_count(21)
            for index in range(21):
                group = page.locator("#catalog details").nth(index // 3)
                if group.get_attribute("open") is None:
                    group.locator("summary").tap()
                page.locator(f'[data-station="sea7_{index}"]').tap()
                page.locator(".puzzle-runtime button").first.wait_for()
                page.locator("#back").tap()
                expect(page.locator(".puzzle-runtime")).to_have_count(0)
                expect(page.locator("#catalog")).to_be_visible()
                assert not errors, (index, errors)
            page.get_by_role("link", name="التجربة الشاملة", exact=False).tap()

            page.get_by_role("link", name="ألعاب العقل", exact=False).first.tap()
            brain_links = page.locator('a.game:not(.classic)[href*="?game="]')
            expect(brain_links).to_have_count(19)
            # Modern/research games: some are under a collapsed research section.
            modern = brain_links.evaluate_all('els=>els.map(e=>e.href)')
            classic = page.locator('a.game.classic[href*="?game="]').evaluate_all('els=>els.map(e=>e.href)')
            assert len(classic) == 40
            catalog_url = page.url
            for index, href in enumerate(modern + classic):
                response = page.goto(href)
                assert response and response.ok, href
                expect(page.locator("body")).to_be_visible()
                if index < len(modern):
                    expect(page.locator('#game')).to_have_value(href.split('game=')[1])
                    expect(page.locator('#round')).not_to_be_empty()
                else:
                    assert '/NEUROGENESIS/classic-play.html?game=' in page.url
                    expect(page.locator('#play')).to_be_visible(timeout=30000)
                    expect(page.locator('#go')).to_be_visible()
                    expect(page.locator('html')).to_have_attribute('data-classic-ready',href.split('game=')[1])
                    expect(page.locator('#app>.shell')).to_be_hidden()
                    expect(page.locator('#app>nav.tabs')).to_be_hidden()
                    assert page.evaluate("!window.__mlPlayReady")
                    page.locator('#quit').click()
                    expect(page.locator('a.game.classic')).to_have_count(40)
                assert not errors, (index, href, errors)
            page.goto(catalog_url)
            expect(brain_links).to_have_count(19)
            page.get_by_role("link", name="التجربة الشاملة", exact=False).tap()
            expect(page.locator(".tile")).to_have_count(4)
            assert not errors, errors
        finally:
            browser.close()
    return {"engine": engine, "status": "PASS", "libraryClose": len(visible), "seaClose": 21,
            "brainRoutes": 19, "classicRouteSmoke": 40, "uncaughtErrors": 0, "httpErrors": 0, "physicalDevice": False}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=("chromium", "webkit"))
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()
    result = run(args.engine)
    payload = json.dumps(result, indent=2) + "\n"
    if args.report:
        args.report.write_text(payload)
    print(payload, end="")
