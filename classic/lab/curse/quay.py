# The painted quay made ready: python3 quay.py folder-of-paintings folder-of-art
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
IN, OUT = sys.argv[1:3]; S = 4
def shape(size, pts, blur=.8): m = Image.new('L', size); ImageDraw.Draw(m).polygon(pts, 255); return m.filter(ImageFilter.GaussianBlur(blur))
q = Image.open(f'{IN}/QUAY_WIDE.png').convert('RGB'); q.resize((1845, 2000), Image.LANCZOS).save(f'{OUT}/quay.webp', quality=82, method=6)
k = 2580 / 1848; arch = [(1323, 1027), (1323, 893), (1327, 872), (1338, 855), (1350, 845), (1362, 839), (1374, 843), (1386, 855), (1395, 872), (1398, 893), (1398, 1027)]
d = q.crop([round(v * k) for v in (1318, 832, 1402, 1032)]).convert('RGBA'); d.putalpha(shape(d.size, [((x - 1318) * k, (y - 832) * k) for x, y in arch])); d.save(f'{OUT}/door.webp', quality=86, method=6)
b = Image.open(f'{IN}/BOAT.png').convert('RGBA'); b = b.crop(b.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); a = np.array(b); a[..., 3] = np.clip(a[..., 3] * 1.03, 0, 255); b = Image.fromarray(a); b.resize((460, round(460 * b.height / b.width)), Image.LANCZOS).save(f'{OUT}/boat.webp', quality=86, method=6)
c = Image.open(f'{IN}/CLOSE_A.png').convert('RGB'); c = c.resize((1188, 2575), Image.LANCZOS); m = Image.new('L', c.size); D = ImageDraw.Draw(m)
for p in ([(22, 612), (238, 612), (246, 628), (246, 748), (300, 738), (345, 690), (395, 620), (470, 566), (560, 540), (620, 536), (690, 545), (770, 580), (835, 645), (880, 715), (925, 752), (918, 636), (930, 614), (1134, 612), (1148, 632), (1148, 845), (1160, 880), (1160, 990), (1146, 1000), (1146, 1590), (1160, 1600), (1160, 1700), (1130, 1750), (1050, 1798), (965, 1798), (965, 1800), (740, 1798), (450, 1798), (246, 1800), (140, 1797), (60, 1745), (32, 1690), (30, 1595), (52, 1590), (52, 1000), (30, 985), (28, 880), (48, 845), (22, 780)],
          [(20, 1770), (246, 1770), (246, 2020), (20, 2020)], [(918, 1770), (1148, 1770), (1148, 2010), (918, 2010)], [(0, 2030), (30, 1996), (270, 1998), (306, 2040), (306, 2290), (150, 2305), (0, 2290)], [(870, 2030), (905, 1990), (1150, 1990), (1188, 2030), (1188, 2260), (1050, 2270), (870, 2240)],
          [(246, 1800), (460, 1800), (380, 1840), (300, 1890), (246, 1960)], [(735, 1798), (965, 1798), (965, 1958), (900, 1890), (830, 1840)]): D.polygon(p, 255)
m = m.filter(ImageFilter.GaussianBlur(1.2)); arm = [(604, 720), (625, 700), (655, 697), (690, 725), (700, 752), (845, 812), (868, 806), (895, 822), (985, 845), (999, 880), (985, 925), (950, 944), (900, 938), (858, 905), (820, 902), (795, 885), (798, 862), (690, 806), (650, 812), (615, 800), (600, 770)]
r = c.crop((590, 690, 1010, 950)).convert('RGBA'); r.putalpha(shape(r.size, [(x - 590, y - 690) for x, y in arm], 1.2)); r.resize((210, 130), Image.LANCZOS).save(f'{OUT}/crank.webp', quality=88, method=6)
def save(im, n): im = im.convert('RGBA'); im.putalpha(m); im.crop((0, 530, 1188, 2310)).resize((400, round(400 * 1780 / 1188)), Image.LANCZOS).save(f'{OUT}/{n}.webp', quality=86, method=6)
save(c, 'works'); e = c.copy(); half = c.crop((208, 680, 608, 960)).transpose(Image.FLIP_LEFT_RIGHT); e.paste(half, (608, 680), shape(half.size, [(0, 0), (392, 0), (392, 272), (0, 272)], 5)); save(e, 'idle')
