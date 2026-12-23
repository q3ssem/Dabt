# A quiet little server for the checks. It never lets the browser keep an old file.
import functools, http.server, os, threading
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def serve(folder=ROOT):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        seen = []
        def log_message(self, *a): pass
        def handle(self):
            try: super().handle()
            except OSError: pass
        def do_GET(self): Quiet.seen.append(self.path); del self.headers['If-Modified-Since']; super().do_GET()
        def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=folder)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    srv.url = f'http://127.0.0.1:{srv.server_port}/'; srv.seen = Quiet.seen; return srv
def pick(page, i): page.evaluate('i => __app.at(i)', i); page.tap(f'[data-g={i}]')       # a game may be in the other part of the app
def whole(page): return '\n'.join(page.evaluate('i => { __app.at(i); return document.getElementById("home").innerText; }', i) for i in ('heart', 'mot'))
