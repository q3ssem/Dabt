# R31: the two coast puzzles from the painter's files.  python3 check/art/fit_r31.py <folder with light/ and boats/>
import cv2, numpy as np, os, sys
SRC = sys.argv[1]; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'games')
rd = lambda p: cv2.imread(f'{SRC}/{p}.png', cv2.IMREAD_UNCHANGED)
def save(im, p, q=80): cv2.imwrite(f'{G}/{p}', im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(p, im.shape[1::-1], os.path.getsize(f'{G}/{p}') // 1024, 'KB')
def small(im, w, h):   # colour weighted by alpha, so that no pale rim appears
    f = im.astype(np.float32); a = f[..., 3:] / 255; f[..., :3] *= a; f = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA); f[..., :3] /= np.maximum(f[..., 3:] / 255, 1e-4); return f.clip(0, 255).astype(np.uint8)
def lay(sheet, im, cx, cy, s):  # im on the sheet, its middle at cx, cy
    im = small(im, round(im.shape[1] * s), round(im.shape[0] * s)); h, w = im.shape[:2]; x, y = round(cx - w / 2), round(cy - h / 2); x0, y0, x1, y1 = max(0, x), max(0, y), min(sheet.shape[1], x + w), min(sheet.shape[0], y + h); sheet[y0:y1, x0:x1] = im[y0 - y:y1 - y, x0 - x:x1 - x]
ground = lambda p, o: save(cv2.resize(rd(p)[..., :3], (1240, 1864), interpolation=cv2.INTER_AREA), o)
for t, n in (('day', ''), ('night', '-n')):
    ground(f'light/light_bg_{t}', f'light/art/bg{n}.webp')
    for k in (1, 2, 3): ground(f'boats/boats_{k}-{t}', f'boats/art/bg_{k}{n}.webp')
# light: one row of cells of 174 (58 points at three times). Lamps, the two mirrors, the stone, then every crystal unlit and lit
C = 174; names = [f'lamp_{c}' for c in ('red', 'yellow', 'blue')] + ['mirror', 'mirror_half', 'block'] + [f'gem_{c}_{s}' for c in ('red', 'yellow', 'blue', 'orange', 'purple', 'green', 'white') for s in ('off', 'on')]
S = np.zeros((C, C * len(names), 4), np.uint8)
for i, n in enumerate(names):
    im = rd('light/' + n); k = {'l': 150 / 410, 'm': 156 / 410, 'b': 112 / 410, 'g': (102 if n.endswith('on') else 90) / 410}[n[0]]
    if n.endswith('off'):  # asleep: the same stone with its light gone
        h = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype(np.float32); h[..., 1] *= .9; h[..., 2] *= .74; im[..., :3] = cv2.cvtColor(h.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
    lay(S[:, i * C:(i + 1) * C], im, C / 2, C / 2 + (-6 if n[0] == 'l' else 0), k)
save(S, 'light/art/pieces.webp', 86)
# boats: the boats and rings stay; five rocks. The water painted round a rock is made thin and fades out, so that it sits in any of the three seas
old = cv2.imread(f'{G}/boats/art/sheet.webp', cv2.IMREAD_UNCHANGED)[0:174, 0:886]; B = np.zeros((196 + 192, 196 * 5, 4), np.uint8); B[:174, :886] = old
for i in range(5):
    im = rd(f'boats/rock_{i + 1}'); hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV); H, s, v = [hsv[..., j].astype(np.float32) for j in range(3)]; a = im[..., 3].astype(np.float32) / 255
    sea = ((H > 58) & (H < 105) & (s > 38)).astype(np.uint8); foam = ((v > 205) & (s < 60)).astype(np.uint8); body = ((sea | foam) == 0).astype(np.uint8) * (a > .5); body = cv2.morphologyEx(body.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(body); body = np.isin(lab, [j for j in range(1, n) if st[j, 4] > 500]).astype(np.uint8); body = cv2.morphologyEx(body, cv2.MORPH_CLOSE, np.ones((17, 17), np.uint8)); body = cv2.drawContours(np.zeros_like(body), cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], -1, 1, -1)
    d = cv2.distanceTransform(1 - body, cv2.DIST_L2, 5); near = np.clip(1 - (d - 6) / 62, 0, 1); near = near * near * (3 - 2 * near); w = np.where(foam > 0, .95, .34) * near; soft = cv2.GaussianBlur(body.astype(np.float32), (0, 0), 1.2); im[..., 3] = (a * np.maximum(soft, w) * 255).clip(0, 255).astype(np.uint8)
    lay(B[196:388, i * 196:i * 196 + 192], im, 96, 96, 184 / 512)
save(B, 'boats/art/sheet.webp', 86)
f = rd('boats/rope')[62:190, 128:266]; save(small(f, 48, 45), 'boats/art/float.webp', 88)
