# The painted quay, four screens that meet, cut into what is near (and stood on), its door, and what is far: python3 quay_cut.py folder(1..4.png) folder-of-art
# In the place: x = px / 2.5, y = 600 + (py - 1038) / 2.5
import sys, cv2, numpy as np
from scipy import ndimage as nd
IN, OUT = sys.argv[1:3]; P = np.concatenate([cv2.imread(f'{IN}/{i}.png')[..., :3] for i in (1, 2, 3, 4)], 1); H, W = P.shape[:2]
def poly(*q): m = np.zeros((H, W), np.uint8); [cv2.fillPoly(m, [np.array(p, np.int32)], 1) for p in q]; return m
T, B3, B4 = 1152, 2304, 3456
# drawn by eye along the outlines
JETTY = [(590, 1040), (590, 936), (579, 934), (579, 898), (594, 895), (606, 777), (630, 777), (624, 700), (630, 674), (676, 674), (684, 700), (680, 777), (1044, 777), (1038, 700), (1044, 674), (1090, 674), (1097, 700), (1091, 777), (1116, 777), (1134, 895), (1149, 898), (1149, 934), (1138, 936), (1138, 1040)]
TOWER = [(T + x, y) for x, y in [(398, 1040), (398, 712), (383, 708), (383, 674), (398, 670), (404, 564), (404, 502), (476, 502), (476, 562), (522, 562), (522, 502), (592, 502), (592, 562), (635, 562), (635, 502), (706, 502), (706, 562), (748, 562), (748, 502), (820, 502), (820, 562), (864, 562), (864, 502), (908, 502), (916, 486), (1010, 486), (1020, 506), (1020, 575), (1052, 562), (1096, 584), (1114, 620), (1110, 668), (1126, 740), (1092, 770), (1092, 1040)]]
TERRACE = [(B3 + 664, 1040), (B3 + 664, 718), (B3 + 649, 714), (B3 + 649, 682), (B3 + 668, 676), (B3 + 684, 566), (B3 + 708, 566), (B3 + 708, 476), (B3 + 698, 472), (B3 + 698, 446), (B4 + 142, 446), (B4 + 120, 320), (B4 + 142, 208), (B4 + 118, 205), (B4 + 118, 182), (B4 + 88, 178), (B4 + 64, 150), (B4 + 72, 122), (B4 + 186, 38), (B4 + 200, 20), (B4 + 1152, 20), (B4 + 1152, 182), (B4 + 1134, 205), (B4 + 1108, 210), (B4 + 1126, 290), (B4 + 1108, 330), (B4 + 1106, 570), (B4 + 1120, 676), (B4 + 1138, 682), (B4 + 1138, 716), (B4 + 1121, 720), (B4 + 1121, 1040)]
RAIL = [[(0, 872), (582, 872), (582, 1030), (0, 1030)], [(1146, 990), (T + 62, 990), (T + 60, 872), (T + 400, 872), (T + 400, 1030), (1146, 1030)], [(T + 1088, 872), (B3 + 668, 872), (B3 + 668, 1030), (T + 1088, 1030)], [(B4 + 1118, 990), (W, 990), (W, 1030), (B4 + 1118, 1030)]]
sure = poly(JETTY, TOWER, TERRACE, *RAIL); sure[1021:] = 1; b, g, r = [P[..., i].astype(int) for i in range(3)]; blue = (b > r + 28) & (b > 95); near, far = cv2.dilate(sure, np.ones((13, 13))), cv2.erode(sure, np.ones((9, 9)))
# along the outline the picture itself decides
m = np.full((H, W), cv2.GC_BGD, np.uint8); m[near > 0] = cv2.GC_PR_BGD; m[sure > 0] = cv2.GC_PR_FGD; m[far > 0] = cv2.GC_FGD; top = slice(0, 1060)
for x in range(0, W, 768):
    s = (top, slice(max(0, x - 40), min(W, x + 808))); q = m[s].copy()
    if (q == cv2.GC_FGD).any() and (q == cv2.GC_BGD).any(): cv2.grabCut(P[s], q, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    c = slice(max(0, x - 40) and 40, None); m[top, max(0, x):min(W, x + 808)] = q[:, c]
fg = ((m == 1) | (m == 3)); fg[1021:] = True; hole = nd.binary_opening(blue, iterations=2); hole[1022:] = False; hole[:, B4 + 180:B4 + 1100] = False; fg &= ~hole; l, n = nd.label(fg); size = nd.sum(fg, l, range(1, n + 1)); fg = np.isin(l, 1 + np.flatnonzero(size > 3000)); l, n = nd.label(~fg); size = nd.sum(~fg, l, range(1, n + 1)); fg |= np.isin(l, 1 + np.flatnonzero(size < 160))
a = cv2.GaussianBlur((nd.binary_erosion(fg, iterations=1, border_value=1) * 255).astype(np.uint8), (0, 0), .9); solid = nd.binary_erosion(fg, iterations=2, border_value=1); i = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); C = P[i[0], i[1]]; C[solid] = P[solid]
# the door is a thing of its own, and behind it is the dark
D = [(B4 + 527, 589), (B4 + 527, 392), (B4 + 540, 356), (B4 + 562, 326), (B4 + 590, 304), (B4 + 620, 292), (B4 + 650, 304), (B4 + 680, 328), (B4 + 701, 358), (B4 + 713, 392), (B4 + 713, 589)]; d = poly(D); box = np.s_[288:592, B4 + 524:B4 + 716]; door = np.dstack([P[box], cv2.GaussianBlur(d[box] * 255, (0, 0), .8)])
dark = np.zeros_like(P[box]); dark[:] = (14, 18, 26); k = cv2.GaussianBlur(d[box].astype(np.float32), (0, 0), .8)[..., None]; C[box] = C[box] * (1 - k) + dark * k
cv2.imwrite(f'{OUT}/near.webp', np.dstack([C, a])[0:1440], [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(f'{OUT}/gate.webp', door, [cv2.IMWRITE_WEBP_QUALITY, 88])
# what is far: the first screen and a little of the second, then the island of the third turned over. What the jetty hides is patched from places like it
F = P[:1040].astype(np.float32).copy()
def patch(x0, x1, y0, y1, sx, soft=9, sy=0):
    k = np.zeros((1040, W), np.float32); k[y0:y1, x0:x1] = 1; k = cv2.GaussianBlur(k, (0, 0), soft)[y0 - 30:y1 + 30, x0 - 30:x1 + 30, None]; q = np.s_[y0 - 30:min(1040, y1 + 30), x0 - 30:x1 + 30]; z = F[y0 - 30 + sy:min(1040, y1 + 30) + sy, sx - 30:sx - 30 + x1 - x0 + 60].copy(); k = k[:z.shape[0]]; F[q] = F[q] * (1 - k) + z * k
patch(612, 700, 660, 850, B3 + 452, 5); patch(1030, 1070, 668, 726, 988, 3); patch(1066, 1106, 668, 726, 1112, 3)  # the two posts: the third screen has the same island, 160 to the left
patch(560, 860, 731, 862, B3 + 60, 3); patch(850, 1170, 731, 862, B3 + 130, 3)
def sea(p):  # below the rail it goes on, darker
    p = p.copy()
    for y in range(846, 1040): v = (y - 846) % 180; p[y] = p[845 - (v if v < 90 else 179 - v)] * (1 - (y - 846) * .0011)
    return p.clip(0, 255).astype(np.uint8)
L, R = sea(F[:, :T + 292]), sea(F[:, B3:B3 + 640])[:, ::-1]
def join(p, q, o):  # along the line where they differ least
    A, B = p[:, -o:].astype(np.float32), q[:, :o].astype(np.float32); e = ((A - B) ** 2).sum(-1); c = e.copy()
    for y in range(1, len(c)): v = c[y - 1]; c[y] += np.minimum(np.minimum(np.roll(v, 1), np.roll(v, -1)), v)
    x = int(c[-1, 4:-4].argmin()) + 4; S = np.zeros(e.shape, np.float32)
    for y in range(len(c) - 1, -1, -1):
        S[y, x:] = 1; lo = max(2, x - 1); x = lo + int(c[y - 1, lo:min(o - 2, x + 2)].argmin()) if y else x
    S = cv2.GaussianBlur(S, (0, 0), 5)[..., None]; return np.concatenate([p[:, :-o], (A * (1 - S) + B * S).astype(np.uint8), q[:, o:]], 1)
far = join(L, R, 70); cv2.imwrite(f'{OUT}/far.webp', far, [cv2.IMWRITE_WEBP_QUALITY, 86]); print(far.shape)
if len(sys.argv) > 3: v = np.full((1440, W, 3), (200, 60, 230), np.uint8); q = a[:1440, :, None] / 255.; cv2.imwrite(sys.argv[3], cv2.resize((C[:1440] * q + v * (1 - q)).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)); cv2.imwrite(sys.argv[3].replace('.png', '_far.png'), cv2.resize(far, None, fx=.8, fy=.8))
