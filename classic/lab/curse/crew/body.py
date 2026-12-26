# Cuts the BODY 3 sheets of one of the crew into one picture and prints its rig: python3 body.py folder-of-sheets folder-of-art > ../../../app/beta/curse/parts/crew/rig.js
# Every sheet is 4 by 4 cells of 512. All sides of one body are drawn to one scale, each part in the middle of its cell, limbs upright: so one table of joints serves every body drawn this way.
# The numbers of the rig are in points of the sheets. A part: [x, y, w, h in the picture, joint x, joint y in the part, how far down to the next joint, how far across]
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; Q = .72
VIEW = dict(f='FRONT', q='Q', s='SIDE', r='R', b='BACK')
CELL = [['head', 'tail', 'torso', 'skirt'], ['uaN', 'uaF', 'faN', 'faF'], ['thN', 'thF', 'shN', 'shF'], ['ftN', 'ftF', 'bag', 'sash']]
MIRROR = dict(riwaa=[], nabdh=[8, 9, 10, 12, 13, 14, 15])  # hands whose thumb is on the other side
# where the inside of a collar and of an armhole is seen, in the cell
COLLAR = dict(riwaa=dict(f=(255, 162), q=(272, 161)), nabdh=dict(f=(255, 191), q=(257, 193)))
NECK = dict(riwaa=dict(f=256, q=264), nabdh=dict(f=256, q=262))
SLEEVE = dict(riwaa=dict(q=(204, 215), s=(242, 215), r=(294, 217)), nabdh=dict(q=(214, 235, 17, 33), s=(253, 236, 23, 32)))  # his has no seam below: an oval, by hand
CREAM = (238, 212, 168)
# the joints, from the ends of a limb: how far in from the top and from the bottom
ENDS = dict(ua=(.15, .12), fa=(.13, .05), th=(.17, .1), sh=(.09, .07))
def flood(a, seed, tol):
    x, y = seed; near = np.abs(a[..., :3].astype(int) - a[max(0, y - 2):y + 3, x - 2:x + 3, :3].reshape(-1, 3).mean(0)).sum(-1) < tol; l, _ = nd.label(near & (a[..., 3] > 60)); return l == l[y, x]
def bare(a, y0, y1):  # no ink across a joint: what lies under the next part is plain
    m = a[..., 3] > 200; z = a[y1:y1 + 20][m[y1:y1 + 20]][:, :3]; c = np.median(z, axis=0); g = a[..., :3].astype(int).sum(-1); d = m & (g < c.sum() * .86); d[:y0] = d[y1:] = False; a = a.copy(); a[nd.binary_dilation(d, iterations=1) & (np.mgrid[:512, :512][0] < y1), :3] = c; return a
def cap(a, y0, y1, src, calm=.0):  # the cut end of a limb, painted over with the cloth beside it; the outline stays
    ys = np.flatnonzero((a[..., 3] > 128).any(1)); inner = nd.binary_erosion(a[..., 3] > 200, iterations=5); o = a.copy()
    for y in range(y0, y1):
        t = min(ys[-1] - 6, max(ys[0] + 6, 2 * src - y)); X, S = np.flatnonzero(inner[y]), np.flatnonzero(inner[t])
        if len(X) < 4 or len(S) < 4: continue
        row = a[t, np.linspace(S[0] + 1, S[-1] - 1, X[-1] + 1 - X[0]).astype(int), :3].astype(float); o[y, X[0]:X[-1] + 1, :3] = row * (1 - calm) + np.median(a[inner][:, :3], axis=0) * calm
    return o
