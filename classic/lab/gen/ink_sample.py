"""عيّنة الحبر: الرأسان المعتمدان محوّلان إلى حبر أسود على ورق.  python3 ink_sample.py OUT COVER_DAY.png"""
import sys, os, cv2, numpy as np
from PIL import Image
OUT, COV = sys.argv[1:3]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guide import CUT, A
W, H = 1024, 1536; PAPER = np.array([241, 233, 214], np.float32); INK = np.array([24, 20, 18], np.float32)
def head(who, mood, cx, top, h, flip, rot):
    t = np.asarray(Image.open(A + f'{who}_{mood}.webp').convert('RGBA')).astype(np.float32); a = t[..., 3] / 255 * CUT[who]; ys, xs = np.where(a > .3); chin = {'layan': 462, 'fadi': 440}[who]; s = 4 * h / (chin - ys.min())
    y0, x0, x1, y1 = ys.min() - 4, xs.min() - 4, xs.max() + 4, ys.max() + 4; t = cv2.resize(t[y0:y1, x0:x1, :3], None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); a = cv2.resize(a[y0:y1, x0:x1], (t.shape[1], t.shape[0]))
    if flip: t, a = t[:, ::-1].copy(), a[:, ::-1].copy()
    g = cv2.GaussianBlur(t, (0, 0), 1.5).mean(2); hh, ww = g.shape; yy, xx = np.mgrid[:hh, :ww]
    line = 1 / (1 + np.exp((g - 74) / 5)) # خطوط الرسم نفسها
    hat = lambda p, q, w: 1 / (1 + np.exp((np.abs(((xx * q + yy) / p) % 1 - .5) - w) * p * .9)) # خطوط ريشة مائلة
    skin = (t[..., 0] > 190) & (g > 135); mid = cv2.GaussianBlur(((g < 135) & ~skin).astype(np.float32), (0, 0), 2); dark = cv2.GaussianBlur((g < 92).astype(np.float32), (0, 0), 2)
    ink = np.maximum(line, np.maximum(mid * hat(15, .75, .2), dark * hat(11, -.6, .27))); o = PAPER * (1 - ink[..., None]) + INK * ink[..., None]
    im = Image.fromarray(np.dstack([o, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').convert('RGBa').resize((ww // 4, hh // 4), Image.LANCZOS)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    im = im.convert('RGBA'); return im, (round(cx - im.width / 2), round(top))
o = Image.new('RGB', (W, H), tuple(int(v) for v in PAPER))
for i, p in (head('layan', 'soft', 390, 470, 196, 0, 4), head('fadi', 'soft', 640, 412, 204, 1, 5)): o.paste(i, p, i)
o.save(OUT + '/INK_HEADS.png'); Image.open(COV).convert('RGB').save(OUT + '/REF_COVER.jpg', quality=93)
