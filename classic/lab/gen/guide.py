"""صور الإرشاد لجمناي: الرأسان المعتمدان في موضعهما على لوح فارغ، ليرسم هو الجسد والمشهد حولهما.
python3 guide.py   يكتب gemini/guide_ID.png وgemini/heads.json (نقاط البداية لـ paint.py)"""
import os, json, cv2, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); A = H + '/../meet/art/'; O = H + '/../gemini/'; W, T = 1536, 2048
# لكل لوحة: [س، ص مركز الوجه، المقياس، الميل بالدرجات، التعبير]. الميل الموجب إلى الأمام والأسفل للاثنين
G = {
 'm2b': ([.27, .30, .41, 20, 'sad'], [.73, .295, .43, 20, 'sad']),
 'm3b': ([0.26, 0.28, 0.37, 2, 'shock'], [0.74, 0.285, 0.387, -2, 'calm']),
 'm4a': ([0.25, 0.29, 0.37, 13, 'calm'], [0.76, 0.28, 0.387, 13, 'calm']),
 'm5b': ([0.27, 0.265, 0.361, 4, 'sad'], [0.73, 0.345, 0.378, 28, 'sad']),
 'm6a': ([0.25, 0.285, 0.37, 6, 'sad'], [0.76, 0.27, 0.387, 4, 'sad']),
 'm8b': ([0.29, 0.29, 0.37, 7, 'calm'], [0.71, 0.28, 0.387, 7, 'sad']),
 'm10a': ([0.26, 0.26, 0.361, 17, 'calm'], [0.73, 0.4, 0.378, 12, 'calm']),
 'm11a': ([0.25, 0.3, 0.37, 10, 'soft'], [0.75, 0.29, 0.387, 10, 'soft']),
 'm7a': ([.25, .29, .37, 6, 'calm'], [.75, .28, .387, 6, 'soft']),
 'm9b': ([.25, .28, .37, 10, 'sad'], [.75, .27, .387, 12, 'sad']),
 'm12a': ([.25, .28, .37, 4, 'sad'], [.75, .285, .387, 4, 'shock']),
 'm12b': ([.345, .315, .40, -5, 'soft'], [.66, .27, .418, 14, 'soft']),
 # «قبل الموعد»: مكان واحد بلا شق، فلا خط في الوسط
 'b1a': ([.29, .425, .37, -14, 'angry'], [.70, .285, .387, 20, 'shock']),
 'b1b': ([.27, .30, .37, 5, 'soft'], [.73, .28, .387, 11, 'soft']),
}
EYE = {'layan': (505, 266), 'fadi': (517, 262)}; MOUTH = {'calm': (576, 375), 'soft': (570, 371), 'shock': (574, 384), 'sad': (578, 376), 'tired': (573, 374), 'angry': (575, 375), 'laugh': (563, 372)}
def cutter(who):
    t = np.asarray(Image.open(A + who + '_calm.webp').convert('RGBA')).astype(int); yy, xx = np.mgrid[0:1019, 0:873]; r, g, b = t[..., 0], t[..., 1], t[..., 2]
    if who == 'layan': m = ((yy < 492) | ((xx > 300) & (xx < 470) & (yy < 540))) & ~((g > r + 12) | (yy > 470) & (r + g + b < 200))
    else: m = (yy < 432) | (yy < 520) & (xx > 300) & (xx < 625) & ~((r > 150) & (g < 125) & (g > 60) & (r - g > 65)) & ~((r > 205) & (b > 175)) & ((yy < 474) | (r > 150) & (xx < 545))
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))); n, l, s, _ = cv2.connectedComponentsWithStats(m); return cv2.GaussianBlur((l == 1 + s[1:, 4].argmax()).astype(np.float32), (0, 0), .8)
CUT = {w: cutter(w) for w in EYE}; J = {}
for k, v in G.items():
    o = np.full((T, W, 3), (236, 228, 212), np.float32); J[k] = []
    if k[0] == 'm' and k != 'm12b': o[:, W // 2 - 2:W // 2 + 2] = (205, 196, 180)
    for who, flip, (x, y, s, d, m) in zip(('layan', 'fadi'), (0, 1), v):
        t = np.asarray(Image.open(A + f'{who}_{m}.webp').convert('RGBA')).astype(np.float32); a = t[..., 3] / 255 * CUT[who]; t = np.dstack([t[..., :3] * a[..., None], a]); d = -d if flip else d
        f = np.array([545., 280.]); q = [np.array(EYE[who], float), np.array(MOUTH[m], float)]
        if flip: t = t[:, ::-1].copy(); f[0] = 327; [p.__setitem__(0, 872 - p[0]) for p in q]
        sc = s * W / 873; c, n = np.cos(np.radians(d)) * sc, np.sin(np.radians(d)) * sc; M = np.array([[c, -n, x * W - c * f[0] + n * f[1]], [n, c, y * T - n * f[0] - c * f[1]]])
        z = cv2.warpAffine(t, M, (W, T), flags=cv2.INTER_AREA); o = o * (1 - z[..., 3:]) + z[..., :3]
        J[k].append(f'{who}:{m}:{flip}:' + ':'.join('%.1f,%.1f' % tuple((M @ [*p, 1]) * 1000 / W) for p in q))
    Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(O + f'guide_{k}.png')
json.dump(J, open(O + 'heads.json', 'w'), indent=1)
