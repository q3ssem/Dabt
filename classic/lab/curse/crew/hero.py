# Whole drawings, one for every moment, cut from the painter's sheets: python3 hero.py folder-of-sheets folder-of-art > ../../../app/beta/curse/parts/crew/hero.js
# A sheet is HERO_<WHO>_<ACTION>_<n>.png, four figures in a row, the ground at 1335. Figures are told apart by their outlines and not by the cells, for a long stride may leave its cell.
# Of a frame: [x, y, w, h in the picture of its action, the middle of the chest from its left side, the ground from its top], all in points of the picture. Problems are told on the error stream
import sys, os, re, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; Q = .62; GROUND = 1335; CHEST = dict(RIWAA=(38, 72, 74), NABDH=(206, 134, 30)); out = {}; groups = {}
for f in sorted(os.listdir(IN)):
    m = re.fullmatch(r'HERO_(RIWAA|NABDH)_([A-Z_]+?)_(\d+)\.png', f)
    if m: groups.setdefault((m[1], m[2]), []).append((int(m[3]), f))
for (who, act), L in groups.items():
    F = []
    for _, f in sorted(L):
        im = Image.open(f'{IN}/{f}').convert('RGBA'); a = np.array(im); solid = a[..., 3] > 40; l, n = nd.label(nd.binary_dilation(solid, iterations=2)); size = nd.sum(solid, l, range(1, n + 1)); big = [i + 1 for i in np.argsort(-size)[:4] if size[i] > 20000]; box = nd.find_objects(l); big.sort(key=lambda i: box[i - 1][1].start)
        if im.size != (2560, 1536) or len(big) != 4: print(f'! {f}: {im.size}, {len(big)} figures', file=sys.stderr)
        for i in big:
            ys, xs = box[i - 1]; b = a[ys, xs].copy(); b[l[ys, xs] != i, 3] = 0; c = np.abs(b[..., :3].astype(int) - CHEST[who]).sum(-1) < 90; c &= b[..., 3] > 200; X = np.flatnonzero(c.sum(0) > 8); w = c.sum(0).astype(float); mid = float((w * np.arange(len(w))).sum() / max(1, w.sum())); F.append((b, mid, GROUND - ys.start))
            if act in ('KEY', 'RUN', 'WALK', 'IDLE') and ys.stop > GROUND + 14: print(f'! {f}: a figure stands {ys.stop - GROUND} below the ground', file=sys.stderr)
    P = [Image.fromarray(b).resize((round(b.shape[1] * Q), round(b.shape[0] * Q)), Image.LANCZOS) for b, *_ in F]; W = 2000; x = y = row = 0; at = []
    for p in P:
        if x + p.width > W: x = 0; y += row + 2; row = 0
        at.append((x, y)); x += p.width + 2; row = max(row, p.height)
    A = Image.new('RGBA', (W, y + row)); [A.paste(p, q) for p, q in zip(P, at)]; name = f'{who.lower()}_{act.lower()}'; A.save(f'{OUT}/{name}.webp', quality=88, method=6, alpha_quality=92)
    out.setdefault(who.lower(), {})[act.lower()] = [[*q, *p.size, round(m * Q, 1), round(g * Q, 1)] for p, q, (_, m, g) in zip(P, at, F)]; print(name, len(P), A.size, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB', [round(m) for _, m, _ in F], file=sys.stderr)
print('// Written by lab/curse/crew/hero.py from the painted sheets\nexport const SCALE = ' + str(Q) + ', HERO = ' + json.dumps(out, separators=(',', ':')) + ';')
