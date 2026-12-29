# ترميم صغير لدفعة R37 الثانية: بقايا الحاجب السابق عند فادي (دهشة، فرح)، وخدش الصندوق المرسوم داخل الغطاء في C01_B2. python3 check/art/fix_r37.py <مجلد الوارد>
import cv2, numpy as np, sys
D = sys.argv[1] + '/'
def heal(f, boxes, pick):
    im = cv2.imread(D + f + '.png'); m = np.zeros(im.shape[:2], np.uint8)
    for x0, y0, x1, y1 in boxes: c = im[y0:y1, x0:x1].astype(int); m[y0:y1, x0:x1] = pick(c)
    m = cv2.dilate(m * 255, np.ones((5, 5), np.uint8)); out = cv2.inpaint(im, m, 4, cv2.INPAINT_TELEA); rng = np.random.default_rng(1); n = cv2.GaussianBlur(rng.normal(0, 14, im.shape[:2]).astype(np.float32), (0, 0), 1)[..., None]
    out = np.where(m[..., None] > 0, np.clip(out + n, 0, 255), out).astype(np.uint8); cv2.imwrite(D + f + '-fix.png', out); print(f, int((m > 0).sum()))
grey = lambda c: ((c[..., 2] - c[..., 0]) < np.median(c[..., 2] - c[..., 0]) - 28).astype(np.uint8)
heal('FACE_F_SHOCK', [(392, 562, 432, 596)], grey); heal('FACE_F_JOY', [(394, 566, 446, 596), (502, 583, 538, 595)], lambda c: ((c[..., 2] - c[..., 0]) < np.median(c[..., 2] - c[..., 0]) - 13).astype(np.uint8))
heal('C01_B2', [(958, 762, 1032, 814)], lambda c: ((c[..., 2] > 150) & (c[..., 1] > 88)).astype(np.uint8))
