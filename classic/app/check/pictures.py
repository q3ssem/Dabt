# The impact detector. With the same dice and the same clock a game always draws the same picture; if a picture of a game that
# nobody touched has changed, the change is refused.
#   python3 check/pictures.py                 compare every game with its kept pictures
#   python3 check/pictures.py --for mot       this work was on mot: its pictures may change, all others may not
#   python3 check/pictures.py --keep mot      the owner approved: keep mot's new pictures
import hashlib, io, json, os, sys, urllib.parse
from playwright.sync_api import sync_playwright; from PIL import Image, ImageChops
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from serve import serve, ROOT
arg = lambda n: sys.argv[sys.argv.index(n) + 1:] if n in sys.argv else []
may, keep, HERE = arg('--for'), arg('--keep'), f'{ROOT}/check/pictures'; os.makedirs(HERE, exist_ok=True); LIST = f'{HERE}/list.json'; was = json.load(open(LIST)) if os.path.exists(LIST) else {}
app = json.load(open(f'{ROOT}/app.json')); srv = serve(); now, bad = {}, []
with sync_playwright() as p:
    b = p.chromium.launch()
    for g in app['games']:
        d = f"{'beta' if g.get('beta') else 'games'}/{g['id']}"; shots = json.load(open(f'{ROOT}/{d}/shots.json')) if os.path.exists(f'{ROOT}/{d}/shots.json') else [{'ms': [300]}]
        for th in ('light', 'dark'):
            c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=1, color_scheme=th); pg = c.new_page(); pg.on('pageerror', lambda e: bad.append(f"{g['id']}: {str(e)[:120]}"))
            for l in g['has']:
                for i, s in enumerate(shots):
                    q = '&'.join(f'{k}={urllib.parse.quote(json.dumps(s[k]))}' for k in ('open', 'save', 'set') if k in s); pg.goto(f"{srv.url}{d}/index.html?hand&seed=11&look={l}&{q}")
                    for _ in range(80):
                        pg.wait_for_timeout(50)
                        if pg.evaluate('!!self.__game'): break
                    pg.wait_for_timeout(250)
                    for k, ms in enumerate(s['ms']):
                        if 'open' in s: pg.evaluate(f'door.step({ms})')
                        pg.wait_for_timeout(300); im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); n = f"{g['id']}-{l}-{th}-{i}{k}"; now[n] = hashlib.sha256(im.tobytes()).hexdigest()[:16]
                        if now[n] == was.get(n): continue
                        f = f'{HERE}/{n}.webp'; half = im.resize((215, 466), Image.LANCZOS)
                        if n in was and os.path.exists(f):
                            buf = io.BytesIO(); half.save(buf, 'webp', quality=82); diff = ImageChops.difference(Image.open(f).convert('RGB'), Image.open(buf).convert('RGB')).convert('L').point(lambda v: 255 if v > 22 else 0); px = sum(diff.histogram()[255:])
                            if px < 12: now[n] = was[n]; continue   # a speck, not a change
                            if g['id'] in may: print(f'تغيّر (متوقع)  {n}  {px} نقطة'); im.save(f'/tmp/{n}.png'); continue
                            if g['id'] not in keep: bad.append(f'{n}: تغيّر الرسم بلا سبب، {px} نقطة'); im.save(f'/tmp/{n}.png'); continue
                        half.save(f, 'webp', quality=82)
            c.close()
    b.close()
if not may and not bad:
    for f in os.listdir(HERE):
        if f.endswith('.webp') and f[:-5] not in now: os.remove(f'{HERE}/{f}')
    json.dump(now, open(LIST, 'w'), indent=0, sort_keys=True)
print('\n'.join('مرفوض  ' + x for x in bad) or f'كل الصور كما هي: {len(now)}'); sys.exit(1 if bad else 0)
