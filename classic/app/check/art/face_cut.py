# يفصل وجه الحبر عن الورق الكريمي ويترك حوله حافة ورق رفيعة. python3 check/art/face_cut.py <الأصل.webp> <الناتج.webp> <l|r جهة الورق>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
src, out, side = sys.argv[1:4]
PAPER = np.array([251., 231, 200]); im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float); H, W = a.shape[:2]
al = a[..., 3:] / 255; rgb = a[..., :3] * al + PAPER * (1 - al)
flat = np.abs(N.gaussian_filter(rgb, (1.1, 1.1, 0)) - PAPER).max(-1) < 26
lab, _ = N.label(flat); edge = lab[40:560, W - 6:] if side == 'r' else lab[60:560, :6]
bg = np.isin(lab, [i for i in np.unique(edge) if i]); fg = ~bg & (a[..., 3] > 90)
parts, n = N.label(fg); size = N.sum(fg, parts, range(1, n + 1)); fg = np.isin(parts, [i + 1 for i, s in enumerate(size) if s > 900 or (s > 120 and N.center_of_mass(parts == i + 1)[0] > 150)])
rim = np.clip(3.6 - N.distance_transform_edt(~fg), 0, 1); soft = N.gaussian_filter(fg.astype(float), .6)
hard = a[..., 3] / 255 * fg; A = np.maximum(hard * soft, rim * (bg | fg)); C = rgb * np.where(fg, 1, 0)[..., None] + PAPER * np.where(fg, 0, 1)[..., None]
Image.fromarray(np.dstack([C, A * 255]).clip(0, 255).astype('uint8')).save(out, quality=90, method=6)
