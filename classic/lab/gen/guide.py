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
 'm1a': ([.30, .36, .37, 12, 'sad', 1], [.70, .35, .387, 12, 'sad', 0]),
 'm2a': ([.25, .29, .37, -4, 'calm'], [.75, .28, .387, 8, 'calm']),
 'm3a': ([.25, .32, .37, -9, 'soft'], [.75, .31, .387, -4, 'soft']),
 'm4b': ([.24, .29, .37, 2, 'angry'], [.76, .28, .387, 12, 'sad']),
 'm5a': ([.25, .29, .37, 3, 'angry'], [.75, .295, .387, 17, 'sad']),
 'm6b': ([.25, .29, .37, 4, 'angry'], [.76, .28, .387, 5, 'shock']),
 'm7b': ([.25, .30, .37, 8, 'sad'], [.75, .29, .387, 12, 'soft']),
 'm8a': ([.25, .30, .37, 14, 'calm'], [.75, .29, .387, 3, 'shock']),
 'm9a': ([.25, .30, .37, 14, 'calm'], [.75, .29, .387, 12, 'sad']),
 'm10b': ([.22, .32, .37, 14, 'shock'], [.78, .31, .387, 16, 'sad']),
 'm11b': ([.23, .30, .37, 4, 'shock'], [.77, .29, .387, 6, 'sad']),
 # «قبل الموعد»: مكان واحد بلا شق، فلا خط في الوسط
 'b1a': ([.29, .425, .37, -14, 'angry'], [.70, .285, .387, 20, 'shock']),
 'b1b': ([.27, .30, .37, 5, 'soft'], [.73, .28, .387, 11, 'soft']),
 'b2a': ([.25, .30, .37, -4, 'laugh'], [.75, .285, .387, 12, 'calm']),
 'b2b': ([.28, .36, .37, -6, 'soft'], [.72, .345, .387, 8, 'soft']),
 'b3a': ([.29, .29, .37, 5, 'calm'], [.72, .31, .387, 16, 'shock']),
 'b3b': ([.26, .30, .37, 6, 'soft'], [.73, .295, .387, 16, 'soft']),
 'b4a': ([.26, .30, .37, 0, 'laugh'], [.75, .28, .387, 10, 'soft']),
 'b4b': ([.27, .32, .37, 0, 'laugh'], [.73, .31, .387, 8, 'laugh']),
 # العنصر السادس يقلب اتجاه الرأس: 1 إلى اليسار، 0 إلى اليمين
 'b4c': ([.27, .33, .37, 14, 'sad'], [.72, .28, .387, 10, 'sad', 0]),
 'b5a': ([.24, .30, .37, 15, 'tired'], [.77, .29, .387, 8, 'sad']),
 'b5b': ([.315, .37, .37, 12, 'sad', 1], [.685, .36, .387, 12, 'sad', 0]),
 'b6a': ([.25, .28, .35, 3, 'shock'], [.72, .31, .41, 22, 'shock']),
 'b6b': ([.24, .31, .37, 4, 'shock'], [.76, .295, .387, 8, 'shock']),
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
    for who, flip, (x, y, s, d, m, *o6) in zip(('layan', 'fadi'), (0, 1), v):
        flip = o6[0] if o6 else flip
        t = np.asarray(Image.open(A + f'{who}_{m}.webp').convert('RGBA')).astype(np.float32); a = t[..., 3] / 255 * CUT[who]; t = np.dstack([t[..., :3] * a[..., None], a]); d = -d if flip else d
        f = np.array([545., 280.]); q = [np.array(EYE[who], float), np.array(MOUTH[m], float)]
        if flip: t = t[:, ::-1].copy(); f[0] = 327; [p.__setitem__(0, 872 - p[0]) for p in q]
        sc = s * W / 873; c, n = np.cos(np.radians(d)) * sc, np.sin(np.radians(d)) * sc; M = np.array([[c, -n, x * W - c * f[0] + n * f[1]], [n, c, y * T - n * f[0] - c * f[1]]])
        z = cv2.warpAffine(t, M, (W, T), flags=cv2.INTER_AREA); o = o * (1 - z[..., 3:]) + z[..., :3]
        J[k].append(f'{who}:{m}:{flip}:' + ':'.join('%.1f,%.1f' % tuple((M @ [*p, 1]) * 1000 / W) for p in q))
    Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(O + f'guide_{k}.png')
json.dump(J, open(O + 'heads.json', 'w'), indent=1)
