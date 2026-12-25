"""البيت الخشبي وأثاثه الواقف.  python3 install_house.py مجلد_الصور_الست"""
import sys, os, json, numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); A = H + '/../meet/art/'
src = open(H + '/install_d.py').read(); ns = {}; exec('import numpy as np\nfrom PIL import Image\nfrom scipy import ndimage as nd\n' + src[src.index('def key('):src.index("N = {'ITEMS'")], ns); L = lambda n: Image.open(f'{D}/{n}.png').convert('RGB')
# البيت: الصورتان تلتقيان عند العارضة، صفر البيت أعلى الإفريز، و3 بكسل لكل نقطة
house = Image.new('RGB', (1290, 2478)); house.paste(L('ROOM_TOP').crop((0, 0, 1290, 1188)), (0, 0)); house.paste(L('ROOM_BOTTOM'), (0, 1188)); 
# النور في المدفأة وشموعها فقط: مصابيح الجدران مطفأة
a = np.asarray(house).astype(float).copy(); bl = np.asarray(house.filter(ImageFilter.GaussianBlur(9))).astype(float); Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
for cx, cy, (u, v) in ((180, 385, (230, 350)), (1111, 385, (1050, 350)), (200, 1265, (270, 1300)), (1091, 1265, (1020, 1300))): w = np.clip((95 - np.hypot(X - cx, Y - cy)) / 40, 0, 1)[..., None]; a *= 1 - w * (1 - np.minimum(1, bl[v - 15:v + 15, u - 12:u + 12].mean((0, 1)) / np.maximum(bl, 1)))
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(A + 'house.webp', quality=88, method=6)
W = {**{f't{i + 1}': (i * 256, 0, i * 256 + 256, 505) for i in range(6)}, **{f'w{i + 1}': (i * 512 + (8 if i else 0), 505, i * 512 + 512, 1024) for i in range(3)}}
S = {'s1': (0, 0, 250, 512), 's2': (256, 0, 496, 512), 's3': (497, 200, 768, 512), 's4': (776, 90, 1016, 512), 'c5': (1030, 0, 1270, 250), 'c6': (1280, 0, 1536, 250), 'c7': (1030, 255, 1270, 512), 'c8': (1280, 255, 1536, 512), 'm1': (0, 516, 500, 775), 'm2': (0, 780, 500, 1024), 'b1': (515, 520, 740, 770), 'b2': (760, 560, 1010, 770), 'f1': (1020, 600, 1270, 730), 'f2': (1285, 590, 1520, 730), 'f3': (515, 800, 740, 1000), 'f4': (765, 800, 1010, 1000), 'f5': (1020, 820, 1270, 990), 'f6': (1275, 800, 1530, 990)}
# أكبر عرض وارتفاع بالنقاط. الجدار العلوي لليان أعلى من جدار فادي
FIT = {'t': (45, (95, 89)), 'w': (105, (97, 91)), 's1': (41, (95, 98)), 's2': (41, (95, 98)), 's3': (55, (58, 59)), 's4': (46, (86, 88)), 'c5': (46, (57, 57)), 'c6': (49, (57, 57)), 'c7': (47, (56, 56)), 'c8': (52, (56, 56)), 'm': (108, (62, 62)), 'b1': (46, (57, 57)), 'b2': (52, (40, 40)), 'f1': (40, (40, 40)), 'f2': (39, (40, 40)), 'f3': (35, (40, 40)), 'f4': (40, (40, 40)), 'f5': (45, (40, 40)), 'f6': (39, (40, 40))}
# لهب وساعات وبخار، ببكسل الورقة: f لهب شمعة، o نار، l فانوس، c وجه ساعة، p بندول (أعلى القضيب، والقرص)، u بخار
PT = {'a': {'w1': [('f', 130, 605)], 'w2': [('f', 618, 577), ('f', 662, 552), ('f', 713, 600), ('o', 767, 868)], 's4': [('f', 851, 148)], 'm1': [('f', 248, 550), ('u', 163, 584), ('u', 330, 584)], 't4': [('c', 895, 122, 30), ('p', 895, 198, 895, 319, 20)], 'c6': [('u', 1361, 62), ('u', 1390, 48)]},
      'b': {'w1': [('f', 108, 578), ('u', 411, 628)], 'w2': [('f', 709, 566), ('f', 767, 530), ('f', 822, 569), ('o', 768, 872)], 's4': [('l', 864, 180)], 'm1': [('l', 251, 585), ('u', 168, 580), ('u', 330, 580)], 't5': [('l', 1192, 142)], 't4': [('c', 893, 117, 34), ('p', 893, 193, 893, 318, 21)], 'c6': [('u', 1357, 62), ('u', 1384, 50)]}}
