"""حزمة الرسم الكاملة لجبتي: اللوحات الـ11 وصفحات شخصيات اللوح والأغلفة والقصر والخلفيات، والرأس المعتمد مركّب حيث يظهر.
python3 pack_gpt.py OUT ORDER_11.txt مجلد_اللوحات مجلد_عينات_القصر"""
import sys, os, re, shutil, json, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
ARG = sys.argv[1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guide import CUT, A
OUT, O11, P11, MAN = ARG; os.makedirs(OUT, exist_ok=True); L = A + '../../'; G = L + 'gemini/'
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s); KEY = (255, 0, 255); J = {}
def head(who, mood):
    t = np.asarray(Image.open(A + f'{who}_{mood}.webp').convert('RGBA')).copy(); t[..., 3] = t[..., 3] * CUT[who]; return Image.fromarray(t)
def bbox(im): return im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox()
def place(o, who, mood, cx, top, h, flip=0, rot=0):
    """top أعلى الشعر، h ارتفاع الرأس من الشعر إلى الذقن"""
    t = head(who, mood); b = bbox(t); chin = {'layan': 462, 'fadi': 440}[who]; s = h / (chin - b[1]); t = t.crop(b)
    if flip: t = t.transpose(0)
    t = t.convert('RGBa').resize((round(t.width * s), round(t.height * s)), Image.LANCZOS)
    if rot: t = t.rotate(rot, Image.BICUBIC, expand=True)
    t = t.convert('RGBA'); q = (round(cx - t.width / 2), round(top)); o.paste(t, q, t); return [*q, t.width, t.height]
