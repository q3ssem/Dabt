# The pieces of the side quay as sheets for the painter, each at its true shape: python3 quay_guides.py folder-out
import functools, http.server, threading, sys, os, base64
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../app')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
# name: which part of a piece (null: all of it) and how large
JOBS = dict(TOWER=('tower', None, 6), TERRACE=('terrace', None, 4), JETTY=('jetty', None, 7), DOOR=('door', None, 9), GROUND=('ground', [220, 596, 460, 160], 4), RAIL=('rail', [510, 548, 136, 54], 12))
JS = """async ([p, cut, k]) => { const { PIECES } = await import('/beta/curse/parts/p01/place.js'), [box, draw] = PIECES[p], [x, y, w, h] = cut || box, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.fillStyle = '#fdf3e2'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.translate(-x, -y); g.lineJoin = g.lineCap = 'round'; draw(g); return c.toDataURL('image/png'); }"""
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1900, 'height': 560}, device_scale_factor=1); g.goto(f'http://127.0.0.1:{srv.server_port}/beta/curse/index.html'); g.wait_for_timeout(2500)
    g.evaluate('()=>{const s=document.createElement("style");s.textContent=".talk,.how,.pad,.hd{display:none!important}";document.head.append(s)}'); g.wait_for_timeout(200); g.screenshot(path=OUT + '/PLACE_ALL.png')
    for n, j in JOBS.items(): open(f'{OUT}/PLACE_{n}.png', 'wb').write(base64.b64decode(g.evaluate(JS, list(j)).split(',')[1]))
    b.close()
