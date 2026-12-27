# Whole drawings, one for every moment, cut from the painter's sheets: python3 hero.py folder-of-sheets ../../../app/beta/curse/parts [../../../app/beta/curse/parts/crew/hero.js] > /tmp/hero.js, then move it to parts/crew/hero.js
# With the table of now as the third word, only the movements whose sheets are in the folder are cut again, and the rest stay as they are. WALKB is the walk of twelve drawings: it takes the place of WALK, and a sheet mended by the painter (_FIX) the place of the first
# A sheet is HERO_<WHO>_<ACTION>_<n>.png, four figures in a row, the ground at 1335. Figures are told apart by their outlines and not by the cells, for a long stride may leave its cell.
# Of a frame: [x, y, w, h in the picture of its action, the middle of the chest from its left side, the ground from its top], all in points of the picture. Problems are told on the error stream
import sys, os, re, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; OLD = json.loads(re.search(r'HERO = (.*);', open(sys.argv[3]).read())[1]) if len(sys.argv) > 3 else {}; Q = .62; GROUND = 1335; CHEST = dict(RIWAA=(38, 72, 74), NABDH=(206, 134, 30)); out = {}; groups = {}
# what is not shown: the first poses of the one whose movements are all drawn, and a first step walked in another manner than the rest
SKIP = {('RIWAA', 'KEY'), ('NABDH', 'KEY'), ('RIWAA', 'WALK', 1), ('RIWAA', 'STEP_UP', 2)}
# of his run one step is drawn, land to land: the two drawings before it belong to the other
DROP = {('NABDH', 'RUN', 2): 2}
# where a climbing figure holds on, in points of its sheet: the hands on a wall, the hands on a rope (its feet keep one height). None: the lowest point of the figure
HOLD = dict(RIWAA=dict(WALL={1: (1097, 653), 2: (1712, 537), 3: (2394, 455), 4: (473, 618), 5: (1120, 624), 6: (1817, 641), 7: (2243, 688), 8: None, 9: None, 10: None, 11: None}, LADDER={i: None for i in range(8)}, ROPE={0: (451, 1307), 1: (1038, 1295), 2: (1712, 1247), 3: (2380, 1247), 4: (428, 1247), 5: (1073, 1247), 6: (1699, 1247), 7: (2347, 1247)}, STEP_DOWN={0: None, 1: (None, 1106)}),
    NABDH=dict(WALL={2: (1817, 418), 3: (2335, 356), 4: (380, 520), 5: (1001, 748), 6: (1652, 712), 7: (2219, 627), 8: (299, 798), 9: (None, 973), 10: None, 11: None}, LADDER={i: None for i in range(8)}, STEP_UP={1: None}, STEP_DOWN={0: None, 1: None},
        ROPE={0: (435, 1332), 1: (1072, 1440), 2: (1715, 1300), 3: (2342, 1300), 4: (430, 1332), 5: (1065, 1417), 6: (1697, 1300), 7: (2339, 1276)}))
# sheets the painter drew smaller than the rest: by how much they are made larger
GROW = {('NABDH', 'WALL', 2): 1.2, ('NABDH', 'LADDER', 1): 1.2, ('NABDH', 'LADDER', 2): 1.12, ('NABDH', 'ROPE', 1): 1.03, ('NABDH', 'ROPE', 2): 1.12, ('NABDH', 'RUN', 2): 1.08, ('NABDH', 'RUN', 3): 1.08}
files = sorted(os.listdir(IN)); twelve = {f.split('_')[1] for f in files if '_WALKB_' in f}
for f in files:
    if f.replace('.png', '_FIX.png') in files or f.split('_')[1:2] and f.split('_')[1] in twelve and '_WALK_' in f: continue
    m = re.fullmatch(r'HERO_(RIWAA|NABDH)_([A-Z_]+?)_(\d+)\.png', f.replace('_FIX', '').replace('_WALKB_', '_WALK_'))
    if m and '_WALKB_' in f: groups.setdefault((m[1], 'WALK'), []).append((int(m[3]), f))
    elif m and (m[1], m[2]) not in SKIP and (m[1], m[2], int(m[3])) not in SKIP: groups.setdefault((m[1], m[2]), []).append((int(m[3]), f))
for (who, act), L in groups.items():
    F = []
    for no, f in sorted(L):
        grow = GROW.get((who, act, no), 1)
        im = Image.open(f'{IN}/{f}').convert('RGBA'); a = np.array(im); solid = a[..., 3] > 40; l, n = nd.label(nd.binary_dilation(solid, iterations=2)); size = nd.sum(solid, l, range(1, n + 1)); big = [i + 1 for i in np.argsort(-size)[:4] if size[i] > 20000]; box = nd.find_objects(l); big.sort(key=lambda i: box[i - 1][1].start)
        if im.size != (2560, 1536) or len(big) != 4: print(f'! {f}: {im.size}, {len(big)} figures', file=sys.stderr)
        for i in big[DROP.get((who, act, no), 0):]:
            ys, xs = box[i - 1]; b = a[ys, xs].copy(); b[l[ys, xs] != i, 3] = 0; c = np.abs(b[..., :3].astype(int) - CHEST[who]).sum(-1) < 90; c &= b[..., 3] > 200; X = np.flatnonzero(c.sum(0) > 8); w = c.sum(0).astype(float); mid = float((w * np.arange(len(w))).sum() / max(1, w.sum())); h = HOLD[who].get(act, {}).get(len(F), 0); F.append((b, mid if not h or h[0] is None else h[0] - xs.start, GROUND - ys.start if h == 0 else ys.stop - ys.start - 2 if h is None else h[1] - ys.start, grow))
            if act in ('KEY', 'RUN', 'WALK', 'IDLE') and ys.stop > GROUND + 14: print(f'! {f}: a figure stands {ys.stop - GROUND} below the ground', file=sys.stderr)
    P = [Image.fromarray(b).resize((round(b.shape[1] * Q * z), round(b.shape[0] * Q * z)), Image.LANCZOS) for b, *_, z in F]; W = 2000; x = y = row = 0; at = []
    for p in P:
        if x + p.width > W: x = 0; y += row + 2; row = 0
        at.append((x, y)); x += p.width + 2; row = max(row, p.height)
    A = Image.new('RGBA', (W, y + row)); [A.paste(p, q) for p, q in zip(P, at)]; name = f'{who.lower()}_{act.lower()}'; os.makedirs(f'{OUT}/{who.lower()}/art', exist_ok=True); to = f'{OUT}/{who.lower()}/art/{act.lower()}.webp'; A.save(to, quality=76, method=6, alpha_quality=80)
    out.setdefault(who.lower(), {})[act.lower()] = [[*q, *p.size, round(m * Q * z, 1), round(g * Q * z, 1)] for p, q, (_, m, g, z) in zip(P, at, F)]; print(name, len(P), A.size, os.path.getsize(to) // 1024, 'KB', [round(m) for _, m, *_ in F], file=sys.stderr)
for w, a in OLD.items(): out[w] = {**a, **out.get(w, {})}
print('// Written by lab/curse/crew/hero.py from the painted sheets\nexport const SCALE = ' + str(Q) + ', HERO = ' + json.dumps(out, separators=(',', ':')) + ';')
