"""Turns the painted houses and places of R13 into what the pipes puzzle uses.
   python3 check/art/fit_pipes.py <folder with the PNG files> 02 04 05 06 07 08 09 10
It prints the colour of the sand by day and by night: these go into ENV in games/pipes/look-modern.js."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
src, ids = Path(sys.argv[1]), sys.argv[2:]; out = Path(__file__).resolve().parents[2] / 'games/pipes/art'
DARKEN = {'01', '03'}  # the first two were painted with a night sand as light as the day's
for i in ids:
    for s in ('dry', 'wet'): Image.open(src / f'home_{i}_{s}.png').convert('RGBA').resize((570, 556), Image.LANCZOS).save(out / f'home_{i}_{s}.webp', quality=88, method=6)
    tone = []
    for t in ('day', 'night'):
        a = np.array(Image.open(src / f'env_{i}_{t}.png').convert('RGB')).astype(float); assert a.shape == (2446, 1400, 3), a.shape
        if t == 'night' and i in DARKEN: k = np.clip((np.arange(2446)[:, None, None] - 444) / 6, 0, 1); a = a * (1 - k) + a * np.array([.50, .53, .70]) * k
        tone.append('#%02x%02x%02x' % tuple(int(v) for v in a[700:].mean((0, 1)))); Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(out / f'env_{i}_{t}.webp', quality=84, method=6)
    print(f"['{i}', '{tone[0]}', '{tone[1]}'],")
