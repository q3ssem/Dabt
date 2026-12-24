"""لوحة حبر حيّة: من الرسمة السوداء والملوّنة إلى طبقات تُرسم بالتتابع.
python3 ink.py سوداء.png ملوّنة.png OUT_بلا_لاحقة  بداية_س,ص(نسبة)  وجه وجه
يكتب NAME.webp الملوّنة، وNAME_i.webp رمادية: يسارها الحبر كاملًا ويمينها الخطوط وحدها، وNAME_t.webp ترتيب مرور الريشة"""
import sys, os, cv2, numpy as np
from PIL import Image
from skimage.graph import MCP_Geometric
B, C, N, S = sys.argv[1:5]; b = np.asarray(Image.open(B).convert('RGB')).astype(np.float32); H, W = b.shape[:2]; g = b.mean(2)
paper = cv2.morphologyEx(cv2.GaussianBlur(g, (0, 0), 1), cv2.MORPH_CLOSE, np.ones((5, 5)))
sat = cv2.GaussianBlur((b[..., 2] - b[..., 0]).clip(0, 80) / 80, (0, 0), 2); wash = np.clip((sat - .08) / .15, 0, 1) # الغسلة الملوّنة في السوداء ليست حبرًا
base = 236 * (1 - wash) + np.minimum(cv2.blur(paper, (31, 31)) + 14, 236) * wash; ink = np.clip((base - 14 - g) / (base - 14 - 34), 0, 1)
# الخطوط وحدها: ما ثخن من الحبر، بلا التظليل الرفيع، والمساحات السوداء بحدّها فقط
m = (ink > .5).astype(np.uint8); E = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
def big(a, L, A): n, l, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8); return np.isin(l, [i for i in range(1, n) if np.hypot(st[i, 2], st[i, 3]) > L and st[i, 4] > A]).astype(np.uint8)
thick = big(cv2.morphologyEx(m, cv2.MORPH_OPEN, E(4)), 26, 80); clean = (cv2.GaussianBlur(ink, (0, 0), 11) < .3).astype(np.uint8); fine = big(m & clean, 40, 60) # في المواضع الصافية يبقى الخط الرفيع أيضًا: الوجه واليد والزهر
near = cv2.distanceTransform(cv2.morphologyEx(m, cv2.MORPH_CLOSE, E(6)), cv2.DIST_L2, 5); edge = (near < 5.5).astype(np.uint8); area = (cv2.GaussianBlur(ink, (0, 0), 16) > .62).astype(np.uint8)
keep = (cv2.dilate(thick, np.ones((3, 3))) & edge & (1 - area)) | (cv2.dilate(thick, np.ones((3, 3))) & edge & cv2.dilate(1 - area, E(15))) | fine
line = cv2.GaussianBlur(big(keep, 22, 40).astype(np.float32), (0, 0), .7) * ink; line = np.clip(line * 1.15, 0, 1)
# حدّ الشكل الفاتح على خلفية داكنة: لا خط له في الحبر، فيُرسم من التقاء الكتلتين
g4 = cv2.GaussianBlur(ink, (0, 0), 4.5); gx, gy = cv2.Sobel(g4, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(g4, cv2.CV_32F, 0, 1) / 8; gr = np.hypot(gx, gy); rim = ((np.abs(g4 - .52) / np.maximum(gr, 1e-4) < 1.5) & (gr > .034)).astype(np.uint8)
rim = big(rim & (cv2.dilate((line > .4).astype(np.uint8), E(13)) == 0), 46, 60); line = np.maximum(line, np.clip(cv2.GaussianBlur(rim.astype(np.float32), (0, 0), .8) * 1.1, 0, 1))
yy, xx = np.mgrid[:H, :W]
for f in sys.argv[5:]: # وجه: س,ص,نصف العرض,نصف الارتفاع بالبكسل. يُرسم كاملًا من أول مرة
    u, v, rx, ry = map(float, f.split(',')); k = np.clip((1 - np.hypot((xx - u) / rx, (yy - v) / ry)) * 8, 0, 1); line = np.maximum(line, ink * k)
# ترتيب الريشة: أسرع طريق فوق الحبر من نقطة البداية، والقفز على الورق أبطأ
k = 2; q = cv2.resize(np.maximum(line, ink * .35), (W // k, H // k), interpolation=cv2.INTER_AREA); x, y = [float(v) for v in S.split(',')]
t, _ = MCP_Geometric(.12 + 2.2 * (1 - np.clip(q * 1.6, 0, 1)) ** 2).find_costs([(int(y * (H // k - 1)), int(x * (W // k - 1)))])
w = q.ravel() + 1e-4; o = np.argsort(t.ravel()); r = np.empty(o.size); r[o] = np.cumsum(w[o]) / w.sum(); t = (t / t.max() * .45 + r.reshape(t.shape) * .55); t = (t - t.min()) / np.ptp(t)
sv = lambda a, f, q: Image.fromarray((a * 255).round().clip(0, 255).astype(np.uint8)).convert('RGB').save(f, quality=q, method=6)
Image.open(C).convert('RGB').save(N + '.webp', quality=82, method=6); sv(np.hstack([ink, line]), N + '_i.webp', 68); sv(t, N + '_t.webp', 84)
sv(1 - line, '/tmp/line.webp', 90); sv(1 - ink, '/tmp/ink.webp', 90); sv(t, '/tmp/t.webp', 90); print([(f, os.path.getsize(N + f) // 1024) for f in ('.webp', '_i.webp', '_t.webp')])
