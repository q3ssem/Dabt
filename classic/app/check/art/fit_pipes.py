"""Puts the painted world of «ماء إلى البيت» (R16, R18) into the game: the places seen from inside, the lands and the pieces.
   python3 check/art/fit_pipes.py <folder with the PNG files of all batches> [another folder] ...
It writes games/pipes/art/env_*.webp, pieces.webp and games/pipes/world.js. The PNG files are only read."""
import sys, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, str(Path(__file__).resolve().parent)); from pieces import pack
src = {p.stem: p for d in sys.argv[1:] for p in Path(d).rglob('*.png')}; game = Path(__file__).resolve().parents[2] / 'games/pipes'; art = game / 'art'
def get(n, size): i = Image.open(src[n]).convert('RGBA'); assert i.size == size, (n, i.size); return i
places, lands = (sorted(n[-2:] for n in src if n.startswith(k)) for k in ('place_', 'land_'))
def sides(i, a=146, b=1254):  # a land whose outer strips were stretched: they are the inner ones mirrored
    F = Image.FLIP_LEFT_RIGHT; i.paste(i.crop((a, 0, 2 * a, i.height)).transpose(F), (0, 0)); w = 1400 - b; i.paste(i.crop((b - w, 0, b, i.height)).transpose(F), (b, 0))
    for x, y, X, Y, q in ((55, 900, 142, 1058, 240), (1257, 905, 1330, 1035, 1040), (1278, 1930, 1332, 2055, 1000)):  # its treasures are there once, not twice
        m = Image.new('L', (X - x, Y - y)); m.paste(255, (8, 8, X - x - 8, Y - y - 8)); i.paste(i.crop((q, y, q + X - x, Y)), (x, y), m.filter(ImageFilter.GaussianBlur(4)))
    return i
def field(i):  # this land came with a bare edge: the meadow of land_07 stands on it
    m = Image.new('L', (1400, 2446)); m.paste(255, (0, 0, 1400, 640)); m = m.filter(ImageFilter.GaussianBlur(3)); g = get('land_07', (1400, 2446)); i.paste((0, 0, 0, 0), (0, 0, 1400, 632)); return Image.composite(g, i, m)
for n in lands: i = get(f'land_{n}', (1400, 2446)); i = field(sides(i)) if n == '01' else i; i.crop((0, 460, 1400, 2446)).save(art / f'env_l{n}.webp', quality=74, method=6)  # the sky above is empty
F = Image.FLIP_LEFT_RIGHT
def soft(i, q, x, y, r=4):  # a patch with soft edges
    m = Image.new('L', q.size); m.paste(255, (r, r, q.width - r, q.height - r)); i.paste(q, (x, y), m.filter(ImageFilter.GaussianBlur(r / 2)))
def laundry(i):  # its third washer and the pipe over it were drawn aslant: the straight second one stands there, and a straight pipe goes to the tank
    o = i.copy(); soft(i, o.crop((556, 598, 696, 646)), 556, 562, 8); soft(i, o.crop((556, 600, 690, 640)), 556, 510 + 30, 8); i.paste(o.crop((270, 584, 414, 842)), (414, 584)); i.paste(o.crop((281, 520, 414, 584)), (425, 520))
    i.paste(o.crop((400, 522, 425, 584)), (544, 522)); bar = o.crop((366, 522, 400, 584))
    for k in range(4): i.paste(bar if k % 2 == 0 else bar.transpose(F), (569 + 34 * k - (13 if k == 3 else 0), 522))
    i.paste(o.crop((404, 522, 423, 584)), (679, 522)); c = o.crop((126, 616, 152, 654)).transpose(F); q = np.array(c).astype(int); m = (q[..., 1] > q[..., 0] - 14) | (q.sum(2) < 200); soft(i, o.crop((600, 640, 640, 670)), 546, 610, 6); i.paste(c, (538, 616), Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))); return i
def tower(n):  # the place with one more storey over it, 1600 x 1130, and its own edges mirrored 190 wide on both sides for wide screens: the whole top of the screen is rooms, nothing is stretched
    P = {q: get(f'place_{q}', (1600, 870)).convert('RGB') for q in places}; P['06'] = laundry(P['06']); i = P[n]; cut = {'01': 95, '06': 60}.get(n, 95); h = 260 + cut; o = Image.new('RGB', (1980, 1130))
    if f'top_{n}' in src: top = get(f'top_{n}', (1600, 360)).convert('RGB').crop((0, 360 - h, 1600, 360))
    else:  # until it is painted: the rooms without people of another place
        q, y, a, b = ('06', 458, 770, 1190) if n != '06' else ('01', 497, 1095, 1500); w = 1600; top = Image.new('RGB', (w, h)); g = P[q].crop((a, y - h, b, y)); c = P[q].crop((a if q == '06' else 700, y - h, 1560 if q == '06' else 1500, y)); x = (w - c.width) // 2; top.paste(c, (x, 0)); top.paste(g.transpose(F).crop((g.width - min(x, g.width), 0, g.width, h)), (max(0, x - g.width), 0)); top.paste(g, (x + c.width, 0))
        if x > g.width: r = x - g.width; top.paste(top.crop((r, 0, 2 * r, h)).transpose(F), (0, 0)); top.paste(top.crop((w - 2 * r, 0, w - r, h)).transpose(F), (w - r, 0))
    o.paste(top, (190, 0)); o.paste(i.crop((0, cut, 1600, 870)), (190, h)); o.paste(o.crop((190, 0, 380, 1130)).transpose(F), (0, 0)); o.paste(o.crop((1600, 0, 1790, 1130)).transpose(F), (1790, 0)); return o
