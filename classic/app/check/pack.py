# Makes the copy that goes to the phone: each game's own scripts become one file and all the small pictures one sheet, so that a game opens in fewer trips.
# The folders stay as they are; only the copy is packed.      python3 check/pack.py <folder> [path to esbuild] [--beta]
# --beta: a trial for the owner. The things in beta/ are in it and shown, and it says of itself that it is a trial. Never for the site.
import hashlib, json, os, shutil, subprocess, sys, tempfile
from PIL import Image
BETA = '--beta' in sys.argv; sys.argv = [x for x in sys.argv if x != '--beta']
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(HERE + '/..'); OUT = os.path.abspath(sys.argv[1]); ES = sys.argv[2] if len(sys.argv) > 2 else shutil.which('esbuild') or sys.exit('يحتاج esbuild: npm i -g esbuild')
r = subprocess.run(['node', HERE + '/build.mjs', '--out', OUT, *(['--beta'] if BETA else [])], capture_output=True, text=True); print(r.stdout.strip().split('\n')[-1]) if not r.returncode else sys.exit(r.stdout + r.stderr)
home = lambda g: ('beta/' if g.get('beta') else 'games/') + g['id']
app = json.load(open(OUT + '/app.json')); before = len(app['files'])
def walk(d): return sorted(os.path.relpath(os.path.join(p, f), OUT) for p, _, fs in os.walk(os.path.join(OUT, d)) for f in fs)
for g in app['games']:
    d = f"{OUT}/{home(g)}"; t = d + '/main.packed.js'
    r = subprocess.run([os.path.abspath(ES), f"{home(g)}/main.js", '--bundle', '--format=esm', '--target=safari16', '--charset=utf8', '--external:../../engines/*', '--external:./parts/*', '--legal-comments=none', '--log-level=error', '--outfile=' + t], capture_output=True, text=True, cwd=OUT)  # from inside the copy: the names of folders outside must not get into the files, or every update would change every game
    if r.returncode: sys.exit(g['id'] + ': ' + r.stderr)
    for f in os.listdir(d):
        if f.endswith('.js') and f != 'main.packed.js': os.remove(f'{d}/{f}')
    os.rename(t, d + '/main.js'); os.remove(d + '/card.json')
# each page names all its scripts and letters at the top, so that they come together instead of one after the other
import re
def needs(f, seen):
    for m in re.findall(r"""(?:from|import)\s*["'](\.[^"']+)["']""", open(f"{OUT}/{f}", encoding='utf8').read()):
        q = os.path.normpath(os.path.join(os.path.dirname(f), m))
        if q not in seen and os.path.exists(f'{OUT}/{q}'): seen.append(q); needs(q, seen)
    return seen
for g in app['games']:
    d = home(g); p = f'{OUT}/{d}/index.html'; h = open(p, encoding='utf8').read(); L = ''.join(f'<link rel="modulepreload" href="{os.path.relpath(q, d)}">\n' for q in needs(d + '/main.js', []))
    L += ''.join(f'<link rel="preload" as="font" type="font/woff2" crossorigin href="../../engines/type/1/{n}.woff2">\n' for n in ('tajawal-700', 'tajawal-latin-700', 'tajawal-400', 'tajawal-latin-400'))
    open(p, 'w', encoding='utf8').write(h.replace('<link rel="stylesheet"', L + '<link rel="stylesheet"', 1))
flat = [g for g in app['games'] if not g.get('beta')]  # a trial keeps its own icon
cols = 8; rows = max(2, -(-len(flat) // cols)); w, h = Image.open(f"{OUT}/games/{flat[0]['id']}/icon.webp").size
for n in ('', '-n'):
    s = Image.new('RGBA', (cols * w, rows * h))
    for i, g in enumerate(flat): f = f"{OUT}/games/{g['id']}/icon{n}.webp"; s.paste(Image.open(f).convert('RGBA'), (i % cols * w, i // cols * h)); os.remove(f)
    s.save(f'{OUT}/core/art/icons{n}.webp', 'webp', quality=90, method=5)
app['icons'] = {'cols': cols, 'rows': rows, 'at': {g['id']: i for i, g in enumerate(flat)}}
if BETA: app['stage'] = 'trial'
mark = lambda f: hashlib.sha256(open(f'{OUT}/{f}', 'rb').read()).hexdigest()[:12]; size = lambda l: round(sum(os.path.getsize(f'{OUT}/{f}') for f in l) / 1024)
files = [f for f in walk('.') if f not in ('app.json', 'switch.json', 'sw.js')]; app['files'] = {f: mark(f) for f in files}; app['sizes'] = [os.path.getsize(f'{OUT}/{f}') for f in files]
for g in app['games']: g['kb'] = size([f for f in files if f.startswith(home(g) + '/')])
app['kb'] = size(files); app['build'] = hashlib.sha256(json.dumps(app['files']).encode()).hexdigest()[:12]; json.dump(app, open(OUT + '/app.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(f"حُزم: {before} ملفًا صارت {len(files)}، {app['kb']} ك.ب، البناء {app['build']}")
if BETA: subprocess.run(['node', HERE + '/build.mjs'], capture_output=True)  # the list beside the folders goes back to what the site has
