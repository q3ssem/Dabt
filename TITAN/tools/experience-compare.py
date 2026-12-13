# MINDLAB VI — UXE: before/after evidence for the WebP runtime candidates (owner R02 item 02). Read-only on the
# originals; produces a PDF for the owner's eye review. Nothing is approved here.
#   python3 -I TITAN/tools/experience-compare.py <stage> <stage-opt> <OPTIMIZE record.json> <out.pdf> [--pages N]
# Each comparison page:
#   • iPhone 16 Plus panel: the asset placed on the device's physical canvas 1290×2796 (430×932 CSS @3x),
#     fitted to the width (contain, never upscaled beyond the screen) — original | candidate, same scale;
#   • 1:1 detail crops (no scaling) at the region of largest difference — original | candidate;
#   • difference ×10 (absolute luma difference, alpha-premultiplied on mid grey), and its metrics.
# Pages are chosen as: the largest savings, then the lowest worst-1% SSIM (the hardest cases).
import sys, os, io, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

stage, opt, recp, outp = sys.argv[1:5]
N = int(sys.argv[sys.argv.index('--pages') + 1]) if '--pages' in sys.argv else 24
rec = json.load(open(recp))
rows = rec['rows'] if isinstance(rec, dict) else rec
W, H = 2480, 3508                     # A4 @300 dpi
PHONE = (1290, 2796)
def font(sz):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()
F1, F2, F3 = font(54), font(36), font(28)

