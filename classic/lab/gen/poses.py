"""وضعيات الأجساد في «موعد»: يفصل من كل رسم ما تغيّر عن الأصل (الجسد والذراع) ليركب تحت أي تعبير.
python3 poses.py مجلد_الرسم   يكتب meet/art/{who}_pose_{p}.webp وقناع ما يُمحى من الصورة الأصلية {who}_pose_{p}_cut.webp"""
import sys, glob, os, cv2, numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'meet', 'art')
rd = lambda p: np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*_body_*.png'))):
    who, p = os.path.basename(f)[:-4].split('_body_')
    b, c = rd(f), rd(f'{A}/{who.removeprefix("y_")}_calm.webp')
    if who.startswith('y_'): who, p = who[2:], 'y' if p == 'idle' else 'y' + p   # الزي الأصغر: layan_pose_y
    pm = lambda x: x[..., :3] * x[..., 3:] / 255
    d = np.maximum(np.abs(pm(b) - pm(c)).max(2), np.abs(b[..., 3] - c[..., 3])) > 22
    d = cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(d, np.ones((9, 9))))
    m = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 900]).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
    m[700:] = 1
    top = int(np.nonzero(m.any(1))[0][0])
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6)
    # أثر مزج رفيع خارج الجسد عند الرقبة: يُمحى كل ما لا يحمله جسم عريض
    E = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    solid = cv2.dilate(cv2.morphologyEx((b[..., 3] > 215).astype(np.uint8), cv2.MORPH_OPEN, E(17)), E(5))
    b[430:620, :, 3] *= np.where((solid[430:620] == 0) & (cv2.dilate(d, E(5))[430:620] > 0), 0, 1)
    o = b.copy(); o[..., 3] *= m; o[o[..., 3] < 1] = 0
    Image.fromarray(o.round().astype(np.uint8)).save(f'{A}/{who}_pose_{p}.webp', quality=88, alpha_quality=95, method=6)
    k = np.zeros((*m.shape, 4), np.uint8); k[..., 3] = (m * 255).round()
    Image.fromarray(k).save(f'{A}/{who}_pose_{p}_cut.webp', quality=60, alpha_quality=90, method=6)
    print(who, p, 'أعلى صف متغير', top, [os.path.getsize(f'{A}/{who}_pose_{p}{s}.webp') for s in ('', '_cut')])
