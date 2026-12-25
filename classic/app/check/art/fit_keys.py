"""The painted buttons of the puzzles (R22): each icon on its wooden ring, the tray and the title plate, into engines/keys/1.
   python3 check/art/fit_keys.py <folder with ui_*.png and ic_*.png>"""
import sys, numpy as np
from pathlib import Path
from PIL import Image
src = Path(sys.argv[1]); to = Path(__file__).resolve().parents[2] / 'engines/keys/1'; to.mkdir(parents=True, exist_ok=True); L = Image.LANCZOS
PALE = {'moon': (255, 206, 92), 'help': (150, 206, 238), 'stages': (198, 224, 142), 'launch': (168, 214, 246)}  # the pale icons get a light colour of their own, so that they show on the pale disc
ring = Image.open(src / 'ui_round.png').convert('RGBA'); n = 0
for p in sorted(src.glob('ic_*.png')):
    k = p.stem[3:]; i = Image.open(p).convert('RGBA')
    if k == 'look': continue
    if k in PALE: a = np.array(i).astype(float); c = a[..., :3]; m = np.clip((c.min(-1) - 120) / 60, 0, 1)[..., None]; a[..., :3] = c * (1 - m) + c * np.array(PALE[k]) / 250 * m; i = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
    b = i.getbbox(); i = i.crop(b); s = 196 / max(i.size); i = i.resize((round(i.width * s), round(i.height * s)), L); q = ring.copy(); q.alpha_composite(i, ((320 - i.width) // 2, (320 - i.height) // 2)); q.resize((150, 150), L).save(to / f'{k}.webp', quality=88, method=6); n += 1
Image.open(src / 'ui_tray.png').resize((1000, 214), L).save(to / 'tray.webp', quality=84, method=6); Image.open(src / 'ui_title.png').resize((540, 144), L).save(to / 'title.webp', quality=86, method=6)
print(n + 2, 'pictures', sum(f.stat().st_size for f in to.iterdir()) // 1024, 'KB')
