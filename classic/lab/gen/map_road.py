"""طريق الخريطة: كل صف من اليمين إلى اليسار، ثم يعود الطريق بين الصفين.  python3 map_road.py مجلد_OUT"""
import sys, os, re, json, numpy as np, cv2
D = sys.argv[1]; L = os.path.dirname(os.path.abspath(__file__)) + '/../'; W, H = 1024, 1536
R = json.loads(re.search(r'NODES = (\[.*?\]);', open(L + 'story/places.mjs').read()).group(1)); OLD = [(1.0391, .1465), *[tuple(n) for n in reversed(R)], (-.0391, .9115)]
def spline(P, i, n=24):
    a, b, c, e = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]; return [tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3) for k in (0, 1)) for t in [j / n for j in range(n + 1)]]
N = OLD[1:-1]; rows = [sorted(N[i:i + 3], key=lambda p: -p[0]) for i in range(0, 21, 3)]; new = [p for r in rows for p in r]
seg = [spline(OLD, 0)]
for r, q in enumerate(rows):
    k = r * 3 + 1; s = [spline(OLD, k), spline(OLD, k + 1)]; seg += s if r % 2 == 0 else [s[1][::-1], s[0][::-1]]
    if r < 6:
        n = rows[r + 1]; c, a = q[2], n[0]; m = (q[1][1] + n[1][1]) / 2 - .002; P = [(c[0] - .02, c[1] - .05), c, (c[0] + .035, c[1] + .056), (q[1][0], m), (a[0] - .035, a[1] - .06), a, (a[0] + .02, a[1] + .05)]; seg.append([p for i in range(1, 5) for p in spline(P, i, 14)[(i > 1):]])
seg.append(spline(OLD, len(OLD) - 2))
px = lambda l: np.array([[(x * W) * 16, (y * H) * 16] for x, y in l], np.int32)
for t in ('DAY', 'NIGHT'):
    a = cv2.imread(f'{D}/MAP2_{t}.png').astype(np.float32); src = a.copy()
    for i in range(3, 21, 3):  # الوصلات القديمة على الأطراف
        m = np.zeros((H, W), np.uint8); cv2.polylines(m, [px(spline(OLD, i))], False, 255, 34, cv2.LINE_AA, 4)
        for x, y in N: cv2.circle(m, (round(x * W), round(y * H)), 50, 0, -1)
        best = min((38, -38, 46, -46), key=lambda d: float(np.abs(cv2.GaussianBlur(src, (0, 0), 6) - np.roll(cv2.GaussianBlur(src, (0, 0), 6), d, 1))[cv2.dilate(m, np.ones((25, 25))) - m > 100].mean())); f = cv2.GaussianBlur(m, (0, 0), 2.5).astype(np.float32)[..., None] / 255; a = a * (1 - f) + np.roll(src, best, 1) * f
    a = a.round().astype(np.uint8)
    for i in range(3, 21, 3):
        for c, w in (((14, 18, 25), 17), ((226, 246, 255), 6)): cv2.polylines(a, [px(seg[i])], False, c, w, cv2.LINE_AA, 4)
    for i in range(3, 21, 3):  # تبقى الدوائر فوق الطريق
        for x, y in (new[i - 1], new[i]): cv2.circle(a, (round(x * W), round(y * H)), 47, (14, 18, 25), -1, cv2.LINE_AA); cv2.circle(a, (round(x * W), round(y * H)), 41, (226, 243, 252), -1, cv2.LINE_AA)
    cv2.imwrite(f'/tmp/road_{t}.png', a); from PIL import Image; Image.open(f'/tmp/road_{t}.png').convert('RGB').save(L + f'story/art/map_{t.lower()}.webp', quality=84, method=6)
open(L + 'story/road.mjs', 'w').write('// ترتيب التشابترات على الخريطة: كل صف من اليمين إلى اليسار، وقطع الطريق بينها. يولّده gen/map_road.py\nexport const NODES = ' + json.dumps(new) + ';\nexport const PATH = ' + json.dumps([[[round(v, 4) for v in p] for p in (s if i == 0 else s[1:])] for i, s in enumerate(seg)]) + ';\n'); print(len(new), len(seg))
