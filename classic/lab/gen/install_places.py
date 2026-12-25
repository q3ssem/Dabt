"""أماكن القصة وقطعها.  python3 install_places.py مجلد_OUT"""
import sys, os, json, numpy as np
from PIL import Image
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); A = H + '/../meet/art/'
src = open(H + '/install_d.py').read(); ns = {}; exec('import numpy as np\nfrom PIL import Image\nfrom scipy import ndimage as nd\n' + src[src.index('def key('):src.index("N = {'ITEMS'")], ns)
out = {}
for n in ('WARM', 'COOL', 'DESK', 'STREET', 'NEWHOME', 'KITCHEN', 'APART', 'STONE'):
    im = Image.open(f'{D}/PLACE_{n}.png').convert('RGB')
    if n == 'WARM': # الجص بلون جص بيت ليان المعتمد
        a = np.asarray(im).astype(float).copy(); r = np.asarray(Image.open(A + 'house.webp').convert('RGB').crop((300, 330, 460, 440))).astype(float).mean((0, 1)); w = a[:248]; k = r / np.median(w.reshape(-1, 3), 0); a[:248] = w * (1 + .75 * (np.clip(k, .7, 1.5) - 1)); im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    im.save(f'{A}place_{n.lower()}.webp', quality=84, method=6); out[n] = os.path.getsize(f'{A}place_{n.lower()}.webp') // 1024
BOX = {**{f't{i + 1}': (i * 256, 0, i * 256 + 256, 505) for i in range(3)}, **{f's{i + 1}': (768 + i * 256, 0, 1024 + i * 256, 505) for i in range(3)}, 'w1': (0, 512, 512, 1024), **{f'c{i + 1}': (520 + i * 256, 508, 768 + i * 256 + (0 if i < 3 else 0), 778) for i in range(4)}, **{f'f{i + 1}': (520 + i * 256, 782, 768 + i * 256, 1020) for i in range(4)}}
FIT = {'t': (46, 92), 's': (44, 90), 'w': (98, 88), 'c': (46, 50), 'f': (40, 34)}; Z = 3.3; M = {}; P = {}
for p, n in zip('cdef', ('STREET', 'NEWHOME', 'KITCHEN', 'WORKSHOP')):
    im = np.asarray(ns['key'](Image.open(f'{D}/MIX_{n}.png'))).astype(int).copy(); v = np.maximum(0, np.minimum(im[..., 0], im[..., 2]) - im[..., 1] - 3); im[..., 0] -= v; im[..., 2] -= v; im = Image.fromarray(im.astype(np.uint8), 'RGBA')
    for k, b in BOX.items():
        c = im.crop(b); q = c.getchannel('A').point(lambda v: 255 * (v > 70)).getbbox(); c = c.crop(q); w, h = FIT[k[0]]; h = 66 if p + k == 'cs1' else h; z = min(w / c.width, h / c.height) * Z; P[p + k] = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS)
sh = Image.new('RGBA', (1500, 2600)); x = y = h = 0
for n, c in sorted(P.items(), key=lambda q: -q[1].height):
    if x + c.width + 4 > 1500: x = 0; y += h + 4; h = 0
    sh.paste(c, (x, y)); M[n] = [x, y, c.width, c.height]; x += c.width + 4; h = max(h, c.height)
sh = sh.crop((0, 0, 1500, y + h)); sh.save(A + 'mix.webp', quality=90, method=6); open(A + 'mix.mjs', 'w').write('// يُولّد آليًا: موضع كل قطعة في mix.webp، و3.3 بكسل لكل نقطة\nexport default ' + json.dumps(M, separators=(',', ':')) + ';\n')
g = Image.new('RGB', sh.size, '#8a9a80'); g.paste(sh, (0, 0), sh); g.save('/tmp/mix.png'); print(out, os.path.getsize(A + 'mix.webp') // 1024, sh.size)
