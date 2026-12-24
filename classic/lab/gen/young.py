"""مرجعا «قبل الموعد» لجمناي: ref_young (الرأسان المعتمدان على ملابس البداية) وref_style2 (لوحتان منجزتان وشارع المخبز).
python3 young.py مجلد_الملابس   فيه layan_pose_y.webp وfadi_pose_y.webp"""
import sys, os, numpy as np
from PIL import Image
sys.argv, Y = sys.argv[:1], sys.argv[1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guide import CUT, A, O
o = Image.new('RGB', (1800, 1100), (236, 228, 212))
for i, w in enumerate(('layan', 'fadi')):
    b = Image.open(f'{Y}/{w}_pose_y.webp').convert('RGBA'); t = np.asarray(Image.open(A + w + '_calm.webp').convert('RGBA')).copy(); t[..., 3] = t[..., 3] * CUT[w]
    b.alpha_composite(Image.fromarray(t)); o.paste(b, (15 + i * 890, 70), b)
o.save(O + 'ref_young.png')
s = Image.new('RGB', (2400, 1400), (236, 228, 212))
for n, x, y, h in (('m4a_back', 20, 20, 1360), ('m6a_back', 1070, 20, 1000), ('place_street_back', 1840, 20, 700)):
    m = Image.open(A + n + '.webp').convert('RGB'); m = m.resize((round(m.width * h / m.height), h), Image.LANCZOS); s.paste(m, (x, y))
s.save(O + 'ref_style2.png')
