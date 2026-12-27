"""تنظيف ثلاثة آثار بقيت في لوحات الحوار المصقولة (m4a وm4b وb3a). python3 check/art/fix_r31.py <مجلد v2>"""
import sys, cv2, numpy as np
D = sys.argv[1]; Q = 1860 / 1568
poly = lambda shape, pts, soft=5: cv2.GaussianBlur(cv2.fillPoly(np.zeros(shape[:2], np.uint8), [np.int32(np.array(pts) * Q)], 255), (0, 0), soft).astype(np.float32)[..., None] / 255
def clone(im, pts, dx, dy, soft=5):
    M = np.float32([[1, 0, -dx * Q], [0, 1, -dy * Q]]); src = cv2.warpAffine(im, M, im.shape[1::-1], borderMode=cv2.BORDER_REFLECT); m = poly(im.shape, pts, soft); return np.uint8(im * (1 - m) + src * m)
# m4b: أثر الكم المحذوف على خشب الطاولة
f = f'{D}/m4b.png'; im = cv2.imread(f); im = clone(im, [(1035, 1385), (1110, 1395), (1200, 1435), (1262, 1540), (1190, 1530), (1090, 1465), (1030, 1425)], -20, 165, 12); cv2.imwrite(f, im)
# b3a: طرف الشال على كتف ليان البعيد يصير من صوف السترة
f = f'{D}/b3a.png'; im = cv2.imread(f); m = poly(im.shape, [(484, 740), (520, 750), (554, 778), (564, 832), (546, 832), (530, 806), (512, 784), (490, 758)], 2); g = im.astype(np.float32).mean(2, keepdims=True); g = np.minimum(g, 62 + (g - 62) * .12); wool = np.clip(g * np.float32([.78, .68, 1.62]), 0, 255); im = np.uint8(im * (1 - m) + wool * m); cv2.imwrite(f, im)
# m4a: اليد في جيب المعطف، والقماش البني تحتها يصير معطفًا
f = f'{D}/m4a.png'; im = cv2.imread(f); im = clone(im, [(1204, 1580), (1236, 1573), (1256, 1600), (1290, 1650), (1296, 1706), (1262, 1706), (1204, 1690)], 100, 120, 2); im = clone(im, [(1204, 1490), (1234, 1500), (1232, 1520), (1204, 1545)], 20, -70, 2)
ink = np.zeros(im.shape[:2], np.uint8)
for pts, w in [([(1202, 1485), (1203, 1515), (1203, 1543)], 5), ([(1204, 1574), (1204, 1640), (1206, 1720)], 5), ([(1233, 1572), (1246, 1592), (1266, 1622), (1289, 1652)], 6)]: cv2.polylines(ink, [np.int32(np.array(pts) * Q)], False, 255, w, cv2.LINE_AA)
a = cv2.GaussianBlur(ink, (0, 0), 1.3).astype(np.float32)[..., None] / 255 * .9; im = np.uint8(im * (1 - a) + np.float32([26, 17, 20]) * a); cv2.imwrite(f, im)
