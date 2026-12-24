"""يسجّل موضع الرأسين المعتمدين داخل لوحة، ليبدّل الكود التعبير ويحرّك الفم فوقها.
python3 paint.py اللوحة الاسم  who:mood:flip:x1,y1:x2,y2 …   (نقطة العين القريبة ونقطة منتصف الفم على اللوحة، نسبة إلى عرض 1000)
يكتب meet/art/NAME_back.webp ويطبع سطر الإخراج"""
import sys, os, json, cv2, numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'meet', 'art')
EYE = {'layan': (505, 266), 'fadi': (517, 262)}; MOUTH = {'calm': (576, 375), 'soft': (570, 371), 'shock': (574, 384), 'sad': (578, 376), 'angry': (575, 375), 'tear': (576, 375), 'laugh': (563, 372), 'tired': (573, 374)}
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; img = np.asarray(im).astype(np.float32); G = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
out = {}
for a in sys.argv[3:]:
    who, mood, flip, e, m = a.split(':'); flip = int(flip); P = [np.array([float(v) for v in q.split(',')]) * W / 1000 for q in (e, m)]
    t = np.asarray(Image.open(f'{A}/{who}_{mood}.webp').convert('RGBA')).astype(np.float32); t = t[:, ::-1].copy() if flip else t
    s = [np.array(q, float) for q in (EYE[who], MOUTH[mood])]
    if flip: s = [np.array([872 - q[0], q[1]]) for q in s]
    vs, vd = s[1] - s[0], P[1] - P[0]; sc = np.hypot(*vd) / np.hypot(*vs); an = np.arctan2(vd[1], vd[0]) - np.arctan2(vs[1], vs[0]); z = sc * np.exp(1j * an)
    b = complex(*P[0]) - z * complex(*s[0]); M0 = np.array([[z.real, -z.imag, b.real], [z.imag, z.real, b.imag]])
    tg = cv2.cvtColor(t[..., :3].astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32); yy, xx = np.mgrid[0:1019, 0:873]; cx = 872 - 545 if flip else 545
    mask = ((t[..., 3] > 200) & (((xx - cx) / 215) ** 2 + ((yy - 270) / 190) ** 2 < 1)).astype(np.uint8) * 255
    # معاملات التشابه تُحسّن مباشرة: مقياس وزاوية وإزاحة، على صورة منعّمة ثم حادة
    p = np.array([sc, an, b.real, b.imag]); st = np.array([.03, .05, 9, 9]) * [1, 1, W / 1700, W / 1700]
    def cost(p, tb, gb, w):
        c, d = p[0] * np.cos(p[1]), p[0] * np.sin(p[1]); g = cv2.remap(gb, (c * xx - d * yy + p[2]).astype(np.float32), (d * xx + c * yy + p[3]).astype(np.float32), cv2.INTER_LINEAR); u, v = tb[w], g[w]; return -np.corrcoef(u, v)[0, 1]
    w = mask > 0
    for bl in (7, 3, 1.2):
        tb, gb = cv2.GaussianBlur(tg, (0, 0), bl), cv2.GaussianBlur(G, (0, 0), bl * sc); q = st * bl / 7; best = cost(p, tb, gb, w)
        while q[2] > .15:
            for i in range(4):
                # الدوران والمقياس حول مركز الوجه لا حول الركن
                for sg in (1, -1):
                    n = p.copy()
                    if i < 2:
                        f = np.array([cx, 280.]); R = lambda p: np.array([p[0] * (np.cos(p[1]) * f[0] - np.sin(p[1]) * f[1]) + p[2], p[0] * (np.sin(p[1]) * f[0] + np.cos(p[1]) * f[1]) + p[3]]); o = R(n); n[i] += sg * q[i]; n[2:] += o - R(n)
                    else: n[i] += sg * q[i]
                    c = cost(n, tb, gb, w)
                    if c < best: best, p = c, n; break
                else: continue
                break
            else: q = q / 2
    c, d = p[0] * np.cos(p[1]), p[0] * np.sin(p[1]); g = cv2.remap(img, (c * xx - d * yy + p[2]).astype(np.float32), (d * xx + c * yy + p[3]).astype(np.float32), cv2.INTER_LINEAR)
    skin = w & (t[..., 0] > 215) & (t[..., 2] < 150) & (np.abs(g - t[..., :3]).max(2) < 60); tint = [float(np.median(g[..., k][skin]) / np.median(t[..., k][skin])) for k in range(3)]
    f = np.array([545 if not flip else 327, 280.]); q = (p[0] * (np.cos(p[1]) * f[0] - np.sin(p[1]) * f[1]) + p[2], p[0] * (np.sin(p[1]) * f[0] + np.cos(p[1]) * f[1]) + p[3])
    out['L' if who == 'layan' else 'F'] = dict(x=round(q[0] / W, 4), y=round(q[1] / H, 4), s=round(p[0] * 873 / W, 4), r=round(float(p[1]), 4), flip=flip, tint=[round(v, 3) for v in tint])
    print(who, 'تطابق', round(-best, 4), 'زاوية', round(np.degrees(p[1]), 1), file=sys.stderr)
im.resize((1080, round(1080 * H / W)), Image.LANCZOS).save(f'{A}/{sys.argv[2]}_back.webp', quality=88, method=6)
print(json.dumps(out))
