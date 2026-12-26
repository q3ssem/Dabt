# The boy's other step, from the one the painter drew: his legs are alike, so the arms and chest of each middle drawing are put on the legs of the other: python3 walk2.py folder-of-sheets
import sys, numpy as np, cv2
D = sys.argv[1]; I = cv2.imread(f'{D}/HERO_NABDH_WALK_1.png', cv2.IMREAD_UNCHANGED); H = 1536
def cut(x0, x1): b = np.zeros((H, 700, 4), np.uint8); b[:, 100:100 + x1 - x0] = I[:, x0:x1]; return b
A, B = cut(780, 1190), cut(1395, 1740); Y, X = np.mgrid[:H, :700]      # laid so that the knots of the two belts are at one point
ax, bx, y = X - 100 + 20, X - 100 + 505, Y - 610                       # as measured on the drawings
def skin(b): r, g, u = b[..., 2].astype(int), b[..., 1].astype(int), b[..., 0].astype(int); return (b[..., 3] > 200) & (r > 190) & (r - u > 70)
handsA = ((ax < 152) & (y < 432)) | ((ax > 296) & (y < 412)); legsA = (y > 356) & ~handsA
near = (bx > 676) & (bx < 758) & (y > 318) & (y < 430); N, L = cv2.connectedComponents((skin(B) & near & (y > 330)).astype(np.uint8)); big = max(range(1, N), key=lambda i: (L == i).sum()); hand = cv2.dilate((L == big).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
farB = (bx < 634) & (y < 424); hemB = 344 + np.interp(bx, [618, 660, 690, 782], [2, 9, 15, 8]); upperB = (y <= hemB) | farB | hand
upperA = (y <= np.interp(ax, [148, 200, 286], [358, 364, 362])) | handsA; legsB = (y > 330) & ~farB
def lay(legs, up): a = up[..., 3:] / 255.; o = np.maximum(legs[..., 3:] / 255., a); c = up[..., :3] * a + legs[..., :3] * (1 - a); return np.dstack([np.where(o > 0, c, 0), o * 255]).round().astype(np.uint8)
la = A * legsA[..., None].astype(np.uint8)
row = 610 + 370
for k in range(610 + 322, row): la[k] = la[row]                          # the trousers go on up under the tunic
la[:row][(ax[:row] < 148) | (ax[:row] > 281)] = 0
lb = B.copy(); hole = cv2.dilate(hand.astype(np.uint8), np.ones((5, 5), np.uint8)) & (lb[..., 3] > 0); lb[..., :3] = cv2.inpaint(lb[..., :3], (hole > 0).astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA); lb *= legsB[..., None].astype(np.uint8)
lb[(y < 352) & ((bx < 640) | (bx > 778))] = 0
S = np.zeros((H, 2560, 4), np.uint8); S[:, 100:800] = lay(la, B * upperB[..., None].astype(np.uint8)); S[:, 1300:2000] = lay(lb, A * upperA[..., None].astype(np.uint8)); cv2.imwrite(f'{D}/HERO_NABDH_WALK_2.png', S)
