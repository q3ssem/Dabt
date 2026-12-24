"""تركيب دفعة جبتي الأخيرة: شخصيات اللوح، والقصر المتحرك، والأغلفة، والخلفيات الهادئة.
python3 install39.py مجلد_OUT مجلد_عينات_القصر_ART مجلد_house4"""
import sys, os, json, re, numpy as np
from PIL import Image, ImageFilter, ImageChops
from scipy import ndimage as nd
D, M1, M4 = sys.argv[1:4]; L = os.path.dirname(os.path.abspath(__file__)) + '/../'; op = lambda n: Image.open(f'{D}/{n}.png').convert('RGB')
rd = lambda f: json.loads(re.search(r'\{.*\}', open(f).read(), re.S)[0])
def key(im, lo=70):
    """يفصل الأرجواني ويزيل أثره من الحواف"""
    a = np.asarray(im).astype(np.float32); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; al = 1 - np.clip((m - lo) / (232 - lo), 0, 1); A = al[..., None]
    c = np.where(A > .03, (a - (1 - A) * np.array([255, 0, 255])) / np.maximum(A, .03), 0); e = (al < .999) | nd.binary_dilation(al < .5, iterations=2); s = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 12) * e; c[..., 0] -= s; c[..., 2] -= s
    return Image.fromarray(np.dstack([c.clip(0, 255), al * 255]).round().astype(np.uint8), 'RGBA')
