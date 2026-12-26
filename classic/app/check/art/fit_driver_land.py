# R24B: the twelve painted scenes of the six lands become loose pieces with soft edges, and one sheet of sand for all. Usage: fit_driver_land.py <folder of PNG> <folder of the cars>
import sys, os, json
import numpy as np, cv2
from PIL import Image
IN, CARS = sys.argv[1:3]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../games/driver/art/')
N = ['oasis', 'village', 'orchard', 'rocks', 'wadi', 'palms']; size = {}
for k, n in enumerate(N):
    a = np.asarray(Image.open(f'{IN}/land_{k+1}_{n}.png').convert('RGB')); lab = cv2.cvtColor(a, cv2.COLOR_RGB2LAB).astype(int); med = np.median(lab.reshape(-1, 3), 0)
    m = ((lab[..., 0] < med[0] - 32) | (abs(lab[..., 1] - med[1]) > 13) | (lab[..., 2] < med[2] - 22)).astype('uint8'); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    c, L, S, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((61, 61), 'uint8'))); big = sorted([j for j in range(1, c) if (m * (L == j)).sum() > 1500], key=lambda j: -(m * (L == j)).sum())
    E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
    for i, j in enumerate(big):
        q = m * (L == j).astype('uint8'); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, E(41)); cs, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(q, cs, -1, 1, -1)
        al = cv2.GaussianBlur(cv2.dilate(q, E(27)).astype(np.float32), (0, 0), 5); ys, xs = np.where(al > .01); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        o = Image.fromarray(np.dstack([a[y0:y1, x0:x1], (al[y0:y1, x0:x1] * 255).astype('uint8')]), 'RGBA'); name = f'{n}_{i+1}'; o.save(f'{OUT}{name}.webp', quality=84, method=6); size[name] = o.size
Image.open(f'{IN}/land_1_oasis.png').convert('RGB').crop((40, 1420, 1040, 2400)).save(OUT + 'sand.webp', quality=78, method=6)
for a, b in (('car_top', 'car'), ('car_top_lit', 'car_lit')): Image.open(f'{CARS}/{a}.png').convert('RGBA').resize((216, 432), Image.LANCZOS).save(f'{OUT}{b}.webp', quality=90, method=6)
print(json.dumps(size))
