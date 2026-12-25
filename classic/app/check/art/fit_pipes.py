"""Puts the painted world of «ماء إلى البيت» (R16, R17) into the game: the cut-away buildings, the lands, the two skies and the pieces.
   python3 check/art/fit_pipes.py <folder with the PNG files of all batches> [another folder] ...
It writes games/pipes/art/env_*.webp, pieces.webp and games/pipes/world.js. The PNG files are only read."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent)); from pieces import pack
src = {p.stem: p for d in sys.argv[1:] for p in Path(d).rglob('*.png')}; game = Path(__file__).resolve().parents[2] / 'games/pipes'; art = game / 'art'
def get(n, size): i = Image.open(src[n]).convert('RGBA'); assert i.size == size, (n, i.size); return i
houses, blds, lands = (sorted(n[-2:] for n in src if n.startswith(k)) for k in ('house_', 'bldg_', 'land_')); walks = {}
for t in ('day', 'night'): get(f'sky_{t}', (1400, 700)).convert('RGB').save(art / f'env_sky_{t}.webp', quality=84, method=6)
for n in lands: get(f'land_{n}', (1400, 2446)).crop((0, 460, 1400, 2446)).save(art / f'env_l{n}.webp', quality=74, method=6)  # the sky above is empty
for n in houses: get(f'house_{n}', (1320, 840)).resize((990, 630), Image.LANCZOS).save(art / f'env_h{n}.webp', quality=78, method=6)
for n in blds: get(f'bldg_{n}', (1440, 840)).resize((1080, 630), Image.LANCZOS).save(art / f'env_b{n}.webp', quality=78, method=6)
for n in sorted({k[5:7] for k in src if k.startswith('walk_')}):  # the one who walks in the place, its steps side by side
    S = [get(k, (320, 260)).resize((240, 195), Image.LANCZOS) for k in (f'walk_{n}_a', f'walk_{n}_b') if k in src]; w = Image.new('RGBA', (240 * len(S), 195)); [w.paste(q, (240 * j, 0)) for j, q in enumerate(S)]; w.save(art / f'env_w{n}.webp', quality=86, method=6); walks[n] = len(S)
L = [(n, get(n, (240, 240)).resize((204, 204), Image.LANCZOS)) for k in ('straight', 'elbow', 'tee', 'cross') for n in (k + '_dry', k + '_wet')]
for n, i in L[1::2]:  # where the water of a piece is: the moving light is laid there alone
    a = np.array(i).astype(int); m = (a[..., 2] > a[..., 0] + 24) & (a[..., 1] > a[..., 0] + 14) & (a[..., 3] > 200); z = np.zeros(a.shape, 'uint8'); z[..., :3] = 255; z[..., 3] = m * 255; L.append((n[:-4] + '_m', Image.fromarray(z)))
L += [('bracket', get('bracket', (240, 240)).resize((204, 204), Image.LANCZOS)), ('inlet', get('inlet', (108, 200)).resize((81, 150), Image.LANCZOS)), ('leak', get('leak', (96, 96))), ('tank', get('tank', (560, 432)).resize((420, 324), Image.LANCZOS)), ('tex', Image.open(Path(__file__).with_name('pipes_water.png')).convert('RGBA'))]
at, _ = pack(L, art / 'pieces.webp')
(game / 'world.js').write_text('// The houses, the buildings, the lands and the walkers (with their number of steps) that are painted, and the place of every piece in art/pieces.webp, [x, y, width, height]. Written by check/art/fit_pipes.py.\n' + f"export const HOUSES = {houses}, BLDGS = {blds}, WALKS = {walks}, LANDS = {lands};\nexport const AT = {{\n" + ',\n'.join(f'  {n}: {v}' for n, v in at.items()) + '\n};\n')
