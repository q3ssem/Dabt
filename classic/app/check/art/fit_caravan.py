"""Turns the painted art of R13 (batch 2) into what the caravan uses.
   python3 check/art/fit_caravan.py <folder with the PNG files of R13 batch 2> <folder with the PNG files of R12B>
It writes the pictures into games/caravan/art, the places of the small pieces into games/caravan/pieces.js, and the night strip of the world.
The PNG files are only read."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent)); from pieces import pack
src, old = Path(sys.argv[1]), Path(sys.argv[2]); app = Path(__file__).resolve().parents[2]; game = app / 'games/caravan'; art = game / 'art'
rgb = lambda f: np.array(Image.open(f).convert('RGB')).astype(float)
def save(a, n, q=84): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(art / f'{n}.webp', quality=q, method=6)
NIGHT, rows = np.array([.50, .53, .70]), np.arange(2446)[:, None, None]; smooth = lambda v: (lambda k: k * k * (3 - 2 * k))(np.clip(v, 0, 1))
dim = lambda a, k: a * (1 - k) + a * NIGHT * k
save(rgb(src / 'bg_well_day.png'), 'well_day'); save(dim(rgb(src / 'bg_well_night.png'), smooth((rows - 905) / 75)), 'well_night')  # the sand turns light between 905 and 980: the shade comes in with it
g = rgb(src / 'bg_gate_night.png'); save(rgb(src / 'bg_gate_day.png'), 'gate_day'); save(dim(g, smooth((g[..., :1] - g[..., 2:] + 30) / 40) * (rows > 540)), 'gate_night')  # the sand and the rocks, not the sky
for t in ('day', 'night'): save(rgb(src / f'bg_jar_{t}.png'), f'mat_{t}')
save(rgb(src / 'bg_sky_night.png'), 'sky_night'); save(rgb(src / 'map_s1_night.png'), 'map_night')
Image.open(src / 'story_s1_2.png').convert('RGB').resize((900, 900), Image.LANCZOS).save(art / 'story_2.webp', quality=84, method=6)
Image.open(old / 'world_story_night.png').convert('RGB').resize((1200, 260), Image.LANCZOS).save(app / 'core/art/world-story-n.webp', quality=86, method=6)
# the small pieces: 4 pixels of the paintings are one point; 3 are kept, as many as the sharpest phone shows
L = []
def add(n, f, w=None, h=None, box=None, trim=False):
    i = Image.open(f).convert('RGBA'); i = i.crop(i.getbbox()) if trim else i.crop(box) if box else i
    w = w or round(i.width * .75); L.append((n, i.resize((w, h or round(i.height * w / i.width)), Image.LANCZOS)))
for k in '123': add('jar_' + k, src / f'jar_{k}.png', 432, 756)
for k in '1234': add('stone_' + k, src / f'stone_{k}.png')
add('ground', src / 'ground_block.png'); add('arch', src / 'arch_block.png'); add('lintel', src / 'lintel.png'); add('clay', src / 'clay_sheet.png')
add('palm', src / 'palm_mark.png', 420, trim=True); add('handle', src / 'jar_handle.png', 168, trim=True); add('qirba', src / 'qirba.png', 108, trim=True)
for k, w in (('dim', 90), ('lit', 126), ('end', 126)): add('star_' + k, src / f'star_{k}.png', w, trim=True)
for k, w, h, c, r in (('4x4', 1088, 1056, 232, 4), ('5x5', 1320, 1288, 232, 5), ('5x6', 1220, 1400, 212, 6)):  # a mould is two walls and a floor: the empty middle is left out
    y = 48 + c * (r - 1); f = src / f'mould_{k}.png'; add(f'm{k}_l', f, box=(0, 0, 88, y)); add(f'm{k}_r', f, box=(w - 88, 0, w, y)); add(f'm{k}_b', f, box=(0, y, w, h))
for k in ('idle', 'move', 'happy'): add('hero_' + k, old / f'hero_s1_{k}.png', 330)
for k in ('done', 'goal', 'locked', 'open'): add('stop_' + k, old / f'stop_{k}.png', 180)
at, size = pack(L, art / 'pieces.webp')
(game / 'pieces.js').write_text('// The place of every small piece in art/pieces.webp, [x, y, width, height]. Written by check/art/fit_caravan.py.\nexport const SIZE = [%d, %d];\nexport const AT = {\n%s\n};\n' % (*size, ',\n'.join(f"  '{n}': {v}" for n, v in at.items())))
