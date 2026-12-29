# غرف R37 وصل جدارها ملصقًا من قطع لا تلتقي. يبني الجدار متصلًا ويبقي الأثاث، ويصلح ألواح أرض مقطوعة. python3 check/art/room_wall.py <مجلد الوارد>  ← ROOM_x-fix.png
import cv2, numpy as np, sys
D = sys.argv[1] + '/'; rd = lambda f: cv2.imread(D + f + '.png'); W = 1400
BOX = {'L_KITCHEN': [(97, 14, 312, 426), (356, 20, 556, 428), (854, 14, 1051, 426), (1092, 14, 1278, 426)], 'L_WORK': [(44, 20, 489, 440), (514, 0, 962, 432), (1014, 0, 1236, 430)], 'F_KITCHEN': [(97, 14, 312, 426), (356, 20, 556, 428), (854, 14, 1051, 426), (1092, 14, 1278, 426)], 'F_WORK': [(20, 50, 496, 432), (520, 36, 984, 428), (1034, 22, 1246, 422)]}
FLOOR = {'L_WORK': [(983, 1114, 1383, 1479, (1025, 1360))], 'F_WORK': [(1042, 1145, 1609, 1697, (1020, 1385)), (1879, 1962, 1424, 1514, None)], 'F_KITCHEN': [(1863, 1952, 1428, 1520, None)], 'L_KITCHEN': []}
def cut(im, boxes):  # قناع الأثاث
    M = np.zeros(im.shape[:2], np.uint8)
    for x0, y0, x1, y1 in boxes:
        a = (max(0, x0 - 26), 0, min(W, x1 + 26), y1 + 20); c = im[a[1]:a[3], a[0]:a[2]]; m = np.full(c.shape[:2], cv2.GC_BGD, np.uint8); m[max(0, y0 - 2):y1 - a[1] + 2, x0 - a[0] - 2:x1 - a[0] + 2] = cv2.GC_PR_FGD
        cx, w = (x0 + x1) // 2 - a[0], (x1 - x0); m[y0 + 90:y1 - 40, cx - w // 5:cx + w // 5] = cv2.GC_FGD; b, f = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(c, m, None, b, f, 9, cv2.GC_INIT_WITH_MASK); k = ((m == 1) | (m == 3)).astype(np.uint8)
        k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n, l, s, _ = cv2.connectedComponentsWithStats(k); k = (l == 1 + s[1:, 4].argmax()).astype(np.uint8); o = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((9, 1), np.uint8)); k[325:360] = o[325:360]; q = 1 - k; n, l, s, _ = cv2.connectedComponentsWithStats(q); k[(l > 0) & (s[l, 4] < 2500)] = 1; M[a[1]:a[3], a[0]:a[2]] |= k
    return M
def paper(H=352):  # ورق ليان: نصف نقشة نظيف من الصالة، مرآة بعد مرآة
    s = rd('ROOM_L_HALL-v2')[:H, 524:842]; best = min(range(120, 200), key=lambda a: np.abs(s[40:300, a - 110:a].astype(int) - s[40:300, a:a + 110][:, ::-1]).mean()); n = min(best, 318 - best); h = s[:, best:best + n]; t = np.hstack([h, h[:, ::-1]]); r = np.tile(t, (1, W // t.shape[1] + 2, 1)); print('محور', best, 'عرض النقشة', t.shape[1]); return r[:, 40:40 + W]
def stone(H, base):  # حجر فادي: نسيج من الأرض، وخطوط متصلة بين الصفوف
    s = rd('ROOM_F_HALL'); a = s[800:895, 470:930]; t = np.hstack([a, a[:, ::-1]]); t = np.vstack([t, t[::-1]]); r = np.tile(t, (H // t.shape[0] + 1, W // t.shape[1] + 1, 1))[:H, :W].astype(np.float32); low = cv2.GaussianBlur(r, (0, 0), 40); r = r - low + np.array(base, np.float32); rng = np.random.default_rng(4); g = np.zeros((H, W), np.float32); Y = [0, 84, 168, 254, H - 1]
    for i, y in enumerate(Y[1:-1]): cv2.polylines(g, [np.array([[x, y + int(rng.integers(-1, 2))] for x in range(0, W + 40, 40)], np.int32)], False, 1, 3, cv2.LINE_AA)
    for i in range(4):
        x = 90 + (i % 2) * 150
        while x < W: cv2.line(g, (x, Y[i]), (x, Y[i + 1]), 1, 2, cv2.LINE_AA); x += int(rng.integers(230, 330))
    g = cv2.GaussianBlur(g, (0, 0), .8)[..., None]; r = r * (1 - g * .72) + np.array([38, 26, 22]) * g * .72; e = np.minimum(np.arange(W), W - 1 - np.arange(W)); v = np.clip(1 - e / 90, 0, 1) ** 1.6 * .32; r *= (1 - v)[None, :, None]; return r.clip(0, 255)
P = paper()
for n, B in BOX.items():
    im = rd('ROOM_' + n); M = cut(im, B); o = im.astype(np.float32)
    if n[0] == 'L': H = 352; wall = P[:H].astype(np.float32)
    else: H = 346 if n == 'F_KITCHEN' else 366; wall = stone(H, np.median(im[20:H - 20][:, 600:850] if n == 'F_KITCHEN' else im[60:340, 1000:1030], axis=(0, 1)))
    keep = cv2.GaussianBlur(cv2.dilate(M, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.1)[:H, :, None]; keep = np.clip(keep * 1.3, 0, 1); f = np.ones(H, np.float32); f[-5:] = np.linspace(1, .1, 5); a = (1 - keep) * f[:, None, None]; o[:H] = wall * a + o[:H] * (1 - a)
    for y0, y1, s0, s1, hole in FLOOR[n]:
        t = cv2.resize(im[s0:s1][:, ::-1], (W, y1 - y0), interpolation=cv2.INTER_CUBIC).astype(np.float32); a = np.ones((y1 - y0, W), np.float32); a[:3] = np.array([.2, .6, .9])[:, None]; a[-3:] = np.array([.9, .6, .2])[:, None]
        if hole: d = 92; a[:d - 14, hole[0]:hole[1]] = 0
        if n == 'L_WORK': a[:22, 95:350] = 0
        a = cv2.GaussianBlur(a, (0, 0), sigmaX=9, sigmaY=.8)[..., None]; o[y0:y1] = t * a + o[y0:y1] * (1 - a)
    cv2.imwrite(D + f'ROOM_{n}-fix.png', o.clip(0, 255).astype(np.uint8))
