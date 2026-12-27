# The painted board of the tide and what lives over a place: python3 board_cut.py folder ../../app/beta/curse/parts
# folder holds BOARD_TOPS_1, BOARD_WALLS_1, BOARD_ITEMS_1, BOARD_WATER_1, BOARD_GAUGE_1, LIFE_GULL_1, LIFE_CLOUDS_1, LIFE_FLAG_1 as the painter gave them
# A ground that repeats is made to meet itself: its edge is mixed with the edge across from it, and a slow change of light over it is taken away
import sys, os, json, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; rd = lambda n: np.array(Image.open(f'{IN}/{n}.png')); out = {}
def meet(t, m, both=True):
    t = t[..., :3].astype(np.float32); w = np.linspace(0, 1, m)[None, :, None]; s = t.shape[1] - m; u = t[:, :s].copy(); u[:, :m] = t[:, :m] * w + t[:, s:] * (1 - w)
    if both: w = w.transpose(1, 0, 2); s = u.shape[0] - m; v = u[:s].copy(); v[:m] = u[:m] * w + u[s:] * (1 - w); u = v
    lo = cv2.GaussianBlur(np.tile(u, (3 if both else 1, 3, 1)), (0, 0), 90); h, x = u.shape[:2]; lo = lo[h if both else 0:, x:][:h, :x]; return np.clip(u - (lo - lo.mean((0, 1) if both else 1, keepdims=True)) * .8, 0, 255).astype(np.uint8)
def save(a, w, h, to, q=80): im = Image.fromarray(a).resize((w, h), Image.LANCZOS); im.save(f'{OUT}/{to}', quality=q, method=6, alpha_quality=85); print(to, im.size, os.path.getsize(f'{OUT}/{to}') // 1024, 'KB')
T = rd('BOARD_TOPS_1'); tops = [meet(T[y + 6:y + 1018, x + 6:x + 1018], 130) for y, x in ((0, 0), (0, 1024), (1024, 0), (1024, 1024))]; save(np.concatenate([cv2.resize(t, (400, 400), interpolation=cv2.INTER_AREA) for t in tops], 1), 1600, 400, 'steps/art/tops.webp')
W = rd('BOARD_WALLS_1'); save(np.concatenate([cv2.resize(meet(W[i * 256 + 2:i * 256 + 254, :1020], 110, False), (672, 100), interpolation=cv2.INTER_AREA) for i in range(4)]), 672, 400, 'steps/art/walls.webp')
save(meet(rd('BOARD_WATER_1'), 120), 480, 480, 'steps/art/water.webp', 78)
def cut(n, names, to, W, least=4000):
    a = rd(n); l, c = nd.label(nd.binary_dilation(a[..., 3] > 40, iterations=5)); B = [o for o in nd.find_objects(l) if (o[0].stop - o[0].start) * (o[1].stop - o[1].start) > least]; B.sort(key=lambda o: ((o[0].start + o[0].stop) // 2 // (a.shape[0] // 2), o[1].start)); assert len(B) == len(names), (n, len(B)); P = []
    for o, (name, k) in zip(B, names): p = Image.fromarray(a[o]); P.append((name, p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS), o, k))
    x = y = r = 0; M = {}
    for name, p, o, k in P:
        if x + p.width > W: x = 0; y += r + 2; r = 0
        M[name] = [x, y, p.width, p.height, round(o[1].start * k), round(o[0].start * k)]; x += p.width + 2; r = max(r, p.height)
    S = Image.new('RGBA', (W, y + r)); [S.paste(p, tuple(M[name][:2])) for name, p, _, _ in P]; S.save(f'{OUT}/{to}.webp', quality=82, method=6, alpha_quality=88); print(to, S.size, os.path.getsize(f'{OUT}/{to}.webp') // 1024, 'KB'); return M
out['items'] = cut('BOARD_ITEMS_1', [('wheel', .24), ('crate', .1), ('plank', .1), ('disc', .28), ('wedge', .28), ('halo', .36)], 'steps/art/items', 700)
out['gauge'] = cut('BOARD_GAUGE_1', [('bar', .4), ('knob', .42)], 'steps/art/gauge', 1000)
out['gull'] = cut('LIFE_GULL_1', [(i, .22) for i in range(8)], 'life/art/gull', 520); out['cloud'] = cut('LIFE_CLOUDS_1', [(i, .42) for i in range(5)], 'life/art/cloud', 1000); out['flag'] = cut('LIFE_FLAG_1', [(i, .3) for i in range(6)], 'life/art/flag', 470)
for f, ks in (('steps/art.js', ('items', 'gauge')), ('life/life.js.cut', ('gull', 'cloud', 'flag'))): print(f, json.dumps({k: out[k] for k in ks}, separators=(',', ':')))
