"""ساعتا m7a: خرج العقرب الطويل على الثانية عشرة. يُمحى ويُدار إلى عشر دقائق.  python3 clock310.py IN OUT"""
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]).astype(np.float32); H, W = im.shape[:2]; k = W / 1659; z = 180 * k / 800; out = im.copy(); yy, xx = np.mgrid[0:H, 0:W]
for cx in (661, 995):
    p = np.array([(cx - 90) * k + 402 * z, 990 * k + 405 * z]); u, v = (xx - p[0]) / z, (yy - p[1]) / z; src = out.copy()
    # لون الوجه من جانبي العقرب صفًا صفًا، ثم العقرب وحده بحافته الداكنة
    for y in range(int(p[1] - 276 * z), int(p[1] - 30 * z) + 1):
        w = 44 if y > p[1] - 262 * z else 14; a, b = int(p[0] - w * z), int(p[0] + w * z) + 1; q = np.linspace(0, 1, b - a)[:, None]; out[y, a:b] = src[y, a - 3:a].mean(0) * (1 - q) + src[y, b:b + 3].mean(0) * q
    al = np.clip((cv2.cvtColor(np.clip(out - src, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) - 40) / 45, 0, 1) * ((np.abs(u) < 40) & (v < -30) & (v > -270))
    t = np.radians(60); S = np.diag([.85, 1.]); R = S @ np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]) @ np.linalg.inv(S); M = np.hstack([R, (p - R @ p)[:, None]])
    A = cv2.warpAffine(al, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]; C = cv2.warpAffine(src * al[..., None], M, (W, H), flags=cv2.INTER_LINEAR); out = out * (1 - A) + C
cv2.imwrite(sys.argv[2], out.clip(0, 255).astype(np.uint8))
