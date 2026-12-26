# The other four sides of a body: python3 views.py folder-of-paintings folder-of-art. Every head, dress and shoe of the VIEWS sheet is found again on the TURN painting, so its place and size are measured and not guessed.
import sys, json, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; Q = .42; V = 'fsrb'
# read off the TURN painting, 2475 wide: the middle of the body and, for the right and the left side of the body, the shoulder and the hip
B = {
 'riwaa': dict(up=(549, 899), mid=(248, 1235, 1722, 2225), arm=((166, 344), (1238, 1250), (1800, 1645), (2308, 2140)), leg=((180, 318), (1232, 1240), (1752, 1640), (2300, 2154)), tail=(None, (1177, 458), (1685, 456), (2224, 456))),
 'nabdh': dict(up=(836, 1050), mid=(248, 1240, 1735, 2228), arm=((190, 308), (1238, 1248), (1788, 1692), (2284, 2172)), leg=((207, 292), (1240, 1246), (1757, 1690), (2271, 2186)), tail=(None,) * 4)}
def alpha(a): m = a[..., 3].max(); a[..., 3] = np.clip(a[..., 3].astype(float) * 255 / (m * .98), 0, 255); return a
def flat(a, bg=235): k = a[..., 3:].astype(np.float32) / 255; return (a[..., :3] * k + bg * (1 - k)).astype(np.uint8)
def boxes(a, y0, y1):
    l, c = nd.label(a[y0:y1, :, 3] > 40); o = []
    for i, s in enumerate(nd.find_objects(l)):
        if (l[s] == i + 1).sum() > 1500: o.append((s[1].start, s[0].start + y0, s[1].stop, s[0].stop + y0))
    return sorted(o)
def opened(a, seed, skin):  # the inside of a collar, and the far rim above it, taken away so that the neck shows
    rgb = a[..., :3].astype(int); y, x = seed; l, _ = nd.label((np.abs(rgb - rgb[y, x]).sum(-1) < 70) & (a[..., 3] > 200)); m = nd.binary_dilation(l == l[y, x], iterations=3)
    if m.sum() > .12 * a.shape[0] * a.shape[1]: print('hole too big', file=sys.stderr); return a
    a[m] = [*skin, 255] if skin else [0, 0, 0, 0]
    for c in np.flatnonzero(m.any(0)): q = np.flatnonzero(m[:, c]); a[:(q.min() + 2 if skin else q.max()), c, 3] = 0
    return a
HOLE = {('riwaa', 'f'): (.53, .03), ('nabdh', 'f'): (.52, .035), ('nabdh', 's'): (.53, .055)}
SIZE = {'riwaa': dict(head=1.045, torso=1.075, shoe=1.03), 'nabdh': dict(head=1.06, torso=1.015, shoe=1.02)}  # widths on the two paintings, compared by hand
out = {}
for n, d in B.items():
    t = alpha(np.array(Image.open(f'{IN}/{n.upper()}_TURN.png').convert('RGBA'))); v = alpha(np.array(Image.open(f'{IN}/{n.upper()}_VIEWS.png').convert('RGBA'))); T = flat(t); f = t.shape[1] / 2475; sole = np.flatnonzero((t[..., 3] > 60).any(1)).max(); top = np.flatnonzero((t[..., 3] > 60).any(1)).min()
    K = {'riwaa': 1720, 'nabdh': 1175}[n] / (sole - top) * Q  # from the TURN painting to the size of the other parts
    rows = [boxes(v, 0, 440), boxes(v, 480, 1035), boxes(v, 1060, 1500) if n == 'riwaa' else [], boxes(v, 1700, 1900)]; R = {}
    print(n, K, [len(r) for r in rows], file=sys.stderr)
    for i, w in enumerate(V):
        mx = d['mid'][i] * f; r = {}; X = lambda x: round((x - mx) * K, 1); Y = lambda y: round((sole - y) * K, 1)
        for part, row in (('head', 0), ('torso', 1), ('shoe', 3)):
            x0, y0, x1, y1 = rows[row][i]; a = v[y0 - 2:y1 + 2, x0 - 2:x1 + 2].copy(); best = (9e9,)
            wx = 330 if part != 'shoe' else 210; A0 = max(0, int(mx - wx)); zone = T[:, A0:int(mx + wx)]
            k0 = SIZE[n][part]
            for k in (k0 - .015, k0, k0 + .015):
                q = cv2.resize(a, None, fx=k * .5, fy=k * .5, interpolation=cv2.INTER_AREA); z = cv2.resize(zone, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
                if q.shape[0] >= z.shape[0] or q.shape[1] >= z.shape[1]: continue
                m = (q[..., 3:] > 128).astype(np.float32); s = cv2.matchTemplate(z.astype(np.float32), q[..., :3].astype(np.float32), cv2.TM_SQDIFF, mask=np.repeat(m, 3, 2)) / m.sum(); e, _, p, _ = cv2.minMaxLoc(s)
                if e < best[0]: best = (e, k, p[0] * 2 + A0, p[1] * 2)
            e, k, px, py = best; print(n, w, part, 'fit', round(e), 'k', round(k, 2), file=sys.stderr)
            if (n, w) in HOLE and part == 'torso': hx, hy = HOLE[n, w]; a = opened(a, (int(a.shape[0] * hy), int(a.shape[1] * hx)), (249, 180, 116) if n == 'riwaa' else None)
            if part == 'head': a[-9:, :, 3] = 0; a[-14:-9, :, 3] = a[-14:-9, :, 3] * np.linspace(1, .2, 5)[:, None]
            z = k * K; W, H = round(a.shape[1] * z), round(a.shape[0] * z); Image.fromarray(a).resize((W, H), Image.LANCZOS).save(f'{OUT}/{n}_{w}_{part}.webp', quality=88, method=6)
            if part == 'head': foot = np.flatnonzero(a[-20, :, 3] > 128); jx, jy = foot.mean(), a.shape[0] - 16
            elif part == 'torso': jx, jy = a.shape[1] / 2, a.shape[0] * .36
            else: up = np.flatnonzero(a[12, :, 3] > 128); jx, jy = up.mean(), a.shape[0] * .32; low = np.flatnonzero(a[-8, :, 3] > 128); r['sole'] = [round((low[0] - jx) * z, 1), round((low[-1] - jx) * z, 1), round((a.shape[0] - 2 - jy) * z, 1)]
            r[part] = [round(jx * z, 1), round(jy * z, 1)] + ([X(px + jx * k), Y(py + jy * k)] if part != 'shoe' else [])
        if d['tail'][i]:
            x0, y0, x1, y1 = rows[2][i]; a = v[y0 - 2:y1 + 2, x0 - 2:x1 + 2]; z = .97 * f / 1.0 * K * .97; Image.fromarray(a).resize((round(a.shape[1] * z), round(a.shape[0] * z)), Image.LANCZOS).save(f'{OUT}/{n}_{w}_tail.webp', quality=88, method=6)
            up = np.flatnonzero(a[14, :, 3] > 128); r['tail'] = [round(up.mean() * z, 1), round(18 * z, 1), X(d['tail'][i][0] * f), Y(d['tail'][i][1] * f)]
        r['arm'] = [X(d['arm'][i][0] * f), X(d['arm'][i][1] * f), Y(d['up'][0] * f)]; r['leg'] = [X(d['leg'][i][0] * f), X(d['leg'][i][1] * f), Y(d['up'][1] * f)]; R[w] = r
    out[n] = R
print(json.dumps(out).replace('"', ''))
