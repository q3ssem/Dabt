# وجه R37 على كريمي سادة: يفصله بحافة ورق رفيعة، ويخرج معه قرص الشخصية. python3 check/art/face_bust.py <FACE.png> <face_x.webp> <disc_x.webp> <س مركز الرأس> <ص> <نصف القطر>
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
src, out, disc, cx, cy, r = sys.argv[1], sys.argv[2], sys.argv[3], *map(int, sys.argv[4:7]); im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(float); P = np.median(a[:60].reshape(-1, 3), 0)
flat = np.abs(a - P).max(-1) < 9; lab, n = N.label(flat); size = N.sum(flat, lab, range(n + 1)); bg = (size[lab] > 260) & flat; keep, m = N.label(~bg); bg |= keep != 1 + np.argmax(N.sum(~bg, keep, range(1, m + 1)))
edge = N.distance_transform_edt(bg); A = np.clip(6.5 - edge, 0, 1); C = np.where(bg[..., None], P, a); ys, xs = np.where(A > 0); cut = 1330
q = Image.fromarray(np.dstack([C, A * 255]).clip(0, 255).astype('uint8')).crop((xs.min(), ys.min(), xs.max() + 1, cut)); k = 700 / q.height; q = q.resize((round(q.width * k), 700), Image.LANCZOS); q.save(out, quality=88, method=6)
d = im.crop((cx - r, cy - r, cx + r, cy + r)).resize((176, 176), Image.LANCZOS); m = Image.new('L', (704, 704)); ImageDraw.Draw(m).ellipse((4, 4, 700, 700), fill=255); d.putalpha(m.resize((176, 176), Image.LANCZOS)); d.save(disc, quality=90, method=6); print(q.size)
