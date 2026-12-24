"""غلاف «موعد عند الشق» من الرسم المعتمد: غرفتا place_warm وplace_cold والقوام الكامل.
python3 cover.py مجلد_الأماكن layan_full.png fadi_full.png مجلد_الخرج"""
import sys, cv2, numpy as np
from PIL import Image
D, LF, FF, OUT = sys.argv[1:5]; W, H = 1290, 900
f = lambda i: np.asarray(i.convert('RGBA')).astype(np.float32) / 255
def over(a, b, x, y, tint=(1, 1, 1), op=1):
    h, w = b.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    s = b[y0 - y:y1 - y, x0 - x:x1 - x]; k = s[..., 3:] * op
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - k) + s[..., :3] * np.array(tint, np.float32) * k
def fig(p, h, flip):
    i = Image.open(p).convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox()); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    return f(i.transpose(0) if flip else i)
def room(n, w):
    s = w / 1290; o = np.zeros((H, W, 3), np.float32); im = Image.open(f'{D}/{n}_back.png').convert('RGBA')
    for l in ('mid', 'front'): im.alpha_composite(Image.open(f'{D}/{n}_{l}.png').convert('RGBA'))
    return f(im.resize((w, round(1680 * s)), Image.LANCZOS))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def blob(cx, cy, r, ry=None): return np.exp(-(((xx - cx) / r) ** 2 + ((yy - cy) / (ry or r)) ** 2) * 2)[..., None]
Y = np.arange(H, dtype=np.float32); kn = 21 * np.sin(Y / 118 + 1.1) + 9 * np.sin(Y / 47 + .4) + 3.5 * np.sin(Y / 19)
CX = 652; cr = CX + kn[:, None]; d = xx - cr
warm, cold = room('place_warm', 1360)[:, 70:], room('place_cold', 1360)[:, 20:1310]
def make(night):
    a = np.zeros((H, W, 3), np.float32); A, B = warm[30:H + 30, :, :3].copy(), cold[30:H + 30, :, :3].copy()
    if night:
        win = np.zeros((H, W), np.float32); cv2.ellipse(win, (238, 260), (136, 148), 0, 180, 360, 1, -1); cv2.rectangle(win, (102, 260), (374, 660), 1, -1); win = cv2.GaussianBlur(win, (0, 0), 3)[..., None]
        A = A * np.array([.62, .5, .5]) + A * blob(641, 276, 330) * np.array([.5, .34, .14]); A = A * (1 - win * .92) + room('place_cold', 1360)[30:H + 30, 70:, :3] * win * .92
        B = B * np.array([.62, .68, .82])
    else: B = B * np.array([1.12, 1.2, 1.32])
    side = 1 / (1 + np.exp(np.clip(-d / 1.2, -60, 60)))[..., None]; a = A * (1 - side) + B * side
    for x, c in ((345, 0), (925, 1)): a *= 1 - blob(x, 905, 210, 70) * .55
    g = np.exp(-np.abs(d) / 46)[..., None]; a += g * (1 - side) * np.array([1, .7, .28]) * .5 + g * side * np.array([.4, .72, 1]) * .5
    core = np.clip((9 + 3 * np.sin(yy / 37) - np.abs(d)) / 3, 0, 1)[..., None]; a = a * (1 - core) + np.array([1, .97, .86]) * core
    for p, h, x, y, fl, rim, t in ((LF, 1080, 345, 92, 0, (1, .74, .34), (1.03, 1, .94) if not night else (.86, .78, .76)), (FF, 1090, 925, 70, 1, (.45, .74, 1), (.93, .98, 1.06) if not night else (.68, .74, .9))):
        q = fig(p, h, fl); w = q.shape[1]; X = x - w // 2
        al = np.pad(q[..., 3], 24); gl = cv2.GaussianBlur(al, (0, 0), 9); r = np.dstack([np.full_like(gl, c) for c in rim] + [np.clip(gl * 1.1, 0, 1)]); over(a, r, X - 24, y - 24, op=.5 if night else .38); over(a, q, X, y, t)
    if 1:
        rs = np.random.default_rng(3)
        for _ in range(46):
            x, y, r = rs.uniform(0, W), rs.uniform(0, 640), rs.uniform(1.4, 3.6); a += blob(x, y, r * 1.6) * (np.array([1, .85, .5]) if x < CX else np.array([.6, .85, 1])) * rs.uniform(.25, .7)
    a *= 1 - np.clip((yy - 620) / 280, 0, 1)[..., None] ** 1.4 * (.5 if not night else .6)
    return Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8))
for n in ('day', 'night'): make(n == 'night').save(f'{OUT}/meet_cover_{n}.webp', quality=88, method=6)
