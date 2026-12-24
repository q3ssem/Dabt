"""يكتب اسم اللوحة على صورة إرشادها، لأن الآيفون يغيّر أسماء الملفات.  python3 label.py OUT ID..."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)) + '/../gemini/'; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 190)
for k in sys.argv[2:]:
    m = Image.open(D + f'guide_{k}.png').convert('RGB'); d = ImageDraw.Draw(m); d.rectangle((0, 1780, 1536, 2048), fill=(40, 34, 30)); d.text((768, 1914), k.upper(), font=F, fill=(255, 215, 130), anchor='mm'); m.save(f'{sys.argv[1]}/{k}_heads.png')
