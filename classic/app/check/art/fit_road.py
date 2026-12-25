"""The painted art of R15 (stops 5 to 8 of the caravan) as the game uses it.   python3 check/art/fit_road.py <folder with the 52 PNG files>
Writes games/caravan/art/r_*.webp (they come with their stage) and games/caravan/road.js. The PNG files are only read."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent)); from pieces import pack
src = Path(sys.argv[1]); game = Path(__file__).resolve().parents[2] / 'games/caravan'; art = game / 'art'; L = []
rock = Image.open(Path(__file__).with_name('road_rock.png'))
for n in ('palm', 'arches', 'valley', 'oasis'):
    for t in ('day', 'night'):
        i = Image.open(src / f'bg_{n}_{t}.png').convert('RGB'); assert i.size == (1400, 2446)
        if n == 'arches': i.paste(i.crop((50, 1925, 345, 2050)), (400, 1846), rock)  # the channel was cut straight at its head: a rock of the same painting lies there
        if (n, t) == ('valley', 'night'):  # its ground is too light for the night: the shade comes in below the hills
            v = np.clip((np.arange(2446)[:, None, None] - 480) / 260, 0, 1); i = Image.fromarray((np.array(i) * (1 - v + v * np.array([.66, .64, .80]))).astype('uint8'))
        i.save(art / f'r_{n}_{t}.webp', quality=84, method=6)
for f in sorted(src.glob('*.png')):
    n = f.stem
    if n.startswith('bg_'): continue
    i = Image.open(f).convert('RGBA'); k = .5 if n.endswith('_panel') else .75; i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
    if n.startswith('frond'): j = Image.new('RGBA', (i.width, i.height + 60)); j.paste(i, (0, 0)); j.paste(i.crop((0, 0, i.width, 60)), (0, i.height)); i = j  # its start once more at the end, so that a cut never meets the edge
    L.append((n, i))
at, size = pack(L, art / 'r_road.webp')
(game / 'road.js').write_text('// The place of every piece in art/r_road.webp, [x, y, width, height]. Written by check/art/fit_road.py.\nexport const AT = {\n' + ',\n'.join(f"  '{n}': {v}" for n, v in at.items()) + '\n};\n')
