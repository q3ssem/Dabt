"""تركيب الخشب المنحوت والأثاث.  python3 install_wood.py مجلد_OUT"""
import sys, os, json, numpy as np, cv2
from PIL import Image
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); U = H + '/../story/ui/'; A = H + '/../meet/art/'
src = open(H + '/install_d.py').read(); ns = {}; i = src.index('def key('); exec('import numpy as np\nfrom PIL import Image\nfrom scipy import ndimage as nd\n' + src[i:src.index("N = {'ITEMS'")], ns); L = lambda n: ns['key'](Image.open(f'{D}/{n}.png'))
def comps(im, k):
    a = (np.asarray(im)[..., 3] > 60).astype(np.uint8); _, l, s, _ = cv2.connectedComponentsWithStats(a); return sorted((tuple(int(v) for v in q[:4]) for q in s[1:] if q[4] > 2500), key=lambda q: (q[1] // 250, q[0]))
def save(im, b, w, n): c = im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])); c = c.resize((w, round(b[3] * w / b[2])), Image.LANCZOS); c.save(U + n + '.webp', quality=90, method=6); print(n, b, c.size)
for n in ('HEADER', 'FOOTER'):
    im = L(n); b = max(comps(im, 1), key=lambda q: q[2]); save(im, b, 1290, n.lower())
im = L('EXTRA'); C = comps(im, 5); big = lambda f: [q for q in C if f(q)][0]
chain, say, cor, orn, seal = big(lambda q: q[0] < 200 and q[1] < 200), big(lambda q: q[2] > 900), big(lambda q: q[0] < 200 and q[1] > 400), big(lambda q: 500 < q[0] < 700), big(lambda q: q[0] > 1050 and q[1] > 400)
save(im, chain, 60, 'chain'); save(im, say, 900, 'say'); save(im, orn, 450, 'orn'); save(im, seal, 300, 'seal')
# الأثاث: مقاسه ثلاثة أضعاف النقاط. الصغيرة عرضها 46 وارتفاعها 56 بحد أقصى، والعريضة 98، والطويلة 48×102
BOX = [(50 + i % 4 * 232, 40 + i // 4 * 268, 200, 232) for i in range(8)] + [(50, 620, 400, 232), (514, 620, 400, 232), (1010, 40, 200, 432), (1270, 40, 200, 432), (1010, 560, 460, 292)]; FIT = [(46, 55)] * 8 + [(98, 56)] * 2 + [(48, 104)] * 2 + [(188, 110)]
P = {}
for r, f in (('a', 'FURN_A'), ('b', 'FURN_B')):
    im = L(f); cs = comps(im, 13)
    for i, (x, y, w, h) in enumerate(BOX):
        b = min(cs, key=lambda q: abs(q[0] + q[2] / 2 - x - w / 2) + abs(q[1] + q[3] / 2 - y - h / 2)); c = im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])); z = min(FIT[i][0] * 3 / b[2], FIT[i][1] * 3 / b[3]); P[f'{r}{i + 1}'] = c.resize((round(b[2] * z), round(b[3] * z)), Image.LANCZOS)
c = im = L('EXTRA'); c = im.crop((cor[0], cor[1], cor[0] + cor[2], cor[1] + cor[3])); P['corner'] = c.resize((132, 132), Image.LANCZOS)
sh = Image.new('RGBA', (1300, 1000)); M = {}; x = y = h = 0
for n, c in sorted(P.items(), key=lambda q: -q[1].height):
    if x + c.width + 4 > 1300: x = 0; y += h + 4; h = 0
    sh.paste(c, (x, y)); M[n] = [x, y, c.width, c.height]; x += c.width + 4; h = max(h, c.height)
sh.crop((0, 0, 1300, y + h)).save(A + 'furn.webp', quality=90, method=6); open(A + 'furn.mjs', 'w').write('export default ' + json.dumps(M) + ';\n'); print(os.path.getsize(A + 'furn.webp') // 1024, 'KB', {f: os.path.getsize(U + f) // 1024 for f in ('header.webp', 'footer.webp', 'say.webp', 'seal.webp')}, M)
