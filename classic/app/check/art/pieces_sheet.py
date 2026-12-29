# ورقة قطع R37 على كريمي سادة: يفصل كل قطعة ويطبع موضعها في الغرفة (الوسط والقاعدة من جدول الأمر).
# python3 check/art/pieces_sheet.py <PIECES.png> <مجلد الفن> <بادئة مثل lh> "<اسم>:<س0>-<س1>:<القاعدة>" … بترتيب القطع في الورقة من فوق لتحت ثم من اليسار
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
src, out, pre, want = sys.argv[1], sys.argv[2], sys.argv[3], [w.split(':') for w in sys.argv[4:]]; K = .8
a = np.asarray(Image.open(src).convert('RGB')).astype(float); P = np.median(a[:40].reshape(-1, 3), 0); d = np.abs(a - P).max(-1); flat = d < .5; lab, n = N.label(flat); size = N.sum(flat, lab, range(n + 1)); bg = flat & (size[lab] > 24)
near = N.distance_transform_edt(~bg); A = np.where(bg, 0, np.where(near < 2.2, np.clip(d / 110, 0, 1), 1)); C = np.where(A[..., None] > .02, (a - P * (1 - A[..., None])) / np.maximum(A[..., None], .02), a).clip(0, 255)
part, m = N.label(N.binary_dilation(A > .3, iterations=6)); box = [(s, N.sum(A > .3, part, i + 1)) for i, s in enumerate(N.find_objects(part))]; box = [s for s, z in box if z > 1500]; box.sort(key=lambda s: (s[0].start // 200, s[1].start)); assert len(box) == len(want), (len(box), len(want))
for s, (name, xs, base) in zip(box, want):
    i = Image.fromarray(np.dstack([C[s], A[s] * 255]).astype('uint8')); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); x0, x1 = map(int, xs.split('-')); c, b = (x0 + x1) / 2, int(base); print(f'{name}: [{round(c - i.width / 2)}, {b - i.height}, {round(c + i.width / 2)}, {b}],', i.size, 'المطلوب عرضًا', x1 - x0); i.resize((round(i.width * K), round(i.height * K)), Image.LANCZOS).save(f'{out}/{pre}_{name}.webp', quality=90, method=6)