def rgba(p): return Image.open(p).convert('RGBA')
def on_grey(im):
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im); return bg.convert('RGB')
def phone(im):
    c = Image.new('RGB', PHONE, (18, 22, 26))
    s = min(PHONE[0] / im.width, PHONE[1] / im.height)
    r = on_grey(im).resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    c.paste(r, ((PHONE[0] - r.width) // 2, (PHONE[1] - r.height) // 2)); return c, s
def luma(a):
    a = a.astype(np.float32); al = a[..., 3:4] / 255; c = a[..., :3] * al + 128 * (1 - al)
    return 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]

# Local texture flag (stricter than the global floors): REVIEW when any detail exceeds |Δluma| 48/255 on more than
# 0.01% of the pixels, or the worst-1% local SSIM is below 0.80 — these need the owner's eye on the device first.
def flag(r, d=None):
    c = r['candidate']
    if d is None: return 'REVIEW' if c['ssimP1'] < 0.80 else 'WITHIN-FLOORS'
    return 'REVIEW' if (c['ssimP1'] < 0.80 or (d > 48).mean() > 1e-4) else 'WITHIN-FLOORS'

def page_for(r):
    o = rgba(os.path.join(stage, r['game'], r['revision'], r['asset']))
    c = rgba(os.path.join(opt, r['game'], r['revision'], r['asset']))
    assert o.size == c.size
    d = np.abs(luma(np.asarray(o)) - luma(np.asarray(c)))
    k = 360 if min(o.size) >= 360 else min(o.size)
    # region of largest mean difference (k×k), on a coarse grid
    best, bx, by = -1, 0, 0
    step = max(8, k // 4)
    ii = np.pad(d, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    for y in range(0, o.height - k + 1, step):
        for x in range(0, o.width - k + 1, step):
            v = ii[y + k, x + k] - ii[y, x + k] - ii[y + k, x] + ii[y, x]
            if v > best: best, bx, by = v, x, y
    box = (bx, by, bx + k, by + k)
    pg = Image.new('RGB', (W, H), 'white'); dr = ImageDraw.Draw(pg)
    cb = r['candidate']
    dr.text((120, 90), f"{r['game']} · {r['revision']} · {r['asset']}", fill='black', font=F1)
    dr.text((120, 170), f"{o.width}×{o.height}px (unchanged)  alpha={'lossless, identical' if r['alpha'] else 'none'}  "
            f"WebP q{cb['q']}", fill='#333', font=F2)
    dr.text((120, 225), f"{r['originalBytes']/1024:,.0f} KB → {cb['bytes']/1024:,.0f} KB  (−{100*(1-cb['bytes']/r['originalBytes']):.0f}%)   "
            f"SSIM {cb['ssim']:.4f} · worst-1% {cb['ssimP1']:.3f} · PSNR {cb['psnr']:.1f} dB", fill='#333', font=F2)
    po, s = phone(o); pc, _ = phone(c)
    ph = 1450; pw = round(PHONE[0] * ph / PHONE[1])
    for i, (im, lab) in enumerate(((po, 'ORIGINAL (runtime WebP as delivered)'), (pc, 'CANDIDATE (not approved)'))):
        x = 120 + i * (pw + 140); y = 330
        dr.rounded_rectangle((x - 14, y - 14, x + pw + 14, y + ph + 14), 46, outline='#111', width=8)
        pg.paste(im.resize((pw, ph), Image.LANCZOS), (x, y))
        dr.text((x, y + ph + 30), lab, fill='black', font=F3)
    dr.text((120 + 2 * (pw + 140), 340), 'iPhone 16 Plus', fill='black', font=F2)
    dr.text((120 + 2 * (pw + 140), 390), '1290×2796 physical', fill='#555', font=F3)
    dr.text((120 + 2 * (pw + 140), 430), '430×932 CSS @3x', fill='#555', font=F3)
    dr.text((120 + 2 * (pw + 140), 470), f'asset scale {s:.2f}×', fill='#555', font=F3)
    dr.text((120 + 2 * (pw + 140), 510), 'shown here reduced', fill='#555', font=F3)
    dr.text((120 + 2 * (pw + 140), 550), 'to fit the page', fill='#555', font=F3)
    y2 = 330 + ph + 110
    dr.text((120, y2), f'1:1 detail ({k}×{k}px at x={bx}, y={by}: largest difference)', fill='black', font=F2)
    z = 2 if k <= 360 else 1; t = k * z
    pg.paste(on_grey(o.crop(box)).resize((t, t), Image.NEAREST), (120, y2 + 70))
    pg.paste(on_grey(c.crop(box)).resize((t, t), Image.NEAREST), (120 + t + 60, y2 + 70))
    dd = np.clip(d[by:by + k, bx:bx + k] * 10, 0, 255).astype(np.uint8)
    pg.paste(Image.fromarray(255 - dd).convert('RGB').resize((t, t), Image.NEAREST), (120 + 2 * (t + 60), y2 + 70))
    for i, lab in enumerate(('original 1:1 (×2 view)', 'candidate 1:1 (×2 view)', 'difference ×10 (dark = change)')):
        dr.text((120 + i * (t + 60), y2 + 80 + t), lab, fill='#333', font=F3)
    dr.text((120, H - 150), f"max |Δluma| {d.max():.0f}/255 · mean {d.mean():.2f} · pixels with |Δ|>8: {100*(d>8).mean():.3f}%", fill='#333', font=F3)
    fl = flag(r, d); r['_flag'] = fl
    dr.text((1700, 90), fl, fill='#a00' if fl == 'REVIEW' else '#060', font=F1)
    dr.text((120, H - 100), 'Candidate only — the delivered runtime WebP stays in use until the owner approves this file.', fill='#a00', font=F3)
    return pg

def table_pages(rows):
    pages = []; per = 62
    by = {}
    for r in rows:
        g = by.setdefault(r['game'], [0, 0, 0, 0]); g[0] += 1; g[1] += r['originalBytes']
        g[2] += r['candidate']['bytes'] if r['status'] == 'CANDIDATE' else r['originalBytes']; g[3] += r['status'] == 'CANDIDATE'
    items = sorted(by.items())
    t0 = sum(v[1] for _, v in items); t1 = sum(v[2] for _, v in items)
    for p in range(0, len(items), per):
        pg = Image.new('RGB', (W, H), 'white'); dr = ImageDraw.Draw(pg)
        dr.text((120, 90), 'UXE R02 — WebP runtime candidates: size before / after (per game)', fill='black', font=F1)
        dr.text((120, 170), f'{len(rows)} files ≥150 KB in {len(items)} games · {sum(r["status"]=="CANDIDATE" for r in rows)} candidates · '
                f'{t0/1e6:.1f} MB → {t1/1e6:.1f} MB (−{100*(1-t1/t0):.0f}%) · same pixels, alpha lossless', fill='#333', font=F2)
        dr.text((120, 220), 'Floors: SSIM ≥ 0.99 and PSNR ≥ 42 dB (luma, alpha-premultiplied). Below the floors → original kept.', fill='#333', font=F3)
        y = 300; cols = (120, 900, 1200, 1550, 1900, 2150)
        for x, h in zip(cols, ('game', 'files', 'before KB', 'after KB', 'saving', 'cand.')): dr.text((x, y), h, fill='black', font=F2)
        y += 60
        for gname, v in items[p:p + per]:
            for x, val in zip(cols, (gname, v[0], f'{v[1]/1024:,.0f}', f'{v[2]/1024:,.0f}', f'{100*(1-v[2]/v[1]):.0f}%', v[3])):
                dr.text((x, y), str(val), fill='#222', font=F3)
            y += 48
        pages.append(pg)
    return pages

cand = [r for r in rows if r['status'] == 'CANDIDATE']
pick = sorted(cand, key=lambda r: r['candidate']['bytes'] - r['originalBytes'])[:N - 8]
hard = [r for r in sorted(cand, key=lambda r: r['candidate']['ssimP1']) if r not in pick][:8]
pages = table_pages(rows) + [page_for(r) for r in pick + hard]
pages[0].save(outp, 'PDF', resolution=300, save_all=True, append_images=pages[1:])
print(json.dumps({'pages': len(pages), 'comparisons': len(pick + hard), 'out': outp}))