def fit(p, w, h, bg=(236, 228, 212)):
    m = Image.open(p).convert('RGBA'); m.thumbnail((w, h), Image.LANCZOS); o = Image.new('RGB', (w, h), bg); o.paste(m, ((w - m.width) // 2, (h - m.height) // 2), m); return o
# 1. صفحات الشخصيات: 3×3، والقدمان على خط واحد
from importlib import util
T = Image.open(A + 'things.webp').convert('RGBA'); M = json.loads(re.search(r'\{.*\}', open(A + 'things.mjs').read(), re.S)[0])
POSE = ['stand'] + [f'walk{i}' for i in range(1, 7)] + ['push', 'reach']; CW, CH, FOOT, HH = 512, 768, 726, 196
def grid(who, mode):
    o = Image.new('RGB', (CW * 3, CH * 3), KEY if mode else (236, 228, 212)); d = ImageDraw.Draw(o)
    for i, p in enumerate(POSE):
        x, y = i % 3 * CW, i // 3 * CH; s = T.crop((lambda r: (r[0], r[1], r[0] + r[2], r[1] + r[3]))(M[f'{who}_{p}'])); b = bbox(s); up = s.crop((0, 0, 180, 100)); hb = bbox(up)
        if mode:
            bob = {'walk2': 14, 'walk6': 14, 'walk1': 7, 'walk4': 4, 'walk5': 7, 'push': 10}.get(p, 0); lean = {'walk1': 10, 'walk3': 4, 'walk5': 10, 'push': 26, 'reach': 0}.get(p, 0)
            J[f'{who}_{p}'] = place(o, who, 'soft', x + (CW * .44) + lean, y + 44 + bob, HH); d.line((x + 40, y + FOOT, x + CW - 40, y + FOOT), fill=(120, 0, 120), width=3)
        else:
            k = 575 / 210; s = s.resize((round(180 * k), round(228 * k)), Image.LANCZOS); o.paste(s, (x + (CW - s.width) // 2, y + FOOT - round(b[3] * k)), s); d.text((x + 14, y + 10), str(i + 1), font=F(44), fill=(90, 60, 40))
    return o
for w in ('layan', 'fadi'): grid(w, 1).save(f'{OUT}/SHEET_{w.upper()}_HEADS.png'); grid(w, 0).save(f'{OUT}/SHEET_{w.upper()}_POSES.jpg', quality=90)
# 2. الغلاف والأيقونة
o = Image.new('RGB', (1536, 1024), (236, 228, 212)); place(o, 'layan', 'soft', 590, 250, 220, 0, 4); place(o, 'fadi', 'soft', 925, 205, 228, 1, 5); o.save(f'{OUT}/COVER_HEADS.png')
o = Image.new('RGB', (1024, 1024), (236, 228, 212)); place(o, 'layan', 'soft', 262, 300, 350, 0, 4); place(o, 'fadi', 'soft', 765, 250, 362, 1, 5); o.save(f'{OUT}/ICON_HEADS.png')
for k, n in (('ch1', 'STREET'), ('ch2', 'CLOTHES_2'), ('ch3', 'CLOTHES_3'), ('ch4', 'CLOTHES_4')): Image.open(G + f'ref_{k}.png').convert('RGB').save(f'{OUT}/REF_{n}.jpg', quality=92)
# 3. القصر: الغرفة القديمة تحت، وفوقها فراغ يُكمل
PM = json.loads(re.search(r'\{.*\}', open(L + 'manor/art/pieces.mjs').read(), re.S)[0]); PI = Image.open(L + 'manor/art/pieces.webp').convert('RGB')
for i in range(2, 12):
    x, y, w, h = PM[f'room_{i:02d}']; r = PI.crop((x, y, x + w, y + h)); H2 = round(1024 * h / w); o = Image.new('RGB', (1024, 1024), KEY); o.paste(r.resize((1024, H2), Image.LANCZOS), (0, 1024 - H2)); o.save(f'{OUT}/ROOM_{i:02d}_BASE.png')
Image.open(MAN + '/ART/room_01.png').convert('RGB').resize((970, 1024), Image.LANCZOS).save(f'{OUT}/REF_ROOM.jpg', quality=93)
h4 = Image.open(MAN + '/../../../dlR8/ART/house4_day.png').convert('RGBA'); o = Image.new('RGB', (1290, 2046), KEY); body = h4.crop((0, 621, 1290, 2046)); o.paste(body, (0, 621), body); o.resize((1024, 1624), Image.LANCZOS).save(f'{OUT}/HOUSE3_BASE.png')
q = Image.new('RGB', (1290, 2046), (222, 226, 214)); q.paste(h4, (0, 0), h4); q.resize((1024, 1624), Image.LANCZOS).save(f'{OUT}/REF_HOUSE4.jpg', quality=93)
Image.open(MAN + '/ART/bg_day.png').convert('RGB').resize((1024, 1817), Image.LANCZOS).save(f'{OUT}/MANOR_BG_DAY.png')
Image.open(MAN + '/PREVIEW/manor_day_sample_1290x2457.png').convert('RGB').resize((900, 1714), Image.LANCZOS).save(f'{OUT}/REF_MANOR.jpg', quality=92)
for g, n in (('twins', 'TWINS'), ('box', 'BOX')): Image.open(L + f'{g}/art/bg_day.webp').convert('RGB').resize((1024, 1817), Image.LANCZOS).save(f'{OUT}/{n}_BG_BASE.jpg', quality=93)
for f in os.listdir(P11):
    if f.endswith(('.png', '.jpg')): shutil.copy(f'{P11}/{f}', OUT)
# النص
INK = "hand-drawn cartoon ink, dark BROWN outline of even thickness, flat colours with ONE hard-edged shadow tone, light paper grain. No skin gradients, no glossy hair, no 3D, no photographic light, no rim light."
MOTION = "1 standing still, arms relaxed. 2 to 7 one smooth walking cycle to the right: 2 long step with the right leg in front, 3 body low with the weight on the front leg, 4 legs passing each other, 5 the other knee lifted and swinging forward, 6 long step with the left leg in front, 7 body low with the weight on the front leg. 8 pushing: both palms forward at chest height, back leg stretched. 9 reaching: one arm stretched forward with an open hand"
S = lambda who, face, cloth, refs: f"""Create an image: a sprite sheet for a game, one woman or man drawn nine times. Inputs in this order: {refs}
Goal: the same person, {who}, in nine full-body poses in a grid of 3 columns and 3 rows, on flat magenta.
1. The nine heads in the HEADS picture are FINAL. Keep every head exactly where it is: same face, hair{face}, size, position and direction (all look to the right). Draw only the neck, body, arms, legs and shoes under each head.
2. Poses come from the POSES picture, same cell, same number: {MOTION}. Copy ONLY the poses from it. Do not copy its short childlike proportions and do not draw its numbers.
3. PROPORTIONS: a tall slim adult. The head is a little less than one third of the whole height, long legs, narrow waist. Every figure stands with the lowest shoe exactly on the thin line of its cell, and then the line is removed.
4. CLOTHES, identical in all nine poses: {cloth}
5. DRAWING STYLE: {INK} The outline is as thick as on the heads.
6. BACKGROUND: one flat pure magenta #FF00FF everywhere, also between arm and body and between the legs. No floor, no shadow, no grid, no glow, no magenta on the person.
7. Each figure stays completely inside its own cell with free magenta all around. Exactly nine figures. Correct hands with five fingers. No text or numbers.
Size: vertical 2:3, highest resolution."""
SH = lambda w, ref: f'SHEET_{w}_HEADS.png (base), SHEET_{w}_POSES.jpg (poses), {ref} (clothes only)'
LY = lambda c, ref: S('Layan', ', earrings', c, SH('LAYAN', ref)); FD = lambda c, ref: S('Fadi', ', beard', c, SH('FADI', ref))
R = {2: 'red dining room', 3: 'purple music room', 4: 'cream kitchen', 5: 'blue bedroom', 6: 'green study', 7: 'lilac painting studio', 8: 'cream clock room', 9: 'glass garden room', 10: 'green laboratory', 11: 'golden room with a fireplace'}
def room(i): return f"""Create an image. Inputs: ROOM_{i:02d}_BASE.png (base), REF_ROOM.jpg (finished example of another room: copy its drawing quality, its tall proportions and its large furniture, not its content).
Repaint the {R[i]} of the base picture as a taller room that fills the whole square. The magenta strip at the top is empty space to fill: continue the wall upward and use it for a high window, a lamp or a chandelier.
1. Same room, recognisable at a glance: same wall colour, same main furniture, same rug.
2. FEWER AND LARGER things. Keep only the four or five most typical objects and draw them about 25% larger. It is seen on a phone 120 pixels wide.
3. Seen exactly from the front, no perspective from the side. The line between wall and floor is at 91% of the height. The furniture stands on it.
4. The vertical strip between 61% and 96% of the width stays calm: only wall, wallpaper and rug. A ladder is added there later. Do NOT draw a door, a ladder, a hatch, a frame or a person.
5. Clocks have a plain empty face. No text, letters or numbers.
6. {INK[:1].upper()+INK[1:]}
Size: square 1:1, highest resolution."""
CALM = "No people, no animals, no text, no strong detail, no bright spots. Low contrast and low saturation: game pieces stand in front of it and must be the strongest thing on the screen."
IT = [
 ('B', 'GAME FIGURES, on flat magenta', [
  ('L1', LY('a long mustard-yellow raincoat with buttons over a cream dress, brown shoes.', 'REF_STREET.jpg')),
  ('L2', LY('a long sage-green dress with a round collar, sleeves rolled up to the elbows, a plain cream apron tied over it, brown shoes.', 'REF_CLOTHES_2.jpg')),
  ('L3', LY('a long knitted cardigan in deep plum colour, open in front, over a simple pale cream long dress, brown shoes.', 'REF_CLOTHES_3.jpg')),
  ('L4', LY('a long brick-red dress with long sleeves and a cream embroidered yoke at the neck, brown shoes.', 'REF_CLOTHES_4.jpg')),
  ('L5', LY('a teal shawl with cream embroidery and tassels, a long cream dress with embroidered cuffs and hem, brown shoes.', 'REF_TWO.jpg')),
  ('F1', FD('a brown jacket, open, over a cream buttoned shirt with an open collar, dark brown trousers, brown shoes. No scarf, no glasses.', 'REF_STREET.jpg')),
  ('F2', FD('a navy coat, a rust-red scarf, a white buttoned shirt, brown trousers, brown shoes. No glasses.', 'REF_TWO.jpg'))]),
 ('C', 'COVER AND ICON', [
  ('COVER_DAY', f"""Create an image. Inputs: COVER_HEADS.png (base with two finished heads), REF_STREET.jpg (finished painting: street, clothes and drawing style).
Paint the cover picture of a story game around the two heads.
1. THE HEADS ARE FINAL: same faces, expressions, hair, beard, size, position and direction. Do not redraw, move or resize them. Remove the plain background.
2. SCENE: the two walk close together under ONE large open teal umbrella that he holds, in a rainy stone street near a harbour in the evening. Warm light from a bakery window with a red and white awning falls on them. Pink bougainvillea at the top corners. They look at each other and smile.
3. CLOTHES as in REF_STREET.jpg: Layan a mustard-yellow raincoat over a cream dress, Fadi a brown jacket and a cream shirt. Tall slim adults, seen from the head to the knees.
4. The umbrella is completely inside the picture. All important things are between 6% and 72% of the height and at least 6% away from the sides. The bottom quarter is calm wet stone with soft reflections.
5. A warm, happy, romantic mood. Nothing broken, no crack, no danger.
6. DRAWING STYLE: {INK}
7. Exactly two people, correct hands. No text, no logo, no frame.
Size: horizontal 3:2, highest resolution."""),
  ('COVER_NIGHT', "Edit an image. Input: your own finished result OUT/COVER_DAY.png.\nMake the night version of exactly the same picture. Nothing moves: the same people, faces, umbrella, street, outlines and framing at the same pixels. Only the light changes: deep blue night sky, darker street, the bakery window and the street lamps glow warmer, the two people stay clearly readable. Same size as the input."),
  ('ICON', f"""Create an image. Inputs: ICON_HEADS.png (base with two finished heads), REF_STREET.jpg (clothes and drawing style only).
The app icon of the same game: a close picture of the two under one teal umbrella.
1. THE HEADS ARE FINAL: do not redraw, move or resize them.
2. Draw only necks and shoulders (her mustard-yellow raincoat, his brown jacket and cream shirt), the teal umbrella like a round roof above both heads, a simple warm orange and blue evening background with a few large raindrops.
3. Very simple and strong shapes, readable at 60 pixels. The picture fills the whole square to the edges, with square corners.
4. DRAWING STYLE: {INK}
5. No text, no frame, no crack.
Size: square 1:1, highest resolution.""")]),
 ('D', 'THE MOVING MANOR', [(f'ROOM_{i:02d}', room(i)) for i in range(2, 12)] + [
  ('HOUSE3', """Create an image. Inputs: HOUSE3_BASE.png (base), REF_HOUSE4.jpg (the same house with a small roof: copy its roof tiles, chimney and drawing).
The lower part of the base picture is FINAL: the dark empty body with its wooden sides and stone foot stays exactly the same, at the same place and size. The top 30% is empty magenta.
1. Fill only that top part with one large red tiled roof that sits on the body: a steep roof with one round attic window with warm light in the middle and one stone chimney on the right.
2. The roof is as wide as the body and never touches the left, right or top edge. Seen exactly from the front.
3. Everything outside the house stays flat pure magenta #FF00FF. No sky, no smoke, no plants, no shadow.
4. Same drawing style, colours and line thickness as REF_HOUSE4.jpg. No text.
Size: same shape as the base picture, highest resolution."""),
  ('MANOR_BG_NIGHT', "Edit an image. Input: MANOR_BG_DAY.png.\nMake the night version of exactly the same landscape. The hills, the grass and the horizon stay at the same pixels. Soft deep blue sky with a gentle gradient, a few very small faint stars, a small pale crescent moon near the top right, dark calm blue-green hills and grass. No tree, no house, no lantern, no clouds. " + CALM + " Same size as the input."),
  ('MANOR_COVER_DAY', f"""Create an image. Inputs: REF_MANOR.jpg (the house, front view), REF_ROOM.jpg (drawing quality of a room).
The cover of a puzzle game: an old house cut open from the front like a doll house, three columns and three floors of rooms, a red tiled roof and a chimney.
1. The house is the hero: it stands in the middle and fills 85% of the height. Every room is a separate box with a different colour (library, red dining room, purple music room, kitchen, blue bedroom, green study, clock room, garden room). ONE place is empty and dark, and the room beside it has clearly slid halfway into it.
2. In one room stands a small man with brown curly hair, a green coat and a glowing lantern.
3. The surroundings are quiet: pale soft sky, faint hills, a strip of grass. No trees, flowers or fountains.
4. Few and large pieces of furniture, readable on a phone.
5. {INK[:1].upper()+INK[1:]}
6. No text, letters, numbers or frame.
Size: horizontal 3:2, highest resolution."""),
  ('MANOR_COVER_NIGHT', "Edit an image. Input: your own finished result OUT/MANOR_COVER_DAY.png.\nMake the night version of exactly the same picture. Nothing moves, all outlines stay at the same pixels. Only the light changes: calm deep blue sky and hills, the rooms glow warm from inside, the lantern is the brightest point. Same size as the input.")]),
 ('E', 'CALMER BACKGROUNDS', [
  ('TWINS_BG_DAY', "Create an image. Input: TWINS_BG_BASE.jpg (base).\nRepaint this background much calmer. The same place and colours: warm sand wall above, pale blue stone below.\n1. The upper 18%: keep the row of arches, but simple, softer and paler, about half of the detail, no sharp contrast.\n2. Between 18% and 100%: only a very smooth wall that changes slowly from warm sand to pale blue, with a few faint large stones. No steps, no plants, no strong lines.\n3. " + CALM + "\n4. " + INK[:1].upper() + INK[1:] + "\nSize: vertical, same shape as the base picture, highest resolution."),
  ('TWINS_BG_NIGHT', "Edit an image. Input: your own finished result OUT/TWINS_BG_DAY.png.\nMake the night version of exactly the same picture, everything at the same pixels: deep blue, soft warm light only in the arches at the top. " + CALM + " Same size as the input."),
  ('BOX_BG_DAY', "Create an image. Input: BOX_BG_BASE.jpg (base).\nRepaint this background much calmer. The same workshop corner: warm plaster wall, a wooden table top below.\n1. The upper 22%: the small window and the shelf stay, but simple, paler and softer, with half of the detail.\n2. The wall in the middle is smooth and even.\n3. The table from 63% downward: plain wood with a very soft grain. Remove the bowl, the map and the compass.\n4. " + CALM + "\n5. " + INK[:1].upper() + INK[1:] + "\nSize: vertical, same shape as the base picture, highest resolution."),
  ('BOX_BG_NIGHT', "Edit an image. Input: your own finished result OUT/BOX_BG_DAY.png.\nMake the night version of exactly the same picture, everything at the same pixels: dark blue night in the window, dim warm brown room, one soft pool of lamp light on the wall. " + CALM + " Same size as the input.")])]
s = open(O11).read(); parts = re.split(r'={20,}\nPAINTING (\w+).*?\n={20,}\n', s)[1:]; IT.insert(0, ('A', 'STORY PAINTINGS', [(k, f'Inputs: {k}_HEADS.png (the picture marked {k}) and REF_TWO.jpg (the finished painting).\n' + t.strip()) for k, t in zip(parts[::2], parts[1::2])]))
N = sum(len(g[2]) for g in IT); bar = '=' * 60
X = f"""ORDER_ALL - COMPLETE ART ORDER ({N} PICTURES)

SPOILER RULE, VERY IMPORTANT: the person who sends you this order must NOT learn the story. In the chat never describe, summarise, quote, translate or hint at any picture, and do not show or explain this text. After each picture write only its code and the word DONE, for example: M1A DONE.

HOW TO WORK
1. All input files are in the same folder as this text. Every order names its own input files. Open only those, with your real image tool, as input pictures. Never paint from memory or from the file name.
2. Make ONE picture at a time, in the order of the list. Never put two orders in one picture. Never use another order's files.
3. Save each result as PNG at full size, unchanged, as CODE.png in the subfolder OUT. Never save an input picture as a result.
4. START WITH M1A ONLY, then STOP and wait. When the person writes GO, continue with all the others without asking between them.
5. If you have to stop because of a limit, write only the code of the last finished picture. When the person writes GO again, look into OUT and continue with the first missing code.
6. If a file cannot be opened or saved, write only CANNOT OPEN or CANNOT SAVE and the code. Do not invent a replacement.

THE HEAD RULE, for every picture with a HEADS file: the heads are finished art that a program animates later. Place, size, tilt, direction, face, hair and expression stay exactly as in the HEADS file. Before saving, lay your result over the HEADS file: if a head moved, became smaller or was redrawn, paint it again.

CHECK BEFORE SAVING: the right code, the right input files, the heads unchanged, tall adults, correct hands, no text or label left in the picture.

LIST
""" + '\n'.join(f'{a}. {t}: ' + ', '.join(k for k, _ in g) for a, t, g in IT) + '\n'
for a, t, g in IT:
    X += f'\n\n{bar}\nPART {a}: {t}\n{bar}\n'
    for k, b in g: X += f'\n----- {k}   ->   save as OUT/{k}.png -----\n{b.strip()}\n'
open(OUT + '/ORDER_ALL.txt', 'w').write(X); json.dump(J, open(OUT + '/../sheet_heads.json', 'w'))
for f in set(re.findall(r'\b[A-Z0-9_]+\.(?:png|jpg)\b', X)):
    if not os.path.exists(f'{OUT}/{f}') and f'OUT/{f}' not in X and f != 'CODE.png': print('ناقص', f)
print(N, len(X), sorted(os.listdir(OUT)))
