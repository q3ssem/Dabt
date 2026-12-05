"""Static server honoring vercel.json rewrites (exact source paths), to test a deduped build."""
import json, sys, os, http.server, functools
root, port = sys.argv[1], int(sys.argv[2])
rw = {r['source']: r['destination'] for r in json.load(open(os.path.join(root, 'vercel.json'))).get('rewrites', [])}
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        clean = path.split('?')[0].split('#')[0]
        from urllib.parse import unquote
        p = unquote(clean)
        if p in rw: p = rw[p]
        return super().translate_path(p)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=root)).serve_forever()
