"""Puts the small pieces of one puzzle into one picture, art/pieces.webp: the trial link takes 512 files and no more.
   python3 check/art/pieces.py <out.webp> [--lossless] <file> ...
It prints the place of every piece, [x, y, width, height]: this goes into the look of the puzzle. fit_caravan.py uses it too."""
import sys
from pathlib import Path
from PIL import Image
def pack(L, out, exact=False):
    """L: (name, picture) pairs. Gives the places and the size of the sheet"""
    out = Path(out); GAP, area = 4, sum((i.width + 4) * (i.height + 4) for _, i in L); W = max(max(i.width for _, i in L), round((area * 1.12) ** .5)) + GAP; x = y = GAP; row = 0; at = {}
    for n, i in sorted(L, key=lambda q: -q[1].height):  # rows, the tallest first
        if x + i.width > W: x, y, row = GAP, y + row + GAP, 0
        at[n] = [x, y, i.width, i.height]; x += i.width + GAP; row = max(row, i.height)
    s = Image.new('RGBA', (W, y + row + GAP))
    for n, i in L: s.paste(i, tuple(at[n][:2]))
    s.save(out, lossless=True, method=6, exact=True) if exact else s.save(out, quality=90, method=6)
    print(f'{out.name}: {s.width}x{s.height}, {out.stat().st_size // 1024} KB'); return {n: at[n] for n, _ in L}, s.size
if __name__ == '__main__':
    a = sys.argv[1:]; out = a.pop(0); at, _ = pack([(Path(f).stem, Image.open(f).convert('RGBA')) for f in a if f != '--lossless'], out, '--lossless' in a)
    print('{ ' + ', '.join(f'{n}: {v}' for n, v in at.items()) + ' }')
