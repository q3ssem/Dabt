# Paints the small pictures of the games and the strips of the worlds into files, so that the core never runs a game's code.
#   python3 check/icons.py [game ...]        all games when none is named
import base64, http.server, json, os, sys, threading, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def put(path, url):
    data = base64.b64decode(url.split(',')[1]); full = os.path.join(ROOT, path); os.makedirs(os.path.dirname(full), exist_ok=True)
    if not os.path.exists(full) or open(full, 'rb').read() != data: open(full, 'wb').write(data); print(path, len(data) // 1024, 'KB')
dirs = [d for r in ('games', 'beta') if os.path.isdir(f'{ROOT}/{r}') for d in (f'{r}/{x}' for x in sorted(os.listdir(f'{ROOT}/{r}'))) if any(os.path.isfile(f'{ROOT}/{d}/{x}') for x in ('icon.js', 'scene.webp')) and (not sys.argv[1:] or d.split('/')[1] in sys.argv[1:])]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', str(e)[:300])); pg.goto(f'http://127.0.0.1:{srv.server_port}/check/icons.html'); pg.wait_for_function('self.going')
    for d in dirs:
        for n in (0, 1): put(f'{d}/icon{"-n" if n else ""}.webp', pg.evaluate(f"pictures('{d}',{n})"))
    if not sys.argv[1:]:
        worlds = {json.load(open(f'{ROOT}/{d}/card.json'))['world'] for d in dirs}
        for w in worlds - {'street'}:  # drawn by hand, check/art/r41/install.py
            for n in (0, 1): put(f'core/art/world-{w}{"-n" if n else ""}.webp', pg.evaluate(f"strip('{w}',{n})"))
        for s in (180, 512): put(f'core/art/app-{s}.png', pg.evaluate(f'appIcon({s})'))
        for n in (0, 1): put(f'core/art/cover{"-n" if n else ""}.webp', pg.evaluate(f"strip('port',{n},1000,488)"))
    b.close()
