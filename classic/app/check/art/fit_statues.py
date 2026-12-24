"""Puts the painted statues (768x1024, base at 124..644, 54..970) into one picture, games/statues/art/cast.webp.
   python3 check/art/fit_statues.py <folder with statue_01.png ... statue_12.png> [another folder]"""
import sys
from pathlib import Path
from PIL import Image
out = Path(__file__).resolve().parents[2] / 'games/statues/art/cast.webp'; F = sorted({f.name: f for d in sys.argv[1:] for f in Path(d).glob('statue_*.png')}.items())
s = Image.new('RGBA', (6 * 184, (len(F) + 5) // 6 * 321))
for i, (n, f) in enumerate(F): m = Image.open(f).convert('RGBA'); assert m.size == (768, 1024), n; s.paste(m.crop((124, 54, 644, 970)).resize((180, 317), Image.LANCZOS), (i % 6 * 184 + 2, i // 6 * 321 + 2))
s.save(out, quality=90, method=6); print(len(F), s.size, out.stat().st_size // 1024, 'KB')
