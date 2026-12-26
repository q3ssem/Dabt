"""Puts the pictures of the games of the mind (R23 B2 to B6) in the size the phone needs. The PNG files are only read.
   python3 check/art/fit_props.py <folder with the PNG files>
What many games share goes to engines/props/1; the rest waits in check/art/r23/<game>, each keeping its whole sheet."""
import sys, json
from pathlib import Path
from PIL import Image
src = Path(sys.argv[1]); app = Path(__file__).resolve().parents[2]; info = {}
def box(i): return list(i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox() or ()) if i.mode == 'RGBA' else [0, 0, *i.size]
def put(p, to, k=1, q=84):
    i = Image.open(p); i = i.convert('RGBA'); i = i.convert('RGB') if i.getchannel('A').getextrema()[0] > 250 else i; w, h = i.size
    if k != 1: i = i.resize((round(w * k), round(h * k)), Image.LANCZOS)
    to.parent.mkdir(parents=True, exist_ok=True); i.save(to, quality=q, method=6); info[str(to.relative_to(app))] = {'sheet': [w, h], 'size': list(i.size), 'box': box(i)}
for p in sorted(src.glob('*.png')):
    n = p.stem; g = n.split('_')[0]
    if n.startswith(('thing_', 'shape_')): put(p, app / f'engines/props/1/{n}.webp', 256 / 420 if g == 'thing' else .5); continue
    if g == 'ui': put(p, app / f'engines/props/1/{n[3:]}.webp', {'ui_paper': .75}.get(n, .75), 82); continue
    if not box(Image.open(p).convert('RGBA')): print('empty', n); continue
    if g == 'bg': put(p, app / f'check/art/r23/{n[3:]}/bg.webp', 1, 78); continue
    if g == 'person': put(p, app / f'check/art/r23/faces/{n}.webp', 408 / 720); continue
    if g == 'room': put(p, app / f'check/art/r23/palace/{n}.webp', 1, 78); continue
    put(p, app / f'check/art/r23/{g}/{n[len(g) + 1:]}.webp', 1 if g in ('pm', 'crane', 'series', 'symspan', 'xword', 'matrix') else .8)
for d in sorted({str(Path(k).parent) for k in info}):
    (app / d / 'parts.json').write_text('{\n' + ',\n'.join(f'  "{Path(k).stem}": {json.dumps(v)}' for k, v in info.items() if str(Path(k).parent) == d) + '\n}\n'); print(d, sum(f.stat().st_size for f in (app / d).glob('*.webp')) // 1024, 'KB')
