"""Puts the small pieces of one puzzle into one picture, art/pieces.webp: the trial link takes 512 files and no more.
   python3 check/art/pieces.py <out.webp> [--lossless] <file>[=<name>][@<width>x<height>] ...
A file may be a PNG master (it is made smaller here, once, and never changed) or a piece that is already fitted.
It prints the place of every piece, [x, y, width, height]: this goes into the look of the puzzle."""
import re, sys
from pathlib import Path
from PIL import Image
a = sys.argv[1:]; out = Path(a.pop(0)); exact = '--lossless' in a; a = [x for x in a if x != '--lossless']; L = []
for s in a:
    f, name, w, h = re.fullmatch(r'(.+?)(?:=(\w+))?(?:@(\d+)x(\d+))?', s).groups(); i = Image.open(f).convert('RGBA')
    if w: i = i.resize((int(w), int(h)), Image.LANCZOS)
    L.append((name or Path(f).stem, i))
GAP, area = 4, sum((i.width + 4) * (i.height + 4) for _, i in L); W = max(max(i.width for _, i in L), round((area * 1.12) ** .5)) + GAP; x = y = GAP; row = 0; at = {}
for n, i in sorted(L, key=lambda q: -q[1].height):  # rows, the tallest first
    if x + i.width > W: x, y, row = GAP, y + row + GAP, 0
    at[n] = [x, y, i.width, i.height]; x += i.width + GAP; row = max(row, i.height)
s = Image.new('RGBA', (W, y + row + GAP))
for n, i in L: s.paste(i, tuple(at[n][:2]))
s.save(out, lossless=True, method=6, exact=True) if exact else s.save(out, quality=90, method=6)
print(f'{out.name}: {s.width}x{s.height}, {out.stat().st_size // 1024} KB'); print('{ ' + ', '.join(f'{n}: {at[n]}' for n, _ in L) + ' }')
