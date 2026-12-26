# Cuts the painted parts of one of the crew into small pictures and prints the numbers of the body: python3 crew.py folder-of-paintings folder-of-art
# box: where the part is on the sheet. k: its size against the standing picture. at: its joint on the sheet. to: the same joint on the standing picture.
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; Q = .42
B = {
 'riwaa': dict(sole=1905, parts=dict(
   head=dict(box=(157,131,524,566), k=1.0, at=(352,520), to=(522,574)), tail=dict(box=(923,105,1126,591), k=1.0, at=(1086,135), to=(404,540)),
   torso=dict(box=(1542,93,1875,605), k=1.5, at=(1617+100,297), to=(556,862)),
   armN=dict(box=(160,867,353,1181), k=1.12, at=(275,920), to=(408,682)), armF=dict(box=(668,867,868,1181), k=1.05, at=(750,920), to=(648,700)),
   handN=dict(box=(1203,856,1357,1192), k=1.0, at=(1305,895), to=None), handF=dict(box=(1723,856,1861,1193), k=1.0, at=(1778,895), to=None),
   legN=dict(box=(140,1503,374,1897), k=1.0, at=(262,1540), to=(452,1215)), legF=dict(box=(652,1502,885,1899), k=1.0, at=(780,1540), to=(628,1215)),
   footN=dict(box=(1180,1475,1380,1924), k=1.0, at=(1290,1530), to=None), footF=dict(box=(1676,1478,1909,1923), k=1.0, at=(1778,1530), to=None)),
   elbow=dict(armN=(243,1130), armF=(787,1130)), knee=dict(legN=(250,1815), legF=(775,1815))),
 'nabdh': dict(sole=1908, parts=dict(
   head=dict(box=(191,175,489,521), k=1.0, at=(345,505), to=(505,1062)), tail=None,
   torso=dict(box=(1597,169,1820,527), k=1.3, at=(1712,395), to=(520,1290)),
   armN=dict(box=(183,906,330,1142), k=1.0, at=(262,945), to=(424,1116)), armF=dict(box=(693,907,844,1141), k=1.0, at=(765,945), to=(596,1120)),
   handN=dict(box=(1222,899,1339,1149), k=1.0, at=(1290,930), to=None), handF=dict(box=(1739,900,1846,1148), k=1.0, at=(1790,930), to=None),
   legN=dict(box=(168,1573,344,1828), k=1.0, at=(262,1600), to=(442,1445)), legF=dict(box=(680,1574,856,1826), k=1.0, at=(772,1600), to=(575,1445)),
   footN=dict(box=(1202,1528,1359,1872), k=1.0, at=(1290,1580), to=None), footF=dict(box=(1704,1529,1880,1871), k=1.0, at=(1785,1580), to=None)),
   elbow=dict(armN=(240,1110), armF=(785,1110)), knee=dict(legN=(255,1765), legF=(770,1765)))}
def alpha(a): m = a[..., 3].max(); a[..., 3] = np.clip(a[..., 3].astype(float) * 255 / (m * .98), 0, 255); return a
def fade(a, y0, y1): r = np.clip((np.arange(a.shape[0]) - y0) / (y1 - y0), 0, 1)[:, None]; a[..., 3] = a[..., 3] * r; return a
def hole(a, at):  # the dark inside of a collar, opened so that the neck shows
    rgb = a[..., :3].astype(int); y, x = at; near = np.abs(rgb - rgb[y, x]).sum(-1) < 95; l, _ = nd.label(near); m = nd.binary_dilation(l == l[y, x], iterations=3); a[m, 3] = 0
    for c in np.flatnonzero(m.any(0)): a[:np.flatnonzero(m[:, c]).max(), c, 3] = 0  # and the rim behind the neck with it
    return a
def cloth(a, at, col):  # the dark inside of an armhole, sewn shut, so that it does not show when the arm swings
    rgb = a[..., :3].astype(int); y, x = at; l, _ = nd.label(np.abs(rgb - rgb[y, x]).sum(-1) < 60); m = nd.binary_dilation(l == l[y, x], iterations=2); a[m, :3] = col; return a
