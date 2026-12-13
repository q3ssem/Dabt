# MINDLAB VI — UXE: runtime WebP candidates for approved-later Work art. MASTER files are never touched.
# Owner rule: no lower drawing resolution, no texture damage to meet a size budget → every candidate keeps the
# exact pixel size; lossy colour only where a perceptual floor holds; alpha stays lossless. Output = candidates
# (NOT approved); the original runtime WebP stays the default until the owner approves a compressed one.
#   python3 -I TITAN/tools/experience-optimize.py <stage dir> <out dir> <record.json> [--min-bytes 150000]
import sys, os, io, json, hashlib
import numpy as np
from PIL import Image
stage, out, rec = sys.argv[1:4]
MIN = int(sys.argv[sys.argv.index('--min-bytes') + 1]) if '--min-bytes' in sys.argv else 150_000
SSIM_FLOOR, PSNR_FLOOR = 0.99, 42.0
QUALITIES = [95, 92, 90, 88, 85, 82, 80]   # descending; stops at the first that breaks a floor
sha = lambda b: hashlib.sha256(b).hexdigest()

def luma(a):  # a: HxWx4 uint8 premultiplied onto mid-grey so transparent pixels do not count
    rgb = a[..., :3].astype(np.float32); al = a[..., 3:4].astype(np.float32) / 255
    c = rgb * al + 128 * (1 - al)
    return 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]

def box(x, k=7):  # mean filter via integral image
    p = k // 2; x = np.pad(x, p, mode='reflect'); s = x.cumsum(0).cumsum(1)
    s = np.pad(s, ((1, 0), (1, 0)))
    return (s[k:, k:] - s[:-k, k:] - s[k:, :-k] + s[:-k, :-k]) / (k * k)

def ssim(x, y):
    C1, C2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    mx, my = box(x), box(y); sxx = box(x * x) - mx * mx; syy = box(y * y) - my * my; sxy = box(x * y) - mx * my
    m = ((2 * mx * my + C1) * (2 * sxy + C2)) / ((mx * mx + my * my + C1) * (sxx + syy + C2))
    return float(m.mean()), float(np.percentile(m, 1))

def psnr(x, y):
    mse = float(((x - y) ** 2).mean()); return 99.0 if mse == 0 else 10 * np.log10(255 ** 2 / mse)

log = rec + '.jsonl'
done = {}
if os.path.exists(log):
    for line in open(log):
        r = json.loads(line); done[(r['game'], r['revision'], r['asset'])] = r
rows = []
for game in sorted(os.listdir(stage)):
    gdir = os.path.join(stage, game)
    if not os.path.isdir(gdir) or game == 'audio': continue
    for rev in sorted(os.listdir(gdir)):
        for name in sorted(os.listdir(os.path.join(gdir, rev))):
            src = os.path.join(gdir, rev, name); b = open(src, 'rb').read()
            if len(b) < MIN: continue
            if (game, rev, name) in done: rows.append(done[(game, rev, name)]); continue
            im = Image.open(io.BytesIO(b)); im.load(); a = np.asarray(im.convert('RGBA')); has_alpha = bool((a[..., 3] < 255).any())
            ref = luma(a); best = None
            for q in QUALITIES:
                buf = io.BytesIO()
                im.convert('RGBA' if has_alpha else 'RGB').save(buf, 'WEBP', quality=q, method=4, alpha_quality=100, exact=has_alpha)
                c = buf.getvalue(); d = np.asarray(Image.open(io.BytesIO(c)).convert('RGBA'))
                if d.shape != a.shape: break
                if has_alpha and not np.array_equal(d[..., 3], a[..., 3]): break          # alpha must be lossless
                s_mean, s_p1 = ssim(ref, luma(d)); p = psnr(ref, luma(d))
                if s_mean < SSIM_FLOOR or p < PSNR_FLOOR: break
                if len(c) >= len(b): continue
                best = dict(q=q, bytes=len(c), sha256=sha(c), ssim=round(s_mean, 5), ssimP1=round(s_p1, 4), psnr=round(p, 2), data=c)
            if best:  # final encode at the chosen quality with the slow method; the floors are re-checked on it
                buf = io.BytesIO(); im.convert('RGBA' if has_alpha else 'RGB').save(buf, 'WEBP', quality=best['q'], method=6, alpha_quality=100, exact=has_alpha)
                c = buf.getvalue(); d = np.asarray(Image.open(io.BytesIO(c)).convert('RGBA')); s_mean, s_p1 = ssim(ref, luma(d)); p = psnr(ref, luma(d))
                if len(c) < best['bytes'] and s_mean >= SSIM_FLOOR and p >= PSNR_FLOOR and (not has_alpha or np.array_equal(d[..., 3], a[..., 3])):
                    best = dict(q=best['q'], bytes=len(c), sha256=sha(c), ssim=round(s_mean, 5), ssimP1=round(s_p1, 4), psnr=round(p, 2), data=c)
            r = dict(game=game, revision=rev, asset=name, size=list(im.size), alpha=has_alpha, originalBytes=len(b), originalSha256=sha(b))
            if best:
                os.makedirs(os.path.join(out, game, rev), exist_ok=True); open(os.path.join(out, game, rev, name), 'wb').write(best.pop('data'))
                r.update(status='CANDIDATE', candidate=best, saving=round(1 - best['bytes'] / len(b), 3))
            else:
                r.update(status='KEEP_ORIGINAL', reason='no quality ≥ 80 meets SSIM ≥ 0.99 and PSNR ≥ 42 dB with lossless alpha and a smaller file')
            rows.append(r); open(log, 'a').write(json.dumps(r, ensure_ascii=False) + '\n')
tot0 = sum(r['originalBytes'] for r in rows); tot1 = sum(r['candidate']['bytes'] if r['status'] == 'CANDIDATE' else r['originalBytes'] for r in rows)
json.dump({'kind': 'optimize', 'policy': {'resolution': 'unchanged', 'ssimFloor': SSIM_FLOOR, 'psnrFloor': PSNR_FLOOR, 'alpha': 'lossless', 'minBytes': MIN, 'qualities': QUALITIES, 'status': 'candidates only — not approved'},
           'files': len(rows), 'candidates': sum(r['status'] == 'CANDIDATE' for r in rows), 'bytesBefore': tot0, 'bytesAfter': tot1, 'items': rows}, open(rec, 'w'), ensure_ascii=False, indent=1)
print(len(rows), sum(r['status'] == 'CANDIDATE' for r in rows), round(tot0 / 1e6, 1), '->', round(tot1 / 1e6, 1), 'MB')
