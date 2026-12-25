"""تركيب صور الواجهة: قطع مفردة للإطارات، وصورتان مجمّعتان للأزرار والميداليات.  python3 install_ui.py مجلد_OUT"""
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw
sys.argv.append(''); D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); O = H + '/../story/ui/'
src = open(H + '/install_d.py').read(); ns = {}; i = src.index('def key('); exec('import numpy as np\nfrom PIL import Image\nfrom scipy import ndimage as nd\n' + src[i:src.index("N = {'ITEMS'")], ns); key = ns['key']; L = lambda n: key(Image.open(f'{D}/{n}.png'))
def cut(im, box, w, name):
    x, y, a, b = box; c = im.crop((x, y, x + a, y + b)); c = c.resize((w, round(b * w / a)), Image.LANCZOS); c.save(O + name + '.webp', quality=90, method=6); print(name, c.size)
P = L('PARTS'); cut(L('FRAME'), (65, 190, 1406, 642), 1406, 'frame'); cut(L('CARD'), (50, 107, 919, 1323), 919, 'card')
for n, b in {'name_l': (115, 66, 537, 246), 'name_f': (881, 65, 538, 248), 'gold': (115, 380, 537, 203), 'grey': (881, 379, 538, 204), 'plank': (127, 699, 875, 235), 'bow': (1182, 733, 170, 168)}.items(): cut(P, b, b[2], n)
def cells(n, cols, rows, count, r):
    im = L(n); w, h = im.width / cols, im.height / rows; o = []
    for i in range(count):
        c = im.crop((round(i % cols * w), round(i // cols * h), round((i % cols + 1) * w), round((i // cols + 1) * h))); a = np.asarray(c)[..., 3] > 60; k, l, s, m = cv2.connectedComponentsWithStats(a.astype(np.uint8)); j = 1 + int(np.argmax(s[1:, 4])); x, y, a, b, _ = s[j]; cx, cy = x + a / 2, y + b / 2; q = max(a, b) / 2 + 2; o.append(c.crop((round(cx - q), round(cy - q), round(cx + q), round(cy + q))).resize((r, r), Image.LANCZOS))
    return o
T = cells('TOOLS', 4, 3, 12, 160)
# الصامت: مكبّر صوت مشطوب على زر فارغ، من خشب الأزرار نفسها
a = np.array(T[7].resize((320, 320), Image.LANCZOS)); g = a[..., :3].min(2); yy, xx = np.mgrid[:320, :320]; m = ((g > 95) & (np.hypot(xx - 160, yy - 160) < 128)).astype(np.uint8); rgb = cv2.inpaint(a[..., :3], cv2.dilate(m, np.ones((21, 21))), 9, cv2.INPAINT_TELEA); b = Image.fromarray(np.dstack([rgb, a[..., 3]]), 'RGBA')
sh = Image.new('RGBA', (320, 320)); d = ImageDraw.Draw(sh)
def spk(d, f, o=0): d.polygon([(x, y + o) for x, y in ((76, 128), (116, 128), (168, 84), (168, 236), (116, 192), (76, 192))], fill=f); d.line([(196, 128 + o), (252, 192 + o)], fill=f, width=20); d.line([(252, 128 + o), (196, 192 + o)], fill=f, width=20)
spk(d, (40, 16, 8, 170), 5); sh = Image.fromarray(cv2.GaussianBlur(np.array(sh), (0, 0), 3), 'RGBA'); spk(ImageDraw.Draw(sh), (246, 219, 170, 255)); b.alpha_composite(sh); T.append(b.resize((160, 160), Image.LANCZOS))
def sheet(L, cols, rows, r, name): s = Image.new('RGBA', (cols * r, rows * r)); [s.paste(c, (i % cols * r, i // cols * r)) for i, c in enumerate(L)]; s.save(O + name + '.webp', quality=88, method=6); return s
sheet(T, 4, 4, 160, 'tools'); M = cells('MED_1', 4, 2, 8, 288) + cells('MED_2', 4, 2, 8, 288) + cells('MED_3', 3, 2, 6, 288); s = sheet(M, 6, 4, 288, 'med')
v = Image.new('RGB', (1728, 1152 + 660), (236, 222, 190)); v.paste(s, (0, 0), s); t = Image.open(O + 'tools.webp'); v.paste(t, (0, 1160), t); y = 1160
for n in ('name_l', 'gold', 'plank'): q = Image.open(O + n + '.webp'); v.paste(q, (700, y), q); y += q.height
v.resize((864, 906)).save('/tmp/uiv.jpg'); print({f: os.path.getsize(O + f) // 1024 for f in os.listdir(O)})
