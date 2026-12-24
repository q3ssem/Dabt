"""تركيب الدفعة د: قطع لعب الخاتمة في صورة واحدة، والأرض والخلفية.  python3 install_d.py مجلد_OUT"""
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]; O = os.path.dirname(os.path.abspath(__file__)) + '/../end/art/'
def key(im, lo=70):
    a = np.asarray(im.convert('RGB')).astype(np.float32); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]; al = 1 - np.clip((m - lo) / (232 - lo), 0, 1); A = al[..., None]
    c = np.where(A > .03, (a - (1 - A) * np.array([255, 0, 255])) / np.maximum(A, .03), 0); e = nd.binary_dilation(al < .5, iterations=3); s = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 12) * e; c[..., 0] -= s; c[..., 2] -= s
    return Image.fromarray(np.dstack([c.clip(0, 255), al * 255]).round().astype(np.uint8), 'RGBA')
N = {'ITEMS': ['broken', 'apron', 'wall_clock', 'piece', 'lid', 'tape_end', 'tray_a', 'tray_b'], 'MACHINE': ['part_1', 'part_2', 'part_3', 'part_4', 'part_5', 'heart', 'shelf', 'tray_one']}
sheet = Image.new('RGBA', (8 * 168, 2 * 168)); M = {}
for r, (f, ns) in enumerate(N.items()):
    im = key(Image.open(f'{D}/{f}.png')); w, h = im.width / 4, im.height / 2
    for i, n in enumerate(ns):
        c = im.crop((round(i % 4 * w), round(i // 4 * h), round((i % 4 + 1) * w), round((i // 4 + 1) * h))); a = np.asarray(c)[..., 3] > 40; l, k = nd.label(a); s = nd.sum(a, l, range(1, k + 1)); b = np.isin(l, [j + 1 for j, v in enumerate(s) if v > 60]); y, x = np.where(b)
        c = c.crop((x.min(), y.min(), x.max() + 1, y.max() + 1)); z = 160 / max(c.size); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS); X, Y = i * 168 + 4, r * 168 + 4; sheet.paste(c, (X, Y)); M[n] = [X, Y, c.width, c.height]
sheet.save(O + 'pieces.webp', quality=92, method=6)
Image.open(D + '/FLOOR.png').convert('RGB').resize((1050, 1350), Image.LANCZOS).save(O + 'floor_one.webp', quality=84, method=6); Image.open(D + '/BG.png').convert('RGB').save(O + 'bg_one.webp', quality=82, method=6)
open(O + 'pieces.mjs', 'w').write('export default ' + json.dumps(M) + ';\n'); print({f: os.path.getsize(O + f) // 1024 for f in os.listdir(O)})
g = Image.new('RGB', (sheet.width, sheet.height * 2), (240, 235, 220)); g.paste((40, 60, 50), (0, sheet.height, sheet.width, sheet.height * 2)); g.paste(sheet, (0, 0), sheet); g.paste(sheet, (0, sheet.height), sheet); g.save('/tmp/pc.png')