def post():  # an outer pillar of the house: a wooden post on a foot of stone, with a head of wood
    p, h = Image.open(src['place_01']).convert('RGB'), Image.open(src['house_25']).convert('RGBA'); w = Image.new('RGBA', (100, 1130), (0, 0, 0, 0)); t = p.crop((890, 512, 948, 690)).resize((70, 278), Image.LANCZOS); ink = (66, 36, 18)
    w.paste(ink, (12, 0, 88, 1130))
    for k in range(4): w.paste(t if k % 2 == 0 else t.transpose(Image.FLIP_TOP_BOTTOM), (15, 278 * k))
    half = h.crop((250, 53, 320, 168)); f = Image.new('RGBA', (140, 115)); f.paste(half, (0, 0)); f.paste(half.transpose(F), (70, 0)); f = f.resize((100, 82), Image.LANCZOS); low = f.crop((0, 22, 100, 82)); w.paste((0, 0, 0, 0), (0, 994, 100, 1130))
    for y in (1070, 1024): w.paste(low, (0, y), low)
    w.paste(f, (0, 984), f); return w
def great(W=1272, H=324):  # the great tank in the ground: the ends and the window of the painted one, with more copper between them, and no feet
    a = np.array(Image.open(src['tank']).convert('RGBA').resize((1680, 1296), Image.LANCZOS)).astype(float); k = H / 738; T = a[450:1188]; tall = 738; R = np.random.default_rng(4); L, M, Q = T[:, :354], T[:, 429:1278], T[:, 1326:]; m = M.shape[1]
    clean = np.concatenate([T[:150, 1035:1155].mean(1), T[150:630, 363:423].mean(1), T[630:, 510:560].mean(1)]); full = round(W / k); w = full - 354 - Q.shape[1]
    def noise(z): return np.array(Image.fromarray((R.random((max(2, tall // z), max(2, w // z))) * 255).astype('uint8')).resize((w, tall), Image.BICUBIC)).astype(float) / 127.5 - 1
    f = np.repeat(clean[:, None], w, 1); q = noise(9) * 7 + noise(4) * 6 + noise(70) * 9; low = np.clip((np.arange(tall)[:, None] / tall - .55) * 4, 0, 1); g = np.clip(noise(50) * .9 + noise(14) * .5 - .25, 0, 1) * low * .5
    f[..., :3] += q[..., None]; f[..., :3] = f[..., :3] * (1 - g[..., None]) + np.array([96, 130, 108]) * g[..., None]
    z = Image.new('L', (m, tall)); ImageDraw.Draw(z).rounded_rectangle((3, 152, m - 6, 612), 228, fill=255); z = np.array(z.filter(ImageFilter.GaussianBlur(3)))[..., None] / 255; x = (w - m) // 2; f[:, x:x + m] = M * z + f[:, x:x + m] * (1 - z)
    return Image.fromarray(np.clip(np.concatenate([L, f, Q], 1), 0, 255).astype('uint8')).resize((W, H), Image.LANCZOS)
post().save(art / 'env_post.webp', quality=88, method=6); great().save(art / 'env_tank.webp', quality=86, method=6)
for n in places: tower(n).save(art / f'env_p{n}.webp', quality=80, method=6)
def bare(b, k):  # what stands on the painted tank, without the edge of the tank beside its foot
    i = get('tank', (560, 432)).crop(b); y = 147 - b[1]; i.paste((0, 0, 0, 0), (0, y, k[0], i.height)); i.paste((0, 0, 0, 0), (k[1], y, i.width, i.height)); return i
L = [(n, get(n, (240, 240)).resize((204, 204), Image.LANCZOS)) for k in ('straight', 'elbow', 'tee', 'cross') for n in (k + '_dry', k + '_wet')]
for n, i in L[1::2]:  # where the water of a piece is: the moving light is laid there alone
    a = np.array(i).astype(int); m = (a[..., 2] > a[..., 0] + 24) & (a[..., 1] > a[..., 0] + 14) & (a[..., 3] > 200); z = np.zeros(a.shape, 'uint8'); z[..., :3] = 255; z[..., 3] = m * 255; L.append((n[:-4] + '_m', Image.fromarray(z)))
L += [('bracket', get('bracket', (240, 240)).resize((204, 204), Image.LANCZOS)), *[(n, get(n, (320, 280)).resize((250, 219), Image.LANCZOS)) for n in ('home_tank_dry', 'home_tank_wet')], ('home_base', get('home_base', (120, 160))), ('leak', get('leak', (96, 96))), *[(n, bare(b, k).resize(z, Image.LANCZOS)) for n, b, k, z in (('neck', (218, 0, 340, 174), (0, 122), (92, 131)), ('gauge', (358, 38, 484, 168), (35, 89), (114, 118)), ('valve', (98, 62, 198, 168), (18, 83), (90, 95)))], ('tex', Image.open(Path(__file__).with_name('pipes_water.png')).convert('RGBA'))]
at, _ = pack(L, art / 'pieces.webp')
(game / 'world.js').write_text('// The places and the lands that are painted, and the place of every piece in art/pieces.webp, [x, y, width, height]. Written by check/art/fit_pipes.py.\n' + f"export const PLACES = {places}, LANDS = {lands};\nexport const AT = {{\n" + ',\n'.join(f'  {n}: {v}' for n, v in at.items()) + '\n};\n')