def fade(a, y0, y1): r = np.clip((np.arange(a.shape[0]) - y0) / (y1 - y0), 0, 1)[:, None]; a = a.copy(); a[..., 3] = (a[..., 3] * r).astype(np.uint8); return a
def solid(a): m = np.percentile(a[..., 3][a[..., 3] > 60], 80) if (a[..., 3] > 60).any() else 255; a = a.copy(); a[..., 3] = np.clip(a[..., 3].astype(float) * 255 / (m * .985), 0, 255).astype(np.uint8); return a
def keep(a): l, n = nd.label(a[..., 3] > 30); big = 1 + np.argmax(nd.sum(a[..., 3] > 30, l, range(1, n + 1))); a = a.copy(); a[~nd.binary_dilation(l == big, iterations=2), 3] = 0; return a
rig = {}
for who in ('riwaa', 'nabdh'):
    sheet = lambda n: np.array(Image.open(f'{IN}/{who.upper()}_{n}.png').convert('RGBA')); parts = []
    def add(name, a, joint, long=0, across=0): ys, xs = np.where(a[..., 3] > 12); x0, y0 = xs.min() - 2, ys.min() - 2; parts.append([name, a[max(0, y0):ys.max() + 3, max(0, x0):xs.max() + 3], joint[0] - max(0, x0), joint[1] - max(0, y0), long, across])
    for w, file in VIEW.items():
        S = sheet('BODY_' + file)
        for r in range(4):
            for c in range(4):
                p = CELL[r][c]; a = S[r * 512:r * 512 + 512, c * 512:c * 512 + 512]
                if (a[..., 3] > 40).sum() < 50 or p == 'head' and w in 'qs' or p == 'sash' and w in 'rb': continue
                a = keep(solid(a)); m = a[..., 3] > 128; ys = np.flatnonzero(m.any(1)); t, b = ys[0], ys[-1]; h = b - t; mid = lambda y: float(np.flatnonzero(m[int(y)])[[0, -1]].mean())
                if p[:2] in ENDS:
                    k = p[:2]; e0, e1 = ENDS[k]; j, n = t + h * e0, b - h * e1; tall = who == 'riwaa'
                    if tall and k in ('th', 'sh'): a = cap(a, t + 4, t + 44, t + 46, .75); a = cap(a, b - 40, b - 3, b - 42, .5)
                    if tall and k == 'ua': a = cap(a, t + 3, t + 32, t + 34, .5); a = cap(a, b - 20, b - 3, b - 21)
                    if tall and k == 'fa': a = cap(a, t + 3, t + 26, t + 28); a = cap(a, b - 14, b - 2, b - 15)
                    X = np.flatnonzero(m[int(n)]); half = float(X[-1] - X[0]) / 2; C = np.median(a[int(n) - 14:int(n) - 2, X[0] + 8:X[-1] - 8, :3].reshape(-1, 3), axis=0).astype(int)
                    if k in ('ua', 'th'): a = bare(a[::-1], 0, int(511 - b + h * e1 * .95))[::-1]; z = int(b - h * e1 * 1.1); inner = nd.binary_erosion(a[..., 3] > 128, iterations=5); a = a.copy(); a[z:, :, 3] = np.where(inner[z:], a[z:, :, 3], 0); a = fade(a[::-1], 505 - b, 505 - b + h * .05)[::-1]  # a little narrower there, so that the ink of the part below goes round the joint
                     # laid softly over the next part
                    add(f'{w}_{p}', a, (mid(j), j), n - j, mid(n) - mid(j))
                    if k in ('ua', 'th'): parts[-1] += [half, '#%02x%02x%02x' % tuple(C)]
                elif p == 'head': add(f'{w}_head', a, (mid(b - 8), b - 4))
                elif p == 'tail': add(f'{w}_tail', a, (mid(t + 25), t + 25))
                elif p == 'torso':
                    if w in SLEEVE[who]: x, y, *oval = SLEEVE[who][w]; Y, X = np.mgrid[:512, :512]; f = (((X - x) / oval[0]) ** 2 + ((Y - y) / oval[1]) ** 2 < 1) & (a[..., 3] > 200) if oval else flood(a, (x, y), 150); f[:, :x - 48] = f[:, x + 48:] = False; f = nd.binary_fill_holes(nd.binary_closing(f, iterations=3)); f = nd.binary_dilation(f, iterations=2); g = a[..., :3].mean(-1, keepdims=True); a[f, :3] = np.clip(np.array(CREAM) * (.86 + .3 * (g[f] / g[f].mean() - 1)), 0, 255)
                    if w in COLLAR[who]:
                        f = nd.binary_dilation(flood(a, COLLAR[who][w], 130), iterations=3); f[t + (30 if who == 'riwaa' else 23):] = False; X = np.mgrid[:512, :512][1]; f &= np.abs(X - NECK[who][w]) < (27 if who == 'riwaa' else 20); a[f, 3] = 0
                        for x in np.flatnonzero(f.any(0)): a[:np.flatnonzero(f[:, x]).max(), x, 3] = 0
                    add(f'{w}_torso', a, (mid(b - 14), b - 14), h - 14)
                elif p == 'skirt': add(f'{w}_skirt', a, (mid(t + 3), t + 3), h)
                elif p[:2] == 'ft': xs = np.flatnonzero(m[t + 8]); j = float(xs[[0, -1]].mean()); X = np.flatnonzero(m[b - 6]); add(f'{w}_{p}', a, (j, t + 10), b - t - 10); parts[-1] += [float(X[0] - j), float(X[-1] - j)]
                elif p == 'bag': a = a.copy(); a[:int(t + h * .535), :, 3] = 0; a = keep(a); xs = np.flatnonzero((a[..., 3] > 128).any(0)); add(f'{w}_bag', a, (float(xs[[0, -1]].mean()), t + h * .56))
                else: add(f'{w}_sash', a, (mid(t + 10), t + 8))
    S = sheet('FACES')
    for i in range(16): a = keep(solid(S[i // 4 * 512:i // 4 * 512 + 512, i % 4 * 512:i % 4 * 512 + 512])); m = a[..., 3] > 128; b = np.flatnonzero(m.any(1))[-1]; x = np.flatnonzero(m[b - 8]); add(f'{"qs"[i // 8]}_face{i % 8}', a, (float(x[[0, -1]].mean()), b - 4))
    S = sheet('HANDS')
    for i in range(16):
        a = keep(solid(S[i // 4 * 512:i // 4 * 512 + 512, i % 4 * 512:i % 4 * 512 + 512]));
        if i in MIRROR[who]: a = a[:, ::-1]
        m = a[..., 3] > 128; ys = np.flatnonzero(m.any(1)); t = ys[0]; x = np.flatnonzero(m[t + 6]); add(f'hand{i}', fade(a, t - 1, t + 9), (float(x[[0, -1]].mean()), t + 9), float(ys[-1] - t - 9))
    # one picture for the whole body
    im = [(n, Image.fromarray(a).resize((max(1, round(a.shape[1] * Q)), max(1, round(a.shape[0] * Q))), Image.LANCZOS)) for n, a, *_ in parts]; order = sorted(range(len(im)), key=lambda i: -im[i][1].height); W = 1500; x = y = row = 0; at = {}
    for i in order:
        w, h = im[i][1].size
        if x + w > W: x = 0; y += row + 2; row = 0
        at[i] = (x, y); x += w + 2; row = max(row, h)
    A = Image.new('RGBA', (W, y + row))
    for i, (n, p) in enumerate(im): A.paste(p, at[i])
    A.save(f'{OUT}/{who}_body.webp', quality=90, method=6, alpha_quality=95); T = {}
    for i, (n, a, jx, jy, long, across, *more) in enumerate(parts): T[n] = [*at[i], *im[i][1].size, *(v if isinstance(v, str) else round(float(v), 1) for v in (jx, jy, long, across, *more))]
    rig[who] = T; print(who, A.size, len(parts), file=sys.stderr)
print('// Written by lab/curse/crew/body.py: where every part is in the picture of the body, and its joints\nexport const Q = ' + str(Q) + ', PART = ' + json.dumps(rig, separators=(',', ':')) + ';')
