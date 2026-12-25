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
for g, q, parts in (('guard', 80, {'booth': (300, 538), 'bar': (960, 68), 'stand': (96, 192), 'car': (400, 431), 'van': (400, 431), 'bus': (400, 431), 'cart': (400, 431), 'color': (210, 180)}),
                    ('nav', 78, {**{f'block_{i}': (192, 192) for i in range(1, 7)}, 'car': (180, 240), 'flag': (150, 180), 'card': (196, 266), 'card_back': (196, 266), 'arrow_up': (150, 150), 'arrow_right': (150, 150)}),
                    ('mmap', 78, {'ground': None, 'roof': (180, 180), 'palm': (160, 160), 'paper': (640, 640), 'pin': (130, 208), 'north': (98, 140)}),
                    ('hood', 80, {'wall': (400, 600), **{f'roof_{i}': (480, 195) for i in (1, 2, 3)}, **{f'window_{i}': (180, 180) for i in (1, 2, 3)}, **{f'awning_{i}': (390, 120) for i in (1, 2, 3)}, **{f'door_{i}': (168, 233) for i in (1, 2, 3)}, **{f'pot_{i}': (130, 176) for i in (1, 2, 3)}}),
                    ('mot', 78, {'boat': (315, 360), 'boat_lit': (315, 360)}), ('code', 80, {'ring': (300, 345), 'glass': (200, 200)}),
                    ('rover', 78, {'ship': (238, 294), 'rock': (224, 224), 'isle': (224, 224), 'dock': (238, 294), 'buoy': (153, 180), 'card': (196, 210), 'sign_forward': (130, 130), 'sign_right': (130, 130), 'sign_repeat': (130, 130)}),
                    ('juggle', 80, {'balloon': (368, 512), 'label': (180, 180), 'cloud_1': None, 'cloud_2': None}), ('piano', 80, {'key': (152, 760), 'key_black': (92, 416), 'felt': (1170, 72)})):
    save('bg_' + g, f'games/{g}/art/bg.webp', q=q)
    for n, s in parts.items(): save(f'{g}_{n}', f'games/{g}/art/{n}.webp', s)