P, M = {}, {}
for r, z in enumerate('ab'):
    for f, B in (('WALL_', W), ('SIDE_', S)):
        raw = np.asarray(L(f + z.upper())).copy()
        if f == 'WALL_': # البندول يرسمه الكود، فيُمحى من الصورة بلون الصندوق خلفه
            x0, x1, y0, y1 = (869, 921, 193, 344) if r == 0 else (867, 919, 190, 343); a, b = raw[y0:y1, x0 - 1].astype(float), raw[y0:y1, x1 + 1].astype(float); k = np.linspace(0, 1, x1 - x0)[None, :, None]; raw[y0:y1, x0:x1] = a[:, None] * (1 - k) + b[:, None] * k
        im = np.asarray(ns['key'](Image.fromarray(raw))).astype(int).copy(); v = np.maximum(0, np.minimum(im[..., 0], im[..., 2]) - im[..., 1] - 3); im[..., 0] -= v; im[..., 2] -= v; im = Image.fromarray(im.astype(np.uint8), 'RGBA') # لا بنفسجي في الرسم، فأي أثر له من الخلفية
        for n, bx in B.items():
            c = im.crop(bx); q = c.getchannel('A').point(lambda v: 255 * (v > 70)).getbbox(); c = c.crop(q); w, (h0, h1) = FIT.get(n) or FIT[n[0]]; h = (h0, h1)[r]; k = min(w / c.width, h / c.height); tw, th = c.width * k, c.height * k
            if n[0] in 'tw': tw = min(w, tw * 1.13)
            P[z + n] = c.resize((round(tw * 3), round(th * 3)), Image.LANCZOS); M[z + n] = {'p': [[p[0], *[round((v - bx[i % 2] - q[i % 2]) / (c.width, c.height)[i % 2], 4) if i < (4 if p[0] == 'p' else 2) else round(v / c.width, 4) for i, v in enumerate(p[1:])]] for p in PT[z].get(n, [])]}
# الأبواب والأزرار: x1 باب ليان مغلق وx2 مفتوح، x3 وx4 لفادي، x5 زر ليان وx6 مضغوط، x7 وx8 لفادي. الياقوتة بنفسجية فلا يُزال لونها
from scipy import ndimage as nd
raw = np.asarray(L('TOKENS')).astype(int); bg = (raw[..., 0] > 170) & (raw[..., 2] > 170) & (raw[..., 1] < 95); lb, _ = nd.label(bg); out = lb == lb[0, 0]
for i in range(8):
    X0, Y0 = i % 4 * 384, i // 4 * 512; q = raw[Y0:Y0 + 512, X0:X0 + 384]; m = (~(bg if i < 4 else out))[Y0:Y0 + 512, X0:X0 + 384]; al = nd.gaussian_filter(nd.binary_erosion(m, iterations=1).astype(float), .7); c = q.copy(); edge = nd.distance_transform_edt(m) < (99 if i < 4 else 4); v = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 3) * edge; c[..., 0] -= v; c[..., 2] -= v
    im = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA'); ys, xs = np.where(al > .3); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); k = (44 / 228 if i < 4 else 42 / 202) * 3; P[f'x{i + 1}'] = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); M[f'x{i + 1}'] = {'p': []}
sh = Image.new('RGBA', (1400, 2400)); x = y = h = 0
for n, c in sorted(P.items(), key=lambda q: -q[1].height):
    if x + c.width + 4 > 1400: x = 0; y += h + 4; h = 0
    sh.paste(c, (x, y)); M[n]['b'] = [x, y, c.width, c.height]; x += c.width + 4; h = max(h, c.height)
im = np.asarray(sh).astype(float).copy(); Y, X = np.mgrid[0:2400, 0:1400] # وشموع بقية الأثاث وفوانيسه مطفأة
for n, m in M.items():
    for q in m['p'] if n[1:] != 'w2' else []:
        cx, cy = m['b'][0] + q[1] * m['b'][2], m['b'][1] + q[2] * m['b'][3]
        if q[0] == 'f': wick = (np.abs(X - cx) < 1.3) & (Y > cy + 4) & (Y < cy + 13); im[..., 3][(np.abs(X - cx) < 9) & (Y > cy - 15) & (Y < cy + 11) & (Y >= m['b'][1])] = 0; im[wick] = [50, 30, 20, 255]
        if q[0] == 'l': z = (np.abs(X - cx) < 11) & (np.abs(Y - cy) < 14) & (im[..., 0] > 170); im[z, :3] *= [.62, .6, .62]
sh = Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA'); sh.crop((0, 0, 1400, y + h)).save(A + 'home.webp', quality=90, method=6); open(A + 'home.mjs', 'w').write('// يُولّد آليًا: b موضع القطعة، وp اللهب والساعات والبخار كنسبة منها\nexport default ' + json.dumps(M, separators=(',', ':')) + ';\n')
print({n: os.path.getsize(A + n) // 1024 for n in ('house.webp', 'home.webp')}, (1400, y + h)); g = Image.new('RGB', (1400, y + h), '#8a5a30'); g.paste(sh.crop((0, 0, 1400, y + h)), (0, 0), sh.crop((0, 0, 1400, y + h))); g.save('/tmp/home.png')