def small(im, w, h): return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA') if im.mode == 'RGBA' else im.resize((w, h), Image.LANCZOS)
# 1. الشخصيات: كل لقطة 210×276 ومحورها (90، 270)، بارتفاع 84 نقطة على اللوح
POSE = ['stand'] + [f'walk{i}' for i in range(1, 7)] + ['push', 'reach']; FW, FH, AX, AY, K = 210, 276, 90, 270, 252 / 462
def figs(names, out):
    S = Image.new('RGBA', (FW * 9, FH * len(names))); P = {}
    for r, n in enumerate(names):
        im = key(op(n)); al = np.asarray(im)[..., 3] > 128; lab, c = nd.label(al); sz = nd.sum(al, lab, range(1, c + 1)); big = [i + 1 for i in range(c) if sz[i] > 8000]; assert len(big) == 9, (n, len(big))
        ob = nd.find_objects(lab); near = nd.distance_transform_edt(~np.isin(lab, big), return_distances=False, return_indices=True); own = lab[tuple(near)]
        for g in big:
            b = ob[g - 1]; cx, cy = (b[1].start + b[1].stop) / 2, (b[0].start + b[0].stop) / 2; i = int(cx // (1024 / 3)) + 3 * int(cy // 512); a = np.asarray(im).copy(); a[own != g, 3] = 0
            ax, ay = i % 3 * 1024 / 3 + 150.2, b[0].stop
            pad = 8; box = (b[1].start - pad, b[0].start - pad, b[1].stop + pad, b[0].stop + pad); t = Image.fromarray(a).crop(box); t = small(t, round(t.width * K), round(t.height * K)); x = round((box[0] - ax) * K) + AX; y = AY - round((ay - box[1]) * K)
            f = Image.new('RGBA', (FW, FH)); f.paste(t, (x, y)); bb = f.getbbox(); assert bb[0] > 0 and bb[2] < FW and bb[1] > 0, (n, POSE[i], bb, x, t.size)
            S.paste(f, (i * FW, r * FH)); P[f'{n}_{POSE[i]}'] = [i * FW, r * FH, FW, FH]
    S.save(f'{L}meet/art/{out}.webp', quality=90, alpha_quality=95, method=6); open(f'{L}meet/art/{out}.mjs', 'w').write('// لقطات الشخصيتين على اللوح. يولّده gen/install39.py\nexport default ' + json.dumps(P, separators=(',', ':')) + ';\n'); print(out, S.size, os.path.getsize(f'{L}meet/art/{out}.webp') // 1024)
figs(['L5', 'F2'], 'figs'); figs(['L1', 'L2', 'L3', 'L4', 'F1'], 'figs_y')
def atlas(img, mp, items, W, note, q=90):
    x = y = h = 0; P = {}
    for n, i in sorted(items.items(), key=lambda t: (-t[1].height, t[0])):
        if x + i.width > W: x = 0; y += h + 4; h = 0
        P[n] = [x, y, i.width, i.height]; x += i.width + 4; h = max(h, i.height)
    S = Image.new('RGBA', (W, y + h)); [S.paste(i.convert('RGBA'), P[n][:2]) for n, i in items.items()]
    S.save(img, quality=q, alpha_quality=96, method=6); open(mp, 'w').write(note + 'export default ' + json.dumps(P, separators=(',', ':')) + ';\n'); print(os.path.basename(img), S.size, os.path.getsize(img) // 1024)
def parts(img, mp): S = Image.open(img).convert('RGBA'); return {n: S.crop((x, y, x + w, y + h)) for n, (x, y, w, h) in rd(mp).items()}
A = L + 'meet/art/'; t = {n: i for n, i in parts(A + 'things.webp', A + 'things.mjs').items() if not n.startswith(('layan_', 'fadi_'))}; atlas(A + 'things.webp', A + 'things.mjs', t, 1656, '// مواضع القطع داخل things.webp\n', 93)
# 2. القصر
A = L + 'manor/art/'; p = parts(A + 'pieces.webp', A + 'pieces.mjs')
for i in range(1, 12):
    r = Image.open(M1 + '/room_01.png').convert('RGB') if i == 1 else op(f'ROOM_{i:02d}')
    if i > 1: w = round(r.height * 378 / 399); l = (r.width - w) // 2; r = r.crop((l, 0, l + w, r.height)).resize((378, 399), Image.LANCZOS)
    p[f'room_{i:02d}'] = r
atlas(A + 'pieces.webp', A + 'pieces.mjs', p, 2048, '// مواضع القطع داخل pieces.webp: [x, y, العرض، الارتفاع] بالبكسل. يُولّد آليًا\n')
h4 = Image.open(M4 + '/house4_day.png').convert('RGBA'); h3 = small(key(op('HOUSE3')), 1290, 2046); h3.paste(h4.crop((0, 621, 1290, 2046)), (0, 621))
def night(im):
    a = np.asarray(im).astype(np.float32); c = a[..., :3]; glow = nd.gaussian_filter(((c[..., 0] > 215) & (c[..., 1] > 150) & (c[..., 2] < 140)).astype(np.float32), 5)[..., None]; g = c.mean(2, keepdims=True); n = (c * .75 + g * .25) * np.array([.52, .5, .66]) + np.array([4, 5, 16]); return Image.fromarray(np.dstack([(n * (1 - glow) + c * glow).clip(0, 255), a[..., 3]]).astype(np.uint8), 'RGBA')
for n, i in (('house4', h4), ('house3', h3)): i.save(A + n + '_day.webp', quality=88, alpha_quality=95, method=6); night(i).save(A + n + '_night.webp', quality=88, alpha_quality=95, method=6)
def bg(im, f): im.convert('RGB').resize((1240, 2200), Image.LANCZOS).save(f, quality=84, method=6)
bg(Image.open(M1 + '/bg_day.png'), A + 'bg_day.webp'); bg(op('MANOR_BG_NIGHT'), A + 'bg_night.webp')
for g, n in (('twins', 'TWINS'), ('box', 'BOX')): [bg(op(f'{n}_BG_{t}'), f'{L}{g}/art/bg_{t.lower()}.webp') for t in ('DAY', 'NIGHT')]
# 3. الأغلفة
def cover(im, f): w = round(im.height * 1290 / 900); l = (im.width - w) // 2; im.crop((l, 0, l + w, im.height)).resize((1290, 900), Image.LANCZOS).save(f, quality=86, method=6)
for t in ('day', 'night'): cover(op('MANOR_COVER_' + t.upper()), A + f'cover_{t}.webp'); cover(op('COVER_' + t.upper()), f'{L}before/art/cover_{t}.webp')
op('ICON').resize((264, 264), Image.LANCZOS).save(f'{L}before/art/icon.webp', quality=90, method=6)
c = op('MANOR_COVER_DAY'); c.crop((560, 30, 1390, 860)).resize((264, 264), Image.LANCZOS).save(A + 'icon.webp', quality=90, method=6)
for f in ('ground_day', 'ground_night'): os.path.exists(A + f + '.webp') and os.remove(A + f + '.webp')
