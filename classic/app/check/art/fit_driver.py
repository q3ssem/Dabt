"""Puts the pictures of the driver (R23 B1) in the size the phone needs, in check/art/r23/driver. The PNG files are only read.
   python3 check/art/fit_driver.py <folder with the PNG files>
A picture keeps its whole sheet, so every place told in the order holds, times its scale. The three far strips lose their empty rows above."""
import sys, json
from pathlib import Path
from PIL import Image
src = Path(sys.argv[1]); out = Path(__file__).resolve().parent / 'r23/driver'; out.mkdir(parents=True, exist_ok=True); info = {}
def scale(n):
    if n == 'bg_driver' or n in ('driver_far', 'driver_mid', 'driver_near'): return 1
    if n.startswith('driver_car'): return 2 / 3
    if n in ('driver_luggage', 'driver_plate'): return 2 / 3
    if n == 'driver_road': return .75
    return .6
for p in sorted(src.glob('*.png')):
    n = p.stem; i = Image.open(p).convert('RGBA'); top = 0; w, h = i.size
    if n in ('driver_far', 'driver_mid', 'driver_near'):
        b = i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox(); top = b[1] - 4; i = i.crop((0, top, w, b[3]))
    if n == 'bg_driver': top = 888; i = i.crop((0, top, w, h))  # its first rows are a pale line
    k = scale(n); i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
    if n in ('driver_road', 'bg_driver'): i = i.convert('RGB')
    b = i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox() if i.mode == 'RGBA' else (0, 0, *i.size)
    name = 'bg' if n == 'bg_driver' else n[7:]; q = out / (name + '.webp'); i.save(q, quality=82, method=6); info[name] = {'sheet': [w, h], 'scale': round(k, 4), 'top': top, 'size': list(i.size), 'box': list(b)}
(out / 'parts.json').write_text('{\n' + ',\n'.join(f'  "{k}": {json.dumps(v)}' for k, v in info.items()) + '\n}\n'); print(len(info), sum(f.stat().st_size for f in out.glob('*.webp')) // 1024, 'KB')
