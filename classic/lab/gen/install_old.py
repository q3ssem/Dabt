"""المخطوطات والخريطة الجديدة ونص الحكاية.  python3 install_old.py مجلد_OUT   (temp بدل المجلد: رسم مؤقت)"""
import sys, os, json, math, random
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1]; S = os.path.dirname(os.path.abspath(__file__)) + '/../story/'; O = S + 'old/'
def temp(n):
    random.seed(n); i = Image.new('RGB', (1024, 1536), (226, 199, 148)); d = ImageDraw.Draw(i)
    for _ in range(900): x, y, r = random.randrange(1024), random.randrange(1536), random.randrange(3, 40); d.ellipse((x - r, y - r, x + r, y + r), outline=(214 - r, 186 - r, 134 - r))
    d.rectangle((60, 60, 964, 1476), outline=(140, 40, 30), width=14); d.rectangle((84, 84, 940, 1452), outline=(196, 150, 50), width=6); d.rectangle((150, 1240, 874, 1400), outline=(196, 150, 50), width=6)
    for k in range(3 + n): a = k * 2 * math.pi / (3 + n); d.line((512, 660, 512 + 330 * math.cos(a), 660 + 330 * math.sin(a)), fill=(35, 70, 120), width=16); d.ellipse((472 + 330 * math.cos(a), 620 + 330 * math.sin(a), 552 + 330 * math.cos(a), 700 + 330 * math.sin(a)), fill=(196, 150, 50))
    return i
for n in range(1, 8):
    i = temp(n) if D == 'temp' else Image.open(f'{D}/OLD_{n}.png').convert('RGB'); i = i.resize((1000, 1500), Image.LANCZOS); i.save(O + f'old_{n}.webp', quality=86, method=6); i.resize((320, 480), Image.LANCZOS).save(O + f'th_{n}.webp', quality=82, method=6)
if D == 'temp': T = [['مخطوطة ' + str(n), 'هنا سطر الحكاية حين يصل نصّها، وهو من عشر كلمات إلى ثماني عشرة كلمة تقريبًا.'] for n in range(1, 8)]
else:
    T = [[c.strip() for c in l.split('|')][1:3] for l in open(D + '/OLD_TEXT.txt', encoding='utf-8-sig').read().splitlines() if l.strip()[:1].isdigit() and '|' in l]; assert len(T) == 7, len(T)
    for t in ('DAY', 'NIGHT'): Image.open(f'{D}/MAP2_{t}.png').convert('RGB').save(S + f'art/map_{t.lower()}.webp', quality=84, method=6)
open(O + 'text.mjs', 'w').write('// حكاية المخطوطات السبع: العنوان والنص. يولّده gen/install_old.py\nexport const OLD = ' + json.dumps(T, ensure_ascii=False, indent=1) + ';\n'); print({f: os.path.getsize(O + f) // 1024 for f in sorted(os.listdir(O))})
