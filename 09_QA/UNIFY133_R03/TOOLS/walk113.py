"""For each of the 113 approved rows: open it in its own screen, fire every UXE cue its binding has through the
approved player, and require PLAYING for each. Also log any request for the old cue files and any failed request.
Usage: walk113.py ROOT OUT BROWSER"""
import sys, json, threading, functools, http.server, os, re
from html.parser import HTMLParser
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
ROOT, OUT, B = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
man = json.load(open(f'{ROOT}/03_APPLICATION/audio-review/manifest.json'))
rt = {g['game']: g for g in json.load(open(f'{ROOT}/03_APPLICATION/experience/runtime.json'))['games']}
OLD = set(json.load(open('/home/claude/qa_r03/old_cue_files.json')))
class Cat(HTMLParser):
    def __init__(s): super().__init__(); s.r = {}
    def handle_starttag(s, t, a):
        d = dict(a); k = d.get('data-game') or d.get('data-classic')
        if t == 'a' and k and d.get('href'): s.r[k] = urljoin('/NEUROGENESIS/index.html', d['href'])
cat = Cat(); cat.feed(open(f'{ROOT}/NEUROGENESIS/index.html').read())
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hd, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}'
alias = lambda r, n: {'engage': r['defaultMove'], 'settle': r['defaultMove'], 'finish': r['defaultFinish'] if r['category'] == 'PUZZLE' else 'neutral_end',
                      'entry': 'neutral_entry', 'exit': 'neutral_exit', 'oar': 'cross_water', 'hinge': 'place_01'}.get(n, n)
rows = [r for r in man['items'] if r['status'] == 'CANDIDATE' and (len(sys.argv) < 5 or r['runtimeId'] in sys.argv[4].split(','))]
results = []; old_requests = []; failed = []
with sync_playwright() as p:
    br = p.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']) if B == 'chromium' else p.webkit.launch()
    ctx = br.new_context(viewport={'width': 430, 'height': 932}, service_workers='block')
    ctx.on('request', lambda q: old_requests.append(q.url) if q.url[len(base) + 1:].split('?')[0] in OLD else None)
    ctx.on('response', lambda r: failed.append([r.status, r.url[len(base):]]) if r.status >= 400 and r.url.startswith(base) and 'favicon' not in r.url else None)
    for r in rows:
        g = r['runtimeId']; out = {'id': r['id'], 'game': g}
        url = base + ('/03_APPLICATION/index.html#puzzle/' + g if r['category'] == 'PUZZLE' else cat.r.get(g, ''))
        if not url.endswith(g) and r['category'] != 'PUZZLE' and g not in cat.r: out['error'] = 'no route'; results.append(out); continue
        pg = ctx.new_page()
        try:
            pg.goto(url, wait_until='domcontentloaded'); fr = None
            for _ in range(80):
                fr = next((f for f in pg.frames if f.evaluate('()=>!!globalThis.__MINDLAB_AUDIO_REVIEW__')), None)
                if fr: break
                pg.wait_for_timeout(250)
            if not fr: raise RuntimeError('player not loaded in any frame')
            out['frame'] = 'inner' if fr != pg.main_frame else 'main'
            pg.wait_for_timeout(600)
            cues = sorted(rt[g]['cues'])
            per = {}
            for c in cues:
                ev = alias(r, c)
                st = fr.evaluate("""async([g,c,ev])=>{const s=globalThis.__MINDLAB_AUDIO_REVIEW__;s.stop('walk');const n0=s.logs.length;
                  const res=s.cue(g,c);await new Promise(z=>setTimeout(z,700));const L=s.logs.slice(n0).filter(x=>x.game===g);
                  return {handled:!!res?.handled,event:res?.event,playing:L.some(x=>x.status==='PLAYING'),statuses:[...new Set(L.map(x=>x.status))]}}""", [g, c, ev])
                per[c] = st
            out['cues'] = per; out['all_playing'] = all(v['playing'] for v in per.values()) and bool(per)
        except Exception as e:
            out['error'] = str(e)[:200]
        pg.close(); results.append(out)
    br.close()
summary = {'browser': B, 'rows': len(rows), 'all_playing': sum(1 for x in results if x.get('all_playing')),
           'not_playing': [(x['id'], {k: v for k, v in (x.get('cues') or {}).items() if not v['playing']} or x.get('error')) for x in results if not x.get('all_playing')],
           'old_file_requests': sorted(set(old_requests)), 'failed_requests': failed[:30]}
json.dump({'summary': summary, 'results': results}, open(f'{OUT}/WALK113_{B}.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False)[:3000])