SKIRT = { 'riwaa': 1.17, 'nabdh': 1.33 }
HOLE = { 'riwaa': ((178, 1622), (44, 112, 100)), 'nabdh': ((290, 1632), (214, 143, 24)) }
ANKLE = { 'riwaa': (('footN', 1757, (1272, 1800)), ('footF', 1757, (1775, 1800))), 'nabdh': (('footN', 1755, (1272, 1795)), ('footF', 1755, (1775, 1795))) }  # where the shoe begins, and the joint in it
out = {}
for n, d in B.items():
    im = Image.open(f'{IN}/{n.upper()}_PARTS.png').convert('RGBA'); R = {'sole': d['sole']}
    for p, s in d['parts'].items():
        if not s: continue
        x0, y0, x1, y1 = s['box']; a = alpha(np.array(im.crop((x0 - 3, y0 - 3, x1 + 3, y1 + 3)))); l, c = nd.label(a[..., 3] > 30); big = 1 + np.argmax(nd.sum(a[..., 3] > 30, l, range(1, c + 1))); a[~nd.binary_dilation(l == big, iterations=2), 3] = 0; H = a.shape[0]
        if p.startswith('hand'): a = fade(a, 26, 62)
        if p.startswith('leg'): a = fade(a[::-1], (y1 - d['knee'][p][1]) - 38, (y1 - d['knee'][p][1]) + 12)[::-1].copy()
        if p == 'torso' and n == 'nabdh': a = hole(a, (190 - y0 + 3 + 0, 1708 - x0 + 3))
        if p == 'torso': (hy, hx), col = HOLE[n]; print(n, a[hy - y0 + 3, hx - x0 + 3], file=sys.stderr); a = cloth(a, (hy - y0 + 3, hx - x0 + 3), col)
        if p == 'torso' and n == 'riwaa': u = Image.new('RGBA', (a.shape[1], H)); ImageDraw.Draw(u).polygon([(c - x0 + 3, v - y0 + 3) for c, v in ((1585, 116), (1650, 122), (1652, 150), (1640, 162))], (247, 176, 112, 255)); u.alpha_composite(Image.fromarray(a)); a = np.array(u)
        if p == 'torso': cut = s['at'][1] - y0 + 13; low = Image.fromarray(a[cut:]); low = low.resize((low.width, round(low.height * SKIRT[n])), Image.LANCZOS); a = np.vstack([a[:cut], np.array(low)]); H = a.shape[0]  # the skirt as long as on the turning figure
        k = s['k'] * Q; i = Image.fromarray(a); i = i.resize((max(1, round(i.width * k)), max(1, round(H * k))), Image.LANCZOS); i.save(f'{OUT}/{n}_{p}.webp', quality=88, method=6)
        R[p] = [round((s['at'][0] - x0 + 3) * k, 1), round((s['at'][1] - y0 + 3) * k, 1)] + ([round(s['to'][0] * Q, 1), round((d['sole'] - s['to'][1]) * Q, 1)] if s['to'] else [])
        for j in ('elbow', 'knee'):
            if p in d[j]: e = d[j][p]; R[p] += [round((e[0] - s['at'][0]) * k, 1), round((e[1] - s['at'][1]) * k, 1)]
    st = Image.fromarray(alpha(np.array(Image.open(f'{IN}/{n.upper()}_STAND.png').convert('RGBA')))); b = st.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); h = b[3] - b[1]; R['high'] = round(h * Q, 1)
    f = Image.new('RGBA', (round(h * .8), round(h * 1.05))); c = (b[0] + b[2]) // 2; f.paste(st.crop((c - f.width // 2, b[1] - round(h * .025), c - f.width // 2 + f.width, b[1] - round(h * .025) + f.height)), (0, 0)); f.resize((400, round(400 * f.height / f.width)), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=88, method=6)
    for f, top, joint in ANKLE[n]:  # the shoe comes off the leg, so that the sole can lie flat while the shin leans
        x0, y0, x1, y1 = d['parts'][f]['box']; i = Image.open(f'{OUT}/{n}_{f}.webp').convert('RGBA'); a = np.array(i); cut = round((top - y0 + 3) * Q); shoe = a.copy(); shoe[:cut, :, 3] = 0; a[cut + 9:, :, 3] = 0
        Image.fromarray(a[:cut + 9]).save(f'{OUT}/{n}_{f}.webp', quality=88, method=6); Image.fromarray(shoe[cut:]).save(f'{OUT}/{n}_shoe{f[-1]}.webp', quality=88, method=6); jx, jy = joint; xs = np.flatnonzero(shoe[-12:, :, 3].max(0) > 60); px = (jx - x0 + 3) * Q; at = d['parts'][f]['at']
        R[f] = R[f][:2] + [round((jx - at[0]) * Q, 1), round((jy - at[1]) * Q, 1)]; R['shoe' + f[-1]] = [round(px, 1), round((jy - y0 + 3) * Q - cut, 1), round(xs[0] - px, 1), round(xs[-1] - px, 1), round((y1 - jy) * Q, 1)]
    del R['sole']; out[n] = R
print(json.dumps(out).replace('"', ''))
