"""The moving signs of the puzzles (R21): <id>_still.png and <id>_move.png, 1200 x 1200, side by side in games/<id>/logo.webp.
   python3 check/art/fit_logos.py <folder>"""
import sys
from pathlib import Path
from PIL import Image
G = Path(__file__).resolve().parents[2] / 'games'; BIG = {'box': 1.75}  # the key alone would be too small to see
for f in sorted(Path(sys.argv[1]).glob('*_still.png')):
    n = f.stem[:-6]; a, b = Image.open(f).convert('RGBA'), Image.open(f.with_name(n + '_move.png')).convert('RGBA')
    if n in BIG: x, y, X, Y = b.getbbox(); k = b.crop((x, y, X, Y)); k = k.resize((round(k.width * BIG[n]), round(k.height * BIG[n])), Image.LANCZOS); b = Image.new('RGBA', b.size); b.paste(k, ((x + X - k.width) // 2, (y + Y - k.height) // 2 + 14))
    o = Image.new('RGBA', (1200, 600)); o.paste(a.resize((600, 600), Image.LANCZOS)); o.paste(b.resize((600, 600), Image.LANCZOS), (600, 0)); o.save(G / n / 'logo.webp', quality=86, method=6); print(n, (G / n / 'logo.webp').stat().st_size // 1024, 'KB')
