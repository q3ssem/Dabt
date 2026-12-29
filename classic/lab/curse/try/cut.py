# The pictures of the seven kinds of the first door: python3 cut.py [kind ...]
# Reads lab/curse/door1/art and boxes.json, and writes app/beta/curse/parts/<kind>/art/pieces.webp and bg.webp, and pieces.js with the place of every piece.
# Three pixels to a point. A piece is named here with its sheet, its number in pieces_map.webp and how wide it is drawn, in points
import sys, os, json, numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); D1 = HERE + '/../door1'; OUT = HERE + '/../../../app/beta/curse/parts'; BOX = json.load(open(D1 + '/boxes.json')); K = 3
rd = lambda n: Image.open(f'{D1}/art/{n}.webp').convert('RGBA')
def piece(n, i): x, y, w, h = BOX[n]['pieces'][i]; return rd(n).crop((x - 2, y - 2, x + w + 2, y + h + 2))
def wide(im, w): w = round(w * K); return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def warp(im, src, dst, w, axis=1):
    """the picture with its points src moved to dst along one axis, and w long there"""
    a = np.asarray(im).astype(np.float32); a[..., 3:] /= 255; a[..., :3] *= a[..., 3:]; a = a if axis else a.transpose(1, 0, 2); t = np.interp(np.arange(w) + .5, dst, src) - .5; f = np.clip(np.floor(t), 0, a.shape[1] - 2).astype(int); k = (np.clip(t, 0, a.shape[1] - 1) - f)[None, :, None]
    b = a[:, f] * (1 - k) + a[:, f + 1] * k; b[..., :3] /= np.maximum(b[..., 3:], 1e-3); b[..., 3:] *= 255; b = b if axis else b.transpose(1, 0, 2); return Image.fromarray(np.clip(b, 0, 255).astype(np.uint8))
def pack(P, W=1340):
    M = {}; x = y = r = 0
    for n, p in sorted(P.items(), key=lambda q: -q[1].height):
        if x + p.width > W: x = 0; y += r + 3; r = 0
        M[n] = [x, y, p.width, p.height]; x += p.width + 3; r = max(r, p.height)
    S = Image.new('RGBA', (max(a + c for a, _, c, _ in M.values()), y + r)); [S.paste(P[n], tuple(M[n][:2])) for n in M]; return S, {n: M[n] for n in P}

