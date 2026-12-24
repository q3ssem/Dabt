"""أماكن المسرح وأدواته من رسم جبتي إلى webp. python3 places.py مجلد_ART   (الأماكن بارتفاع 1344 يكفي أدق شاشة، والأدوات 480)"""
import sys, glob, os
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'meet', 'art'); n = 0
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))):
    b = os.path.basename(f)[:-4]; i = Image.open(f); place = b.startswith('place_')
    if place: i = i.convert('RGB' if b.endswith('_back') else 'RGBA').resize((1032, 1344), Image.LANCZOS)
    elif b.startswith(('prop_', 'reel_')): i = i.convert('RGBA').resize((480, 480), Image.LANCZOS)
    else: continue
    i.save(f'{A}/{b}.webp', quality=86, alpha_quality=92, method=6); n += os.path.getsize(f'{A}/{b}.webp')
print('الحجم', round(n / 1e6, 2), 'م.ب')
