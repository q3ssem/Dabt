"""يجهّز قصة «موعد عند الشق» للنقل: ملفات اللعب وحدها، وصورها الكبيرة بضغط أخف وزنًا بلا فرق يُرى.  python3 gen/pack_story.py مجلد_الناتج"""
import sys, os, io, json, shutil, hashlib, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
L = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'; O = sys.argv[1].rstrip('/') + '/'
def ssim(a, b):
    import cv2
    a, b = (cv2.cvtColor(np.asarray(q.convert('RGB')), cv2.COLOR_RGB2GRAY).astype(np.float32) for q in (a, b)); G = lambda q: cv2.GaussianBlur(q, (11, 11), 1.5); m, n = G(a), G(b); s, t, c = G(a * a) - m * m, G(b * b) - n * n, G(a * b) - m * n
    return float((((2 * m * n + 6.5) * (2 * c + 58.5)) / ((m * m + n * n + 6.5) * (s + t + 58.5))).mean())
def one(p):
    s, d = L + p, O + p; os.makedirs(os.path.dirname(d), exist_ok=True); n0 = os.path.getsize(s)
    if p.endswith('.webp') and n0 > 120000:
        im = Image.open(s); im.load(); alpha = im.mode == 'RGBA'; im = im.convert('RGBA' if alpha else 'RGB')
        for q in (74, 80, 85):
            f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6, **({'alpha_quality': 95} if alpha else {})); z = Image.open(io.BytesIO(f.getvalue())); v = ssim(im, z)
            if v >= .975 and f.tell() < n0 * .88: open(d, 'wb').write(f.getvalue()); return p, n0, f.tell(), q, round(v, 4)
    shutil.copy(s, d); return p, n0, n0, 0, 1
if __name__ == '__main__':
    F = [os.path.relpath(os.path.join(r, f), L) for d in ('story', 'meet', 'before', 'end') for r, _, fs in os.walk(L + d) for f in fs if f.endswith(('.mjs', '.webp', '.mp3', '.html')) and f != 'check.mjs' and not f.startswith('meet_cover') and (d == 'story' or f != 'index.html')]
    with ProcessPoolExecutor(2) as X: R = list(X.map(one, sorted(F), chunksize=4))
    json.dump({p: hashlib.sha256(open(O + p, 'rb').read()).hexdigest()[:12] for p, *_ in R}, open(O + 'FILES.json', 'w'), indent=0)
    print(len(R), 'ملف', round(sum(r[1] for r in R) / 1e6, 1), '←', round(sum(r[2] for r in R) / 1e6, 1), 'MB', 'صور خُفّفت', sum(r[3] > 0 for r in R), 'أدنى تطابق', min(r[4] for r in R))