def calm(im, box, k, bare=(), hue=25):
    """the bare wood inside box made darker, so that what stands on it is seen; its iron and brass stay"""
    a = np.asarray(im.convert('RGB')).astype(np.float32); h = np.asarray(im.convert('RGB').convert('HSV')).astype(np.float32); m = np.clip((hue - h[..., 0]) / 3, 0, 1) * np.clip((h[..., 1] - 120) / 30, 0, 1); z = np.zeros_like(m); x0, y0, x1, y1 = [round(v * K) for v in box]; z[y0:y1, x0:x1] = m[y0:y1, x0:x1]
    for b in bare: x0, y0, x1, y1 = [round(v * K) for v in b]; z[y0:y1, x0:x1] = 1
    z = np.asarray(Image.fromarray((z * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[..., None] / 255; return Image.fromarray((a * (1 - z * (1 - np.array(k, np.float32)))).astype(np.uint8))

def band(g, y0, y1): return g.crop((0, y0, 1720, y1)).resize((1290, round((y1 - y0) * .75)), Image.LANCZOS)
def fill(i, h):
    """as high as is wanted: the same wood or stone, turned over at every seam"""
    o = Image.new('RGBA', (1290, h)); y = 0
    while y < h: o.paste(i, (0, y)); y += i.height; i = i.transpose(Image.FLIP_TOP_BOTTOM)
    return o
def pile(rows):
    o = Image.new('RGBA', (1290, sum(r.height for r in rows))); y = 0
    for r in rows: o.paste(r, (0, y)); y += r.height
    return o
def capsule(im, x0, y0, x1, y1, r):
    """only what lies within r of the line from one point to the other"""
    a = np.asarray(im).copy(); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; dx, dy = x1 - x0, y1 - y0; t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / max(1, dx * dx + dy * dy), 0, 1); a[..., 3] = np.minimum(a[..., 3], np.clip((r - np.hypot(xx - x0 - t * dx, yy - y0 - t * dy)) * 255, 0, 255)).astype(np.uint8); return Image.fromarray(a)

def hollow(im, k):
    """the wood of a hollow made dark, so that it is not taken for something that fills it"""
    return Image.merge('RGBA', (*calm(im, (8, 8, im.width / K - 8, im.height / K - 8), k, hue=20).split(), im.getchannel('A')))
def corners(im):
    """the white paper outside a round frame becomes dark"""
    a = np.asarray(im.convert('RGB')).copy(); h, w = a.shape[:2]; n = 40; m = (a.min(2) > 110) & (a.max(2).astype(int) - a.min(2) < 46)
    for y in (slice(0, n), slice(h - n, h)):
        for x in (slice(0, n), slice(w - n, w)): z = np.asarray(Image.fromarray((m[y, x] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0; a[y, x][z] = (42, 22, 8)
    return Image.fromarray(a)

def grip():
    PITCH, X0 = 27.5, 50; P = {}
    # the notches of the painted bars and rails are not at one distance: here they are brought to one, that of the places
    for n, i in (('bar0', 0), ('bar1', 1)):
        src = [0, 60, *[v / .8 + 2 for v in (176, 283, 388, 493, 594, 694, 795, 897, 1000, 1105, 1208, 1310, 1412, 1514)], 2020, 2084]; cap = 34 * K; w = round(cap * 2 + 13 * PITCH * K); dst = [0, 34, *[cap + j * PITCH * K for j in range(14)], w - 34, w]
        b = piece('GRIP_ITEMS_1', i); P[n] = warp(b.resize((b.width, 30 * K), Image.LANCZOS), src, dst, w)
    b = piece('GRIP_ITEMS_1', 0); P['pin'] = wide(b.crop((24, 24, 104, 104)), 17); a = np.asarray(P['pin']).copy(); h, w = a.shape[:2]; yy, xx = np.mgrid[:h, :w]; a[..., 3] = np.clip((w * .485 - np.hypot(xx - w / 2 + .5, yy - h / 2 + .5)) * 255, 0, 255); P['pin'] = Image.fromarray(a)
    P['tooth'] = wide(piece('GRIP_ITEMS_1', 2), 21); 
    for n, i in (('rest', 3), ('goal', 4)): P[n] = piece('GRIP_ITEMS_1', i).resize((34 * K, 21 * K), Image.LANCZOS)
    for n, i, w in (('fix0', 0, 84), ('fix1', 1, 84), ('jaw0', 2, 80), ('jaw1', 3, 80), ('car', 4, 98)): P[n] = wide(piece('GRIP_ITEMS_2', i), w)
    g = rd('GRIP_BG'); src = [0, 96, 148, 250, 348, 441, 534, 628, 722, 815, 913, 1018, 1128, 1237, 1342, 1453, 1545, 1624, 1720]; dst = [0, 72, 113, *[(X0 + PITCH * j) * K for j in range(13)], 1172, 1218, 1290]
    rail = lambda y0, y1: warp(g.crop((0, y0, 1720, y1)), src, dst, 1290).resize((1290, round((y1 - y0) * .75)), Image.LANCZOS); flat = lambda y0, y1: band(g, y0, y1)
    o = pile([flat(0, 228), fill(flat(320, 398), 45), rail(398, 494), flat(494, 516), fill(flat(676, 796), 376), flat(608, 672), fill(flat(676, 796), 380), rail(798, 884), fill(flat(884, 988), 102), flat(988, 1200)])
    return P, calm(o, (24, 34, 407, 443), (.62, .54, .5), [(50, 38, 380, 70)])

def walk():
    P = {}
    for n, i, w in (('gap0', 0, 54), ('gap1', 1, 55), ('gap2', 2, 55), ('seat', 3, 55), ('goal', 4, 56), ('way', 5, 58)): P[n] = wide(piece('WALK_ITEMS_1', i), w)
    b = np.asarray(rd('WALK_ITEMS_1').crop((306, 926, 564, 1082))).copy(); P['bench'] = wide(Image.fromarray(b), 34)
    for n, i, w in (('gate0', 0, 66), ('gate1', 1, 66), ('dial', 2, 88), ('hand', 3, 12), ('beat', 4, 26)): P[n] = wide(piece('WALK_ITEMS_2', i), w)
    return P, rd('WALK_BG').resize((1290, 606 * K), Image.LANCZOS)

def pin():
    P = {}
    for n, i in (('rod0', 0), ('rod1', 1), ('rod2', 3)): p = piece('PIN_ITEMS_1', i); P[n] = wide(p.crop((p.width - 1100, 0, p.width, p.height)), 187)
    P['wall'] = piece('PIN_ITEMS_1', 2).resize((40 * K, 29 * K), Image.LANCZOS); p = piece('PIN_ITEMS_1', 4); P['arm'] = wide(capsule(p, 112, 108, 385, 108, 45).crop((64, 60, 433, 156)), 70)
    a = np.asarray(piece('PIN_ITEMS_1', 5)).copy(); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; a[(yy < 262) & (np.hypot(xx - 109, yy - 224) > 62)] = 0; P['base'] = wide(Image.fromarray(a).crop((0, 160, a.shape[1], a.shape[0])), 62)
    for n, i in (('up', 0), ('near', 1), ('down', 2), ('far', 3)): P[n] = wide(piece('PIN_ITEMS_2', i), 28)
    g = rd('PIN_BG'); o = pile([band(g, 0, 735), fill(band(g, 735, 840), 156), band(g, 840, 1205), fill(band(g, 1205, 1315), 156), band(g, 1315, 2064)])
    for y in (108, 251, 392): o = calm(o, (50, y, 383, y + 63), (.66, .58, .54), [(56, y + 2, 379, y + 60)])
    return P, o

def wedge():
    P = {}
    for n, i, w in (('lid0', 0, 84), ('lid1', 1, 84), ('lid2', 2, 84), ('bolt0', 3, 42), ('bolt1', 4, 14), ('prop0', 5, 32), ('prop1', 6, 30)): P[n] = wide(piece('WEDGE_ITEMS_1', i), w)
    for i in range(3): p = piece('WEDGE_ITEMS_2', i); P[f'wedge{i}'] = wide(p, 32 * p.width / 282); P[f'head{i}'] = wide(p.crop((0, 0, p.width, 216)), 26 * p.width / 282); P[f'notch{i}'] = hollow(wide(piece('WEDGE_ITEMS_2', 3 + i), 48), (.3, .26, .26))
    g = rd('WEDGE_BG'); o = pile([band(g, 0, 210), band(g, 210, 1740).resize((1290, 1350), Image.LANCZOS), band(g, 1740, 2064)]); return P, calm(corners(o), (15, 15, 415, 560), (.84, .8, .78))

def breath():
    P = {}
    for i in range(5): P[f'bag{i}'] = wide(piece('BREATH_ITEMS_1', i), 90)
    for n, i, w in (('latch0', 0, 92), ('latch1', 1, 92), ('disc', 2, 100), ('crank', 3, 62), ('pipe', 4, 44), ('drain', 6, 56)): P[n] = wide(piece('BREATH_ITEMS_2', i), w)
    g = corners(rd('BREATH_BG').convert('RGB')).convert('RGBA'); wood = band(g, 612, 722); return P, calm(pile([band(g, 0, 1262), fill(wood, 55 * K), band(g, 1262, 1842), fill(wood, 60 * K), band(g, 1842, 2064)]), (16, 16, 414, 620), (.72, .66, .64), hue=20)

def rulers():
    P = {}
    for n, i, w in (('len2', 1, 122), ('len3', 0, 178), ('len4', 3, 234)): P[n] = wide(piece('RULERS_ITEMS_1', i), w)
    for n, i, w in (('hub', 0, 40), ('rail', 1, 78), ('peg', 2, 38), ('hole', 3, 48), ('flag', 4, 22)): P[n] = wide(piece('RULERS_ITEMS_2', i), w)
    g = rd('RULERS_BG'); return P, pile([band(g, 0, 330), band(g, 330, 1490).resize((1290, 348 * K), Image.LANCZOS), band(g, 1490, 2064)])

def trace():
    P = {}
    for n, i, k in (('print2', 1, 2), ('print3', 3, 3), ('print4', 0, 4), ('print5', 2, 5), ('print6', 4, 6), ('print7', 6, 7)): P[n] = piece('TRACE_ITEMS_1', i).resize((round((k * 34 - 1.5) * K), 38 * K), Image.LANCZOS)
    P['push'] = wide(piece('TRACE_ITEMS_1', 5), 22); P['pull'] = wide(piece('TRACE_ITEMS_1', 7), 19)
    for n, i, w in (('up', 0, 42), ('flat', 1, 47), ('down', 2, 46), ('torn', 3, 34), ('cart', 4, 50), ('track', 5, 38), ('end', 6, 26)): P[n] = wide(piece('TRACE_ITEMS_2', i), w)
    g = rd('TRACE_BG'); return P, pile([band(g, 0, 700), band(g, 700, 890).resize((1290, 118 * K), Image.LANCZOS), band(g, 890, 2064)])
KINDS = {'grip': grip, 'walk': walk, 'pin': pin, 'wedge': wedge, 'breath': breath, 'rulers': rulers, 'trace': trace}

BODY = '''// The painted pieces of this kind, cut by lab/curse/try/cut.py: name → [x, y, width, height] in art/pieces.webp, three pixels to a point. The night is a blue wash, made once and kept
const M = %s, K = 3, IMG = {}, kept = {};
export const H = %s;
export const load = () => Promise.all(['pieces', 'bg'].map(n => IMG[n] || new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = no; i.src = new URL(`./art/${n}.webp`, import.meta.url).href; })));
const wash = (n, tint, how = 'source-atop') => { const i = IMG[n], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = how; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); return c; };
const sheet = (n, night) => night ? kept[n] ||= wash(n, n === 'bg' ? 'rgba(12,20,66,.5)' : 'rgba(12,20,66,.3)') : IMG[n];
/** how wide and how high a piece is, in points */
export const size = n => [M[n][2] / K, M[n][3] / K];
/** a piece by its middle. w, h: its size when it is not its own; r turns it, fx and fy turn it over; shade: how far its shadow falls; cut: [x, width] a part of it only */
export const put = (g, n, x, y, { night, w, h, r = 0, fx = 1, fy = 1, a = 1, shade = 0, cut } = {}) => {
  let [X, Y, W, V] = M[n]; if (cut) { X += cut[0] * K; W = cut[1] * K; } const s = w ? w / (W / K) : 1; w ??= W / K; h ??= V / K * s;
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  if (shade) { const q = g.globalAlpha; g.save(); g.translate(shade * .6, shade); g.globalAlpha = q * .36; if (r) g.rotate(r); g.scale(fx, fy); g.drawImage(kept.shade ||= wash('pieces', '#140702', 'source-in'), X, Y, W, V, -w / 2, -h / 2, w, h); g.restore(); }
  if (r) g.rotate(r); g.scale(fx, fy); g.drawImage(sheet('pieces', night), X, Y, W, V, -w / 2, -h / 2, w, h); g.restore();
};
/** what lies behind: the painting of this kind, and round it the same colours, soft and dim */
export const back = (g, b, night) => {
  const s = sheet('bg', night), c = document.createElement('canvas'); c.width = 12; c.height = 16; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, 12, 16); g.imageSmoothingQuality = 'high'; g.drawImage(c, 1, 1, 10, 14, b.x, b.y, b.w, b.h);
  g.fillStyle = night ? 'rgba(4,8,24,.45)' : 'rgba(50,24,8,.34)'; g.fillRect(b.x, b.y, b.w, b.h); g.save(); g.shadowColor = 'rgba(20,8,0,.7)'; g.shadowBlur = 18 * g.getTransform().a; g.fillStyle = '#2a1608'; g.fillRect(0, 0, 430, H); g.restore(); g.drawImage(s, 0, 0, 430, H);
};
/** where one thing met another: t from 1 to 0 */
export const spark = (g, x, y, t) => { const a = Math.min(1, t * 2.2), k = 1 + (1 - t) * .35; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(k, k); g.lineCap = 'round'; for (const [c, w] of [['#fff6e0', 7], ['#c8281a', 3.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 7, 0, 7); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 + .3; g.moveTo(Math.cos(q) * 12, Math.sin(q) * 12); g.lineTo(Math.cos(q) * 17, Math.sin(q) * 17); } g.stroke(); } g.restore(); };
/** the hint: a bright line round a thing, dark on both its sides, so that it is seen on any ground */
export const ring = (g, x, y, w, h, now, r = 12) => { const p = 2 + Math.sin(now / 170) * 2; for (const [c, l] of [['rgba(40,16,0,.75)', 7], ['#ffe14d', 3.6]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.roundRect(x - w / 2 - p, y - h / 2 - p, w + p * 2, h + p * 2, r); g.stroke(); } };
/** seen only until the first move. ways: a finger can carry this along the line r, one arrow for each side in on. tap: a touch is enough here */
export const ways = (g, x, y, r = 0, d = 13, on = [-1, 1]) => { g.save(); g.translate(x, y); g.rotate(r); g.lineJoin = 'round'; g.fillStyle = '#ffe14d'; g.strokeStyle = '#3a2414'; g.lineWidth = 2.6; for (const z of on) { g.beginPath(); g.moveTo(z * (d + 10), 0); g.lineTo(z * d, -7.5); g.lineTo(z * d, 7.5); g.closePath(); g.stroke(); g.fill(); } g.restore(); };
export const tap = (g, x, y) => { for (const [c, w] of [['#3a2414', 6.4], ['#ffe14d', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); } g.fillStyle = '#ffe14d'; g.strokeStyle = '#3a2414'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); g.stroke(); };
'''
for k in sys.argv[1:] or KINDS:
    P, bg = KINDS[k](); S, M = pack(P); d = f'{OUT}/{k}'; os.makedirs(d + '/art', exist_ok=True); S.save(d + '/art/pieces.webp', quality=86, method=6, alpha_quality=90); bg.convert('RGB').save(d + '/art/bg.webp', quality=82, method=6)
    open(d + '/pieces.js', 'w').write(BODY % (json.dumps(M, separators=(', ', ': ')).replace('"', ''), round(bg.height / K, 2))); print(k, S.size, bg.size, [os.path.getsize(f'{d}/art/{f}.webp') // 1024 for f in ('pieces', 'bg')], 'KB')
