# The picture on top of the puzzles' part: the terrace of the wind puzzle with pieces of other puzzles left on its tiles.      python3 check/cover.py
import os
from PIL import Image, ImageChops, ImageFilter
G = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../games'); W, H = 1400, 683
def part(f, box=None, size=None, turn=0):
    m = Image.open(f'{G}/{f}').convert('RGBA'); m = m.crop(box) if box else m
    if size: m = m.resize((size, round(size * m.height / m.width)), Image.LANCZOS)
    return m.rotate(turn, Image.BICUBIC, expand=True)
z = lambda i: part('zellige/art/sheet.webp', (i * 216 + 3, 3, i * 216 + 213, 213), 146)
for t in ('day', 'night'):
    c = Image.open(f'{G}/wind/art/wind_{t}.webp').convert('RGBA').crop((0, 0, W, H)); n = t == 'night'
    # (picture, middle, how far its shadow falls, how soft)
    for m, x, y, d, r in ((z(0), 306, 398, 4, 4), (z(3), 306, 556, 4, 4), (z(2), 464, 556, 4, 4), (part('gears/art/gear_medium.webp', size=214, turn=5), 556, 372, 9, 7), (part('gears/art/gear_large.webp', size=270, turn=3), 738, 512, 9, 7), (part('wind/art/w_plane.webp', size=92, turn=-62), 650, 92, 34, 12)):
        a = m.getchannel('A'); full = Image.new('L', (W, H)); at = (x - m.width // 2, y - m.height // 2); full.paste(a, (at[0] + d // 2, at[1] + d)); full = full.filter(ImageFilter.GaussianBlur(r)).point(lambda v: v * 105 // 255)
        c = Image.composite(Image.new('RGBA', (W, H), (38, 16, 8, 255)), c, full)
        if n: k = ImageChops.multiply(m.convert('RGB'), Image.new('RGB', m.size, (150, 122, 112))); k.putalpha(a); m = k
        c.alpha_composite(m, at)
    c.convert('RGB').resize((1000, 488), Image.LANCZOS).save(f"{G}/../core/art/cover-puzzles{'-n' if n else ''}.webp", 'webp', quality=72, method=6)
