"""لوح «قبل الموعد»: قطع صغيرة في صورة واحدة، والأرضيات والإطاران، وخلفية هادئة من مكان كل فصل.
python3 before_art.py مجلد_ART"""
import sys, glob, os, json
from PIL import Image, ImageFilter, ImageEnhance
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); O = f'{H}/../before/art'; M = f'{H}/../meet/art'; os.makedirs(O, exist_ok=True)
op = lambda n: Image.open(f'{D}/{n}.png').convert('RGBA')
names = [os.path.basename(f)[:-4] for f in glob.glob(D + '/*.png')]
small = [n for n in names if n.startswith(('street_', 'home_', 'puddle_', 'stone_', 'part_', 'crack_', 'carry_', 'mem_', 'play_')) or n in ('awning', 'hole', 'dinner_table')]
W = 1200; x = y = h = 0; P = {}; it = []
for n in sorted(small, key=lambda n: (-op(n).height, n)):
    i = op(n)
    if x + i.width > W: x = 0; y += h + 4; h = 0
    P[n] = [x, y, i.width, i.height]; it.append((i, x, y)); x += i.width + 4; h = max(h, i.height)
a = Image.new('RGBA', (W, y + h))
for i, u, v in it: a.paste(i, (u, v))
a.save(f'{O}/board.webp', quality=90, method=6)
open(f'{O}/board.mjs', 'w').write('// مواضع القطع داخل board.webp. يولّده gen/before_art.py\nexport default ' + json.dumps(P, separators=(',', ':')) + ';\n')
# الأرضية أهدأ من الأشخاص والقطع: تباين أقل، وحجر المطر أفتح
for n, br, co, sa in (('rain', 1.75, .62, .9), ('home', 1.3, .72, 1.1), ('tiles', 1.02, .8, .75), ('cold', 1.45, .7, .7), ('crack', 1.6, .8, 1.7)):
    i = op('floor_' + n).convert('RGB'); i = ImageEnhance.Color(ImageEnhance.Brightness(ImageEnhance.Contrast(i).enhance(co)).enhance(br)).enhance(sa); i.save(f'{O}/floor_{n}.webp', quality=80, method=6)
for n in ('street', 'wood'): op('frame_' + n).save(f'{O}/frame_{n}.webp', quality=86, method=6)
for n in ('street', 'newhome', 'kitchen', 'apart_a', 'threshold'):
    i = Image.open(f'{M}/place_{n}_back.webp').convert('RGBA')
    m = f'{M}/place_{n}_mid.webp'
    if os.path.exists(m): i.alpha_composite(Image.open(m).convert('RGBA'))
    s = 1100 / i.height; i = i.convert('RGB').resize((round(i.width * s), 1100), Image.LANCZOS); l = (i.width - 620) // 2
    i = i.crop((l, 0, l + 620, 1100)).filter(ImageFilter.GaussianBlur(3.2)); ImageEnhance.Color(i).enhance(.8).save(f'{O}/bg_{n}.webp', quality=78, method=6)
for n in names:
    if n.startswith('big_'): op(n).resize((400, 400), Image.LANCZOS).save(f'{M}/{n}.webp', quality=88, method=6)
print(a.size, {os.path.basename(f): os.path.getsize(f) // 1024 for f in sorted(glob.glob(O + '/*'))})
