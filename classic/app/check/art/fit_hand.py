"""Puts the hand-painted pictures of the games (R20) into their folders, in the size the phone needs.
   python3 check/art/fit_hand.py <folder with the PNG files> [another folder] ...
Only the pictures that are there are written. The PNG files are only read."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
src = {p.stem: p for d in sys.argv[1:] for p in Path(d).rglob('*.png')}; app = Path(__file__).resolve().parents[2]
def save(n, to, size=None, q=88, how=None):
    if n not in src: return print('missing', n)
    i = Image.open(src[n]); i = i.convert('RGBA' if i.mode == 'RGBA' else 'RGB'); i = how(i) if how else i
    if size: i = i.resize(size, Image.LANCZOS)
    p = app / to; p.parent.mkdir(parents=True, exist_ok=True); i.save(p, quality=q, method=6); print(to, i.size, p.stat().st_size // 1024, 'KB')
def tail(i):  # the car is seen from behind: its two yellow lamps are red
    a = np.array(i).astype(float); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (y > 215) & (y < 285) & ((x < 115) | (x > 365)) & (r > 150) & (r - b > 45) & (r > g); v = (r / 235)[m]; a[m, 0] = 214 * v; a[m, 1] = 58 * v; a[m, 2] = 44 * v; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
save('ui_board', 'engines/hand/1/board.webp', (800, 240)); save('ui_button', 'engines/hand/1/button.webp', (800, 216))
save('bg_driver', 'games/driver/art/bg.webp', q=80); save('driver_road', 'games/driver/art/road.webp', (384, 384), 80); save('driver_car', 'games/driver/art/car.webp', how=tail)
for n, s in (('plate', (216, 216)), ('post', (48, 304)), ('palm', (352, 544)), ('rock', None), ('bush', None)): save('driver_' + n, f'games/driver/art/{n}.webp', s)
save('bg_compass', 'games/compass/art/bg.webp', q=78); save('compass_map', 'games/compass/art/map.webp', q=80); save('compass_cloth', 'games/compass/art/cloth.webp', q=78); save('compass_dial', 'games/compass/art/dial.webp', (760, 760)); save('compass_needle', 'games/compass/art/needle.webp', (120, 440))
for n in ('tower', 'palm', 'dome', 'tent', 'well', 'boat', 'mill', 'home'): save('land_mark_' + n, f'games/compass/art/land_{n}.webp', (256, 256))
