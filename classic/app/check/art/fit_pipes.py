"""Turns the painted houses and places of R13 into what the pipes puzzle uses.
   python3 check/art/fit_pipes.py <folder with the PNG files> 02 04 05 06 07 08 09 10
With --homes only the houses are made again.
It prints the colour of the sand by day and by night: these go into ENV in games/pipes/look-modern.js."""
import sys, numpy as np
from pathlib import Path
from PIL import Image
src, ids = Path(sys.argv[1]), [a for a in sys.argv[2:] if a != '--homes']; out = Path(__file__).resolve().parents[2] / 'games/pipes/art'
DARKEN = {'01', '03'}  # the first two were painted with a night sand as light as the day's
LIGHTEN = {'04', '09'}  # the sand of these is near the colour of the copper by day: the sand alone is made lighter, from the horizon down
def home(i):
    """the dry house and the wet one stand side by side in one file; its name starts as the place's does, so that it comes with its own stage"""
    both = Image.new('RGBA', (1140, 556))
    for k, s in enumerate(('dry', 'wet')): both.paste(Image.open(src / f'home_{i}_{s}.png').convert('RGBA').resize((570, 556), Image.LANCZOS), (k * 570, 0))
    both.save(out / f'env_{i}_home.webp', quality=88, method=6)
for i in ids:
    home(i)
    if '--homes' in sys.argv: continue
    tone = []
    for t in ('day', 'night'):
        a = np.array(Image.open(src / f'env_{i}_{t}.png').convert('RGB')).astype(float); assert a.shape == (2446, 1400, 3), a.shape
        if t == 'night' and i in DARKEN: k = np.clip((np.arange(2446)[:, None, None] - 444) / 6, 0, 1); a = a * (1 - k) + a * np.array([.50, .53, .70]) * k
        if t == 'day' and i in LIGHTEN: k = np.clip((np.arange(2446)[:, None, None] - 446) / 6, 0, 1) * .42; a = a * (1 - k) + np.array([255, 226, 184]) * k
        tone.append('#%02x%02x%02x' % tuple(int(v) for v in a[700:].mean((0, 1)))); Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(out / f'env_{i}_{t}.webp', quality=84, method=6)
    print(f"['{i}', '{tone[0]}', '{tone[1]}'],")
