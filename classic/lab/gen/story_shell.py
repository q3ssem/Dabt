"""رسوم غلاف اللعبة الواحدة وخريطتها وألبومها، ونص الافتتاحية والانتقالات والخاتمة.  python3 story_shell.py مجلد_OUT_الدفعة_ب"""
import sys, os, json
from PIL import Image
D = sys.argv[1]; L = os.path.dirname(os.path.abspath(__file__)) + '/../'; O = L + 'story/art/'; op = lambda n: Image.open(f'{D}/{n}.png').convert('RGB')
for t in ('day', 'night'):
    op('MAP_' + t.upper()).save(O + f'map_{t}.webp', quality=84, method=6); c = op('MAIN_COVER_' + t.upper()); c.save(O + f'main_{t}.webp', quality=86, method=6)
    c.crop((69, 0, 69 + 1398, 975)).resize((1290, 900), Image.LANCZOS).save(O + f'cover_{t}.webp', quality=85, method=6)
op('ALBUM_PAGE').save(O + 'album.webp', quality=82, method=6); op('MAIN_ICON').resize((512, 512), Image.LANCZOS).save(O + 'icon.webp', quality=90, method=6)
for g, ks in (('meet', (2, 4, 6, 8, 10, 12)), ('before', range(1, 7))):
    for k in ks: Image.open(f'{L}{g}/art/ink_{k}.webp').convert('RGB').resize((320, 480), Image.LANCZOS).save(O + f'th_{g}_{k}.webp', quality=80, method=6)
for k in ('last', 'secret'): Image.open(f'{O}ink_{k}.webp').convert('RGB').resize((320, 480), Image.LANCZOS).save(O + f'th_{k}.webp', quality=80, method=6)
for k in ('e0', 'ea', 'eb', 'ec'):
    i = Image.open(f'{L}meet/art/{k}_back.webp').convert('RGB'); h = round(i.height * .86); w = round(h * 2 / 3); i.crop(((i.width - w) // 2, 0, (i.width + w) // 2, h)).resize((320, 480), Image.LANCZOS).save(O + f'th_{k}.webp', quality=80, method=6)
T, cur, find, act = {}, None, [], []
for l in open(L + 'end/STORY_END_AR.txt', encoding='utf-8').read().split('\n'):
    l = l.strip()
    if not l: continue
    p = l.split('|')
    if len(p) == 1: cur = l; T.setdefault(cur, []) if cur not in ('FIND', 'ACT') else None
    elif cur == 'FIND': find.append([int(p[0]), *p[1:]])
    elif cur == 'ACT': act.append([p[0], int(p[1]), p[2]])
    else: T[cur].append([p[0], p[2], *([p[1]] if p[1] else [])])
open(L + 'story/text.mjs', 'w').write('// نص الافتتاحية والانتقالات والخاتمة. يولّده gen/story_shell.py من end/STORY_END_AR.txt\nexport const TEXT = ' + json.dumps(T, ensure_ascii=False, indent=1) + ';\nexport const FIND = ' + json.dumps(find, ensure_ascii=False) + ';\n')
json.dump(None, open(os.devnull, 'w')); open(L + 'story/places.mjs', 'w').write('// مواضع التشابترات على الخريطة، وإطارات صفحة الألبوم، نسبة إلى الصورة\nexport const NODES = ' + json.dumps(json.load(open(L + 'end/map_nodes.json'))) + ';\nexport const SLOTS = ' + json.dumps([[round(v, 4) for v in q] for q in json.load(open(L + 'end/album_slots.json'))]) + ';\n')
print({f: os.path.getsize(O + f) // 1024 for f in sorted(os.listdir(O))}, {k: len(v) for k, v in T.items()})
